-- Cash an admin collects counts at once. Cash a volunteer collects still waits until any admin verifies it.
-- Run after 20270102_volunteer_sharing.sql. Safe to run again.

-- Admins' cash that is still waiting. Only the first time: later, a volunteer who becomes an admin may still
-- have cash from before, and that one does need another admin.
DO $$ BEGIN
  INSERT INTO public.volunteer_private_settings (key, value) VALUES ('admin_cash_counted', now()::text) ON CONFLICT (key) DO NOTHING;
  IF FOUND THEN
    PERFORM public.volunteer__audit(d.volunteer_id, 'cash_verified', d.donation_no, jsonb_build_object('amount_paise', d.actual_amount_paise, 'admin_cash', true))
      FROM public.volunteer_donations d JOIN public.volunteer_profiles p ON p.id = d.volunteer_id
     WHERE p.role = 'admin' AND d.payment_method = 'cash' AND d.payment_status = 'recorded';
    UPDATE public.volunteer_donations d SET payment_status = 'verified', verified_at = now()
      FROM public.volunteer_profiles p
     WHERE p.id = d.volunteer_id AND p.role = 'admin' AND d.payment_method = 'cash' AND d.payment_status = 'recorded';
  END IF;
END $$;

CREATE OR REPLACE FUNCTION public.volunteer_record_cash(
  p_amount_paise bigint, p_donor_name text, p_donor_phone text, p_client_key uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  me public.volunteer_profiles := public.volunteer__by_auth(auth.uid());
  c  public.volunteer_campaigns := public.volunteer__campaign();
  d  public.volunteer_donations;
  v_admin boolean := me.role = 'admin';
BEGIN
  IF p_client_key IS NULL THEN RAISE EXCEPTION 'bad_request'; END IF;
  -- One volunteer at a time, so a double tap finds the first row instead of racing it.
  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('volunteer:' || me.id, 0));
  SELECT * INTO d FROM public.volunteer_donations WHERE volunteer_id = me.id AND client_key = p_client_key;
  IF d.id IS NOT NULL THEN RETURN public.volunteer__donation_json(d); END IF;

  IF c.status <> 'active' THEN RAISE EXCEPTION 'campaign_paused'; END IF;
  IF p_amount_paise IS NULL OR p_amount_paise < 100 OR p_amount_paise > 10000000 OR p_amount_paise % 100 <> 0 THEN
    RAISE EXCEPTION 'bad_amount';
  END IF;
  IF (SELECT count(*) FROM public.volunteer_donations
       WHERE volunteer_id = me.id AND payment_method = 'cash' AND created_at > now() - interval '10 minutes') >= 40 THEN
    RAISE EXCEPTION 'too_many';
  END IF;

  INSERT INTO public.volunteer_donations (volunteer_id, campaign_id, donor_name, donor_phone, actual_amount_paise,
                                          payment_method, payment_status, received_at, verified_at, client_key)
  VALUES (me.id, c.id, public.volunteer__clean(p_donor_name, 60), public.volunteer__phone(p_donor_phone), p_amount_paise,
          'cash', CASE WHEN v_admin THEN 'verified' ELSE 'recorded' END, now(), CASE WHEN v_admin THEN now() END, p_client_key)
  RETURNING * INTO d;
  PERFORM public.volunteer__audit(me.id, 'cash_recorded', d.donation_no, jsonb_build_object('amount_paise', p_amount_paise, 'admin_cash', CASE WHEN v_admin THEN true END));
  RETURN public.volunteer__donation_json(d);
END $$;
