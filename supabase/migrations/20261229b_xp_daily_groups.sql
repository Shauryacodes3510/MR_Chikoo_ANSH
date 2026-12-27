-- Hard maximum of 1000 XP per day, split into three groups that add up to it:
--   levels (new lessons) 500, practice (replays, challenges, adventure, Study Hub) 200,
--   bonus (badges, quests, arena, streaks, unit mastery) 300.
-- Replaces the "levels are outside the daily cap" rule from 20261229. Weekly cap stays 5000.
CREATE OR REPLACE FUNCTION public.xp_group(p_key text) RETURNS text LANGUAGE sql IMMUTABLE SET search_path TO 'public' AS $$
  SELECT CASE WHEN p_key ~ '^lesson_' THEN 'levels'
              WHEN p_key ~ '^(practice|daily_challenge|challenge|adventure|studyhub)_' THEN 'practice'
              ELSE 'bonus' END $$;
CREATE OR REPLACE FUNCTION public.xp_group_daily_cap(p_key text) RETURNS integer LANGUAGE sql IMMUTABLE SET search_path TO 'public' AS $$
  SELECT CASE public.xp_group(p_key) WHEN 'levels' THEN 500 WHEN 'practice' THEN 200 ELSE 300 END $$;

DO $mig$
DECLARE v_def text; v_pairs text[][]; i integer;
BEGIN
  v_def := pg_get_functiondef('public.complete_challenge(text,integer,integer,text,jsonb,integer)'::regprocedure);
  v_pairs := ARRAY[
    ['v_xp_wanted integer := 0;', 'v_xp_wanted integer := 0;  v_group_today integer := 0;'],
    ['created_at >= v_day_start AND left(claim_key, 7) <> ''lesson_'';',
     'created_at >= v_day_start;  SELECT COALESCE(SUM(xp), 0) INTO v_group_today FROM public.reward_claims WHERE user_id = v_uid AND created_at >= v_day_start AND public.xp_group(claim_key) = public.xp_group(v_key);'],
    ['CASE WHEN v_cat_prefix = ''lesson_'' THEN v_xp ELSE v_xp_daily_cap - v_xp_today END',
     'v_xp_daily_cap - v_xp_today, public.xp_group_daily_cap(v_key) - v_group_today']
  ];
  FOR i IN 1 .. array_length(v_pairs, 1) LOOP
    IF (length(v_def) - length(replace(v_def, v_pairs[i][1], ''))) <> length(v_pairs[i][1]) THEN
      RAISE EXCEPTION 'complete_challenge: expected text % not found exactly once', i;
    END IF;
    v_def := replace(v_def, v_pairs[i][1], v_pairs[i][2]);
  END LOOP;
  EXECUTE v_def;
END $mig$;
