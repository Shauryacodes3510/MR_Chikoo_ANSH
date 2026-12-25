-- Mr.Chikoo Planner v1 (docs/CHIKOO_PLANNER.md). Safe to run twice.
--
-- Privacy model (kids' app): RLS is ON with NO policies on every planner table. Only the server
-- (service role, server_planner.ts) reads or writes them. Everything cascades when the account is deleted.

-- ── 1. payments: one table, more than one product ───────────────────────────
-- Old rows are the Rs 9 certificate. certificate_id was NOT NULL, so a planner order could not be stored.
ALTER TABLE public.payments ADD COLUMN IF NOT EXISTS product text NOT NULL DEFAULT 'certificate';
ALTER TABLE public.payments ALTER COLUMN certificate_id DROP NOT NULL;
ALTER TABLE public.payments DROP CONSTRAINT IF EXISTS payments_product_check;
ALTER TABLE public.payments ADD CONSTRAINT payments_product_check CHECK (
  (product = 'certificate' AND certificate_id IS NOT NULL) OR (product = 'planner' AND certificate_id IS NULL)
);

-- ── 2. tables ───────────────────────────────────────────────────────────────
-- One row per planner user. started_on begins the free 7 days and survives deleting a goal.
CREATE TABLE IF NOT EXISTS public.planner_users (
  user_id     uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  started_on  date NOT NULL,
  last_seen   date NOT NULL,
  board_style text NOT NULL DEFAULT 'chikoo',
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.planner_goals (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type       text NOT NULL CHECK (type IN ('startup', 'studies', 'content', 'fitness', 'money')),
  title      text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 60),
  level      text NOT NULL CHECK (level IN ('beginner', 'tried', 'doing')),
  minutes    int  NOT NULL CHECK (minutes IN (10, 20, 30, 60)),
  days       int[] NOT NULL CHECK (array_length(days, 1) BETWEEN 1 AND 7),  -- ISO: 1 = Monday ... 7 = Sunday
  tried      text NOT NULL DEFAULT '' CHECK (char_length(tried) <= 200),
  status     text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'done')),
  only_me    boolean NOT NULL DEFAULT false,
  photo_path text,                                                          -- private bucket planner-photos
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS planner_goals_user_idx ON public.planner_goals (user_id, status);

CREATE TABLE IF NOT EXISTS public.planner_steps (
  id       uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  goal_id  uuid NOT NULL REFERENCES public.planner_goals(id) ON DELETE CASCADE,
  position int  NOT NULL,
  key      text NOT NULL,
  title    text NOT NULL,
  UNIQUE (goal_id, position)
);

-- tasks = ordered PlannerTemplateTask[]: the queue this sub part's daily tasks are taken from.
CREATE TABLE IF NOT EXISTS public.planner_parts (
  id        uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  goal_id   uuid NOT NULL REFERENCES public.planner_goals(id) ON DELETE CASCADE,
  step_id   uuid NOT NULL REFERENCES public.planner_steps(id) ON DELETE CASCADE,
  position  int  NOT NULL,                                                  -- order inside the whole goal
  key       text NOT NULL,
  title     text NOT NULL,
  done_when text NOT NULL,
  month     date NOT NULL,                                                  -- first day of the planned month
  status    text NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'done')),
  tasks     jsonb NOT NULL DEFAULT '[]'::jsonb,
  done_at   timestamptz,
  UNIQUE (goal_id, position)
);
CREATE INDEX IF NOT EXISTS planner_parts_step_idx ON public.planner_parts (step_id);

-- week_start = Monday of the day the task was FIRST planned for. Moving a task never changes it (ranking).
CREATE TABLE IF NOT EXISTS public.planner_tasks (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  goal_id      uuid NOT NULL REFERENCES public.planner_goals(id) ON DELETE CASCADE,
  part_id      uuid REFERENCES public.planner_parts(id) ON DELETE CASCADE,  -- NULL = rhythm task (roadmap finished)
  template_key text NOT NULL,
  day          date NOT NULL,
  week_start   date NOT NULL,
  title        text NOT NULL,
  how          jsonb NOT NULL DEFAULT '[]'::jsonb,
  minutes      int  NOT NULL CHECK (minutes BETWEEN 1 AND 60),
  small_title  text NOT NULL,
  is_small     boolean NOT NULL DEFAULT false,
  count_target int CHECK (count_target BETWEEN 2 AND 1000),
  count_done   int NOT NULL DEFAULT 0 CHECK (count_done >= 0),
  -- returned = missed and put back in the queue; the row stays so the week's planned count is honest
  status       text NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'done', 'returned')),
  moves        int NOT NULL DEFAULT 0,
  done_at      timestamptz,
  done_day     date,
  created_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS planner_tasks_user_day_idx ON public.planner_tasks (user_id, day);
