-- Mr Chikoo Volunteers: shifts, voluntary location sharing, nearby volunteers, SOS and support contacts (docs/VOLUNTEERS.md).
-- Run after the other volunteer files. Running it again is safe. Nothing about donations is changed.
--
-- * Only the latest position of a person is kept, and it is deleted when sharing stops or the shift ends.
-- * Nobody but an admin can read positions. Volunteers get names and rounded distances from volunteer_nearby(),
--   and the position of one person they are allowed to see from volunteer_nearby_map().
-- * Distances use lat/lng and the haversine formula: with about 50 people PostGIS would add nothing.

-- ── 1. Tables ───────────────────────────────────────────────────────────────

-- is_adult: what the person said when starting a first shift. Only an admin can change it afterwards (by approving).
-- location_approved: an admin knows this person (and, under 18, has the guardian's permission).
ALTER TABLE public.volunteer_profiles
  ADD COLUMN IF NOT EXISTS is_adult          boolean,
  ADD COLUMN IF NOT EXISTS location_approved boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS nearby_alerts     boolean NOT NULL DEFAULT true;

CREATE TABLE IF NOT EXISTS public.volunteer_shifts (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  volunteer_id      uuid NOT NULL REFERENCES public.volunteer_profiles(id),
  campaign_id       uuid NOT NULL REFERENCES public.volunteer_campaigns(id),
  started_at        timestamptz NOT NULL DEFAULT now(),
  expires_at        timestamptz NOT NULL DEFAULT now() + interval '8 hours',
  ended_at          timestamptz,
  location_consent  boolean NOT NULL DEFAULT false,
  nearby_visibility boolean NOT NULL DEFAULT false,
  consent_timestamp timestamptz NOT NULL DEFAULT now(),
  status            text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'ended', 'expired')),
  CHECK (location_consent OR NOT nearby_visibility)
);
CREATE UNIQUE INDEX IF NOT EXISTS volunteer_shifts_one_active ON public.volunteer_shifts (volunteer_id) WHERE status = 'active';

