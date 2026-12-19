-- Weekly leaderboard: real students show their own profile photo, demo competitors show an avatar icon.
-- Same ranking as 20261215_leaderboard_demo_users.sql, plus two columns:
--   r_avatar_url  real student's https profile photo (NULL for demo users / no photo)
--   r_is_demo     true for the 50 weekly demo competitors
-- The return type changes, so the function has to be dropped first.

DROP FUNCTION IF EXISTS public.get_weekly_leaderboard(integer);

CREATE OR REPLACE FUNCTION public.get_weekly_leaderboard(p_limit integer DEFAULT 100)
RETURNS TABLE (
  r_user_id uuid,
  r_name text,
  r_weekly_xp integer,
  r_rank bigint,
  r_is_me boolean,
  r_avatar_id text,
  r_streak integer,
  r_avatar_url text,
  r_is_demo boolean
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
      COALESCE(p.streak, 0)::integer AS streak_val,
      CASE WHEN p.avatar_url ILIKE 'https://%' THEN p.avatar_url ELSE NULL END AS photo_val,
      false AS demo_val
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
      d.streak::integer AS streak_val,
      NULL::text AS photo_val,
      true AS demo_val
    FROM public.leaderboard_demo_users d
    WHERE d.is_active = true
      AND d.weekly_xp_week = v_current_week
  ),
  ranked AS (
    SELECT
      c.*,
      ROW_NUMBER() OVER (ORDER BY c.xp_val DESC, c.streak_val DESC, c.display_name ASC) AS rank_num
    FROM combined c
  )
  SELECT
    r.user_id,
    r.display_name,
    r.xp_val,
    r.rank_num,
    r.is_me,
    r.avatar_val,
    r.streak_val,
    r.photo_val,
    r.demo_val
  FROM ranked r
  ORDER BY r.rank_num ASC
  LIMIT v_limit;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_weekly_leaderboard(integer) TO anon, authenticated;
