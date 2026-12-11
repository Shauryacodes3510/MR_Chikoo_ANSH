-- Add missing onboarding_completed and welcome_video_seen columns to public.profiles
-- and backfill onboarding_completed = true for existing users with progress.

alter table public.profiles
  add column if not exists onboarding_completed boolean not null default false,
  add column if not exists welcome_video_seen   boolean not null default false;

update public.profiles
   set onboarding_completed = true
 where onboarding_completed = false
   and (
     xp > 0
     or streak > 0
     or coalesce(array_length(completed_lessons, 1), 0) > 0
   );
