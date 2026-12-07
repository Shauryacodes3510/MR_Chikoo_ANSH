-- Persistent change log for AI Copilot edits (allows audit trail and persistent undo)
CREATE TABLE IF NOT EXISTS copilot_change_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  admin_id UUID,
  admin_email TEXT,
  instruction TEXT,
  summary TEXT NOT NULL,
  scope JSONB,
  changes JSONB NOT NULL,
  status TEXT NOT NULL DEFAULT 'applied' CHECK (status IN ('applied', 'undone'))
);

ALTER TABLE copilot_change_log ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can manage copilot_change_log" ON copilot_change_log;
CREATE POLICY "Admins can manage copilot_change_log" ON copilot_change_log
  FOR ALL
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = TRUE));