CREATE INDEX IF NOT EXISTS planner_tasks_week_idx ON public.planner_tasks (week_start, user_id);
CREATE UNIQUE INDEX IF NOT EXISTS planner_tasks_one_open_idx
  ON public.planner_tasks (goal_id, template_key) WHERE status = 'todo';

-- One row per goal and planned stretch of up to 7 days.
CREATE TABLE IF NOT EXISTS public.planner_weeks (
  goal_id    uuid NOT NULL REFERENCES public.planner_goals(id) ON DELETE CASCADE,
  start_day  date NOT NULL,
  end_day    date NOT NULL,
  source     text NOT NULL DEFAULT 'template' CHECK (source IN ('template', 'ai')),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (goal_id, start_day)
);

CREATE TABLE IF NOT EXISTS public.planner_members (
  user_id      uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  joined_at    timestamptz NOT NULL DEFAULT now(),
  is_adult     boolean NOT NULL,
  parent_ok_at timestamptz,
  CHECK (is_adult OR parent_ok_at IS NOT NULL)
);

CREATE TABLE IF NOT EXISTS public.planner_cheers (
  from_user uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  to_user   uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  day       date NOT NULL,
  PRIMARY KEY (from_user, to_user, day),
  CHECK (from_user <> to_user)
);
CREATE INDEX IF NOT EXISTS planner_cheers_to_idx ON public.planner_cheers (to_user, day);

CREATE TABLE IF NOT EXISTS public.planner_reports (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id   uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  reported_user uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  reason        text NOT NULL CHECK (reason IN ('contact_info', 'rude', 'unsafe', 'other')),
  status        text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed')),
  created_at    timestamptz NOT NULL DEFAULT now(),
  UNIQUE (reporter_id, reported_user, reason)
);

CREATE TABLE IF NOT EXISTS public.planner_access (
  user_id    uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  payment_id uuid UNIQUE REFERENCES public.payments(id) ON DELETE SET NULL,
  paid_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.planner_ai_usage (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  day     date NOT NULL,
  kind    text NOT NULL CHECK (kind IN ('roadmap', 'week')),
  calls   int NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, day, kind)
);
CREATE INDEX IF NOT EXISTS planner_ai_usage_day_idx ON public.planner_ai_usage (day);

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['planner_users','planner_goals','planner_steps','planner_parts','planner_tasks','planner_weeks',
                           'planner_members','planner_cheers','planner_reports','planner_access','planner_ai_usage'] LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('REVOKE ALL ON public.%I FROM anon, authenticated', t);
    EXECUTE format('GRANT ALL ON public.%I TO service_role', t);
  END LOOP;
END $$;

-- Private photos: no storage policies, so only the server can read or write them.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('planner-photos', 'planner-photos', false, 1048576, ARRAY['image/jpeg'])
ON CONFLICT (id) DO UPDATE SET public = false;

-- ── 3. functions (service role only) ────────────────────────────────────────

