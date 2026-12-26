-- Mr Chikoo Volunteers: anyone who signs in on /volunteers becomes a volunteer, and gives their name and mobile number
-- so the admins can contact them. The admins can still deactivate anyone.
-- Run after 20261227_volunteers.sql (and again whenever that file is run again). Running it twice is safe.
-- No new table or column: full_name and phone are already there, and only the admin functions return other people's phone.

CREATE OR REPLACE FUNCTION public.volunteer_save_details(p_name text, p_phone text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  me      public.volunteer_profiles := public.volunteer__by_auth(auth.uid());
  v_name  text := public.volunteer__clean(p_name, 60);
  v_phone text;
BEGIN
  IF v_name IS NULL THEN RAISE EXCEPTION 'bad_name'; END IF;
  BEGIN v_phone := public.volunteer__phone(p_phone); EXCEPTION WHEN raise_exception THEN v_phone := NULL; END;
  IF v_phone IS NULL THEN RAISE EXCEPTION 'phone_needed'; END IF;
  IF (me.full_name, me.phone) IS NOT DISTINCT FROM (v_name, v_phone) THEN RETURN; END IF;
  UPDATE public.volunteer_profiles SET full_name = v_name, phone = v_phone WHERE id = me.id;
  -- The number itself is not copied into the log.
  PERFORM public.volunteer__audit(me.id, 'details_saved', me.volunteer_code,
    CASE WHEN me.full_name <> v_name THEN jsonb_build_object('name', jsonb_build_array(me.full_name, v_name)) END);
END $$;
REVOKE ALL ON FUNCTION public.volunteer_save_details(text, text) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.volunteer_save_details(text, text) TO authenticated;

-- First visit = a profile here. Mr Chikoo admins come in as admins, everybody else as a volunteer.
-- Someone who already has a profile is left as they are, so a deactivated person cannot come back in by signing in again.
CREATE OR REPLACE FUNCTION public.volunteer__let_in(p_auth uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE u record; v_code text; v_admin boolean;
BEGIN
  IF p_auth IS NULL OR EXISTS (SELECT 1 FROM public.volunteer_profiles WHERE auth_user_id = p_auth) THEN RETURN; END IF;
  SELECT lower(email) AS email, public.volunteer__clean(coalesce(raw_user_meta_data->>'full_name', raw_user_meta_data->>'name'), 60) AS name
    INTO u FROM auth.users WHERE id = p_auth;
  IF coalesce(u.email, '') = '' THEN RETURN; END IF;
  v_admin := public.volunteer__is_chikoo_admin(p_auth);
  INSERT INTO public.volunteer_profiles (auth_user_id, volunteer_code, full_name, email, role, via_chikoo_admin)
  VALUES (p_auth, public.volunteer__next_code(), coalesce(u.name, left(split_part(u.email, '@', 1), 60)), u.email,
          CASE WHEN v_admin THEN 'admin' ELSE 'volunteer' END, v_admin)
  ON CONFLICT DO NOTHING RETURNING volunteer_code INTO v_code;
  IF v_code IS NOT NULL THEN
    PERFORM public.volunteer__audit(NULL, CASE WHEN v_admin THEN 'admin_granted' ELSE 'volunteer_joined' END, v_code, NULL);
  END IF;
END $$;
REVOKE ALL ON FUNCTION public.volunteer__let_in(uuid) FROM PUBLIC, anon, authenticated, service_role;

-- Same as before, plus the person's own email and phone in "me". Replacing a function keeps its permissions.
CREATE OR REPLACE FUNCTION public.volunteer_dashboard() RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  me  public.volunteer_profiles;
  c   public.volunteer_campaigns := public.volunteer__campaign();
  v_today date := public.volunteer__day(now());
BEGIN
  PERFORM public.volunteer__let_in(auth.uid());
  me := public.volunteer__by_auth(auth.uid());
  RETURN jsonb_build_object(
    'me', jsonb_build_object('id', me.id, 'code', me.volunteer_code, 'name', me.full_name, 'avatar_url', me.avatar_url, 'role', me.role,
                             'email', me.email, 'phone', me.phone),
    'campaign', (SELECT jsonb_build_object('id', c.id, 'name', c.name, 'status', c.status, 'target_paise', c.target_amount_paise,
                        'raised_paise', t.raised_paise) FROM public.volunteer_campaign_totals t WHERE t.campaign_id = c.id),
    'today', jsonb_build_object('date', v_today, 'raised_paise', public.volunteer__raised_on(me.id, c.id, v_today),
             'target_paise', (SELECT target_amount_paise FROM public.volunteer_daily_targets
                               WHERE volunteer_id = me.id AND campaign_id = c.id AND target_date = v_today)),
    'totals', coalesce((SELECT jsonb_build_object('raised_paise', raised_paise, 'count', donation_count)
                          FROM public.volunteer_totals WHERE campaign_id = c.id AND volunteer_id = me.id),
                       '{"raised_paise": 0, "count": 0}'::jsonb),
    'achievements', (SELECT jsonb_agg(jsonb_build_object('code', y.code, 'title', y.title, 'unlocked', a.code IS NOT NULL) ORDER BY y.sort)
                       FROM public.volunteer_achievement_types y
                       LEFT JOIN public.volunteer_achievements a ON a.code = y.code AND a.volunteer_id = me.id),
    'unread', (SELECT count(*) FROM public.volunteer_notifications n
                WHERE (n.volunteer_id = me.id OR (n.volunteer_id IS NULL AND n.created_at >= me.created_at))
                  AND n.created_at > me.notifications_read_at));
END $$;
DROP FUNCTION IF EXISTS public.volunteer__let_chikoo_admin_in(uuid);
