-- Weekly Leaderboard Demo Users (50 competitors, 0-250 random XP, auto-reset every Monday 00:00 IST)
-- Ensures the weekly leaderboard is never empty after the Monday IST reset while ranking real users
-- naturally against demo competitors by weekly_xp.

CREATE TABLE IF NOT EXISTS public.leaderboard_demo_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slot_no smallint NOT NULL UNIQUE CHECK (slot_no BETWEEN 1 AND 50),
  username text NOT NULL,
  avatar_id text NOT NULL DEFAULT 'user',
  streak integer NOT NULL DEFAULT 1 CHECK (streak >= 0),
  weekly_xp integer NOT NULL DEFAULT 0 CHECK (weekly_xp BETWEEN 0 AND 250),
  weekly_xp_week date NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_leaderboard_demo_users_active_week_xp
  ON public.leaderboard_demo_users (weekly_xp_week, weekly_xp DESC)
  WHERE is_active = true;

ALTER TABLE public.leaderboard_demo_users ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow read active demo leaderboard users" ON public.leaderboard_demo_users;
CREATE POLICY "Allow read active demo leaderboard users"
  ON public.leaderboard_demo_users
  FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

GRANT SELECT ON public.leaderboard_demo_users TO anon, authenticated;

-- Seed 50 demo users for the current IST week (Monday start)
WITH current_ist AS (
  SELECT date_trunc('week', (now() AT TIME ZONE 'Asia/Kolkata')::timestamp)::date AS week_start
),
seed_rows(slot_no, username, avatar_id) AS (
  VALUES
    (1,  'Aarav_AI',      'rocket'),
    (2,  'DiyaSpark',     'brain'),
    (3,  'KabirBot',      'gamer'),
    (4,  'AnanyaCode',    'cat'),
    (5,  'VihaanX',       'shield'),
    (6,  'MyraLogic',     'rabbit'),
    (7,  'RohanQuest',    'dog'),
    (8,  'SaanviStar',    'bird'),
    (9,  'ArjunNova',     'rocket'),
    (10, 'IshaanBit',     'brain'),
    (11, 'KiaraByte',     'cat'),
    (12, 'AdityaMax',     'gamer'),
    (13, 'MeeraFlux',     'ghost'),
    (14, 'VivaanCore',    'shield'),
    (15, 'NavyaLoop',     'rabbit'),
    (16, 'ReyanshDev',    'user'),
    (17, 'ZoyaPixel',     'bird'),
    (18, 'AtharvNeo',     'rocket'),
    (19, 'PariMind',      'brain'),
    (20, 'KrishPulse',    'dog'),
    (21, 'TaraCloud',     'cat'),
    (22, 'DevanshPro',    'gamer'),
    (23, 'RiyaPrompt',    'rabbit'),
    (24, 'ShauryaAce',    'shield'),
    (25, 'NishaOrbit',    'bird'),
    (26, 'YashMatrix',    'user'),
    (27, 'AvniNeural',    'brain'),
    (28, 'PranavJet',     'rocket'),
    (29, 'KhushiBolt',    'cat'),
    (30, 'SiddharthIQ',   'gamer'),
    (31, 'IraVibe',       'ghost'),
    (32, 'KunalDash',     'dog'),
    (33, 'SanyaRay',      'rabbit'),
    (34, 'HarshGrid',     'shield'),
    (35, 'NehaVector',    'brain'),
    (36, 'OmkarEdge',     'rocket'),
    (37, 'AishaZen',      'bird'),
    (38, 'NikhilZoom',    'gamer'),
    (39, 'PoojaPrism',    'cat'),
    (40, 'TanviEcho',     'rabbit'),
    (41, 'ManavQuiz',     'user'),
    (42, 'KritiWave',     'ghost'),
    (43, 'VarunBeam',     'dog'),
    (44, 'SnehaLink',     'bird'),
    (45, 'LakshyaGo',     'shield'),
    (46, 'AditiMint',     'cat'),
    (47, 'RishabhSky',    'rocket'),
    (48, 'MahiCoder',     'brain'),
    (49, 'YuvrajWin',     'gamer'),
    (50, 'ChikooFan50',   'rabbit')
)
INSERT INTO public.leaderboard_demo_users (
  slot_no,
  username,
  avatar_id,
  streak,
  weekly_xp,
  weekly_xp_week,
  is_active
)
SELECT
  s.slot_no,
  s.username,
  s.avatar_id,
  1 + floor(random() * 14)::integer,
  floor(random() * 251)::integer,
  c.week_start,
  true
