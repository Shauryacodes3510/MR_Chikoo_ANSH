-- Planner: a wishlist of dreams for later. Safe to run again. Same privacy model: RLS on, no policies, server only.
CREATE TABLE IF NOT EXISTS public.planner_wishes (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type       text NOT NULL CHECK (type IN (
    'startup', 'studies', 'content', 'fitness', 'money',
    'career', 'travel', 'stage', 'home', 'family', 'give', 'ride', 'custom'
  )),
  title      text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 60),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS planner_wishes_user_idx ON public.planner_wishes (user_id, created_at DESC);

ALTER TABLE public.planner_wishes ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.planner_wishes FROM anon, authenticated;
GRANT ALL ON public.planner_wishes TO service_role;
