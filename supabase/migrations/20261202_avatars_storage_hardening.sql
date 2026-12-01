-- ============================================================================
-- MIGRATION: Harden the `avatars` bucket
--   1. Stop anonymous LISTING of the bucket (public file URLs keep working,
--      because the bucket itself stays public).
--   2. Allow exactly ONE file per user: <uid>/avatar.jpg  (no orphan files).
--
-- DEPLOY ORDER: ship the app update (uploads to <uid>/avatar.jpg) FIRST,
-- then run this. Old app builds that still upload avatar-<timestamp>.jpg
-- will be rejected once this is applied.
--
-- Rollback: supabase/rollbacks/20261202_avatars_storage_hardening_rollback.sql
-- ============================================================================
BEGIN;

-- 1. No more anon listing. Signed-in users can read/list only their own folder
--    (storage needs SELECT for upsert and for remove()).
DROP POLICY IF EXISTS "avatars_public_read" ON storage.objects;
DROP POLICY IF EXISTS "avatars_select_own_folder" ON storage.objects;
CREATE POLICY "avatars_select_own_folder" ON storage.objects
    FOR SELECT TO authenticated
    USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);

-- 2. One fixed file name per user.
DROP POLICY IF EXISTS "avatars_insert_own_folder" ON storage.objects;
CREATE POLICY "avatars_insert_own_folder" ON storage.objects
    FOR INSERT TO authenticated
    WITH CHECK (bucket_id = 'avatars' AND name = auth.uid()::text || '/avatar.jpg');

DROP POLICY IF EXISTS "avatars_update_own_folder" ON storage.objects;
CREATE POLICY "avatars_update_own_folder" ON storage.objects
    FOR UPDATE TO authenticated
    USING (bucket_id = 'avatars' AND name = auth.uid()::text || '/avatar.jpg')
    WITH CHECK (bucket_id = 'avatars' AND name = auth.uid()::text || '/avatar.jpg');

-- avatars_delete_own_folder is left as is (users may delete anything in their own folder).

COMMIT;