-- Creates a goal with its whole roadmap in one transaction. p_steps:
--   [{key,title,parts:[{key,title,done_when,month,tasks:[...]}]}]
CREATE OR REPLACE FUNCTION public.planner_create_goal(p_user uuid, p_today date, p_goal jsonb, p_steps jsonb, p_max_active int)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_goal uuid; v_step uuid; s jsonb; q jsonb; i int := 0; n int := 0;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtextextended('planner:' || p_user::text, 0));
  IF (SELECT count(*) FROM planner_goals WHERE user_id = p_user AND status = 'active') >= p_max_active THEN
    RAISE EXCEPTION 'goal_limit' USING ERRCODE = 'P0001';
  END IF;
  INSERT INTO planner_users (user_id, started_on, last_seen) VALUES (p_user, p_today, p_today)
  ON CONFLICT (user_id) DO NOTHING;
  INSERT INTO planner_goals (user_id, type, title, level, minutes, days, tried, only_me)
  VALUES (p_user, p_goal->>'type', p_goal->>'title', p_goal->>'level', (p_goal->>'minutes')::int,
          ARRAY(SELECT jsonb_array_elements_text(p_goal->'days')::int), COALESCE(p_goal->>'tried', ''),
          COALESCE((p_goal->>'only_me')::boolean, false))
  RETURNING id INTO v_goal;
  FOR s IN SELECT * FROM jsonb_array_elements(p_steps) LOOP
    INSERT INTO planner_steps (goal_id, position, key, title) VALUES (v_goal, i, s->>'key', s->>'title') RETURNING id INTO v_step;
    i := i + 1;
    FOR q IN SELECT * FROM jsonb_array_elements(s->'parts') LOOP
      INSERT INTO planner_parts (goal_id, step_id, position, key, title, done_when, month, tasks)
      VALUES (v_goal, v_step, n, q->>'key', q->>'title', q->>'done_when', (q->>'month')::date, q->'tasks');
      n := n + 1;
    END LOOP;
  END LOOP;
  RETURN v_goal;
END $$;

-- Saves the next days. Two taps at once make ONE plan: goals already covered on p_start are skipped.
-- p_tasks: [{goal_id,part_id,template_key,day,week_start,title,how,minutes,small_title,is_small,count_target}]
CREATE OR REPLACE FUNCTION public.planner_save_week(p_user uuid, p_start date, p_end date, p_goals uuid[], p_tasks jsonb, p_source text)
RETURNS int LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_new uuid[]; v_count int;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtextextended('planner:' || p_user::text, 0));
  SELECT array_agg(g.id) INTO v_new FROM planner_goals g
   WHERE g.id = ANY (p_goals) AND g.user_id = p_user AND g.status = 'active'
     AND NOT EXISTS (SELECT 1 FROM planner_weeks w WHERE w.goal_id = g.id AND w.end_day >= p_start);
  IF v_new IS NULL THEN RETURN 0; END IF;
  INSERT INTO planner_weeks (goal_id, start_day, end_day, source) SELECT unnest(v_new), p_start, p_end, p_source;
  INSERT INTO planner_tasks (user_id, goal_id, part_id, template_key, day, week_start, title, how, minutes, small_title, is_small, count_target)
  SELECT p_user, (x->>'goal_id')::uuid, (x->>'part_id')::uuid, x->>'template_key', (x->>'day')::date, (x->>'week_start')::date,
         x->>'title', x->'how', (x->>'minutes')::int, x->>'small_title', COALESCE((x->>'is_small')::boolean, false), (x->>'count_target')::int
    FROM jsonb_array_elements(p_tasks) x
   WHERE (x->>'goal_id')::uuid = ANY (v_new)
  ON CONFLICT DO NOTHING;
  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END $$;

-- Takes one AI call if the person's month and the app's day still have room.
CREATE OR REPLACE FUNCTION public.planner_ai_reserve(p_user uuid, p_day date, p_kind text, p_month_cap int, p_day_cap int)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  PERFORM pg_advisory_xact_lock(hashtextextended('planner-ai', 0));
  IF COALESCE((SELECT sum(calls) FROM planner_ai_usage WHERE day = p_day), 0) >= p_day_cap THEN RETURN false; END IF;
  IF COALESCE((SELECT sum(calls) FROM planner_ai_usage WHERE user_id = p_user AND kind = p_kind
                AND day >= date_trunc('month', p_day)::date), 0) >= p_month_cap THEN RETURN false; END IF;
  INSERT INTO planner_ai_usage (user_id, day, kind, calls) VALUES (p_user, p_day, p_kind, 1)
  ON CONFLICT (user_id, day, kind) DO UPDATE SET calls = planner_ai_usage.calls + 1;
  RETURN true;
END $$;

