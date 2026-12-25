-- Planner: more dream types, the person's own word on the board, a wins jar and a letter to themselves.
-- Run after 20261226_planner.sql. Safe to run twice. Same privacy model: RLS on, no policies, server only.

ALTER TABLE public.planner_goals DROP CONSTRAINT IF EXISTS planner_goals_type_check;
ALTER TABLE public.planner_goals ADD CONSTRAINT planner_goals_type_check CHECK (type IN (
  'startup', 'studies', 'content', 'fitness', 'money',
  'career', 'travel', 'stage', 'home', 'family', 'give', 'ride', 'custom'
));

ALTER TABLE public.planner_users ADD COLUMN IF NOT EXISTS board_word text NOT NULL DEFAULT '' CHECK (char_length(board_word) <= 14);
ALTER TABLE public.planner_users ADD COLUMN IF NOT EXISTS letter text NOT NULL DEFAULT '' CHECK (char_length(letter) <= 1500);
ALTER TABLE public.planner_users ADD COLUMN IF NOT EXISTS letter_sealed_at timestamptz;

CREATE TABLE IF NOT EXISTS public.planner_wins (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  text       text NOT NULL CHECK (char_length(text) BETWEEN 1 AND 120),
  day        date NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS planner_wins_user_idx ON public.planner_wins (user_id, created_at DESC);

ALTER TABLE public.planner_wins ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.planner_wins FROM anon, authenticated;
GRANT ALL ON public.planner_wins TO service_role;
