-- Signup attribution (SEO task 1.11). Written best-effort by the app after signup
-- (src/lib/signupAttribution.ts), only while both columns are still null.
--   signup_source: "<utm_source>/<utm_medium>/<utm_campaign>" (e.g. "mrchikoo/blog/how-does-chatgpt-work"),
--                  or "android" for Android-app signups without utm params; null when unknown.
--   signup_ref:    the ?ref= param from the marketing CTA.
alter table public.profiles
  add column if not exists signup_source text,
  add column if not exists signup_ref text;