-- Weekly ranking of real members only. Returns a fixed list of columns: never email, school, class or answers.
-- goal_type / goal_title come only from goals that are not "Only me". rank is NULL below 3 planned tasks.
CREATE OR REPLACE FUNCTION public.planner_group_list(p_week date)
RETURNS TABLE (user_id uuid, display_name text, avatar_id text, avatar_url text, streak int,
               goal_types text[], goal_title text, planned int, done int, rank int)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH wk AS (
    SELECT t.user_id, count(*)::int AS planned, (count(*) FILTER (WHERE t.status = 'done'))::int AS done
      FROM planner_tasks t WHERE t.week_start = p_week GROUP BY t.user_id
  ), base AS (
    SELECT m.user_id, COALESCE(NULLIF(p.display_name, ''), p.username, 'Student') AS display_name, p.avatar_id, p.avatar_url,
           -- profiles.streak keeps its old number after a missed day
           CASE WHEN p.last_streak_date >= (now() AT TIME ZONE 'Asia/Kolkata')::date - 1 THEN COALESCE(p.streak, 0) ELSE 0 END AS streak,
           COALESCE(w.planned, 0) AS planned, COALESCE(w.done, 0) AS done,
           ARRAY(SELECT g.type FROM planner_goals g WHERE g.user_id = m.user_id AND g.status = 'active' AND NOT g.only_me ORDER BY g.created_at) AS goal_types,
           (SELECT g.title FROM planner_goals g WHERE g.user_id = m.user_id AND g.status = 'active' AND NOT g.only_me ORDER BY g.created_at LIMIT 1) AS goal_title
      FROM planner_members m JOIN profiles p ON p.id = m.user_id LEFT JOIN wk w ON w.user_id = m.user_id
  )
  SELECT b.user_id, b.display_name, b.avatar_id, b.avatar_url, b.streak, b.goal_types, b.goal_title, b.planned, b.done,
         CASE WHEN b.planned >= 3 THEN
           (rank() OVER (PARTITION BY (b.planned >= 3) ORDER BY b.done::numeric / GREATEST(b.planned, 1) DESC, b.streak DESC))::int END
    FROM base b
   ORDER BY 10 NULLS LAST, b.streak DESC, b.display_name;
$$;

-- Unlocks the planner for a captured Rs 99 payment. Safe to run twice (verify + webhook).
CREATE OR REPLACE FUNCTION public.mark_planner_paid(p_order_id text, p_payment_id text, p_amount_paise int)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_pay public.payments; v_rows int;
BEGIN
  SELECT * INTO v_pay FROM payments WHERE gateway_order_id = p_order_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Order not found' USING ERRCODE = 'P0002'; END IF;
  IF v_pay.product <> 'planner' THEN RAISE EXCEPTION 'Wrong product' USING ERRCODE = '22023'; END IF;
  IF p_amount_paise IS DISTINCT FROM v_pay.amount_paise OR v_pay.amount_paise <> 9900 THEN
    RAISE EXCEPTION 'Amount mismatch' USING ERRCODE = '22023';
  END IF;
  IF COALESCE(p_payment_id, '') = '' THEN RAISE EXCEPTION 'Missing payment id' USING ERRCODE = '22023'; END IF;
  IF v_pay.status IN ('paid', 'refunded') THEN
    RETURN EXISTS (SELECT 1 FROM planner_access WHERE user_id = v_pay.user_id);
  END IF;

  UPDATE payments SET status = 'paid', gateway_payment_id = p_payment_id, paid_at = now(), failure_reason = NULL, updated_at = now()
   WHERE id = v_pay.id;
  INSERT INTO planner_access (user_id, payment_id) VALUES (v_pay.user_id, v_pay.id) ON CONFLICT (user_id) DO NOTHING;
  GET DIAGNOSTICS v_rows = ROW_COUNT;
  IF v_rows = 0 THEN
    UPDATE payments SET failure_reason = 'duplicate payment - refund needed' WHERE id = v_pay.id;
  END IF;
  RETURN true;
END $$;

DO $$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY[
    'planner_create_goal(uuid, date, jsonb, jsonb, int)', 'planner_save_week(uuid, date, date, uuid[], jsonb, text)',
    'planner_ai_reserve(uuid, date, text, int, int)', 'planner_group_list(date)', 'mark_planner_paid(text, text, int)'] LOOP
    EXECUTE 'REVOKE ALL ON FUNCTION public.' || f || ' FROM PUBLIC, anon, authenticated';
    EXECUTE 'GRANT EXECUTE ON FUNCTION public.' || f || ' TO service_role';
  END LOOP;
END $$;
