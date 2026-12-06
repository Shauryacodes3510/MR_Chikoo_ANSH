-- ============================================================================
-- MIGRATION: Google identity on profiles + paid AI Skills Certificates
-- Patch 1 of 4 (DB + Google name/photo)
-- ============================================================================

-- 1. Profile identity columns (Google name/photo, user-editable) ---------------
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS display_name TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS avatar_url TEXT;

-- Keep values sane (length caps, https only for photos)
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_display_name_len;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_display_name_len
    CHECK (display_name IS NULL OR char_length(display_name) BETWEEN 1 AND 60);

ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_avatar_url_https;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_avatar_url_https
    CHECK (avatar_url IS NULL OR (avatar_url ~* '^https://' AND char_length(avatar_url) <= 1000));

-- 2. Certificates --------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.certificates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    cert_code TEXT NOT NULL UNIQUE,                    -- e.g. CHIKOO-AI-48213 (shown on certificate / verify page)
    holder_name TEXT NOT NULL CHECK (char_length(holder_name) BETWEEN 1 AND 60),
    holder_photo_url TEXT CHECK (holder_photo_url IS NULL OR holder_photo_url ~* '^https://'),
    score_percent INTEGER NOT NULL CHECK (score_percent BETWEEN 0 AND 100),
    correct_count INTEGER NOT NULL DEFAULT 0 CHECK (correct_count >= 0),
    total_questions INTEGER NOT NULL DEFAULT 0 CHECK (total_questions >= 0),
    role TEXT NOT NULL CHECK (role IN ('beginner', 'intermediate', 'master')),  -- derived from score by trigger
    paid BOOLEAN NOT NULL DEFAULT FALSE,
    paid_at TIMESTAMPTZ,
    payment_ref TEXT,                                   -- filled by payment webhook later (Razorpay/UPI id)
    amount_paise INTEGER NOT NULL DEFAULT 900 CHECK (amount_paise >= 0),   -- Rs 9 = 900 paise
    skipped_at TIMESTAMPTZ,                             -- user chose "Yes, skip" on the exit dialog
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- One certificate per user (retakes update the same row until it is paid)
CREATE UNIQUE INDEX IF NOT EXISTS certificates_one_per_user ON public.certificates(user_id);
CREATE INDEX IF NOT EXISTS certificates_paid_idx ON public.certificates(paid, paid_at DESC);

-- 3. Role is ALWAYS derived server-side from the score ---------------------------
--    < 50  -> beginner | 50..79 -> intermediate | >= 80 -> master
CREATE OR REPLACE FUNCTION public.certificate_role_for_score(p_score INTEGER)
RETURNS TEXT
LANGUAGE sql
IMMUTABLE
AS $$
    SELECT CASE
        WHEN p_score >= 80 THEN 'master'
        WHEN p_score >= 50 THEN 'intermediate'
        ELSE 'beginner'
    END;
$$;

CREATE OR REPLACE FUNCTION public.certificates_before_write()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
    NEW.role := public.certificate_role_for_score(NEW.score_percent);
    NEW.updated_at := now();

    IF TG_OP = 'INSERT' THEN
        -- Clients can never create an already-paid certificate
        IF auth.role() <> 'service_role' THEN
            NEW.paid := FALSE;
            NEW.paid_at := NULL;
            NEW.payment_ref := NULL;
        END IF;
    ELSE
        -- Clients can never flip payment fields directly (only RPC / service_role can)
        IF auth.role() <> 'service_role' AND current_setting('app.certificate_unlock', true) IS DISTINCT FROM 'on' THEN
            NEW.paid := OLD.paid;
            NEW.paid_at := OLD.paid_at;
            NEW.payment_ref := OLD.payment_ref;
            NEW.cert_code := OLD.cert_code;
            NEW.user_id := OLD.user_id;
            -- A paid certificate's score is frozen
            IF OLD.paid THEN
                NEW.score_percent := OLD.score_percent;
                NEW.correct_count := OLD.correct_count;
                NEW.total_questions := OLD.total_questions;
            END IF;
        END IF;
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS certificates_before_write_trg ON public.certificates;
CREATE TRIGGER certificates_before_write_trg
    BEFORE INSERT OR UPDATE ON public.certificates
    FOR EACH ROW EXECUTE FUNCTION public.certificates_before_write();

-- 4. Row Level Security ------------------------------------------------------------
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "certificates_select_own" ON public.certificates;
CREATE POLICY "certificates_select_own" ON public.certificates
    FOR SELECT TO authenticated USING (user_id = auth.uid());

DROP POLICY IF EXISTS "certificates_insert_own" ON public.certificates;
CREATE POLICY "certificates_insert_own" ON public.certificates
    FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "certificates_update_own" ON public.certificates;
CREATE POLICY "certificates_update_own" ON public.certificates
    FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- No DELETE policy: certificates are never deleted by clients.

-- 5. Unlock RPC (MOCK until real payments) --------------------------------------------
-- TODAY: the app calls this after the user taps "Unlock for Rs 9" so the congrats flow works.
-- LATER (payment integration): run
--     REVOKE EXECUTE ON FUNCTION public.unlock_my_certificate(TEXT) FROM authenticated;
-- and have the payment webhook (service_role) set paid = true + payment_ref instead.
CREATE OR REPLACE FUNCTION public.unlock_my_certificate(p_payment_ref TEXT DEFAULT 'mock-no-payment')
RETURNS public.certificates
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_row public.certificates;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Not authenticated' USING ERRCODE = '42501';
    END IF;

    PERFORM set_config('app.certificate_unlock', 'on', true);

    UPDATE public.certificates
       SET paid = TRUE,
           paid_at = COALESCE(paid_at, now()),
           payment_ref = COALESCE(payment_ref, left(p_payment_ref, 100)),
           skipped_at = NULL
     WHERE user_id = auth.uid()
     RETURNING * INTO v_row;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'No certificate found for this user' USING ERRCODE = 'P0002';
    END IF;

    RETURN v_row;
END;
$$;

REVOKE ALL ON FUNCTION public.unlock_my_certificate(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.unlock_my_certificate(TEXT) TO authenticated;

-- 6. Public verify helper (so the QR / chikoo.ai/verify/CODE can confirm a certificate) ------
-- Returns only non-sensitive fields, and only for PAID certificates.
CREATE OR REPLACE FUNCTION public.verify_certificate(p_code TEXT)
RETURNS TABLE (holder_name TEXT, score_percent INTEGER, role TEXT, issued_at TIMESTAMPTZ)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT c.holder_name, c.score_percent, c.role, c.paid_at
      FROM public.certificates c
     WHERE c.cert_code = upper(trim(p_code)) AND c.paid = TRUE
     LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.verify_certificate(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.verify_certificate(TEXT) TO anon, authenticated;