CREATE TABLE IF NOT EXISTS public.volunteer_locations (
  volunteer_id    uuid PRIMARY KEY REFERENCES public.volunteer_profiles(id),
  shift_id        uuid NOT NULL REFERENCES public.volunteer_shifts(id),
  campaign_id     uuid NOT NULL REFERENCES public.volunteer_campaigns(id),
  lat             double precision NOT NULL CHECK (lat BETWEEN -90 AND 90),
  lng             double precision NOT NULL CHECK (lng BETWEEN -180 AND 180),
  accuracy_metres real NOT NULL CHECK (accuracy_metres >= 0),
  captured_at     timestamptz NOT NULL,
  updated_at      timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS volunteer_locations_place_idx ON public.volunteer_locations (campaign_id, lat, lng);

-- Who has been told that whom is near.
CREATE TABLE IF NOT EXISTS public.volunteer_proximity (
  viewer_id   uuid NOT NULL REFERENCES public.volunteer_profiles(id),
  other_id    uuid NOT NULL REFERENCES public.volunteer_profiles(id),
  inside      boolean NOT NULL DEFAULT true,
  notified_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (viewer_id, other_id)
);

CREATE TABLE IF NOT EXISTS public.volunteer_emergency_alerts (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  volunteer_id       uuid NOT NULL REFERENCES public.volunteer_profiles(id),
  campaign_id        uuid NOT NULL REFERENCES public.volunteer_campaigns(id),
  shift_id           uuid REFERENCES public.volunteer_shifts(id),
  client_key         uuid NOT NULL,                      -- one press = one key, so a retry is the same alert
  status             text NOT NULL DEFAULT 'sent' CHECK (status IN ('sent', 'acknowledged', 'in_progress', 'resolved', 'cancelled')),
  lat                double precision,
  lng                double precision,
  location_accuracy  real,
  location_timestamp timestamptz,
  created_at         timestamptz NOT NULL DEFAULT now(),
  acknowledged_by    uuid REFERENCES public.volunteer_profiles(id),
  acknowledged_at    timestamptz,
  resolved_at        timestamptz,
  cancelled_at       timestamptz,
  first_push_at      timestamptz,
  escalated_at       timestamptz,
  last_push_at       timestamptz,
  push_count         int NOT NULL DEFAULT 0,
  UNIQUE (volunteer_id, client_key)
);
CREATE UNIQUE INDEX IF NOT EXISTS volunteer_emergency_one_open
  ON public.volunteer_emergency_alerts (volunteer_id) WHERE status IN ('sent', 'acknowledged', 'in_progress');
CREATE INDEX IF NOT EXISTS volunteer_emergency_recent_idx ON public.volunteer_emergency_alerts (created_at DESC);

CREATE TABLE IF NOT EXISTS public.volunteer_emergency_events (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  alert_id   uuid NOT NULL REFERENCES public.volunteer_emergency_alerts(id),
  event_type text NOT NULL,
  actor_id   uuid REFERENCES public.volunteer_profiles(id),            -- NULL = the server
  detail     text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS volunteer_emergency_events_idx ON public.volunteer_emergency_events (alert_id, id);

CREATE TABLE IF NOT EXISTS public.volunteer_support_contacts (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name           text NOT NULL,
  designation    text NOT NULL,
  phone          text NOT NULL CHECK (phone ~ '^[0-9]{10}$'),
  avatar_url     text CHECK (avatar_url ~ '^https://'),
  availability   text,
  emergency_role text CHECK (emergency_role IN ('primary', 'backup')),
  priority       int NOT NULL DEFAULT 1000,
  is_active      boolean NOT NULL DEFAULT true,
  created_at     timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.volunteer_push_subscriptions (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id          uuid NOT NULL REFERENCES public.volunteer_profiles(id),
  endpoint          text NOT NULL UNIQUE,
  subscription_keys jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_backup         boolean NOT NULL DEFAULT false,      -- true = alerted only when nobody answers within 30 seconds
  created_at        timestamptz NOT NULL DEFAULT now(),
  last_used_at      timestamptz
);

-- Server-only values: the push keys, the scheduler's password and the address it calls.
CREATE TABLE IF NOT EXISTS public.volunteer_private_settings (key text PRIMARY KEY, value text NOT NULL);
INSERT INTO public.volunteer_private_settings (key, value) VALUES
  ('api_url', 'https://mrchikoo.com/api/volunteer'),
  ('cron_secret', replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''))
ON CONFLICT DO NOTHING;

-- ── 2. Helpers ──────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.volunteer__metres(a_lat float8, a_lng float8, b_lat float8, b_lng float8) RETURNS float8
LANGUAGE sql IMMUTABLE SET search_path = '' AS $$
  SELECT 12742000 * asin(least(1, sqrt(
    power(sin(radians(b_lat - a_lat) / 2), 2) + cos(radians(a_lat)) * cos(radians(b_lat)) * power(sin(radians(b_lng - a_lng) / 2), 2))))
$$;

CREATE OR REPLACE FUNCTION public.volunteer__short_name(p_name text) RETURNS text
LANGUAGE sql IMMUTABLE SET search_path = '' AS $$
  SELECT split_part(p_name, ' ', 1) || CASE WHEN p_name LIKE '% %' THEN ' ' || left(regexp_replace(p_name, '^.* ', ''), 1) || '.' ELSE '' END
$$;

CREATE OR REPLACE FUNCTION public.volunteer__i_am_admin() RETURNS boolean
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN RETURN (public.volunteer__by_auth(auth.uid())).role = 'admin';
EXCEPTION WHEN insufficient_privilege THEN RETURN false; END $$;

-- Under 18: no position at all without an admin's approval. Nearby: nobody without it, because anyone can join the app.
CREATE OR REPLACE FUNCTION public.volunteer__may_share(p public.volunteer_profiles) RETURNS boolean
LANGUAGE sql IMMUTABLE SET search_path = '' AS $$ SELECT (p).role = 'admin' OR (p).location_approved OR (p).is_adult IS TRUE $$;
CREATE OR REPLACE FUNCTION public.volunteer__may_meet(p public.volunteer_profiles) RETURNS boolean
LANGUAGE sql IMMUTABLE SET search_path = '' AS $$ SELECT (p).role = 'admin' OR (p).location_approved $$;

-- Ends shifts that are over and deletes positions that nobody may see any more.
CREATE OR REPLACE FUNCTION public.volunteer__expire_shifts() RETURNS void
LANGUAGE sql SECURITY DEFINER SET search_path = '' AS $$
  UPDATE public.volunteer_shifts SET status = 'expired', ended_at = expires_at WHERE status = 'active' AND expires_at <= now();
  DELETE FROM public.volunteer_locations l
   WHERE NOT EXISTS (SELECT 1 FROM public.volunteer_shifts s JOIN public.volunteer_campaigns c ON c.id = s.campaign_id
                      WHERE s.id = l.shift_id AND s.status = 'active' AND s.location_consent AND c.is_current AND c.status = 'active');
$$;

-- The running shift, or an empty row. A paused campaign has no running shifts.
CREATE OR REPLACE FUNCTION public.volunteer__shift(p_volunteer uuid) RETURNS public.volunteer_shifts
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT s.* FROM public.volunteer_shifts s JOIN public.volunteer_campaigns c ON c.id = s.campaign_id
   WHERE s.volunteer_id = p_volunteer AND s.status = 'active' AND s.expires_at > now() AND c.is_current AND c.status = 'active'
$$;

CREATE OR REPLACE FUNCTION public.volunteer__shift_json(me public.volunteer_profiles) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT jsonb_build_object('now', now(), 'adult', (me).is_adult, 'may_share', public.volunteer__may_share(me),
    'may_meet', public.volunteer__may_meet(me), 'alerts', (me).nearby_alerts,
    'shift', (SELECT jsonb_build_object('id', s.id, 'started_at', s.started_at, 'expires_at', s.expires_at,
                'location', s.location_consent AND public.volunteer__may_share(me), 'nearby', s.nearby_visibility)
                FROM public.volunteer__shift((me).id) s WHERE s.id IS NOT NULL))
$$;

-- Everybody this volunteer may see now, nearest first. Both sides need a running shift, consent, an approval and a
-- position from the last 90 seconds that is exact to 100 metres.
CREATE OR REPLACE FUNCTION public.volunteer__around(p_me uuid, p_radius int)
RETURNS TABLE (id uuid, name text, avatar_url text, metres float8, lat float8, lng float8, accuracy real, captured_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  WITH ok AS (
    SELECT p.id, p.full_name, p.avatar_url, l.* FROM public.volunteer_locations l
      JOIN public.volunteer_profiles p ON p.id = l.volunteer_id
      JOIN public.volunteer_shifts s ON s.id = l.shift_id
      JOIN public.volunteer_campaigns c ON c.id = s.campaign_id
     WHERE p.is_active AND public.volunteer__may_meet(p) AND s.status = 'active' AND s.expires_at > now() AND s.location_consent AND s.nearby_visibility
       AND c.is_current AND c.status = 'active' AND l.captured_at > now() - interval '90 seconds' AND l.accuracy_metres <= 100)
  SELECT * FROM (
    SELECT o.id, public.volunteer__short_name(o.full_name), o.avatar_url, public.volunteer__metres(m.lat, m.lng, o.lat, o.lng) AS metres,
           o.lat, o.lng, o.accuracy_metres, o.captured_at
      FROM ok m JOIN ok o ON o.campaign_id = m.campaign_id AND o.id <> m.id AND abs(o.lat - m.lat) < 0.01
     WHERE m.id = p_me) x
   WHERE x.metres <= least(p_radius, 460) ORDER BY x.metres
$$;

CREATE OR REPLACE FUNCTION public.volunteer__round_metres(p float8) RETURNS int
LANGUAGE sql IMMUTABLE SET search_path = '' AS $$
  SELECT CASE WHEN p < 100 THEN greatest(10, round(p / 10) * 10) ELSE least(400, round(p / 50) * 50) END::int
$$;

-- `state` tells the screen what is missing. The people are there only when it is 'ok'.
CREATE OR REPLACE FUNCTION public.volunteer__nearby_json(me public.volunteer_profiles) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  s public.volunteer_shifts := public.volunteer__shift((me).id);
  l public.volunteer_locations;
  v_state text;
BEGIN
  SELECT * INTO l FROM public.volunteer_locations WHERE volunteer_id = (me).id AND shift_id = s.id;
  v_state := CASE WHEN s.id IS NULL THEN 'no_shift' WHEN NOT s.location_consent OR NOT public.volunteer__may_share(me) THEN 'location_off'
                  WHEN NOT s.nearby_visibility THEN 'nearby_off' WHEN NOT public.volunteer__may_meet(me) THEN 'not_approved'
                  WHEN l.volunteer_id IS NULL OR l.captured_at <= now() - interval '90 seconds' THEN 'no_position'
                  WHEN l.accuracy_metres > 100 THEN 'weak_gps' ELSE 'ok' END;
  RETURN jsonb_build_object('state', v_state, 'people', CASE WHEN v_state <> 'ok' THEN '[]'::jsonb ELSE
    (SELECT coalesce(jsonb_agg(jsonb_build_object('id', a.id, 'name', a.name, 'avatar_url', a.avatar_url,
              'metres', public.volunteer__round_metres(a.metres)) ORDER BY a.metres), '[]'::jsonb) FROM public.volunteer__around((me).id, 400) a) END);
END $$;

CREATE OR REPLACE FUNCTION public.volunteer__sos_event(p_alert uuid, p_type text, p_actor uuid, p_detail text DEFAULT NULL) RETURNS void
LANGUAGE sql SECURITY DEFINER SET search_path = '' AS $$
  INSERT INTO public.volunteer_emergency_events (alert_id, event_type, actor_id, detail) VALUES (p_alert, p_type, p_actor, p_detail)
$$;

-- What the person who pressed SOS sees.
CREATE OR REPLACE FUNCTION public.volunteer__sos_json(a public.volunteer_emergency_alerts) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT jsonb_build_object('id', (a).id, 'status', (a).status, 'created_at', (a).created_at, 'now', now(),
    'acknowledged_at', (a).acknowledged_at, 'admin', (SELECT full_name FROM public.volunteer_profiles WHERE id = (a).acknowledged_by),
    'location_at', (a).location_timestamp)
$$;

-- A stopped account stops being visible at once.
CREATE OR REPLACE FUNCTION public.volunteer__deactivated() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  UPDATE public.volunteer_shifts SET status = 'ended', ended_at = now() WHERE volunteer_id = NEW.id AND status = 'active';
  DELETE FROM public.volunteer_locations WHERE volunteer_id = NEW.id;
  DELETE FROM public.volunteer_push_subscriptions WHERE admin_id = NEW.id;
  RETURN NULL;
END $$;
DROP TRIGGER IF EXISTS volunteer_profiles_deactivated ON public.volunteer_profiles;
CREATE TRIGGER volunteer_profiles_deactivated AFTER UPDATE OF is_active ON public.volunteer_profiles
  FOR EACH ROW WHEN (OLD.is_active AND NOT NEW.is_active) EXECUTE FUNCTION public.volunteer__deactivated();

-- ── 3. Shift and position (browser, identity = auth.uid()) ──────────────────

CREATE OR REPLACE FUNCTION public.volunteer_shift() RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE me public.volunteer_profiles := public.volunteer__by_auth(auth.uid());
BEGIN PERFORM public.volunteer__expire_shifts(); RETURN public.volunteer__shift_json(me); END $$;

CREATE OR REPLACE FUNCTION public.volunteer_shift_start(p_adult boolean, p_location boolean, p_nearby boolean) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  me public.volunteer_profiles := public.volunteer__by_auth(auth.uid());
  c  public.volunteer_campaigns := public.volunteer__campaign();
BEGIN
  IF c.status <> 'active' THEN RAISE EXCEPTION 'campaign_paused'; END IF;
  PERFORM public.volunteer__expire_shifts();
  IF me.is_adult IS NULL THEN
    IF p_adult IS NULL THEN RAISE EXCEPTION 'age_needed'; END IF;
    UPDATE public.volunteer_profiles SET is_adult = p_adult WHERE id = me.id;
    me.is_adult := p_adult;
  END IF;
  p_location := coalesce(p_location, false) AND public.volunteer__may_share(me);
  INSERT INTO public.volunteer_shifts (volunteer_id, campaign_id, location_consent, nearby_visibility)
  VALUES (me.id, c.id, p_location, p_location AND coalesce(p_nearby, false)) ON CONFLICT DO NOTHING;
  RETURN public.volunteer__shift_json(me);
END $$;

CREATE OR REPLACE FUNCTION public.volunteer_shift_sharing(p_location boolean, p_nearby boolean) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE me public.volunteer_profiles := public.volunteer__by_auth(auth.uid());
BEGIN
  p_location := coalesce(p_location, false) AND public.volunteer__may_share(me);
  UPDATE public.volunteer_shifts SET location_consent = p_location, nearby_visibility = p_location AND coalesce(p_nearby, false), consent_timestamp = now()
   WHERE volunteer_id = me.id AND status = 'active';
  IF NOT p_location THEN DELETE FROM public.volunteer_locations WHERE volunteer_id = me.id; END IF;
  RETURN public.volunteer__shift_json(me);
END $$;

CREATE OR REPLACE FUNCTION public.volunteer_shift_end() RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE me public.volunteer_profiles := public.volunteer__by_auth(auth.uid());
BEGIN
  UPDATE public.volunteer_shifts SET status = 'ended', ended_at = now() WHERE volunteer_id = me.id AND status = 'active';
  DELETE FROM public.volunteer_locations WHERE volunteer_id = me.id;
  RETURN public.volunteer__shift_json(me);
END $$;

CREATE OR REPLACE FUNCTION public.volunteer_nearby_alerts(p_on boolean) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE me public.volunteer_profiles := public.volunteer__by_auth(auth.uid());
BEGIN
  me.nearby_alerts := coalesce(p_on, true);
  UPDATE public.volunteer_profiles SET nearby_alerts = me.nearby_alerts WHERE id = me.id;
  RETURN public.volunteer__shift_json(me);
END $$;

-- Signing out: no more position of this person, and no more emergency alerts on this device.
CREATE OR REPLACE FUNCTION public.volunteer_sign_out(p_endpoint text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE me public.volunteer_profiles := public.volunteer__by_auth(auth.uid());
BEGIN
  PERFORM public.volunteer_shift_sharing(false, false);
  DELETE FROM public.volunteer_push_subscriptions WHERE admin_id = me.id AND endpoint = p_endpoint;
END $$;

-- Saves the caller's own position and answers with who is near, so one request does both.
-- p_age_ms: how old the phone's reading is. The time itself comes from the server.
CREATE OR REPLACE FUNCTION public.volunteer_location_save(p_lat float8, p_lng float8, p_accuracy float8, p_age_ms float8) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  me public.volunteer_profiles := public.volunteer__by_auth(auth.uid());
  s  public.volunteer_shifts := public.volunteer__shift(me.id);
  v_at timestamptz;
  v_new jsonb := '[]'::jsonb;
  v_first boolean;
  a record;
BEGIN
  IF s.id IS NULL OR NOT s.location_consent OR NOT public.volunteer__may_share(me) THEN RAISE EXCEPTION 'no_shift'; END IF;
  -- NOT (... BETWEEN ...) also refuses NaN
  IF p_lat IS NULL OR p_lng IS NULL OR p_accuracy IS NULL OR NOT (p_lat BETWEEN -90 AND 90) OR NOT (p_lng BETWEEN -180 AND 180)
     OR NOT (p_accuracy BETWEEN 0 AND 100000) OR NOT (coalesce(p_age_ms, 0) BETWEEN -60000 AND 600000) THEN RAISE EXCEPTION 'bad_request'; END IF;
  v_at := now() - greatest(coalesce(p_age_ms, 0), 0) * interval '1 millisecond';

  INSERT INTO public.volunteer_locations AS l (volunteer_id, shift_id, campaign_id, lat, lng, accuracy_metres, captured_at)
  VALUES (me.id, s.id, s.campaign_id, p_lat, p_lng, p_accuracy, v_at)
  ON CONFLICT (volunteer_id) DO UPDATE SET shift_id = excluded.shift_id, campaign_id = excluded.campaign_id, lat = excluded.lat, lng = excluded.lng,
     accuracy_metres = excluded.accuracy_metres, captured_at = excluded.captured_at, updated_at = now()
   WHERE l.captured_at < excluded.captured_at AND l.updated_at < now() - interval '3 seconds';
  UPDATE public.volunteer_emergency_alerts SET lat = p_lat, lng = p_lng, location_accuracy = p_accuracy, location_timestamp = v_at
   WHERE volunteer_id = me.id AND status IN ('sent', 'acknowledged', 'in_progress') AND (location_timestamp IS NULL OR location_timestamp < v_at);

  -- Leaving needs 460 m, so GPS drift at the edge does not make somebody "arrive" again and again.
  UPDATE public.volunteer_proximity x SET inside = false
   WHERE x.viewer_id = me.id AND x.inside AND NOT EXISTS (SELECT 1 FROM public.volunteer__around(me.id, 460) o WHERE o.id = x.other_id);
  IF me.nearby_alerts THEN
    FOR a IN SELECT * FROM public.volunteer__around(me.id, 400) LOOP
      INSERT INTO public.volunteer_proximity AS x (viewer_id, other_id) VALUES (me.id, a.id)
      ON CONFLICT (viewer_id, other_id) DO UPDATE SET inside = true,
        notified_at = CASE WHEN NOT x.inside AND x.notified_at < now() - interval '15 minutes' THEN now() ELSE x.notified_at END
      RETURNING notified_at = now() INTO v_first;
      IF v_first THEN v_new := v_new || jsonb_build_object('id', a.id, 'name', a.name, 'metres', public.volunteer__round_metres(a.metres)); END IF;
    END LOOP;
  END IF;
  RETURN jsonb_build_object('nearby', public.volunteer__nearby_json(me), 'arrived', v_new);
END $$;

CREATE OR REPLACE FUNCTION public.volunteer_nearby() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN RETURN public.volunteer__nearby_json(public.volunteer__by_auth(auth.uid())); END $$;

-- The position of ONE person who is near right now. Everything is checked again on every call.
CREATE OR REPLACE FUNCTION public.volunteer_nearby_map(p_volunteer uuid) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  me public.volunteer_profiles := public.volunteer__by_auth(auth.uid());
  a  record;
BEGIN
  SELECT * INTO a FROM public.volunteer__around(me.id, 400) x WHERE x.id = p_volunteer;
  IF a.id IS NULL THEN RAISE EXCEPTION 'not_nearby'; END IF;
  RETURN jsonb_build_object('now', now(), 'metres', public.volunteer__round_metres(a.metres),
    'person', jsonb_build_object('id', a.id, 'name', a.name, 'lat', a.lat, 'lng', a.lng, 'accuracy', a.accuracy, 'at', a.captured_at),
    'me', (SELECT jsonb_build_object('lat', lat, 'lng', lng, 'accuracy', accuracy_metres, 'at', captured_at) FROM public.volunteer_locations WHERE volunteer_id = me.id));
END $$;

-- ── 4. SOS (browser) ────────────────────────────────────────────────────────

-- Works without a shift, a phone number or a position. Pressing again while an alert is open returns that alert.
CREATE OR REPLACE FUNCTION public.volunteer_sos_start(p_client_key uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  me public.volunteer_profiles := public.volunteer__by_auth(auth.uid());
  a  public.volunteer_emergency_alerts;
  l  public.volunteer_locations;
BEGIN
  IF p_client_key IS NULL THEN RAISE EXCEPTION 'bad_request'; END IF;
  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('volunteer-sos:' || me.id, 0));
  SELECT * INTO a FROM public.volunteer_emergency_alerts
   WHERE volunteer_id = me.id AND (client_key = p_client_key OR status IN ('sent', 'acknowledged', 'in_progress')) ORDER BY created_at DESC LIMIT 1;
  IF a.id IS NULL THEN
    SELECT * INTO l FROM public.volunteer_locations WHERE volunteer_id = me.id;
    INSERT INTO public.volunteer_emergency_alerts (volunteer_id, campaign_id, shift_id, client_key, lat, lng, location_accuracy, location_timestamp)
    VALUES (me.id, (public.volunteer__campaign()).id, (public.volunteer__shift(me.id)).id, p_client_key, l.lat, l.lng, l.accuracy_metres, l.captured_at)
    RETURNING * INTO a;
    PERFORM public.volunteer__sos_event(a.id, 'created', me.id);
    PERFORM public.volunteer__audit(me.id, 'sos_created', me.volunteer_code, NULL);
  END IF;
  RETURN public.volunteer__sos_json(a);
END $$;

-- Without an id: the open alert, if there is one.
CREATE OR REPLACE FUNCTION public.volunteer_sos(p_alert uuid DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE me public.volunteer_profiles := public.volunteer__by_auth(auth.uid());
BEGIN
  RETURN (SELECT public.volunteer__sos_json(a) FROM public.volunteer_emergency_alerts a WHERE a.volunteer_id = me.id
           AND CASE WHEN p_alert IS NULL THEN a.status IN ('sent', 'acknowledged', 'in_progress') ELSE a.id = p_alert END LIMIT 1);
END $$;

CREATE OR REPLACE FUNCTION public.volunteer_sos_location(p_alert uuid, p_lat float8, p_lng float8, p_accuracy float8, p_age_ms float8) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  me public.volunteer_profiles := public.volunteer__by_auth(auth.uid());
  a  public.volunteer_emergency_alerts;
  v_at timestamptz := now() - least(greatest(coalesce(p_age_ms, 0), 0), 86400000) * interval '1 millisecond';
BEGIN
  IF p_lat IS NULL OR p_lng IS NULL OR NOT (p_lat BETWEEN -90 AND 90) OR NOT (p_lng BETWEEN -180 AND 180)
     OR NOT (coalesce(p_accuracy, 0) BETWEEN 0 AND 1000000) THEN RAISE EXCEPTION 'bad_request'; END IF;
  UPDATE public.volunteer_emergency_alerts SET lat = p_lat, lng = p_lng, location_accuracy = p_accuracy, location_timestamp = v_at
   WHERE id = p_alert AND volunteer_id = me.id AND status IN ('sent', 'acknowledged', 'in_progress') AND (location_timestamp IS NULL OR location_timestamp < v_at);
  SELECT * INTO a FROM public.volunteer_emergency_alerts WHERE id = p_alert AND volunteer_id = me.id;
  IF a.id IS NULL THEN RAISE EXCEPTION 'not_found'; END IF;
  RETURN public.volunteer__sos_json(a);
END $$;

CREATE OR REPLACE FUNCTION public.volunteer_sos_cancel(p_alert uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  me public.volunteer_profiles := public.volunteer__by_auth(auth.uid());
  a  public.volunteer_emergency_alerts;
BEGIN
  UPDATE public.volunteer_emergency_alerts SET status = 'cancelled', cancelled_at = now()
   WHERE id = p_alert AND volunteer_id = me.id AND status IN ('sent', 'acknowledged', 'in_progress');
  IF FOUND THEN PERFORM public.volunteer__sos_event(p_alert, 'cancelled', me.id); END IF;
  SELECT * INTO a FROM public.volunteer_emergency_alerts WHERE id = p_alert AND volunteer_id = me.id;
  IF a.id IS NULL THEN RAISE EXCEPTION 'not_found'; END IF;
  RETURN public.volunteer__sos_json(a);
END $$;

CREATE OR REPLACE FUNCTION public.volunteer_contacts() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE me public.volunteer_profiles := public.volunteer__by_auth(auth.uid());
BEGIN
  RETURN (SELECT coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'name', c.name, 'designation', c.designation, 'phone', c.phone,
            'avatar_url', c.avatar_url, 'availability', c.availability, 'role', c.emergency_role) ORDER BY c.priority, c.created_at, c.id), '[]'::jsonb)
            FROM public.volunteer_support_contacts c WHERE c.is_active);
END $$;

-- ── 5. Admin (browser, role checked here) ───────────────────────────────────

CREATE OR REPLACE FUNCTION public.volunteer_admin_sos() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE me public.volunteer_profiles := public.volunteer__admin_by_auth(auth.uid());
BEGIN
  RETURN jsonb_build_object('now', now(),
    'alerts', (SELECT coalesce(jsonb_agg(to_jsonb(r) ORDER BY r.open DESC, r.created_at DESC), '[]'::jsonb) FROM (
        SELECT a.id, a.status, a.status IN ('sent', 'acknowledged', 'in_progress') AS open, a.created_at, a.acknowledged_at, a.resolved_at, a.cancelled_at,
               a.lat, a.lng, a.location_accuracy AS accuracy, a.location_timestamp AS location_at, a.volunteer_id = me.id AS mine,
               p.full_name AS name, p.volunteer_code AS code, p.phone, k.full_name AS admin,
               (SELECT coalesce(jsonb_agg(jsonb_build_object('type', e.event_type, 'by', x.full_name, 'detail', e.detail, 'at', e.created_at) ORDER BY e.id), '[]'::jsonb)
                  FROM public.volunteer_emergency_events e LEFT JOIN public.volunteer_profiles x ON x.id = e.actor_id WHERE e.alert_id = a.id) AS events
          FROM public.volunteer_emergency_alerts a JOIN public.volunteer_profiles p ON p.id = a.volunteer_id
          LEFT JOIN public.volunteer_profiles k ON k.id = a.acknowledged_by
         ORDER BY (a.status IN ('sent', 'acknowledged', 'in_progress')) DESC, a.created_at DESC LIMIT 30) r),
    'devices', (SELECT jsonb_build_object('primary', count(*) FILTER (WHERE NOT d.is_backup), 'backup', count(*) FILTER (WHERE d.is_backup),
                  'mine', coalesce(jsonb_agg(jsonb_build_object('endpoint', d.endpoint, 'backup', d.is_backup)) FILTER (WHERE d.admin_id = me.id), '[]'::jsonb))
                  FROM public.volunteer_push_subscriptions d));
END $$;

CREATE OR REPLACE FUNCTION public.volunteer_admin_sos_set(p_alert uuid, p_status text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE me public.volunteer_profiles := public.volunteer__admin_by_auth(auth.uid());
BEGIN
  IF p_status NOT IN ('acknowledged', 'in_progress', 'resolved') THEN RAISE EXCEPTION 'bad_request'; END IF;
  UPDATE public.volunteer_emergency_alerts SET status = p_status, acknowledged_by = coalesce(acknowledged_by, me.id),
         acknowledged_at = coalesce(acknowledged_at, now()), resolved_at = CASE WHEN p_status = 'resolved' THEN now() END
   WHERE id = p_alert AND CASE p_status WHEN 'acknowledged' THEN status = 'sent' WHEN 'in_progress' THEN status IN ('sent', 'acknowledged')
                               ELSE status IN ('sent', 'acknowledged', 'in_progress') END;
  -- Another admin was quicker, or the volunteer cancelled.
  IF NOT FOUND THEN RAISE EXCEPTION 'alert_changed'; END IF;
  PERFORM public.volunteer__sos_event(p_alert, p_status, me.id);
  PERFORM public.volunteer__audit(me.id, 'sos_' || p_status, p_alert::text, NULL);
END $$;

-- Browsers may only register real push services, so the server can never be made to call another address.
CREATE OR REPLACE FUNCTION public.volunteer_admin_push_save(p_endpoint text, p_keys jsonb, p_backup boolean) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE me public.volunteer_profiles := public.volunteer__admin_by_auth(auth.uid());
BEGIN
  IF length(p_endpoint) > 1000 OR p_endpoint !~ '^https://([a-z0-9-]+\.)*(fcm\.googleapis\.com|push\.apple\.com|push\.services\.mozilla\.com|notify\.windows\.com)/' THEN
    RAISE EXCEPTION 'bad_request';
  END IF;
  INSERT INTO public.volunteer_push_subscriptions (admin_id, endpoint, subscription_keys, is_backup)
  VALUES (me.id, p_endpoint, coalesce(p_keys, '{}'::jsonb), coalesce(p_backup, false))
  ON CONFLICT (endpoint) DO UPDATE SET admin_id = excluded.admin_id, subscription_keys = excluded.subscription_keys, is_backup = excluded.is_backup;
END $$;

CREATE OR REPLACE FUNCTION public.volunteer_admin_push_remove(p_endpoint text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE me public.volunteer_profiles := public.volunteer__admin_by_auth(auth.uid());
BEGIN DELETE FROM public.volunteer_push_subscriptions WHERE admin_id = me.id AND endpoint = p_endpoint; END $$;

CREATE OR REPLACE FUNCTION public.volunteer_admin_map() RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  me public.volunteer_profiles := public.volunteer__admin_by_auth(auth.uid());
  c  public.volunteer_campaigns := public.volunteer__campaign();
  v_people jsonb;
BEGIN
  PERFORM public.volunteer__expire_shifts();
  SELECT coalesce(jsonb_agg(to_jsonb(r) ORDER BY r.sos DESC, r.name), '[]'::jsonb) INTO v_people FROM (
    SELECT p.id, p.volunteer_code AS code, p.full_name AS name, p.phone, s.started_at, s.id IS NOT NULL AS on_shift, coalesce(s.location_consent, false) AS sharing,
           coalesce(l.lat, a.lat) AS lat, coalesce(l.lng, a.lng) AS lng, coalesce(l.accuracy_metres, a.location_accuracy) AS accuracy,
           coalesce(l.captured_at, a.location_timestamp) AS at, a.id IS NOT NULL AS sos,
           public.volunteer__raised_on(p.id, c.id, public.volunteer__day(now())) AS today_paise
      FROM public.volunteer_profiles p
      LEFT JOIN public.volunteer_shifts s ON s.volunteer_id = p.id AND s.status = 'active' AND s.expires_at > now()
      LEFT JOIN public.volunteer_locations l ON l.volunteer_id = p.id
      LEFT JOIN public.volunteer_emergency_alerts a ON a.volunteer_id = p.id AND a.status IN ('sent', 'acknowledged', 'in_progress')
     WHERE p.is_active AND (s.id IS NOT NULL OR a.id IS NOT NULL)) r;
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
    UPDATE public.volunteer_shifts SET location_consent = false, nearby_visibility = false WHERE volunteer_id = v.id AND status = 'active';
    DELETE FROM public.volunteer_locations WHERE volunteer_id = v.id;
  END IF;
  PERFORM public.volunteer__audit(me.id, CASE WHEN p_on THEN 'location_approved' ELSE 'location_not_approved' END, v.volunteer_code,
    jsonb_build_object('under_18', v.is_adult IS FALSE));
END $$;

CREATE OR REPLACE FUNCTION public.volunteer_admin_contacts() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE me public.volunteer_profiles := public.volunteer__admin_by_auth(auth.uid());
BEGIN
  RETURN (SELECT coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'name', c.name, 'designation', c.designation, 'phone', c.phone, 'avatar_url', c.avatar_url,
            'availability', c.availability, 'role', c.emergency_role, 'active', c.is_active) ORDER BY c.priority, c.created_at, c.id), '[]'::jsonb)
            FROM public.volunteer_support_contacts c);
END $$;

-- p_id NULL = a new contact, at the end of the list.
CREATE OR REPLACE FUNCTION public.volunteer_admin_contact_save(p_id uuid, p_name text, p_designation text, p_phone text,
  p_avatar_url text, p_availability text, p_role text, p_active boolean) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  me      public.volunteer_profiles := public.volunteer__admin_by_auth(auth.uid());
  v_name  text := public.volunteer__clean(p_name, 60);
  v_job   text := public.volunteer__clean(p_designation, 60);
  v_phone text := public.volunteer__phone(p_phone);
  v_photo text := nullif(btrim(coalesce(p_avatar_url, '')), '');
  v_when  text := public.volunteer__clean(p_availability, 60);
BEGIN
  IF v_name IS NULL OR v_job IS NULL THEN RAISE EXCEPTION 'bad_name'; END IF;
  IF v_phone IS NULL THEN RAISE EXCEPTION 'phone_needed'; END IF;
  IF p_role NOT IN ('primary', 'backup') OR v_photo !~ '^https://' OR length(v_photo) > 500 THEN RAISE EXCEPTION 'bad_request'; END IF;
  IF p_id IS NULL THEN
    INSERT INTO public.volunteer_support_contacts (name, designation, phone, avatar_url, availability, emergency_role, is_active, priority)
    VALUES (v_name, v_job, v_phone, v_photo, v_when, p_role, coalesce(p_active, true), (SELECT coalesce(max(priority), 0) + 1 FROM public.volunteer_support_contacts));
  ELSE
    UPDATE public.volunteer_support_contacts SET name = v_name, designation = v_job, phone = v_phone, avatar_url = v_photo, availability = v_when,
           emergency_role = p_role, is_active = coalesce(p_active, true) WHERE id = p_id;
    IF NOT FOUND THEN RAISE EXCEPTION 'not_found'; END IF;
  END IF;
  PERFORM public.volunteer__audit(me.id, 'contact_saved', v_name, NULL);
END $$;

CREATE OR REPLACE FUNCTION public.volunteer_admin_contact_remove(p_id uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE me public.volunteer_profiles := public.volunteer__admin_by_auth(auth.uid()); v_name text;
BEGIN
  DELETE FROM public.volunteer_support_contacts WHERE id = p_id RETURNING name INTO v_name;
  IF v_name IS NULL THEN RAISE EXCEPTION 'not_found'; END IF;
  PERFORM public.volunteer__audit(me.id, 'contact_removed', v_name, NULL);
END $$;

CREATE OR REPLACE FUNCTION public.volunteer_admin_contacts_order(p_ids uuid[]) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE me public.volunteer_profiles := public.volunteer__admin_by_auth(auth.uid());
BEGIN
  UPDATE public.volunteer_support_contacts c SET priority = o.n FROM unnest(p_ids) WITH ORDINALITY o(id, n) WHERE c.id = o.id;
END $$;

-- ── 6. Emergency push and the scheduler (service_role and the database itself) ─

-- First push at once, the backup admins after 30 seconds without an answer, then everybody once a minute, ten times at most.
CREATE OR REPLACE FUNCTION public.volunteer__sos_due(a public.volunteer_emergency_alerts) RETURNS text
LANGUAGE sql STABLE SET search_path = '' AS $$
  SELECT CASE WHEN (a).status <> 'sent' OR (a).created_at < now() - interval '1 hour' THEN NULL
              WHEN (a).first_push_at IS NULL THEN 'first'
              WHEN (a).escalated_at IS NULL AND (a).created_at <= now() - interval '30 seconds' THEN 'backup'
              WHEN (a).escalated_at IS NOT NULL AND (a).last_push_at <= now() - interval '60 seconds' AND (a).push_count < 10 THEN 'repeat' END
$$;

-- What has to be sent now. Each step is handed out once, so two servers never send the same one.
CREATE OR REPLACE FUNCTION public.volunteer_srv_sos_claim() RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE a public.volunteer_emergency_alerts; v_step text; v_to jsonb; v_all jsonb := '[]'::jsonb;
BEGIN
  FOR a IN SELECT * FROM public.volunteer_emergency_alerts WHERE status = 'sent' ORDER BY created_at FOR UPDATE SKIP LOCKED LOOP
    v_step := public.volunteer__sos_due(a);
    CONTINUE WHEN v_step IS NULL;
    WITH d AS (SELECT s.id, s.endpoint, s.is_backup FROM public.volunteer_push_subscriptions s JOIN public.volunteer_profiles p ON p.id = s.admin_id
                WHERE p.is_active AND (public.volunteer__is_chikoo_admin(p.auth_user_id) OR (p.role = 'admin' AND NOT p.via_chikoo_admin))),
         chosen AS (SELECT * FROM d WHERE CASE v_step WHEN 'first' THEN NOT is_backup WHEN 'backup' THEN is_backup ELSE true END)
    SELECT coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'endpoint', x.endpoint)), '[]'::jsonb) INTO v_to
      FROM (SELECT * FROM chosen UNION SELECT * FROM d WHERE NOT EXISTS (SELECT 1 FROM chosen)) x;   -- nobody in that group: everybody
    UPDATE public.volunteer_emergency_alerts SET first_push_at = coalesce(first_push_at, now()), last_push_at = now(), push_count = push_count + 1,
           escalated_at = CASE WHEN v_step = 'backup' THEN now() ELSE escalated_at END WHERE id = a.id;
    PERFORM public.volunteer__sos_event(a.id, 'push_' || v_step, NULL, jsonb_array_length(v_to) || ' devices');
    v_all := v_all || v_to;
  END LOOP;
  RETURN v_all;
