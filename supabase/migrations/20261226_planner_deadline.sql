-- Planner: the date a dream should be reached. NULL = no date. Safe to run again.
ALTER TABLE public.planner_goals ADD COLUMN IF NOT EXISTS deadline date;
