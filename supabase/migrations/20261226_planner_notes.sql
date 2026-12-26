-- Planner: task notes and a private diary. Safe to run again. Same privacy model: RLS on, no policies, server only.
-- Photos go to the private bucket planner-photos as <user id>/note-<note id>.jpg, so deleting the account removes them too.
CREATE TABLE IF NOT EXISTS public.planner_notes (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  kind       text NOT NULL CHECK (kind IN ('task', 'diary')),
  day        date NOT NULL,
  goal_id    uuid REFERENCES public.planner_goals(id) ON DELETE SET NULL,
  task_id    uuid REFERENCES public.planner_tasks(id) ON DELETE SET NULL,
  title      text NOT NULL DEFAULT '' CHECK (char_length(title) <= 80),
  body       text NOT NULL DEFAULT '' CHECK (char_length(body) <= 4000),
  takeaway   text NOT NULL DEFAULT '' CHECK (char_length(takeaway) <= 500),
  mood       smallint CHECK (mood BETWEEN 1 AND 5),
  saved      boolean NOT NULL DEFAULT false,
  photo_path text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS planner_notes_user_day_idx ON public.planner_notes (user_id, day DESC, created_at DESC);
CREATE INDEX IF NOT EXISTS planner_notes_goal_idx ON public.planner_notes (goal_id);
CREATE INDEX IF NOT EXISTS planner_notes_task_idx ON public.planner_notes (task_id);

ALTER TABLE public.planner_notes ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.planner_notes FROM anon, authenticated;
GRANT ALL ON public.planner_notes TO service_role;
