-- ============================================================================
-- MIGRATION: Google Play Billing for the Rs 9 AI Skills Certificate (Android app)
-- Run once in the Supabase SQL editor (project aibo_web). Safe to re-run.
-- Matches the live schema checked on 2026-12-08 (payments + certificates.payment_id FK).
--
-- * google_play_purchases: every Play purchase token we have accepted. The token is the PRIMARY KEY,
--   so one token can never unlock a second user.
-- * Each Play purchase also gets a normal public.payments row (gateway = 'google_play', status 'paid'),
--   and certificates.payment_id points to it, exactly like a Razorpay unlock.
-- * mark_certificate_paid_google(): service_role only, one transaction, idempotent.
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.google_play_purchases (
    purchase_token TEXT PRIMARY KEY CHECK (char_length(purchase_token) BETWEEN 1 AND 4096),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    product_id TEXT NOT NULL,
    order_id TEXT,                                   -- GPA.xxxx-xxxx (NULL for some test purchases)
    certificate_id UUID REFERENCES public.certificates(id) ON DELETE SET NULL,
    payment_id UUID REFERENCES public.payments(id),   -- the payments row created for this purchase
    purchase_type INTEGER,                           -- 0 = test (license tester), NULL = real
    acknowledged BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS google_play_purchases_user_idx ON public.google_play_purchases(user_id);
CREATE INDEX IF NOT EXISTS google_play_purchases_unacked_idx
    ON public.google_play_purchases(created_at) WHERE acknowledged = FALSE;

-- Only the server (service_role) touches this table: RLS on, no policies.
ALTER TABLE public.google_play_purchases ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.google_play_purchases FROM anon, authenticated;

CREATE OR REPLACE FUNCTION public.mark_certificate_paid_google(
    p_user_id UUID,
    p_purchase_token TEXT,
    p_product_id TEXT,
    p_order_id TEXT DEFAULT NULL,
    p_purchase_type INTEGER DEFAULT NULL
)
RETURNS public.certificates
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_gp public.google_play_purchases;
    v_cert public.certificates;
    v_pay_id UUID;
    v_ref TEXT;
BEGIN
    IF p_user_id IS NULL OR coalesce(p_purchase_token, '') = '' THEN
        RAISE EXCEPTION 'Missing purchase details' USING ERRCODE = '22023';
    END IF;
    IF p_product_id IS DISTINCT FROM 'ai_certificate' THEN
        RAISE EXCEPTION 'Wrong product' USING ERRCODE = '22023';
    END IF;

    INSERT INTO public.google_play_purchases (purchase_token, user_id, product_id, order_id, purchase_type)
    VALUES (p_purchase_token, p_user_id, p_product_id, left(p_order_id, 100), p_purchase_type)
    ON CONFLICT (purchase_token) DO NOTHING;

    SELECT * INTO v_gp FROM public.google_play_purchases
     WHERE purchase_token = p_purchase_token
     FOR UPDATE;

    -- Same token, different user: never unlock twice
    IF v_gp.user_id IS DISTINCT FROM p_user_id THEN
        RAISE EXCEPTION 'Purchase token already used' USING ERRCODE = '23505';
    END IF;

    SELECT * INTO v_cert FROM public.certificates WHERE user_id = p_user_id FOR UPDATE;
    IF NOT FOUND THEN
        -- Rolls back the token insert too, so the user can retry after finishing the test
        RAISE EXCEPTION 'Certificate not found' USING ERRCODE = 'P0002';
    END IF;

    -- Already processed (restore / double call)
    IF v_gp.payment_id IS NOT NULL THEN
        RETURN v_cert;
    END IF;

    -- A payments row like Razorpay's. Index-safe unique ids derived from the token.
    v_ref := 'gplay:' || COALESCE(left(p_order_id, 80), 'test-' || md5(p_purchase_token));
    INSERT INTO public.payments (user_id, certificate_id, amount_paise, status, gateway,
                                 gateway_order_id, gateway_payment_id, paid_at, updated_at)
    VALUES (p_user_id, v_cert.id, 900, 'paid', 'google_play',
            v_ref, 'gplay:' || md5(p_purchase_token), now(), now())
    RETURNING id INTO v_pay_id;

    UPDATE public.google_play_purchases
       SET payment_id = v_pay_id, certificate_id = v_cert.id, updated_at = now()
     WHERE purchase_token = p_purchase_token;

    -- Already paid by another payment (e.g. Razorpay on the web): keep it, flag this one for refund
    IF v_cert.paid AND v_cert.payment_id IS DISTINCT FROM v_pay_id THEN
        UPDATE public.payments SET failure_reason = 'duplicate payment - refund needed' WHERE id = v_pay_id;
        RETURN v_cert;
    END IF;

    PERFORM set_config('app.certificate_unlock', 'on', true);
    UPDATE public.certificates
       SET paid = TRUE,
           paid_at = COALESCE(paid_at, now()),
           payment_ref = v_ref,
           payment_id = v_pay_id,
           skipped_at = NULL
     WHERE id = v_cert.id
    RETURNING * INTO v_cert;

    RETURN v_cert;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.mark_certificate_paid_google(UUID, TEXT, TEXT, TEXT, INTEGER) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.mark_certificate_paid_google(UUID, TEXT, TEXT, TEXT, INTEGER) TO service_role;
