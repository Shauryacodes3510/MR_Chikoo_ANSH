-- ============================================================================
-- MIGRATION: Google Play Billing for the Rs 9 AI Skills Certificate (Android app)
-- Run once in the Supabase SQL editor. Safe to re-run.
--
-- * google_play_purchases: every Play purchase token we have accepted. The token is the PRIMARY KEY,
--   so one token can never unlock a second user.
-- * mark_certificate_paid_google(): service_role only. Stores the token (or confirms it already belongs
--   to the same user) and unlocks that user's certificate, in one transaction.
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.google_play_purchases (
    purchase_token TEXT PRIMARY KEY CHECK (char_length(purchase_token) BETWEEN 1 AND 4096),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    product_id TEXT NOT NULL,
    order_id TEXT,                                   -- GPA.xxxx-xxxx (NULL for some test purchases)
    certificate_id UUID REFERENCES public.certificates(id) ON DELETE SET NULL,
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
    v_owner UUID;
    v_row public.certificates;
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

    SELECT user_id INTO v_owner
      FROM public.google_play_purchases
     WHERE purchase_token = p_purchase_token
     FOR UPDATE;

    -- Same token, different user: never unlock twice
    IF v_owner IS DISTINCT FROM p_user_id THEN
        RAISE EXCEPTION 'Purchase token already used' USING ERRCODE = '23505';
    END IF;

    PERFORM set_config('app.certificate_unlock', 'on', true);

    UPDATE public.certificates
       SET paid = TRUE,
           paid_at = COALESCE(paid_at, now()),
           payment_ref = COALESCE(payment_ref, left('gplay:' || COALESCE(p_order_id, 'test'), 100)),
           skipped_at = NULL
     WHERE user_id = p_user_id
    RETURNING * INTO v_row;

    IF NOT FOUND THEN
        -- Rolls back the token insert too, so the user can retry after finishing the test
        RAISE EXCEPTION 'Certificate not found' USING ERRCODE = 'P0002';
    END IF;

    UPDATE public.google_play_purchases
       SET certificate_id = v_row.id, updated_at = now()
     WHERE purchase_token = p_purchase_token;

    RETURN v_row;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.mark_certificate_paid_google(UUID, TEXT, TEXT, TEXT, INTEGER) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.mark_certificate_paid_google(UUID, TEXT, TEXT, TEXT, INTEGER) TO service_role;