END $$;

-- The test alarm: only the caller's own device.
CREATE OR REPLACE FUNCTION public.volunteer_srv_push_test(p_admin_auth uuid, p_endpoint text) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE me public.volunteer_profiles := public.volunteer__admin_by_auth(p_admin_auth);
BEGIN
  RETURN (SELECT coalesce(jsonb_agg(jsonb_build_object('id', id, 'endpoint', endpoint)), '[]'::jsonb)
            FROM public.volunteer_push_subscriptions WHERE admin_id = me.id AND endpoint = p_endpoint);
END $$;

CREATE OR REPLACE FUNCTION public.volunteer_srv_push_done(p_ok uuid[], p_gone uuid[]) RETURNS void
LANGUAGE sql SECURITY DEFINER SET search_path = '' AS $$
  UPDATE public.volunteer_push_subscriptions SET last_used_at = now() WHERE id = ANY (p_ok);
  DELETE FROM public.volunteer_push_subscriptions WHERE id = ANY (p_gone);
$$;

-- Reads a server value. With p_value: stores it only if there is none yet, and returns the one that counts.
CREATE OR REPLACE FUNCTION public.volunteer_srv_setting(p_key text, p_value text DEFAULT NULL) RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF p_value IS NOT NULL THEN INSERT INTO public.volunteer_private_settings (key, value) VALUES (p_key, p_value) ON CONFLICT DO NOTHING; END IF;
  RETURN (SELECT value FROM public.volunteer_private_settings WHERE key = p_key);
