-- Mr Chikoo Volunteers: shifts without a time limit, and SOS without alerts (docs/VOLUNTEERS_SAFETY.md).
-- Run after 20270101_volunteer_safety.sql. Running it again is safe. Donations are not changed.
--
-- * A shift starts with "Start shift" and ends only with "End shift" or signing out. Closing the app does not end it: the position
--   goes on by itself when the app is opened again. A shift always shares the position with the admins.
-- * The shift is kept on the profile (share_location, sharing_since). The table volunteer_shifts stays, but nothing uses it any more.
-- * Still only the latest position, only from the open app. It is kept until the shift ends, so admins see where somebody was last.
-- * SOS shows the support contacts and sends nothing. The functions for alerts are removed; their tables stay.

ALTER TABLE public.volunteer_profiles
  ADD COLUMN IF NOT EXISTS share_location boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS share_nearby   boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS sharing_since  timestamptz;                  -- start of the shift
ALTER TABLE public.volunteer_locations ALTER COLUMN shift_id DROP NOT NULL;

-- ── Helpers ─────────────────────────────────────────────────────────────────

-- Deletes positions that nobody may see any more. A position never expires during a shift.
CREATE OR REPLACE FUNCTION public.volunteer__forget_positions() RETURNS void
LANGUAGE sql SECURITY DEFINER SET search_path = '' AS $$
  DELETE FROM public.volunteer_locations l
   WHERE NOT EXISTS (SELECT 1 FROM public.volunteer_profiles p JOIN public.volunteer_campaigns c ON c.id = l.campaign_id
                     WHERE p.id = l.volunteer_id AND p.is_active AND p.share_location AND c.is_current AND c.status = 'active');
$$;

CREATE OR REPLACE FUNCTION public.volunteer__sharing_json(me public.volunteer_profiles) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT jsonb_build_object('now', now(), 'adult', (me).is_adult, 'may_share', public.volunteer__may_share(me),
    'may_meet', public.volunteer__may_meet(me), 'alerts', (me).nearby_alerts,
    'on', (me).share_location AND public.volunteer__may_share(me), 'nearby', (me).share_nearby, 'since', (me).sharing_since,
    'paused', (public.volunteer__campaign()).status IS DISTINCT FROM 'active')
$$;

