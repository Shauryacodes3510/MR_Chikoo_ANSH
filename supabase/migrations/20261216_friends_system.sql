-- Friends system: requests, friendships, personal friend links, notifications and arena match history.
--
-- Privacy model (kids' app): no table here is readable across users. Everything another student can
-- see goes through SECURITY DEFINER RPCs that return a small, fixed set of fields:
--   * search_users: username, display name, avatar, level XP, and our relation to them
--   * get_friend_profile: full stats, matches and certificate, ONLY for an accepted friend (or yourself)
-- Writes also go only through RPCs (no INSERT/UPDATE/DELETE policies for clients).

-- ── tables ────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.friend_requests (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  from_user    uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  to_user      uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status       text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined', 'cancelled')),
  created_at   timestamptz NOT NULL DEFAULT now(),
  responded_at timestamptz,
  CHECK (from_user <> to_user)
);
CREATE UNIQUE INDEX IF NOT EXISTS friend_requests_one_pending
  ON public.friend_requests (from_user, to_user) WHERE status = 'pending';
CREATE INDEX IF NOT EXISTS friend_requests_to_idx ON public.friend_requests (to_user, status);

-- One row per pair, user_a < user_b.
CREATE TABLE IF NOT EXISTS public.friendships (
  user_a     uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  user_b     uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_a, user_b),
  CHECK (user_a < user_b)
);
CREATE INDEX IF NOT EXISTS friendships_b_idx ON public.friendships (user_b);