END $$;

-- Every 10 seconds: ends old shifts, and wakes the server when an emergency push is due.
CREATE OR REPLACE FUNCTION public.volunteer__tick() RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.volunteer__expire_shifts();
  UPDATE public.volunteer_emergency_alerts SET lat = NULL, lng = NULL, location_accuracy = NULL
   WHERE lat IS NOT NULL AND coalesce(resolved_at, cancelled_at) < now() - interval '1 day';
  IF EXISTS (SELECT 1 FROM public.volunteer_emergency_alerts a WHERE a.status = 'sent' AND public.volunteer__sos_due(a) IS NOT NULL) THEN
    EXECUTE 'SELECT net.http_post(url := $1, body := ''{}''::jsonb, headers := $2, timeout_milliseconds := 8000)'
      USING public.volunteer_srv_setting('api_url') || '/sos/dispatch',
            jsonb_build_object('Content-Type', 'application/json', 'x-volunteer-cron', public.volunteer_srv_setting('cron_secret'));
  END IF;
  -- The scheduler writes a line for every run. One day of them is enough.
  IF extract(minute FROM now()) = 0 AND extract(second FROM now()) < 10 THEN
    EXECUTE 'DELETE FROM cron.job_run_details WHERE end_time < now() - interval ''1 day'' AND command LIKE ''%volunteer__tick%''';
  END IF;