-- Everybody this volunteer may see now, nearest first. Both sides need consent, an approval and a
-- position exact to 250 metres. The other person may have closed the app or locked the phone up to 10 minutes ago.
CREATE OR REPLACE FUNCTION public.volunteer__around(p_me uuid, p_radius int)
RETURNS TABLE (id uuid, name text, avatar_url text, metres float8, lat float8, lng float8, accuracy real, captured_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  WITH ok AS (
    SELECT p.id, p.full_name, p.avatar_url, l.* FROM public.volunteer_locations l
      JOIN public.volunteer_profiles p ON p.id = l.volunteer_id
      JOIN public.volunteer_campaigns c ON c.id = l.campaign_id
     WHERE p.is_active AND p.share_location AND p.share_nearby AND public.volunteer__may_meet(p)
       AND c.is_current AND c.status = 'active' AND l.captured_at > now() - interval '10 minutes' AND l.accuracy_metres <= 250)
  SELECT * FROM (
    SELECT o.id, public.volunteer__short_name(o.full_name), o.avatar_url, public.volunteer__metres(m.lat, m.lng, o.lat, o.lng) AS metres,
           o.lat, o.lng, o.accuracy_metres, o.captured_at
      FROM ok m JOIN ok o ON o.campaign_id = m.campaign_id AND o.id <> m.id AND abs(o.lat - m.lat) < 0.01
     WHERE m.id = p_me AND m.captured_at > now() - interval '90 seconds') x
   WHERE x.metres <= least(p_radius, 460) ORDER BY x.metres
$$;

-- `state` tells the screen what is missing. The people are there only when it is 'ok'.
CREATE OR REPLACE FUNCTION public.volunteer__nearby_json(me public.volunteer_profiles) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  l public.volunteer_locations;
  v_state text;
BEGIN
  SELECT * INTO l FROM public.volunteer_locations WHERE volunteer_id = (me).id;
  v_state := CASE WHEN NOT (me).share_location OR NOT public.volunteer__may_share(me) THEN 'location_off'
                  WHEN NOT (me).share_nearby THEN 'nearby_off' WHEN NOT public.volunteer__may_meet(me) THEN 'not_approved'
                  WHEN l.volunteer_id IS NULL OR l.captured_at <= now() - interval '90 seconds' THEN 'no_position'
                  WHEN l.accuracy_metres > 250 THEN 'weak_gps' ELSE 'ok' END;
  RETURN jsonb_build_object('state', v_state, 'people', CASE WHEN v_state <> 'ok' THEN '[]'::jsonb ELSE
    (SELECT coalesce(jsonb_agg(jsonb_build_object('id', a.id, 'name', a.name, 'avatar_url', a.avatar_url,
              'metres', public.volunteer__round_metres(a.metres), 'at', a.captured_at) ORDER BY a.metres), '[]'::jsonb) FROM public.volunteer__around((me).id, 400) a) END);
END $$;

-- A stopped account stops being visible at once.
CREATE OR REPLACE FUNCTION public.volunteer__deactivated() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  DELETE FROM public.volunteer_locations WHERE volunteer_id = NEW.id;
  RETURN NULL;
END $$;

-- ── Shift and position (browser, identity = auth.uid()) ───────────────────

CREATE OR REPLACE FUNCTION public.volunteer_sharing() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN RETURN public.volunteer__sharing_json(public.volunteer__by_auth(auth.uid())); END $$;

-- p_location: true = start the shift or keep it, false = end it. p_adult counts only the first time. After that only an admin can change it, by approving.
CREATE OR REPLACE FUNCTION public.volunteer_sharing_set(p_adult boolean, p_location boolean, p_nearby boolean) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE me public.volunteer_profiles := public.volunteer__by_auth(auth.uid()); v_was boolean := me.share_location;
BEGIN
  IF me.is_adult IS NULL AND p_adult IS NULL AND p_location THEN RAISE EXCEPTION 'age_needed'; END IF;
  me.is_adult := coalesce(me.is_adult, p_adult);
  me.share_location := coalesce(p_location, false) AND public.volunteer__may_share(me);
  me.share_nearby := me.share_location AND coalesce(p_nearby, false);
  me.sharing_since := CASE WHEN me.share_location THEN CASE WHEN v_was THEN coalesce(me.sharing_since, now()) ELSE now() END END;
  UPDATE public.volunteer_profiles SET is_adult = me.is_adult, share_location = me.share_location, share_nearby = me.share_nearby,
         sharing_since = me.sharing_since WHERE id = me.id;
  IF NOT me.share_location THEN DELETE FROM public.volunteer_locations WHERE volunteer_id = me.id; END IF;
  RETURN public.volunteer__sharing_json(me);
END $$;

CREATE OR REPLACE FUNCTION public.volunteer_nearby_alerts(p_on boolean) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE me public.volunteer_profiles := public.volunteer__by_auth(auth.uid());
BEGIN
  me.nearby_alerts := coalesce(p_on, true);
  UPDATE public.volunteer_profiles SET nearby_alerts = me.nearby_alerts WHERE id = me.id;
  RETURN public.volunteer__sharing_json(me);
END $$;

-- Signing out ends the shift. (p_endpoint is not used any more.)
CREATE OR REPLACE FUNCTION public.volunteer_sign_out(p_endpoint text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE me public.volunteer_profiles := public.volunteer__by_auth(auth.uid());
BEGIN
  UPDATE public.volunteer_profiles SET share_location = false, share_nearby = false, sharing_since = NULL WHERE id = me.id;
  DELETE FROM public.volunteer_locations WHERE volunteer_id = me.id;
END $$;

-- Saves the caller's own position and answers with who is near, so one request does both.
-- p_age_ms: how old the phone's reading is. The time itself comes from the server.
CREATE OR REPLACE FUNCTION public.volunteer_location_save(p_lat float8, p_lng float8, p_accuracy float8, p_age_ms float8) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  me public.volunteer_profiles := public.volunteer__by_auth(auth.uid());
  c  public.volunteer_campaigns := public.volunteer__campaign();
  v_at timestamptz;
  v_new jsonb := '[]'::jsonb;
  v_first boolean;
  a record;
BEGIN
  IF NOT me.share_location OR NOT public.volunteer__may_share(me) OR c.status IS DISTINCT FROM 'active' THEN RAISE EXCEPTION 'sharing_off'; END IF;
  -- NOT (... BETWEEN ...) also refuses NaN
  IF p_lat IS NULL OR p_lng IS NULL OR p_accuracy IS NULL OR NOT (p_lat BETWEEN -90 AND 90) OR NOT (p_lng BETWEEN -180 AND 180)
     OR NOT (p_accuracy BETWEEN 0 AND 100000) OR NOT (coalesce(p_age_ms, 0) BETWEEN -60000 AND 600000) THEN RAISE EXCEPTION 'bad_request'; END IF;
  v_at := now() - greatest(coalesce(p_age_ms, 0), 0) * interval '1 millisecond';

  INSERT INTO public.volunteer_locations AS l (volunteer_id, campaign_id, lat, lng, accuracy_metres, captured_at)
  VALUES (me.id, c.id, p_lat, p_lng, p_accuracy, v_at)
  ON CONFLICT (volunteer_id) DO UPDATE SET campaign_id = excluded.campaign_id, lat = excluded.lat, lng = excluded.lng,
     accuracy_metres = excluded.accuracy_metres, captured_at = excluded.captured_at, updated_at = now()
   WHERE l.captured_at < excluded.captured_at AND l.updated_at < now() - interval '3 seconds';

  -- Leaving needs 460 m, so GPS drift at the edge does not make somebody "arrive" again and again.
  UPDATE public.volunteer_proximity x SET inside = false
   WHERE x.viewer_id = me.id AND x.inside AND NOT EXISTS (SELECT 1 FROM public.volunteer__around(me.id, 460) o WHERE o.id = x.other_id);
  IF me.nearby_alerts THEN
    FOR a IN SELECT * FROM public.volunteer__around(me.id, 400) x WHERE x.captured_at > now() - interval '90 seconds' LOOP
      INSERT INTO public.volunteer_proximity AS x (viewer_id, other_id) VALUES (me.id, a.id)
      ON CONFLICT (viewer_id, other_id) DO UPDATE SET inside = true,
        notified_at = CASE WHEN NOT x.inside AND x.notified_at < now() - interval '15 minutes' THEN now() ELSE x.notified_at END
      RETURNING notified_at = now() INTO v_first;
      IF v_first THEN v_new := v_new || jsonb_build_object('id', a.id, 'name', a.name, 'metres', public.volunteer__round_metres(a.metres)); END IF;
    END LOOP;
  END IF;
  RETURN jsonb_build_object('nearby', public.volunteer__nearby_json(me), 'arrived', v_new);
END $$;

-- ── Admin ───────────────────────────────────────────────────────────────────

-- Everybody on a shift, also with the app closed: then `at` says how old the last position is.
CREATE OR REPLACE FUNCTION public.volunteer_admin_map() RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  me public.volunteer_profiles := public.volunteer__admin_by_auth(auth.uid());
  c  public.volunteer_campaigns := public.volunteer__campaign();
  v_people jsonb;
BEGIN
  PERFORM public.volunteer__forget_positions();
  SELECT coalesce(jsonb_agg(to_jsonb(r) ORDER BY r.name), '[]'::jsonb) INTO v_people FROM (
    SELECT p.id, p.volunteer_code AS code, p.full_name AS name, p.phone, p.sharing_since AS since,
           l.lat, l.lng, l.accuracy_metres AS accuracy, l.captured_at AS at,
           public.volunteer__raised_on(p.id, c.id, public.volunteer__day(now())) AS today_paise
      FROM public.volunteer_profiles p LEFT JOIN public.volunteer_locations l ON l.volunteer_id = p.id
     WHERE p.is_active AND p.share_location AND public.volunteer__may_share(p)) r;
  RETURN jsonb_build_object('now', now(), 'people', v_people,
    'volunteers', (SELECT count(*) FROM public.volunteer_profiles WHERE is_active),
    'approvals', (SELECT coalesce(jsonb_agg(jsonb_build_object('id', p.id, 'code', p.volunteer_code, 'name', p.full_name, 'phone', p.phone,
                    'adult', p.is_adult, 'approved', p.location_approved) ORDER BY p.location_approved, p.full_name), '[]'::jsonb)
                    FROM public.volunteer_profiles p WHERE p.is_active AND p.role = 'volunteer' AND p.is_adult IS NOT NULL));
END $$;

CREATE OR REPLACE FUNCTION public.volunteer_admin_location_approve(p_volunteer uuid, p_on boolean) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE me public.volunteer_profiles := public.volunteer__admin_by_auth(auth.uid()); v public.volunteer_profiles;
BEGIN
  UPDATE public.volunteer_profiles SET location_approved = coalesce(p_on, false) WHERE id = p_volunteer RETURNING * INTO v;
  IF v.id IS NULL THEN RAISE EXCEPTION 'not_found'; END IF;
  IF NOT public.volunteer__may_share(v) THEN
    UPDATE public.volunteer_profiles SET share_location = false, share_nearby = false, sharing_since = NULL WHERE id = v.id;
    DELETE FROM public.volunteer_locations WHERE volunteer_id = v.id;
  END IF;
  PERFORM public.volunteer__audit(me.id, CASE WHEN p_on THEN 'location_approved' ELSE 'location_not_approved' END, v.volunteer_code,
    jsonb_build_object('under_18', v.is_adult IS FALSE));
END $$;

-- Every minute.
CREATE OR REPLACE FUNCTION public.volunteer__tick() RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.volunteer__forget_positions();
  UPDATE public.volunteer_emergency_alerts SET lat = NULL, lng = NULL, location_accuracy = NULL
   WHERE lat IS NOT NULL AND created_at < now() - interval '1 day';
  -- The scheduler writes a line for every run. One day of them is enough.
  IF extract(minute FROM now()) = 0 THEN
    EXECUTE 'DELETE FROM cron.job_run_details WHERE end_time < now() - interval ''1 day'' AND command LIKE ''%volunteer__tick%''';
  END IF;
END $$;

-- ── Grants, and what is not used any more ───────────────────────────────────

REVOKE ALL ON FUNCTION public.volunteer__forget_positions(), public.volunteer__sharing_json(public.volunteer_profiles),
  public.volunteer_sharing(), public.volunteer_sharing_set(boolean, boolean, boolean) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.volunteer_sharing(), public.volunteer_sharing_set(boolean, boolean, boolean) TO authenticated;

DROP FUNCTION IF EXISTS public.volunteer_shift(), public.volunteer_shift_start(boolean, boolean, boolean), public.volunteer_shift_sharing(boolean, boolean),
  public.volunteer_shift_end(), public.volunteer__shift_json(public.volunteer_profiles), public.volunteer__shift(uuid), public.volunteer__expire_shifts();

DROP FUNCTION IF EXISTS public.volunteer_sos_start(uuid), public.volunteer_sos(uuid), public.volunteer_sos_location(uuid, float8, float8, float8, float8),
  public.volunteer_sos_cancel(uuid), public.volunteer_admin_sos(), public.volunteer_admin_sos_set(uuid, text), public.volunteer_admin_push_save(text, jsonb, boolean),
  public.volunteer_admin_push_remove(text), public.volunteer_srv_sos_claim(), public.volunteer_srv_push_test(uuid, text), public.volunteer_srv_push_done(uuid[], uuid[]),
  public.volunteer_srv_setting(text, text), public.volunteer__sos_due(public.volunteer_emergency_alerts), public.volunteer__sos_json(public.volunteer_emergency_alerts),
  public.volunteer__sos_event(uuid, text, uuid, text);

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_catalog.pg_extension WHERE extname = 'pg_cron') THEN
    EXECUTE $q$ SELECT cron.schedule('volunteer-tick', '* * * * *', 'SELECT public.volunteer__tick()') $q$;
  END IF;
END $$;
