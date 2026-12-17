-- World 2 Lesson 1.8 "Ship It!": kids' published projects, served at /p/:slug.
--
-- Privacy model (kids' app): RLS is ON with NO policies, so anon/authenticated clients can neither
-- read nor write this table. Only the server (service role, server_w2.ts) touches it:
--   * POST /api/w2/publish       create / update own project (PII-checked on the server)
--   * GET  /p/:slug              public page (only the rendered HTML, never user_id)
--   * GET  /api/w2/showcase      approved projects: title, template, maker first name + age, likes
--   * POST /api/w2/like/:slug    +1 like through w2_project_like() below
--   * /api/admin/w2/projects     Ansh reviews pending projects

CREATE TABLE IF NOT EXISTS public.w2_projects (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug        text UNIQUE NOT NULL,
  user_id     uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  template    text NOT NULL,
  title       text NOT NULL DEFAULT '',
  data        jsonb NOT NULL DEFAULT '{}'::jsonb,
  status      text NOT NULL DEFAULT 'private' CHECK (status IN ('private', 'pending', 'approved', 'rejected', 'removed')),
  likes       int NOT NULL DEFAULT 0,
  version     int NOT NULL DEFAULT 1,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS w2_projects_status_created_idx ON public.w2_projects (status, created_at DESC);
CREATE INDEX IF NOT EXISTS w2_projects_user_idx ON public.w2_projects (user_id);

ALTER TABLE public.w2_projects ENABLE ROW LEVEL SECURITY;
-- No policies on purpose: service role only.
REVOKE ALL ON public.w2_projects FROM anon, authenticated;

-- Atomic +1 like. Returns the new count, or NULL when the project is not live (removed / rejected / unknown).
CREATE OR REPLACE FUNCTION public.w2_project_like(p_slug text)
RETURNS int
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  UPDATE public.w2_projects
     SET likes = likes + 1
   WHERE slug = p_slug
     AND status NOT IN ('removed', 'rejected')
  RETURNING likes;
$$;

REVOKE ALL ON FUNCTION public.w2_project_like(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.w2_project_like(text) TO service_role;
