-- Free AI-test certificates (no login, no payment).
-- ALREADY APPLIED to the live DB (project aibo_web) on 2026-12-02 as 3 blocks:
--   free_test_certificates_table, submit_free_test_certificate_fn, verify_free_certificate_fn
-- This file keeps the repo in sync with the live DB. It is idempotent (safe to run again).
-- It does not touch public.certificates (the old paid, per-user certificate table).

-- Block 1: table. No direct API access: only the two functions below can touch it.
CREATE TABLE IF NOT EXISTS public.free_test_certificates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cert_code TEXT NOT NULL UNIQUE,
    holder_name TEXT NOT NULL CHECK (char_length(holder_name) BETWEEN 1 AND 60),
    class_level SMALLINT NOT NULL CHECK (class_level BETWEEN 6 AND 12),
    whatsapp_number TEXT NOT NULL CHECK (whatsapp_number ~ '^[6-9][0-9]{9}$'),
    correct_count SMALLINT NOT NULL CHECK (correct_count >= 0),
    total_questions SMALLINT NOT NULL CHECK (total_questions BETWEEN 1 AND 30),
    score_percent SMALLINT GENERATED ALWAYS AS (round(correct_count * 100.0 / total_questions)::smallint) STORED,
    parent_consent BOOLEAN NOT NULL CHECK (parent_consent = TRUE),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT free_test_correct_le_total CHECK (correct_count <= total_questions)
);

CREATE INDEX IF NOT EXISTS free_test_certificates_phone_created_idx
    ON public.free_test_certificates (whatsapp_number, created_at DESC);
CREATE INDEX IF NOT EXISTS free_test_certificates_created_idx
    ON public.free_test_certificates (created_at DESC);

ALTER TABLE public.free_test_certificates ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.free_test_certificates FROM PUBLIC, anon, authenticated;

-- Block 2: the ONLY way to write a free certificate. Validates everything on the server and makes the random code.
CREATE OR REPLACE FUNCTION public.submit_free_test_certificate(
    p_name text,
    p_class integer,
    p_phone text,
    p_correct integer,
    p_total integer,
    p_consent boolean
)
RETURNS TABLE (
    cert_code text,
    holder_name text,
    class_level integer,
    score_percent integer,
    correct_count integer,
    total_questions integer,
    created_at timestamptz
)
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $$
#variable_conflict use_column
DECLARE
    v_name    text;
    v_digits  text;
    v_phone   text;
    v_attempt integer := 0;
    v_row     public.free_test_certificates%ROWTYPE;
BEGIN
    -- name: strip control chars, collapse spaces, max 60
    v_name := left(btrim(regexp_replace(regexp_replace(coalesce(p_name, ''), '[[:cntrl:]]', '', 'g'), '\s+', ' ', 'g')), 60);
    IF char_length(v_name) < 1 THEN
        RAISE EXCEPTION 'invalid_name' USING ERRCODE = '22023';
    END IF;

    IF p_class IS NULL OR p_class NOT BETWEEN 6 AND 12 THEN
        RAISE EXCEPTION 'invalid_class' USING ERRCODE = '22023';
    END IF;

    IF p_consent IS DISTINCT FROM TRUE THEN
        RAISE EXCEPTION 'consent_required' USING ERRCODE = '22023';
    END IF;

    -- the free test is exactly 15 questions
    IF p_total IS DISTINCT FROM 15 OR p_correct IS NULL OR p_correct < 0 OR p_correct > p_total THEN
        RAISE EXCEPTION 'invalid_score' USING ERRCODE = '22023';
    END IF;

    -- phone: keep digits, drop +91 / leading 0, must be a 10-digit Indian mobile
    v_digits := regexp_replace(coalesce(p_phone, ''), '\D', '', 'g');
    IF char_length(v_digits) = 12 AND left(v_digits, 2) = '91' THEN
        v_digits := substr(v_digits, 3);
    ELSIF char_length(v_digits) = 11 AND left(v_digits, 1) = '0' THEN
        v_digits := substr(v_digits, 2);
    END IF;
    IF v_digits !~ '^[6-9][0-9]{9}$' THEN
        RAISE EXCEPTION 'invalid_phone' USING ERRCODE = '22023';
    END IF;
    v_phone := v_digits;

    -- rate limits: 15 per number per hour, 300 per minute overall
    IF (SELECT count(*) FROM public.free_test_certificates f
         WHERE f.whatsapp_number = v_phone AND f.created_at > now() - interval '1 hour') >= 15 THEN
        RAISE EXCEPTION 'rate_limited' USING ERRCODE = '54000';
    END IF;
    IF (SELECT count(*) FROM public.free_test_certificates f
         WHERE f.created_at > now() - interval '1 minute') >= 300 THEN
        RAISE EXCEPTION 'busy_try_again' USING ERRCODE = '54000';
    END IF;

    -- random, hard-to-guess code (CHK-XXXXXXXXXXXX); retry on the rare clash
    LOOP
        v_attempt := v_attempt + 1;
        BEGIN
            INSERT INTO public.free_test_certificates
                (cert_code, holder_name, class_level, whatsapp_number, correct_count, total_questions, parent_consent)
            VALUES
                ('CHK-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12)),
                 v_name, p_class, v_phone, p_correct, p_total, TRUE)
            RETURNING * INTO v_row;
            EXIT;
        EXCEPTION WHEN unique_violation THEN
            IF v_attempt >= 5 THEN
                RAISE;
            END IF;
        END;
    END LOOP;

    RETURN QUERY SELECT
        v_row.cert_code,
        v_row.holder_name,
        v_row.class_level::integer,
        v_row.score_percent::integer,
        v_row.correct_count::integer,
        v_row.total_questions::integer,
        v_row.created_at;
END;
$$;

REVOKE ALL ON FUNCTION public.submit_free_test_certificate(text, integer, text, integer, integer, boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_free_test_certificate(text, integer, text, integer, integer, boolean) TO anon, authenticated;

-- Block 3: public verify (QR page). Returns ONLY non-sensitive fields. Never the phone number.
CREATE OR REPLACE FUNCTION public.verify_free_certificate(p_code text)
RETURNS TABLE (
    holder_name text,
    class_level integer,
    score_percent integer,
    correct_count integer,
    total_questions integer,
    role text,
    issued_at timestamptz
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT f.holder_name,
           f.class_level::integer,
           f.score_percent::integer,
           f.correct_count::integer,
           f.total_questions::integer,
           CASE WHEN f.score_percent >= 80 THEN 'master'
                WHEN f.score_percent >= 50 THEN 'intermediate'
                ELSE 'beginner' END,
           f.created_at
      FROM public.free_test_certificates f
     WHERE f.cert_code = upper(btrim(p_code))
     LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.verify_free_certificate(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.verify_free_certificate(text) TO anon, authenticated;
