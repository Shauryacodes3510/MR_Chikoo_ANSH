-- ============================================================================
-- MIGRATION: AI content reports + account deletion requests (Google Play review)
-- Project: aibo_web. Creates two new tables only; changes / deletes no existing data. Safe to re-run.
--
-- Both tables are server-only: RLS on, no policies, no grants to anon / authenticated.
-- The API (service role) writes them; read them in Supabase -> Table Editor.
-- ============================================================================

-- 1. Reports about AI replies ("Report" button under Chikoo's tutor answers) -----------------
CREATE TABLE IF NOT EXISTS public.ai_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,   -- removed with the account
    surface TEXT NOT NULL CHECK (surface IN ('tutor_chat')),
    reason TEXT NOT NULL CHECK (reason IN (
        'harmful_or_unsafe', 'inappropriate_for_kids', 'mean_or_bullying', 'wrong_information', 'other'
    )),
    details TEXT CHECK (details IS NULL OR char_length(details) <= 500),
    ai_text TEXT NOT NULL CHECK (char_length(ai_text) BETWEEN 1 AND 8000),   -- the reported AI reply
    user_prompt TEXT CHECK (user_prompt IS NULL OR char_length(user_prompt) <= 2000),  -- what the user asked
    lesson_id TEXT,
    status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'reviewed', 'actioned', 'dismissed')),
    reviewer_note TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    reviewed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS ai_reports_status_idx ON public.ai_reports(status, created_at DESC);
CREATE INDEX IF NOT EXISTS ai_reports_user_idx ON public.ai_reports(user_id, created_at DESC);

ALTER TABLE public.ai_reports ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.ai_reports FROM anon, authenticated;

-- 2. Deletion requests from the public form (no login needed) -------------------------------
CREATE TABLE IF NOT EXISTS public.account_deletion_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ticket_id TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL CHECK (char_length(email) BETWEEN 3 AND 254),
    phone TEXT CHECK (phone IS NULL OR phone ~ '^[0-9]{10,13}$'),   -- optional: free-test / school-test records
    reason TEXT CHECK (reason IS NULL OR char_length(reason) <= 500),
    ip_hash TEXT,                                                     -- HMAC of the IP, for abuse limits only
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'done', 'rejected')),
    handled_note TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    processed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS account_deletion_requests_status_idx
    ON public.account_deletion_requests(status, created_at);
CREATE INDEX IF NOT EXISTS account_deletion_requests_email_idx
    ON public.account_deletion_requests(email, created_at DESC);
CREATE INDEX IF NOT EXISTS account_deletion_requests_ip_idx
    ON public.account_deletion_requests(ip_hash, created_at DESC);

ALTER TABLE public.account_deletion_requests ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.account_deletion_requests FROM anon, authenticated;