END $$;

-- ── 7. Row level security, grants, realtime, schedule ───────────────────────

DO $$
DECLARE r record; t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['volunteer_shifts', 'volunteer_locations', 'volunteer_proximity', 'volunteer_emergency_alerts', 'volunteer_emergency_events',
      'volunteer_support_contacts', 'volunteer_push_subscriptions', 'volunteer_private_settings'] LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('REVOKE ALL ON public.%I FROM PUBLIC, anon, authenticated', t);
  END LOOP;
  FOR r IN SELECT p.oid::regprocedure AS f, p.proname AS n FROM pg_catalog.pg_proc p WHERE p.pronamespace = 'public'::regnamespace AND p.proname IN (
      'volunteer__metres', 'volunteer__short_name', 'volunteer__i_am_admin', 'volunteer__may_share', 'volunteer__may_meet', 'volunteer__expire_shifts',
      'volunteer__shift', 'volunteer__shift_json', 'volunteer__around', 'volunteer__round_metres', 'volunteer__nearby_json', 'volunteer__sos_event',
      'volunteer__sos_json', 'volunteer__deactivated', 'volunteer__sos_due', 'volunteer__tick',
      'volunteer_shift', 'volunteer_shift_start', 'volunteer_shift_sharing', 'volunteer_shift_end', 'volunteer_nearby_alerts', 'volunteer_sign_out',
      'volunteer_location_save', 'volunteer_nearby', 'volunteer_nearby_map', 'volunteer_sos_start', 'volunteer_sos', 'volunteer_sos_location',
      'volunteer_sos_cancel', 'volunteer_contacts', 'volunteer_admin_sos', 'volunteer_admin_sos_set', 'volunteer_admin_push_save', 'volunteer_admin_push_remove',
      'volunteer_admin_map', 'volunteer_admin_location_approve', 'volunteer_admin_contacts', 'volunteer_admin_contact_save', 'volunteer_admin_contact_remove',
      'volunteer_admin_contacts_order', 'volunteer_srv_sos_claim', 'volunteer_srv_push_test', 'volunteer_srv_push_done', 'volunteer_srv_setting') LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC, anon, authenticated, service_role', r.f);
    IF r.n LIKE 'volunteer\_srv\_%' THEN EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO service_role', r.f);
    ELSIF r.n NOT LIKE 'volunteer\_\_%' OR r.n = 'volunteer__i_am_admin' THEN EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO authenticated', r.f); END IF;
  END LOOP;
