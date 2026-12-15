-- Chikoo Talk (P8): DB-backed brain storage + immutable version history.
CREATE TABLE IF NOT EXISTS public.chikoo_brain (
  id text PRIMARY KEY DEFAULT 'default',
  files jsonb NOT NULL,
  published_version integer NOT NULL DEFAULT 0,
  updated_by uuid REFERENCES auth.users(id),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.chikoo_brain_versions (
  id bigserial PRIMARY KEY,
  version integer NOT NULL UNIQUE,
  files jsonb NOT NULL,
  summary text,
  published_by uuid REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.chikoo_brain ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chikoo_brain_versions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can manage chikoo_brain" ON public.chikoo_brain;
CREATE POLICY "Admins can manage chikoo_brain" ON public.chikoo_brain
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.is_admin = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.is_admin = true
    )
  );

DROP POLICY IF EXISTS "Admins can manage chikoo_brain_versions" ON public.chikoo_brain_versions;
CREATE POLICY "Admins can manage chikoo_brain_versions" ON public.chikoo_brain_versions
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.is_admin = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.is_admin = true
    )
  );

-- CHECK QUERY:
-- SELECT id, published_version, updated_at FROM public.chikoo_brain;
-- SELECT version, summary, created_at FROM public.chikoo_brain_versions ORDER BY version DESC LIMIT 10;

-- ROLLBACK SQL:
-- DROP POLICY IF EXISTS "Admins can manage chikoo_brain_versions" ON public.chikoo_brain_versions;
-- DROP POLICY IF EXISTS "Admins can manage chikoo_brain" ON public.chikoo_brain;
-- DROP TABLE IF EXISTS public.chikoo_brain_versions;
-- DROP TABLE IF EXISTS public.chikoo_brain;
