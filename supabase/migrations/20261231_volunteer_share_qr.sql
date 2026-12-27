-- Mr Chikoo Volunteers: one permanent QR per volunteer, for WhatsApp and Instagram stories, print, or sending to anyone.
-- Any number of people can pay any amount. Every payment is counted for the volunteer who owns the QR.
-- Run after 20261230_volunteer_capture.sql (and again whenever the earlier files are run again). Running it twice is safe.
--
-- It is a QR of its own (qr_type 'share'), not the reusable QR of "Donor chooses amount": a stranger paying from a story
-- must never be taken for the donor standing in front of the volunteer.

ALTER TABLE public.volunteer_qr_codes DROP CONSTRAINT IF EXISTS volunteer_qr_codes_qr_type_check;
ALTER TABLE public.volunteer_qr_codes ADD CONSTRAINT volunteer_qr_codes_qr_type_check CHECK (qr_type IN ('open', 'fixed', 'share'));
-- The text inside the QR (upi://pay?...), when Razorpay tells it. NULL = the app reads it from Razorpay's picture.
ALTER TABLE public.volunteer_qr_codes ADD COLUMN IF NOT EXISTS upi_text text;
ALTER TABLE public.volunteer_qr_codes ADD COLUMN IF NOT EXISTS checked_at timestamptz;
CREATE UNIQUE INDEX IF NOT EXISTS volunteer_qr_one_share
  ON public.volunteer_qr_codes (volunteer_id) WHERE qr_type = 'share' AND provider_status = 'active';

CREATE OR REPLACE FUNCTION public.volunteer__is_share(p_qr_id text) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT EXISTS (SELECT 1 FROM public.volunteer_qr_codes WHERE razorpay_qr_id = p_qr_id AND qr_type = 'share')
$$;

-- The volunteer's own permanent QR and what it brought in. qr is NULL until they make one.
CREATE OR REPLACE FUNCTION public.volunteer_share_qr() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE me public.volunteer_profiles := public.volunteer__by_auth(auth.uid());
BEGIN
  RETURN jsonb_build_object(
    'qr', (SELECT jsonb_build_object('upi_text', upi_text, 'created_at', created_at) FROM public.volunteer_qr_codes
            WHERE volunteer_id = me.id AND qr_type = 'share' AND provider_status = 'active'),
    'raised_paise', (SELECT coalesce(sum(public.volunteer__net(d)), 0) FROM public.volunteer_donations d
                      WHERE d.volunteer_id = me.id AND public.volunteer__is_share(d.razorpay_qr_id)),
    'count', (SELECT count(*) FROM public.volunteer_donations d
               WHERE d.volunteer_id = me.id AND public.volunteer__is_share(d.razorpay_qr_id) AND public.volunteer__net(d) > 0),
    'recent', (SELECT coalesce(jsonb_agg(public.volunteer__donation_json(d) ORDER BY d.received_at DESC, d.id DESC), '[]'::jsonb)
                 FROM (SELECT * FROM public.volunteer_donations x WHERE x.volunteer_id = me.id AND public.volunteer__is_share(x.razorpay_qr_id)
                        ORDER BY x.received_at DESC, x.id DESC LIMIT 10) d));
END $$;

-- For the payment backend. qr is NULL when a new one must be made. p_check: also says whether to ask Razorpay for
-- payments now (at most once every 20 seconds).
CREATE OR REPLACE FUNCTION public.volunteer_srv_share_qr(p_auth uuid, p_check boolean) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  me public.volunteer_profiles := public.volunteer__by_auth(p_auth);
  c  public.volunteer_campaigns := public.volunteer__campaign();
  q  public.volunteer_qr_codes;
  v_ask boolean := false;
BEGIN
  SELECT * INTO q FROM public.volunteer_qr_codes WHERE volunteer_id = me.id AND qr_type = 'share' AND provider_status = 'active';
  IF q.id IS NULL AND NOT p_check AND c.status <> 'active' THEN RAISE EXCEPTION 'campaign_paused'; END IF;
  IF p_check AND q.id IS NOT NULL THEN
    UPDATE public.volunteer_qr_codes SET checked_at = now()
     WHERE id = q.id AND (checked_at IS NULL OR checked_at < now() - interval '20 seconds');
    v_ask := FOUND;
  END IF;
  RETURN jsonb_build_object('volunteer_code', me.volunteer_code, 'ask_razorpay', v_ask,
    'qr', CASE WHEN q.id IS NOT NULL THEN jsonb_build_object('id', q.razorpay_qr_id, 'image_url', q.qr_image_url, 'created_at', q.created_at) END);
END $$;

-- false = there already was one (two taps at the same moment). The backend then closes the new one at Razorpay.
CREATE OR REPLACE FUNCTION public.volunteer_srv_share_qr_save(p_auth uuid, p_qr_id text, p_image_url text, p_upi_text text) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE me public.volunteer_profiles := public.volunteer__by_auth(p_auth);
BEGIN
  INSERT INTO public.volunteer_qr_codes (volunteer_id, campaign_id, razorpay_qr_id, qr_image_url, qr_type, upi_text)
  VALUES (me.id, (public.volunteer__campaign()).id, p_qr_id, p_image_url, 'share', p_upi_text)
  ON CONFLICT (volunteer_id) WHERE qr_type = 'share' AND provider_status = 'active' DO NOTHING;
  IF NOT FOUND THEN RETURN false; END IF;
  PERFORM public.volunteer__audit(me.id, 'permanent_qr_created', me.volunteer_code, jsonb_build_object('qr_id', p_qr_id));
  RETURN true;
END $$;

REVOKE ALL ON FUNCTION public.volunteer__is_share(text), public.volunteer_share_qr(), public.volunteer_srv_share_qr(uuid, boolean),
  public.volunteer_srv_share_qr_save(uuid, text, text, text) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.volunteer_share_qr() TO authenticated;
GRANT EXECUTE ON FUNCTION public.volunteer_srv_share_qr(uuid, boolean), public.volunteer_srv_share_qr_save(uuid, text, text, text) TO service_role;

-- ── The functions below are the earlier ones plus the permanent QR. Replacing a function keeps its permissions. ──

CREATE OR REPLACE FUNCTION public.volunteer_srv_credit(
  p_payment_id text, p_qr_id text, p_amount_paise bigint, p_fee_paise bigint, p_tax_paise bigint,
  p_paid_at timestamptz, p_ours boolean) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  q       public.volunteer_qr_codes;
  s       public.volunteer_donation_sessions;
  d       public.volunteer_donations;
  v_issue text;
  v_donor boolean := true;
BEGIN
  IF coalesce(p_payment_id, '') = '' OR p_amount_paise IS NULL OR p_amount_paise <= 0 OR p_paid_at IS NULL THEN
    RAISE EXCEPTION 'bad_request';
  END IF;
  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('volunteer-pay:' || p_payment_id, 0));
  SELECT * INTO d FROM public.volunteer_donations WHERE razorpay_payment_id = p_payment_id;
  IF d.id IS NOT NULL THEN RETURN jsonb_build_object('result', 'duplicate', 'donation_id', d.id); END IF;
  IF EXISTS (SELECT 1 FROM public.volunteer_reconciliation_queue WHERE razorpay_payment_id = p_payment_id) THEN
    RETURN jsonb_build_object('result', 'queued');
  END IF;

  SELECT * INTO q FROM public.volunteer_qr_codes WHERE razorpay_qr_id = p_qr_id FOR UPDATE;
  IF q.id IS NULL THEN
    IF NOT p_ours THEN RETURN jsonb_build_object('result', 'ignored'); END IF;
    INSERT INTO public.volunteer_reconciliation_queue (kind, razorpay_payment_id, razorpay_qr_id, amount_paise, fee_paise, tax_paise, paid_at)
    VALUES ('unknown_qr', p_payment_id, p_qr_id, p_amount_paise, coalesce(p_fee_paise, 0), coalesce(p_tax_paise, 0), p_paid_at);
    PERFORM public.volunteer__audit(NULL, 'payment_queued', p_payment_id, jsonb_build_object('amount_paise', p_amount_paise));
    RETURN jsonb_build_object('result', 'queued');
  END IF;

  IF q.qr_type = 'share' THEN
    -- The permanent QR: any number of donors, no session, nothing to match. It counts for the campaign of the day.
    q.campaign_id := coalesce((SELECT id FROM public.volunteer_campaigns WHERE is_current), q.campaign_id);
  ELSIF q.qr_type = 'fixed' THEN
    -- A fixed QR belongs to exactly one session, so even a late payment has a certain donor.
    SELECT * INTO s FROM public.volunteer_donation_sessions WHERE qr_code_id = q.id FOR UPDATE;
    IF s.status = 'completed' THEN v_issue := 'extra_payment'; s := NULL;
    ELSIF s.expected_amount_paise <> p_amount_paise THEN v_issue := 'amount_mismatch';
    END IF;
  ELSE
    -- The reusable QR: the session that was on screen when the donor paid (Razorpay's time has whole seconds).
    SELECT * INTO s FROM public.volunteer_donation_sessions
     WHERE qr_code_id = q.id AND status IN ('active', 'cancelled')
       AND created_at <= p_paid_at + interval '1 second' AND (ended_at IS NULL OR ended_at >= p_paid_at)
     ORDER BY created_at DESC LIMIT 1 FOR UPDATE;
    IF s.id IS NULL THEN
      v_issue := CASE WHEN EXISTS (SELECT 1 FROM public.volunteer_donation_sessions
                                    WHERE qr_code_id = q.id AND status = 'completed' AND created_at <= p_paid_at + interval '1 second'
                                      AND completed_at > p_paid_at - interval '10 minutes')
                      THEN 'extra_payment' ELSE 'late_payment' END;
    ELSIF (s.donor_name IS NOT NULL OR s.donor_phone IS NOT NULL)
      AND EXISTS (SELECT 1 FROM public.volunteer_donation_sessions o
                   WHERE o.qr_code_id = q.id AND o.id <> s.id AND o.status = 'cancelled'
                     AND o.created_at < s.created_at AND o.ended_at > p_paid_at - interval '10 minutes') THEN
      -- Someone else was shown this same QR minutes ago and had not paid: this may be them.
      v_issue := 'ambiguous_donor'; v_donor := false;
    END IF;
  END IF;

  INSERT INTO public.volunteer_donations (volunteer_id, campaign_id, session_id, donor_name, donor_phone, actual_amount_paise,
    fee_paise, tax_paise, payment_method, payment_status, razorpay_payment_id, razorpay_qr_id, received_at, verified_at)
  VALUES (q.volunteer_id, q.campaign_id, s.id, CASE WHEN v_donor THEN s.donor_name END, CASE WHEN v_donor THEN s.donor_phone END,
    p_amount_paise, coalesce(p_fee_paise, 0), coalesce(p_tax_paise, 0), 'upi', 'verified', p_payment_id, p_qr_id, p_paid_at, now())
  RETURNING * INTO d;

  -- After the donation: the phone reacts to this row, and the donation must already be readable.
  IF s.id IS NOT NULL THEN
    UPDATE public.volunteer_donation_sessions SET status = 'completed', completed_at = now(), ended_at = coalesce(ended_at, now()) WHERE id = s.id;
  END IF;
  IF q.qr_type = 'fixed' THEN UPDATE public.volunteer_qr_codes SET provider_status = 'closed' WHERE id = q.id; END IF;
  IF v_issue IS NOT NULL THEN
    INSERT INTO public.volunteer_reconciliation_queue (kind, razorpay_payment_id, razorpay_qr_id, amount_paise, fee_paise, tax_paise, paid_at, volunteer_id, donation_id)
    VALUES (v_issue, p_payment_id, p_qr_id, p_amount_paise, d.fee_paise, d.tax_paise, p_paid_at, q.volunteer_id, d.id);
  END IF;
  PERFORM public.volunteer__audit(NULL, 'payment_verified', d.donation_no,
    jsonb_build_object('payment_id', p_payment_id, 'amount_paise', p_amount_paise, 'issue', v_issue));
  RETURN jsonb_build_object('result', 'credited', 'donation_id', d.id, 'session_id', s.id, 'issue', v_issue);
END $$;

-- share_qr = paid to the permanent QR.
CREATE OR REPLACE FUNCTION public.volunteer__donation_json(d public.volunteer_donations) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT jsonb_build_object('id', (d).id, 'no', (d).donation_no, 'donor_name', (d).donor_name, 'amount_paise', (d).actual_amount_paise,
    'refunded_paise', (d).refunded_paise, 'method', (d).payment_method, 'status', (d).payment_status,
    'reference', (d).razorpay_payment_id, 'share_qr', public.volunteer__is_share((d).razorpay_qr_id), 'received_at', (d).received_at,
    'volunteer_code', (SELECT volunteer_code FROM public.volunteer_profiles WHERE id = (d).volunteer_id),
    'campaign', (SELECT name FROM public.volunteer_campaigns WHERE id = (d).campaign_id))
$$;

-- p_method 'share' = only payments to permanent QRs.
CREATE OR REPLACE FUNCTION public.volunteer_admin_donations(
  p_search text DEFAULT NULL, p_method text DEFAULT NULL, p_status text DEFAULT NULL,
  p_from date DEFAULT NULL, p_to date DEFAULT NULL, p_offset int DEFAULT 0, p_limit int DEFAULT 50) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  a public.volunteer_profiles := public.volunteer__admin_by_auth(auth.uid());
  v_find text := '%' || replace(replace(replace(coalesce(btrim(p_search), ''), '\', '\\'), '%', '\%'), '_', '\_') || '%';
  v_limit int := least(greatest(p_limit, 1), 1000);
  v_rows jsonb;
BEGIN
  SELECT coalesce(jsonb_agg(to_jsonb(r) ORDER BY r.received_at DESC, r.id), '[]'::jsonb) INTO v_rows FROM (
    SELECT d.id, d.donation_no AS no, d.received_at, p.volunteer_code, p.full_name AS volunteer, d.donor_name, d.donor_phone,
           d.payment_method AS method, d.payment_status AS status, d.actual_amount_paise AS amount_paise, d.refunded_paise,
           d.fee_paise, d.razorpay_payment_id AS reference,
           public.volunteer__is_share(d.razorpay_qr_id) AS share_qr
      FROM public.volunteer_donations d JOIN public.volunteer_profiles p ON p.id = d.volunteer_id
     WHERE (p_method IS NULL OR d.payment_method = p_method OR (p_method = 'share' AND public.volunteer__is_share(d.razorpay_qr_id)))
       AND (p_status IS NULL OR d.payment_status = p_status OR (p_status = 'refunded' AND d.refunded_paise > 0))
       AND (p_from IS NULL OR d.received_at >= (p_from::timestamp AT TIME ZONE 'Asia/Kolkata'))
       AND (p_to IS NULL OR d.received_at < ((p_to + 1)::timestamp AT TIME ZONE 'Asia/Kolkata'))
       AND (d.donation_no ILIKE v_find OR p.full_name ILIKE v_find OR p.volunteer_code ILIKE v_find
            OR d.donor_name ILIKE v_find OR d.razorpay_payment_id ILIKE v_find)
     ORDER BY d.received_at DESC, d.id LIMIT v_limit OFFSET greatest(p_offset, 0)) r;
  RETURN jsonb_build_object('rows', v_rows, 'more', jsonb_array_length(v_rows) = v_limit);
END $$;

-- share_paise = raised with the permanent QR (part of raised_paise).
CREATE OR REPLACE FUNCTION public.volunteer_admin_people(p_search text DEFAULT NULL, p_offset int DEFAULT 0) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  a public.volunteer_profiles := public.volunteer__admin_by_auth(auth.uid());
  c public.volunteer_campaigns := public.volunteer__campaign();
  v_find text := '%' || replace(replace(replace(coalesce(btrim(p_search), ''), '\', '\\'), '%', '\%'), '_', '\_') || '%';
  v_rows jsonb;
BEGIN
  SELECT coalesce(jsonb_agg(to_jsonb(r) ORDER BY r.raised_paise DESC, r.code), '[]'::jsonb) INTO v_rows FROM (
    SELECT p.id, p.volunteer_code AS code, p.full_name AS name, p.email, p.phone, p.role, p.is_active,
           coalesce(t.raised_paise, 0) AS raised_paise, coalesce(t.donation_count, 0) AS count,
           (SELECT coalesce(sum(actual_amount_paise), 0) FROM public.volunteer_donations d WHERE d.volunteer_id = p.id AND d.payment_status = 'recorded') AS cash_waiting,
           (SELECT coalesce(sum(public.volunteer__net(d)), 0) FROM public.volunteer_donations d
             WHERE d.volunteer_id = p.id AND d.campaign_id = c.id AND public.volunteer__is_share(d.razorpay_qr_id)) AS share_paise
      FROM public.volunteer_profiles p
      LEFT JOIN public.volunteer_totals t ON t.volunteer_id = p.id AND t.campaign_id = c.id
     WHERE p.full_name ILIKE v_find OR p.volunteer_code ILIKE v_find OR p.email ILIKE v_find OR p.phone LIKE v_find
     ORDER BY coalesce(t.raised_paise, 0) DESC, p.volunteer_code LIMIT 50 OFFSET greatest(p_offset, 0)) r;
  RETURN jsonb_build_object('rows', v_rows, 'more', jsonb_array_length(v_rows) = 50);
END $$;

-- A permanent QR can receive money any day, so every active one is checked.
CREATE OR REPLACE FUNCTION public.volunteer_srv_sync_list(p_admin_auth uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE a public.volunteer_profiles := public.volunteer__admin_by_auth(p_admin_auth);
BEGIN
  PERFORM public.volunteer__audit(a.id, 'razorpay_sync', NULL, NULL);
  RETURN (SELECT coalesce(jsonb_agg(x.razorpay_qr_id), '[]'::jsonb) FROM (
    SELECT razorpay_qr_id FROM public.volunteer_qr_codes WHERE qr_type = 'share' AND provider_status = 'active'
    UNION ALL
    (SELECT q.razorpay_qr_id FROM public.volunteer_qr_codes q
     WHERE EXISTS (SELECT 1 FROM public.volunteer_donation_sessions s
                    WHERE s.qr_code_id = q.id AND s.created_at > now() - interval '3 days'
                      AND (q.qr_type = 'open' OR s.status <> 'completed'))
     ORDER BY q.created_at DESC LIMIT 400)) x);
END $$;
