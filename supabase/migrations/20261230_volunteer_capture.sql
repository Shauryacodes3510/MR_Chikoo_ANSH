-- Mr Chikoo Volunteers: lets the server check that a QR is ours, and for how much, before it captures a payment to it.
-- Run after 20261228_volunteer_details.sql. Running it twice is safe. It changes no data.

-- NULL = not our QR. amount_paise is set only for a fixed QR.
CREATE OR REPLACE FUNCTION public.volunteer_srv_qr(p_qr_id text) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT jsonb_build_object('fixed', q.qr_type = 'fixed', 'amount_paise',
           (SELECT s.expected_amount_paise FROM public.volunteer_donation_sessions s WHERE q.qr_type = 'fixed' AND s.qr_code_id = q.id LIMIT 1))
    FROM public.volunteer_qr_codes q WHERE q.razorpay_qr_id = p_qr_id
$$;
REVOKE ALL ON FUNCTION public.volunteer_srv_qr(text) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.volunteer_srv_qr(text) TO service_role;