FROM seed_rows s
CROSS JOIN current_ist c
ON CONFLICT (slot_no) DO NOTHING;

-- Internal helper: rolls over all 50 demo users with fresh 0-250 random XP when a new IST Monday begins
CREATE OR REPLACE FUNCTION public.refresh_leaderboard_demo_users_if_needed()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_current_week date;
BEGIN
  v_current_week := date_trunc('week', (now() AT TIME ZONE 'Asia/Kolkata')::timestamp)::date;

  IF EXISTS (
    SELECT 1
    FROM public.leaderboard_demo_users
    WHERE is_active = true
      AND weekly_xp_week <> v_current_week
    LIMIT 1
  ) THEN
    PERFORM pg_advisory_xact_lock(hashtext('refresh_leaderboard_demo_users'));

    UPDATE public.leaderboard_demo_users
    SET
      weekly_xp = floor(random() * 251)::integer,
      streak = 1 + floor(random() * 14)::integer,
      weekly_xp_week = v_current_week,
      updated_at = now()
    WHERE is_active = true
      AND weekly_xp_week <> v_current_week;
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.refresh_leaderboard_demo_users_if_needed() FROM PUBLIC;

-- Replace/update get_weekly_leaderboard RPC to merge real users (with >0 XP this week) and 50 demo users
DROP FUNCTION IF EXISTS public.get_weekly_leaderboard(integer);

CREATE OR REPLACE FUNCTION public.get_weekly_leaderboard(p_limit integer DEFAULT 100)
RETURNS TABLE (
  r_user_id uuid,
  r_name text,
  r_weekly_xp integer,
  r_rank bigint,
  r_is_me boolean,
  r_avatar_id text,
  r_streak integer
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_current_week date;
  v_me uuid;
  v_limit integer;
BEGIN
  PERFORM public.refresh_leaderboard_demo_users_if_needed();

  v_current_week := date_trunc('week', (now() AT TIME ZONE 'Asia/Kolkata')::timestamp)::date;
  v_me := auth.uid();
  v_limit := LEAST(GREATEST(COALESCE(p_limit, 100), 1), 500);

  RETURN QUERY
  WITH combined AS (
    SELECT
      p.id AS user_id,
      CASE
        WHEN p.username IS NULL OR btrim(p.username) = '' OR position('@' IN p.username) > 0
          THEN 'Explorer'
        ELSE btrim(p.username)
      END AS display_name,
      COALESCE(p.weekly_xp, 0)::integer AS xp_val,
      (v_me IS NOT NULL AND p.id = v_me) AS is_me,
      COALESCE(NULLIF(btrim(p.avatar_id), ''), 'user') AS avatar_val,
      COALESCE(p.streak, 0)::integer AS streak_val
    FROM public.profiles p
    WHERE p.weekly_xp_week = v_current_week
      AND COALESCE(p.weekly_xp, 0) > 0

    UNION ALL

    SELECT
      d.id AS user_id,
      d.username AS display_name,
      d.weekly_xp::integer AS xp_val,
      false AS is_me,
      COALESCE(NULLIF(btrim(d.avatar_id), ''), 'user') AS avatar_val,
      d.streak::integer AS streak_val
    FROM public.leaderboard_demo_users d
    WHERE d.is_active = true
      AND d.weekly_xp_week = v_current_week
  ),
  ranked AS (
    SELECT
      c.user_id,
      c.display_name,
      c.xp_val,
      ROW_NUMBER() OVER (ORDER BY c.xp_val DESC, c.streak_val DESC, c.display_name ASC) AS rank_num,
      c.is_me,
      c.avatar_val,
      c.streak_val
    FROM combined c
  )
  SELECT
    r.user_id,
    r.display_name,
    r.xp_val,
    r.rank_num,
    r.is_me,
    r.avatar_val,
    r.streak_val
  FROM ranked r
  ORDER BY r.rank_num ASC
  LIMIT v_limit;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_weekly_leaderboard(integer) TO anon, authenticated;
