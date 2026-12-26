-- Planner: people pick their own daily time, not only 10, 20, 30 or 60 minutes. Safe to run again.
ALTER TABLE public.planner_goals DROP CONSTRAINT IF EXISTS planner_goals_minutes_check;
ALTER TABLE public.planner_goals ADD CONSTRAINT planner_goals_minutes_check CHECK (minutes BETWEEN 5 AND 600);
