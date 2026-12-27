-- XP shown on Profile = XP the server really granted, and levels no longer eat the daily XP cap.
-- 1. complete_challenge: XP from levels (lesson_*) is outside the 1000/day cap. Everything else still
--    shares that cap, and the 5000/week cap covers all XP. Also returns xp_capped ('daily'/'weekly').
-- 2. user_daily_activity.xp_earned is filled by a trigger on reward_claims (the granted amount).
-- 3. record_user_daily_activity ignores the XP the client sends (old app versions still send it).
-- Edits the live definitions in place and stops if the expected text is not there exactly once.

DO $mig$
DECLARE
  v_def text;
  v_pairs text[][];
  i integer;
BEGIN
  v_def := pg_get_functiondef('public.complete_challenge(text,integer,integer,text,jsonb,integer)'::regprocedure);
  v_pairs := ARRAY[
    ['v_xp           integer := 0;',
     'v_xp           integer := 0;  v_xp_wanted integer := 0;'],
    ['FROM public.weekly_xp_for_claim(v_key, p_xp_reward) w;',
     'FROM public.weekly_xp_for_claim(v_key, p_xp_reward) w;  v_xp_wanted := COALESCE(v_xp, 0);'],
    ['FROM public.reward_claims WHERE user_id = v_uid AND created_at >= v_day_start;',
     'FROM public.reward_claims WHERE user_id = v_uid AND created_at >= v_day_start AND left(claim_key, 7) <> ''lesson_'';'],
    ['LEAST(v_xp, v_xp_daily_cap - v_xp_today, v_xp_weekly_cap - v_week_xp)',
     'LEAST(v_xp, CASE WHEN v_cat_prefix = ''lesson_'' THEN v_xp ELSE v_xp_daily_cap - v_xp_today END, v_xp_weekly_cap - v_week_xp)'],
    ['''weekly_xp_gained'', v_xp,',
     '''weekly_xp_gained'', v_xp, ''xp_capped'', CASE WHEN v_xp >= v_xp_wanted THEN NULL WHEN v_week_xp + v_xp >= v_xp_weekly_cap THEN ''weekly'' ELSE ''daily'' END,']
  ];
  FOR i IN 1 .. array_length(v_pairs, 1) LOOP
    IF (length(v_def) - length(replace(v_def, v_pairs[i][1], ''))) <> length(v_pairs[i][1]) THEN
      RAISE EXCEPTION 'complete_challenge: expected text % not found exactly once', i;
    END IF;
    v_def := replace(v_def, v_pairs[i][1], v_pairs[i][2]);
  END LOOP;
  EXECUTE v_def;

  v_def := pg_get_functiondef('public.record_user_daily_activity(integer,integer,integer,integer,integer,integer,integer,integer,date)'::regprocedure);
  IF (length(v_def) - length(replace(v_def, 'GREATEST(0, p_xp_delta)', ''))) <> length('GREATEST(0, p_xp_delta)') THEN
    RAISE EXCEPTION 'record_user_daily_activity: expected text not found exactly once';
  END IF;
  EXECUTE replace(v_def, 'GREATEST(0, p_xp_delta)', '0 /* XP comes from the reward_claims trigger */');
END $mig$;

CREATE OR REPLACE FUNCTION public.sync_activity_xp_from_claim()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  INSERT INTO public.user_daily_activity AS a (user_id, activity_date, xp_earned)
  VALUES (NEW.user_id, (NEW.created_at AT TIME ZONE 'Asia/Kolkata')::date, NEW.xp)
  ON CONFLICT (user_id, activity_date)
  DO UPDATE SET xp_earned = a.xp_earned + EXCLUDED.xp_earned, updated_at = now();
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.sync_activity_xp_from_claim() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_sync_activity_xp ON public.reward_claims;
CREATE TRIGGER trg_sync_activity_xp AFTER INSERT ON public.reward_claims
  FOR EACH ROW WHEN (NEW.xp > 0) EXECUTE FUNCTION public.sync_activity_xp_from_claim();
