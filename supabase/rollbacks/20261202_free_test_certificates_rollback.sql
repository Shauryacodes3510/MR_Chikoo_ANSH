-- ROLLBACK for 20261202_free_test_certificates.sql
-- Removes the free-test certificate table and its two functions.
-- WARNING: dropping the table deletes every saved lead (name, class, WhatsApp number). Export first:
--   select * from public.free_test_certificates;
-- The old paid table public.certificates is NOT touched.
BEGIN;

DROP FUNCTION IF EXISTS public.verify_free_certificate(text);
DROP FUNCTION IF EXISTS public.submit_free_test_certificate(text, integer, text, integer, integer, boolean);
DROP TABLE IF EXISTS public.free_test_certificates;

COMMIT;
