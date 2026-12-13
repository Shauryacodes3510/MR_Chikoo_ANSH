-- Friend duel rewards (claim key arena_duel_<matchId>): weekly XP comes from the client's value
-- (win 80, draw 40, loss 25), capped at 100, for the first 10 duel claims a day (IST).
-- AI race claims (arena_<timestamp>) keep the old rule: 20 XP for the first 3 a day.
-- Cookies stay governed by reward_catalog 'arena_' (max 200 a claim, 30 claims a day).
CREATE OR REPLACE FUNCTION public.weekly_xp_for_claim(p_key text, p_client_xp integer)
 RETURNS TABLE(r_xp integer, r_verified boolean)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_cx        integer := GREATEST(0, COALESCE(p_client_xp, 0));
  v_val       integer;
  v_uid       uuid := auth.uid();
  v_day_start timestamptz := date_trunc('day', now() AT TIME ZONE 'Asia/Kolkata') AT TIME ZONE 'Asia/Kolkata';
  v_n         integer;
  v_lesson    text;
  v_date      date;
  v_qid       text;
BEGIN
  IF p_key ~ '^lesson_' THEN
    SELECT l.xp_reward INTO v_val FROM public.lessons l WHERE l.id = substr(p_key, 8);
    RETURN QUERY SELECT GREATEST(COALESCE(v_val, 0), 0), true;

  ELSIF p_key ~ '^daily_challenge_' THEN
    SELECT d.xp_reward INTO v_val FROM public.daily_challenges d WHERE d.id::text = substr(p_key, 17);
    IF FOUND THEN
      RETURN QUERY SELECT LEAST(GREATEST(COALESCE(v_val, 0), 0), 500), true;
    ELSE
      RETURN QUERY SELECT LEAST(v_cx, 100), false;
    END IF;

  ELSIF p_key ~ '^adventure_' THEN
    RETURN QUERY SELECT LEAST(v_cx, 100), false;

  ELSIF p_key ~ '^challenge_' THEN
    RETURN QUERY SELECT LEAST(v_cx, 50), false;

  ELSIF p_key ~ '^chest_' THEN
    RETURN QUERY SELECT 0, true;

  ELSIF p_key ~ '^practice_.+_[0-9]{4}-[0-9]{2}-[0-9]{2}$' THEN
    BEGIN
      v_date := right(p_key, 10)::date;
    EXCEPTION WHEN others THEN
      v_date := NULL;
    END;
    IF v_date IS NULL
       OR v_date NOT IN ((now() AT TIME ZONE 'UTC')::date, (now() AT TIME ZONE 'Asia/Kolkata')::date) THEN
      RETURN QUERY SELECT 0, true;
    ELSE
      v_lesson := substr(p_key, 10, length(p_key) - 20);
      IF EXISTS (SELECT 1 FROM public.lessons l WHERE l.id = v_lesson) THEN
        RETURN QUERY SELECT 15, true;
      ELSE
        RETURN QUERY SELECT 15, false;
      END IF;
    END IF;

  ELSIF p_key ~ '^badge_' THEN
    RETURN QUERY SELECT 100, false;

  ELSIF p_key ~ '^streak_bonus_' THEN
    RETURN QUERY SELECT 5, false;

  ELSIF p_key ~ '^studyhub_.+_activity$' THEN
    RETURN QUERY SELECT 10, false;
  ELSIF p_key ~ '^studyhub_.+_chest$' THEN
    RETURN QUERY SELECT 30, false;

  ELSIF p_key ~ '^arena_duel_' THEN
    SELECT count(*) INTO v_n
      FROM public.reward_claims
     WHERE user_id = v_uid AND created_at >= v_day_start
       AND left(claim_key, 11) = 'arena_duel_' AND xp > 0;
    IF v_n >= 10 THEN
      RETURN QUERY SELECT 0, true;
    ELSE
      RETURN QUERY SELECT LEAST(v_cx, 100), false;
    END IF;

  ELSIF p_key ~ '^arena_' THEN
    SELECT count(*) INTO v_n
      FROM public.reward_claims
     WHERE user_id = v_uid AND created_at >= v_day_start
       AND left(claim_key, 6) = 'arena_' AND left(claim_key, 11) <> 'arena_duel_' AND xp > 0;
    IF v_n >= 3 THEN
      RETURN QUERY SELECT 0, true;
    ELSE
      RETURN QUERY SELECT 20, false;
    END IF;

  ELSIF p_key ~ '^unit_mastery_' THEN
    RETURN QUERY SELECT LEAST(v_cx, 200), false;

  ELSIF p_key ~ '^quest_(daily|weekly)_[a-z0-9_]+_[0-9]{4}-[0-9]{2}-[0-9]{2}$' THEN
    BEGIN
      v_date := right(p_key, 10)::date;
    EXCEPTION WHEN others THEN
      v_date := NULL;
    END;
    v_qid := substr(p_key, 7, length(p_key) - 17);
    IF v_date IS NULL
       OR (v_qid LIKE 'daily_%'  AND v_date <> (now() AT TIME ZONE 'Asia/Kolkata')::date)
       OR (v_qid LIKE 'weekly_%' AND v_date <> public.ist_week_start()) THEN
      RETURN QUERY SELECT 0, true;
    ELSE
      RETURN QUERY SELECT
        CASE v_qid
          WHEN 'daily_lesson_1'      THEN 15
          WHEN 'daily_lesson_3'      THEN 30
          WHEN 'daily_practice_1'    THEN 15
          WHEN 'daily_challenge_1'   THEN 15
          WHEN 'daily_xp_50'         THEN 20
          WHEN 'daily_all_done'      THEN 50
          WHEN 'weekly_streak_5'     THEN 100
          WHEN 'weekly_xp_500'       THEN 50
          WHEN 'weekly_lessons_10'   THEN 60
          WHEN 'weekly_practice_5'   THEN 50
          ELSE 0
        END, false;
    END IF;

  ELSE
    RETURN QUERY SELECT 0, true;
  END IF;
END $function$;