END $$;

-- Realtime sends only "something changed": never a position, a name or a number.
GRANT SELECT (id, volunteer_id, status) ON public.volunteer_emergency_alerts TO authenticated;
GRANT SELECT (volunteer_id, updated_at) ON public.volunteer_locations TO authenticated;
DROP POLICY IF EXISTS volunteer_emergency_read ON public.volunteer_emergency_alerts;
CREATE POLICY volunteer_emergency_read ON public.volunteer_emergency_alerts FOR SELECT TO authenticated
  USING (volunteer_id = (SELECT public.volunteer__my_id()) OR (SELECT public.volunteer__i_am_admin()));
DROP POLICY IF EXISTS volunteer_locations_admin ON public.volunteer_locations;
CREATE POLICY volunteer_locations_admin ON public.volunteer_locations FOR SELECT TO authenticated USING ((SELECT public.volunteer__i_am_admin()));

DO $$
DECLARE t text;
BEGIN
  IF EXISTS (SELECT 1 FROM pg_catalog.pg_publication WHERE pubname = 'supabase_realtime') THEN
    FOREACH t IN ARRAY ARRAY['volunteer_emergency_alerts', 'volunteer_locations'] LOOP
      IF NOT EXISTS (SELECT 1 FROM pg_catalog.pg_publication_tables WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = t) THEN
        EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I', t);
      END IF;
    END LOOP;
  END IF;
  -- Not in the local test database. Without it, open apps still move an alert forward (the volunteer's own screen asks the server).
  IF (SELECT count(*) FROM pg_catalog.pg_available_extensions WHERE name IN ('pg_cron', 'pg_net')) = 2 THEN
    CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;
    CREATE EXTENSION IF NOT EXISTS pg_cron;
    EXECUTE $q$ SELECT cron.schedule('volunteer-tick', '10 seconds', 'SELECT public.volunteer__tick()') $q$;
  END IF;
END $$;