-- Personal friend link: https://<site>/app?friend=<code>
CREATE TABLE IF NOT EXISTS public.friend_links (
  user_id    uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  code       text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.notifications (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  kind       text NOT NULL CHECK (kind IN ('friend_request', 'friend_accepted', 'challenge')),
  actor_id   uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
  payload    jsonb NOT NULL DEFAULT '{}'::jsonb,
  read_at    timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS notifications_user_idx ON public.notifications (user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.arena_matches (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  mode          text NOT NULL CHECK (mode IN ('ai', 'friend')),
  result        text NOT NULL CHECK (result IN ('win', 'loss', 'draw')),
  my_score      integer NOT NULL DEFAULT 0,
  opponent_score integer NOT NULL DEFAULT 0,
  opponent_name text,
  opponent_id   uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  match_key     text,
  created_at    timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS arena_matches_once ON public.arena_matches (user_id, match_key) WHERE match_key IS NOT NULL;
CREATE INDEX IF NOT EXISTS arena_matches_user_idx ON public.arena_matches (user_id, created_at DESC);

ALTER TABLE public.friend_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.friendships     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.friend_links    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.arena_matches   ENABLE ROW LEVEL SECURITY;

-- Own rows only (needed for realtime on notifications).
DROP POLICY IF EXISTS notifications_select_own ON public.notifications;
CREATE POLICY notifications_select_own ON public.notifications FOR SELECT USING (user_id = auth.uid());
DROP POLICY IF EXISTS friend_requests_select_own ON public.friend_requests;
CREATE POLICY friend_requests_select_own ON public.friend_requests FOR SELECT
  USING (from_user = auth.uid() OR to_user = auth.uid());
DROP POLICY IF EXISTS arena_matches_select_own ON public.arena_matches;
CREATE POLICY arena_matches_select_own ON public.arena_matches FOR SELECT USING (user_id = auth.uid());

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
EXCEPTION WHEN duplicate_object OR undefined_object THEN NULL;
END $$;

-- ── helpers ───────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.are_friends(p_a uuid, p_b uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.friendships
    WHERE user_a = LEAST(p_a, p_b) AND user_b = GREATEST(p_a, p_b)
  );
$$;

CREATE OR REPLACE FUNCTION public.friend_card(p_user uuid)
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT jsonb_build_object(
    'id', p.id,
    'username', p.username,
    'display_name', COALESCE(NULLIF(p.display_name, ''), p.username),
    'avatar_id', p.avatar_id,
    'avatar_url', p.avatar_url,
    'xp', GREATEST(COALESCE(p.xp, 0), COALESCE(array_length(p.completed_lessons, 1), 0) * 100),
    'streak', COALESCE(p.streak, 0)
  )
  FROM public.profiles p WHERE p.id = p_user;
$$;

CREATE OR REPLACE FUNCTION public.relation_to(p_me uuid, p_other uuid)
RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT CASE
    WHEN p_me = p_other THEN 'self'
    WHEN public.are_friends(p_me, p_other) THEN 'friend'
    WHEN EXISTS (SELECT 1 FROM public.friend_requests WHERE from_user = p_me AND to_user = p_other AND status = 'pending') THEN 'outgoing'
    WHEN EXISTS (SELECT 1 FROM public.friend_requests WHERE from_user = p_other AND to_user = p_me AND status = 'pending') THEN 'incoming'
    ELSE 'none'
  END;
$$;

CREATE OR REPLACE FUNCTION public.make_friends(p_a uuid, p_b uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.friendships (user_a, user_b) VALUES (LEAST(p_a, p_b), GREATEST(p_a, p_b))
  ON CONFLICT DO NOTHING;
  UPDATE public.friend_requests SET status = 'accepted', responded_at = now()
  WHERE status = 'pending' AND ((from_user = p_a AND to_user = p_b) OR (from_user = p_b AND to_user = p_a));
END $$;

-- ── search ────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.search_users(p_query text)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_me uuid := auth.uid();
  v_q  text := lower(trim(COALESCE(p_query, '')));
BEGIN
  IF v_me IS NULL THEN RAISE EXCEPTION 'not_signed_in' USING errcode = '28000'; END IF;
  v_q := regexp_replace(v_q, '^@', '');
  IF length(v_q) < 2 THEN RETURN '[]'::jsonb; END IF;
  RETURN COALESCE((
    SELECT jsonb_agg(public.friend_card(p.id) || jsonb_build_object('relation', public.relation_to(v_me, p.id)))
    FROM (
      SELECT p.id FROM public.profiles p
      WHERE p.id <> v_me
        AND (lower(p.username) LIKE v_q || '%' OR lower(COALESCE(p.display_name, '')) LIKE v_q || '%')
      ORDER BY (lower(p.username) = v_q) DESC, length(p.username), p.username
      LIMIT 20
    ) p
  ), '[]'::jsonb);
END $$;

-- ── requests ──────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.send_friend_request(p_to uuid)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_me  uuid := auth.uid();
  v_rel text;
BEGIN
  IF v_me IS NULL THEN RAISE EXCEPTION 'not_signed_in' USING errcode = '28000'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = p_to) THEN RAISE EXCEPTION 'user_not_found' USING errcode = '22023'; END IF;
  v_rel := public.relation_to(v_me, p_to);
  IF v_rel IN ('self', 'friend', 'outgoing') THEN RETURN v_rel; END IF;
  IF v_rel = 'incoming' THEN
    -- They already asked us: sending back means yes.
    PERFORM public.make_friends(v_me, p_to);
    INSERT INTO public.notifications (user_id, kind, actor_id) VALUES (p_to, 'friend_accepted', v_me);
    RETURN 'friend';
  END IF;
  -- Light spam guard: 30 new requests a day.
  IF (SELECT count(*) FROM public.friend_requests WHERE from_user = v_me AND created_at > now() - interval '1 day') >= 30 THEN
    RAISE EXCEPTION 'too_many_requests' USING errcode = '54000';
  END IF;
  INSERT INTO public.friend_requests (from_user, to_user) VALUES (v_me, p_to);
  INSERT INTO public.notifications (user_id, kind, actor_id) VALUES (p_to, 'friend_request', v_me);
  RETURN 'outgoing';
END $$;

CREATE OR REPLACE FUNCTION public.respond_friend_request(p_from uuid, p_accept boolean)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_me uuid := auth.uid();
BEGIN
  IF v_me IS NULL THEN RAISE EXCEPTION 'not_signed_in' USING errcode = '28000'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.friend_requests WHERE from_user = p_from AND to_user = v_me AND status = 'pending') THEN
    RETURN public.relation_to(v_me, p_from);
  END IF;
  IF p_accept THEN
    PERFORM public.make_friends(v_me, p_from);
    INSERT INTO public.notifications (user_id, kind, actor_id) VALUES (p_from, 'friend_accepted', v_me);
    RETURN 'friend';
  END IF;
  UPDATE public.friend_requests SET status = 'declined', responded_at = now()
  WHERE from_user = p_from AND to_user = v_me AND status = 'pending';
  RETURN 'none';
END $$;

CREATE OR REPLACE FUNCTION public.cancel_friend_request(p_to uuid)
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  UPDATE public.friend_requests SET status = 'cancelled', responded_at = now()
  WHERE from_user = auth.uid() AND to_user = p_to AND status = 'pending';
$$;

CREATE OR REPLACE FUNCTION public.remove_friend(p_user uuid)
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  DELETE FROM public.friendships
  WHERE user_a = LEAST(auth.uid(), p_user) AND user_b = GREATEST(auth.uid(), p_user);
$$;

-- ── friend link ───────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.get_my_friend_link()
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_me   uuid := auth.uid();
  v_code text;
BEGIN
  IF v_me IS NULL THEN RAISE EXCEPTION 'not_signed_in' USING errcode = '28000'; END IF;
  SELECT code INTO v_code FROM public.friend_links WHERE user_id = v_me;
  IF v_code IS NOT NULL THEN RETURN v_code; END IF;
  LOOP
    v_code := upper(substr(translate(md5(random()::text || clock_timestamp()::text || v_me::text), '01', ''), 1, 8));
    EXIT WHEN length(v_code) = 8 AND NOT EXISTS (SELECT 1 FROM public.friend_links WHERE code = v_code);
  END LOOP;
  INSERT INTO public.friend_links (user_id, code) VALUES (v_me, v_code);
  RETURN v_code;
END $$;

CREATE OR REPLACE FUNCTION public.get_friend_link_preview(p_code text)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE v_owner uuid;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'not_signed_in' USING errcode = '28000'; END IF;
  SELECT user_id INTO v_owner FROM public.friend_links WHERE code = upper(trim(p_code));
  IF v_owner IS NULL THEN RETURN NULL; END IF;
  RETURN public.friend_card(v_owner) || jsonb_build_object('relation', public.relation_to(auth.uid(), v_owner));
END $$;

-- Opening a friend link and tapping "Accept" makes both of you friends right away.
CREATE OR REPLACE FUNCTION public.accept_friend_link(p_code text)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_me    uuid := auth.uid();
  v_owner uuid;
BEGIN
  IF v_me IS NULL THEN RAISE EXCEPTION 'not_signed_in' USING errcode = '28000'; END IF;
  SELECT user_id INTO v_owner FROM public.friend_links WHERE code = upper(trim(p_code));
  IF v_owner IS NULL THEN RAISE EXCEPTION 'invalid_friend_link' USING errcode = '22023'; END IF;
  IF v_owner = v_me THEN RETURN 'self'; END IF;
  IF public.are_friends(v_me, v_owner) THEN RETURN 'friend'; END IF;
  PERFORM public.make_friends(v_me, v_owner);
  INSERT INTO public.notifications (user_id, kind, actor_id) VALUES (v_owner, 'friend_accepted', v_me);
  RETURN 'friend';
END $$;

-- ── lists ─────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.list_my_friends()
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE v_me uuid := auth.uid();
BEGIN
  IF v_me IS NULL THEN RAISE EXCEPTION 'not_signed_in' USING errcode = '28000'; END IF;
  RETURN jsonb_build_object(
    'friends', COALESCE((
      SELECT jsonb_agg(public.friend_card(o.id) || jsonb_build_object(
               'since', o.created_at,
               'last_active', (SELECT max(a.activity_date) FROM public.user_daily_activity a WHERE a.user_id = o.id),
               'weekly_xp', (SELECT COALESCE(p.weekly_xp, 0) FROM public.profiles p WHERE p.id = o.id))
             ORDER BY o.created_at DESC)
      FROM (
        SELECT CASE WHEN f.user_a = v_me THEN f.user_b ELSE f.user_a END AS id, f.created_at
        FROM public.friendships f WHERE f.user_a = v_me OR f.user_b = v_me
      ) o
    ), '[]'::jsonb),
    'incoming', COALESCE((
      SELECT jsonb_agg(public.friend_card(r.from_user) || jsonb_build_object('requested_at', r.created_at) ORDER BY r.created_at DESC)
      FROM public.friend_requests r WHERE r.to_user = v_me AND r.status = 'pending'
    ), '[]'::jsonb),
    'outgoing', COALESCE((
      SELECT jsonb_agg(public.friend_card(r.to_user) || jsonb_build_object('requested_at', r.created_at) ORDER BY r.created_at DESC)
      FROM public.friend_requests r WHERE r.from_user = v_me AND r.status = 'pending'
    ), '[]'::jsonb)
  );
END $$;

CREATE OR REPLACE FUNCTION public.list_my_notifications(p_limit integer DEFAULT 40)
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT COALESCE(jsonb_agg(jsonb_build_object(
    'id', n.id, 'kind', n.kind, 'payload', n.payload, 'read_at', n.read_at, 'created_at', n.created_at,
    'actor', public.friend_card(n.actor_id),
    'relation', CASE WHEN n.actor_id IS NULL THEN NULL ELSE public.relation_to(auth.uid(), n.actor_id) END
  ) ORDER BY n.created_at DESC), '[]'::jsonb)
  FROM (
    SELECT * FROM public.notifications WHERE user_id = auth.uid()
    ORDER BY created_at DESC LIMIT LEAST(GREATEST(COALESCE(p_limit, 40), 1), 100)
  ) n;
$$;

CREATE OR REPLACE FUNCTION public.mark_notifications_read()
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  UPDATE public.notifications SET read_at = now() WHERE user_id = auth.uid() AND read_at IS NULL;
$$;

-- ── challenge a friend (the duel itself runs on the existing ?battle=CODE link) ──

CREATE OR REPLACE FUNCTION public.send_challenge(p_to uuid, p_code text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_me uuid := auth.uid();
BEGIN
  IF v_me IS NULL THEN RAISE EXCEPTION 'not_signed_in' USING errcode = '28000'; END IF;
  IF NOT public.are_friends(v_me, p_to) THEN RAISE EXCEPTION 'not_friends' USING errcode = '42501'; END IF;
  IF p_code !~ '^[A-Z0-9]{4,8}$' THEN RAISE EXCEPTION 'invalid_code' USING errcode = '22023'; END IF;
  INSERT INTO public.notifications (user_id, kind, actor_id, payload)
  VALUES (p_to, 'challenge', v_me, jsonb_build_object('code', p_code));
END $$;

-- ── match history ─────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.record_arena_match(
  p_mode text, p_result text, p_my_score integer, p_opponent_score integer,
  p_opponent_name text, p_opponent_id uuid, p_match_key text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_me uuid := auth.uid();
BEGIN
  IF v_me IS NULL THEN RETURN; END IF;
  -- Rate guard: 60 matches a day.
  IF (SELECT count(*) FROM public.arena_matches WHERE user_id = v_me AND created_at > now() - interval '1 day') >= 60 THEN RETURN; END IF;
  INSERT INTO public.arena_matches (user_id, mode, result, my_score, opponent_score, opponent_name, opponent_id, match_key)
  VALUES (
    v_me, p_mode, p_result,
    LEAST(GREATEST(COALESCE(p_my_score, 0), 0), 100000),
    LEAST(GREATEST(COALESCE(p_opponent_score, 0), 0), 100000),
    left(p_opponent_name, 40),
    CASE WHEN p_opponent_id IS NOT NULL AND EXISTS (SELECT 1 FROM public.profiles WHERE id = p_opponent_id) THEN p_opponent_id END,
    left(p_match_key, 80)
  )
  ON CONFLICT DO NOTHING;
END $$;

-- ── friend profile ────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.get_friend_profile(p_user uuid)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_me    uuid := auth.uid();
  v_week  date := (date_trunc('week', (now() AT TIME ZONE 'Asia/Kolkata')))::date;
  v_p     public.profiles%ROWTYPE;
  v_cert  public.certificates%ROWTYPE;
BEGIN
  IF v_me IS NULL THEN RAISE EXCEPTION 'not_signed_in' USING errcode = '28000'; END IF;
  IF v_me <> p_user AND NOT public.are_friends(v_me, p_user) THEN
    RAISE EXCEPTION 'not_friends' USING errcode = '42501';
  END IF;
  SELECT * INTO v_p FROM public.profiles WHERE id = p_user;
  IF NOT FOUND THEN RETURN NULL; END IF;
  SELECT * INTO v_cert FROM public.certificates WHERE user_id = p_user;

  RETURN public.friend_card(p_user) || jsonb_build_object(
    'relation', public.relation_to(v_me, p_user),
    'joined_at', v_p.created_at,
    'space_title', to_jsonb(v_p) ->> 'space_title',
    'best_streak', COALESCE(v_p.best_streak, 0),
    'trophies', COALESCE(v_p.trophies, 0),
    'accuracy', COALESCE(v_p.accuracy, 0),
    'lessons', COALESCE(array_length(v_p.completed_lessons, 1), 0),
    'bookmarks', COALESCE(array_length(v_p.bookmarked_lessons, 1), 0),
    'chests', COALESCE(v_p.total_chests_claimed, 0),
    'weekly_xp', COALESCE(v_p.weekly_xp, 0),
    'week', (
      SELECT jsonb_build_object(
        'xp', COALESCE(sum(xp_earned), 0), 'lessons', COALESCE(sum(lessons_completed), 0),
        'battles_played', COALESCE(sum(battles_played), 0), 'battles_won', COALESCE(sum(battles_won), 0),
        'active_days', count(*) FILTER (WHERE xp_earned > 0 OR lessons_completed > 0 OR battles_played > 0))
      FROM public.user_daily_activity WHERE user_id = p_user AND activity_date >= v_week
    ),
    'all_time', (
      SELECT jsonb_build_object(
        'battles_played', COALESCE(sum(battles_played), 0), 'battles_won', COALESCE(sum(battles_won), 0),
        'active_days', count(*) FILTER (WHERE xp_earned > 0 OR lessons_completed > 0 OR battles_played > 0))
      FROM public.user_daily_activity WHERE user_id = p_user
    ),
    'matches', COALESCE((
      SELECT jsonb_agg(jsonb_build_object(
        'mode', m.mode, 'result', m.result, 'my_score', m.my_score, 'opponent_score', m.opponent_score,
        'opponent_name', m.opponent_name, 'created_at', m.created_at) ORDER BY m.created_at DESC)
      FROM (SELECT * FROM public.arena_matches WHERE user_id = p_user ORDER BY created_at DESC LIMIT 15) m
    ), '[]'::jsonb),
    'certificate', CASE
      WHEN v_cert.user_id IS NULL THEN jsonb_build_object('status', 'not_taken')
      WHEN NOT v_cert.paid THEN jsonb_build_object('status', 'taken', 'score_percent', v_cert.score_percent)
      ELSE jsonb_build_object(
        'status', 'unlocked',
        'holder_name', v_cert.holder_name,
        'holder_photo_url', v_cert.holder_photo_url,
        'score_percent', v_cert.score_percent,
        'cert_code', v_cert.cert_code,
        'issued_at', COALESCE(v_cert.paid_at, v_cert.created_at))
    END
  );
END $$;

-- ── grants ────────────────────────────────────────────────────────────────────

REVOKE ALL ON FUNCTION public.are_friends(uuid, uuid), public.friend_card(uuid), public.relation_to(uuid, uuid),
  public.make_friends(uuid, uuid) FROM PUBLIC, anon, authenticated;

-- Signed-in students only (Supabase gives anon EXECUTE on new functions by default).
REVOKE ALL ON FUNCTION
  public.search_users(text),
  public.send_friend_request(uuid),
  public.respond_friend_request(uuid, boolean),
  public.cancel_friend_request(uuid),
  public.remove_friend(uuid),
  public.get_my_friend_link(),
  public.get_friend_link_preview(text),
  public.accept_friend_link(text),
  public.list_my_friends(),
  public.list_my_notifications(integer),
  public.mark_notifications_read(),
  public.send_challenge(uuid, text),
  public.record_arena_match(text, text, integer, integer, text, uuid, text),
  public.get_friend_profile(uuid)
FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION
  public.search_users(text),
  public.send_friend_request(uuid),
  public.respond_friend_request(uuid, boolean),
  public.cancel_friend_request(uuid),
  public.remove_friend(uuid),
  public.get_my_friend_link(),
  public.get_friend_link_preview(text),
  public.accept_friend_link(text),
  public.list_my_friends(),
  public.list_my_notifications(integer),
  public.mark_notifications_read(),
  public.send_challenge(uuid, text),
  public.record_arena_match(text, text, integer, integer, text, uuid, text),
  public.get_friend_profile(uuid)
TO authenticated;
