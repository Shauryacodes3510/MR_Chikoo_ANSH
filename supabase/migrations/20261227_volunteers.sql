-- Mr Chikoo Volunteers: fundraising module (docs/VOLUNTEERS.md). Safe to run twice.
--
-- Everything here is new and starts with volunteer_, so no existing table or function is touched.
--
-- Security model
--   * Money is stored as whole paise (bigint). Nothing is ever deleted from the ledger.
--   * Browsers can only SELECT a few tables (RLS below) and call the functions granted at the end.
--     No browser role has INSERT / UPDATE / DELETE on any table.
--   * Who the volunteer is always comes from auth.uid(), never from an argument.
--   * An online donation exists only through volunteer_credit_payment(), which only service_role can run.
--   * Totals are kept by one trigger on volunteer_donations, inside the same transaction as the donation.

-- ── 1. Tables ───────────────────────────────────────────────────────────────

CREATE SEQUENCE IF NOT EXISTS public.volunteer_code_seq;

CREATE TABLE IF NOT EXISTS public.volunteer_profiles (
  id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id          uuid UNIQUE REFERENCES auth.users(id) ON DELETE SET NULL,
  volunteer_code        text NOT NULL UNIQUE,
  full_name             text NOT NULL CHECK (char_length(full_name) BETWEEN 1 AND 60),
  email                 text NOT NULL,
  phone                 text CHECK (phone IS NULL OR phone ~ '^[0-9]{10}$'),
  avatar_url            text,
  role                  text NOT NULL DEFAULT 'volunteer' CHECK (role IN ('volunteer', 'admin')),
  is_active             boolean NOT NULL DEFAULT true,
  notifications_read_at timestamptz NOT NULL DEFAULT now(),
  created_at            timestamptz NOT NULL DEFAULT now()
);
-- true = came in because profiles.is_admin is set in Mr Chikoo. Taking that away takes this admin access away too.
ALTER TABLE public.volunteer_profiles ADD COLUMN IF NOT EXISTS via_chikoo_admin boolean NOT NULL DEFAULT false;
CREATE UNIQUE INDEX IF NOT EXISTS volunteer_profiles_email_idx ON public.volunteer_profiles (lower(email));

CREATE TABLE IF NOT EXISTS public.volunteer_campaigns (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name                text NOT NULL,
  beneficiaries       text NOT NULL DEFAULT '',
  target_amount_paise bigint NOT NULL CHECK (target_amount_paise > 0),
  currency            text NOT NULL DEFAULT 'INR' CHECK (currency = 'INR'),
  status              text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'ended')),
  is_current          boolean NOT NULL DEFAULT false,
  start_date          date NOT NULL DEFAULT (now() AT TIME ZONE 'Asia/Kolkata')::date,
  end_date            date,
  created_at          timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS volunteer_campaigns_one_current ON public.volunteer_campaigns (is_current) WHERE is_current;

-- Live totals. No donor data here: this is what every volunteer's phone listens to.
CREATE TABLE IF NOT EXISTS public.volunteer_campaign_totals (
  campaign_id    uuid PRIMARY KEY REFERENCES public.volunteer_campaigns(id),
  raised_paise   bigint NOT NULL DEFAULT 0,
  donation_count int    NOT NULL DEFAULT 0,
  updated_at     timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.volunteer_totals (
  campaign_id    uuid NOT NULL REFERENCES public.volunteer_campaigns(id),
  volunteer_id   uuid NOT NULL REFERENCES public.volunteer_profiles(id),
  raised_paise   bigint NOT NULL DEFAULT 0,
  donation_count int    NOT NULL DEFAULT 0,
  reached_at     timestamptz NOT NULL DEFAULT now(),   -- when the total last grew: earlier wins a tie
  PRIMARY KEY (campaign_id, volunteer_id)
);

CREATE TABLE IF NOT EXISTS public.volunteer_daily_targets (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  volunteer_id        uuid NOT NULL REFERENCES public.volunteer_profiles(id),
  campaign_id         uuid NOT NULL REFERENCES public.volunteer_campaigns(id),
  target_amount_paise bigint NOT NULL CHECK (target_amount_paise BETWEEN 100 AND 1000000000),
  target_date         date NOT NULL,
  created_at          timestamptz NOT NULL DEFAULT now(),
  updated_at          timestamptz NOT NULL DEFAULT now(),
  UNIQUE (volunteer_id, campaign_id, target_date)
);

CREATE TABLE IF NOT EXISTS public.volunteer_qr_codes (
  id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  volunteer_id          uuid NOT NULL REFERENCES public.volunteer_profiles(id),
  campaign_id           uuid NOT NULL REFERENCES public.volunteer_campaigns(id),
  razorpay_qr_id        text NOT NULL UNIQUE,
  qr_image_url          text NOT NULL,
  qr_type               text NOT NULL CHECK (qr_type IN ('open', 'fixed')),
  provider_status       text NOT NULL DEFAULT 'active' CHECK (provider_status IN ('active', 'closed')),
  created_at            timestamptz NOT NULL DEFAULT now()
);
-- One reusable open-amount QR per volunteer and campaign.
CREATE UNIQUE INDEX IF NOT EXISTS volunteer_qr_one_open
  ON public.volunteer_qr_codes (volunteer_id, campaign_id) WHERE qr_type = 'open' AND provider_status = 'active';

CREATE TABLE IF NOT EXISTS public.volunteer_donation_sessions (
  id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  volunteer_id          uuid NOT NULL REFERENCES public.volunteer_profiles(id),
  campaign_id           uuid NOT NULL REFERENCES public.volunteer_campaigns(id),
  qr_code_id            uuid REFERENCES public.volunteer_qr_codes(id),
  amount_mode           text NOT NULL CHECK (amount_mode IN ('open', 'fixed')),
  expected_amount_paise bigint CHECK (expected_amount_paise > 0),
  donor_name            text,
  donor_phone           text,
  client_key            uuid NOT NULL,                 -- one tap = one key, so a double tap is one session
  status                text NOT NULL DEFAULT 'creating'
                        CHECK (status IN ('creating', 'active', 'completed', 'cancelled', 'expired', 'failed')),
  created_at            timestamptz NOT NULL DEFAULT now(),
  expires_at            timestamptz,
  ended_at              timestamptz,
  completed_at          timestamptz,
  checked_at            timestamptz,
  CHECK ((amount_mode = 'fixed') = (expected_amount_paise IS NOT NULL)),
  UNIQUE (volunteer_id, client_key)
);
CREATE UNIQUE INDEX IF NOT EXISTS volunteer_sessions_one_open
  ON public.volunteer_donation_sessions (volunteer_id) WHERE amount_mode = 'open' AND status IN ('creating', 'active');
CREATE INDEX IF NOT EXISTS volunteer_sessions_qr_idx ON public.volunteer_donation_sessions (qr_code_id, created_at DESC);
CREATE INDEX IF NOT EXISTS volunteer_sessions_recent_idx ON public.volunteer_donation_sessions (volunteer_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.volunteer_cash_handovers (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  volunteer_id uuid NOT NULL REFERENCES public.volunteer_profiles(id),
  campaign_id  uuid NOT NULL REFERENCES public.volunteer_campaigns(id),
  amount_paise bigint NOT NULL CHECK (amount_paise > 0),
  verified_by  uuid NOT NULL REFERENCES public.volunteer_profiles(id),
  verified_at  timestamptz NOT NULL DEFAULT now(),
  status       text NOT NULL DEFAULT 'verified' CHECK (status IN ('verified')),
  CHECK (verified_by <> volunteer_id)
);

CREATE SEQUENCE IF NOT EXISTS public.volunteer_donation_seq START 1001;
CREATE TABLE IF NOT EXISTS public.volunteer_donations (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  donation_no         text NOT NULL UNIQUE DEFAULT ('MCD-' || nextval('public.volunteer_donation_seq')),
  volunteer_id        uuid NOT NULL REFERENCES public.volunteer_profiles(id),
  campaign_id         uuid NOT NULL REFERENCES public.volunteer_campaigns(id),
  session_id          uuid REFERENCES public.volunteer_donation_sessions(id),
  donor_name          text,
  donor_phone         text,
  actual_amount_paise bigint NOT NULL CHECK (actual_amount_paise > 0),
  refunded_paise      bigint NOT NULL DEFAULT 0 CHECK (refunded_paise >= 0),
  fee_paise           bigint NOT NULL DEFAULT 0,       -- gateway fee, GST included
  tax_paise           bigint NOT NULL DEFAULT 0,       -- the GST part of the fee
  payment_method      text NOT NULL CHECK (payment_method IN ('upi', 'cash')),
  payment_status      text NOT NULL CHECK (payment_status IN ('recorded', 'verified', 'rejected', 'partially_refunded', 'refunded')),
  razorpay_payment_id text UNIQUE,
  razorpay_qr_id      text,
  handover_id         uuid REFERENCES public.volunteer_cash_handovers(id),
  client_key          uuid,
  reject_reason       text,
  received_at         timestamptz NOT NULL,
  verified_at         timestamptz,
  created_at          timestamptz NOT NULL DEFAULT now(),
  CHECK (refunded_paise <= actual_amount_paise),
  CHECK (payment_method <> 'upi' OR razorpay_payment_id IS NOT NULL),
  UNIQUE (volunteer_id, client_key)
);
CREATE INDEX IF NOT EXISTS volunteer_donations_mine_idx ON public.volunteer_donations (volunteer_id, received_at DESC, id);
CREATE INDEX IF NOT EXISTS volunteer_donations_campaign_idx ON public.volunteer_donations (campaign_id, received_at DESC);
CREATE INDEX IF NOT EXISTS volunteer_donations_cash_idx ON public.volunteer_donations (volunteer_id) WHERE payment_status = 'recorded';
CREATE INDEX IF NOT EXISTS volunteer_donations_session_idx ON public.volunteer_donations (session_id);

CREATE TABLE IF NOT EXISTS public.volunteer_refunds (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  razorpay_refund_id text NOT NULL UNIQUE,
  donation_id        uuid NOT NULL REFERENCES public.volunteer_donations(id),
  amount_paise       bigint NOT NULL CHECK (amount_paise > 0),
  refunded_at        timestamptz NOT NULL,
  created_at         timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS volunteer_refunds_donation_idx ON public.volunteer_refunds (donation_id);

CREATE TABLE IF NOT EXISTS public.volunteer_achievement_types (
  code            text PRIMARY KEY,
  title           text NOT NULL,
  threshold_paise bigint,                              -- NULL = not based on the total raised
  sort            int NOT NULL
);
CREATE TABLE IF NOT EXISTS public.volunteer_achievements (
  volunteer_id uuid NOT NULL REFERENCES public.volunteer_profiles(id),
  code         text NOT NULL REFERENCES public.volunteer_achievement_types(code),
  unlocked_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (volunteer_id, code)
);

-- volunteer_id NULL = for everyone.
CREATE TABLE IF NOT EXISTS public.volunteer_notifications (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  volunteer_id uuid REFERENCES public.volunteer_profiles(id),
  kind         text NOT NULL CHECK (kind IN ('payment', 'target', 'achievement', 'milestone', 'announcement')),
  message      text NOT NULL CHECK (char_length(message) BETWEEN 1 AND 300),
  dedupe_key   text UNIQUE,
  created_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS volunteer_notifications_idx ON public.volunteer_notifications (volunteer_id, created_at DESC);

-- Only ids and the outcome. The payload holds payer details (UPI id, phone), so it is not kept.
CREATE TABLE IF NOT EXISTS public.volunteer_webhook_events (
  event_id     text PRIMARY KEY,
  event_type   text NOT NULL,
  status       text NOT NULL DEFAULT 'received' CHECK (status IN ('received', 'processed', 'ignored', 'failed')),
  attempts     int NOT NULL DEFAULT 1,
  error        text,
  received_at  timestamptz NOT NULL DEFAULT now(),
  processed_at timestamptz
);

CREATE TABLE IF NOT EXISTS public.volunteer_reconciliation_queue (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind                text NOT NULL CHECK (kind IN ('unknown_qr', 'late_payment', 'extra_payment', 'ambiguous_donor', 'amount_mismatch')),
  razorpay_payment_id text NOT NULL UNIQUE,
  razorpay_qr_id      text,
  amount_paise        bigint NOT NULL,
  fee_paise           bigint NOT NULL DEFAULT 0,
  tax_paise           bigint NOT NULL DEFAULT 0,
  paid_at             timestamptz NOT NULL,
  volunteer_id        uuid REFERENCES public.volunteer_profiles(id),
  donation_id         uuid REFERENCES public.volunteer_donations(id),   -- NULL = not counted yet
  status              text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'resolved')),
  note                text,
  resolved_by         uuid REFERENCES public.volunteer_profiles(id),
  resolved_at         timestamptz,
  created_at          timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.volunteer_audit_logs (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  actor_id   uuid REFERENCES public.volunteer_profiles(id),             -- NULL = the payment system
  action     text NOT NULL,
  entity_id  text,
  detail     jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.volunteer_achievement_types (code, title, threshold_paise, sort) VALUES
  ('first_gift',   'First gift',            1,       1),
  ('raised_1k',    '₹1K raised',            100000,  2),
  ('raised_5k',    '₹5K raised',            500000,  3),
  ('raised_10k',   '₹10K raised',           1000000, 4),
  ('raised_25k',   '₹25K raised',           2500000, 5),
  ('daily_target', 'Daily target',          NULL,    6)
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.volunteer_campaigns (name, beneficiaries, target_amount_paise, is_current)
SELECT 'Educate 100 Girls', '100 Girls', 30000000, true
WHERE NOT EXISTS (SELECT 1 FROM public.volunteer_campaigns);
INSERT INTO public.volunteer_campaign_totals (campaign_id)
SELECT id FROM public.volunteer_campaigns ON CONFLICT DO NOTHING;

-- ── 2. Small helpers ────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.volunteer__day(p_at timestamptz) RETURNS date
LANGUAGE sql STABLE SET search_path = '' AS $$ SELECT (p_at AT TIME ZONE 'Asia/Kolkata')::date $$;

-- 14650000 -> ₹1,46,500   34750 -> ₹347.50
CREATE OR REPLACE FUNCTION public.volunteer__inr(p_paise bigint) RETURNS text
LANGUAGE plpgsql IMMUTABLE SET search_path = '' AS $$
DECLARE
  v_rupees text := (p_paise / 100)::text;
  v_head   text;
BEGIN
  IF length(v_rupees) > 3 THEN
    v_head := left(v_rupees, length(v_rupees) - 3);
    v_head := reverse(regexp_replace(reverse(v_head), '(\d\d)(?=\d)', '\1,', 'g'));
    v_rupees := v_head || ',' || right(v_rupees, 3);
  END IF;
  RETURN '₹' || v_rupees || CASE WHEN p_paise % 100 <> 0 THEN '.' || lpad((p_paise % 100)::text, 2, '0') ELSE '' END;
END $$;

CREATE OR REPLACE FUNCTION public.volunteer__clean(p_text text, p_max int) RETURNS text
LANGUAGE sql IMMUTABLE SET search_path = '' AS $$
  SELECT nullif(btrim(left(regexp_replace(regexp_replace(coalesce(p_text, ''), '[[:cntrl:]<>]', ' ', 'g'), '\s+', ' ', 'g'), p_max)), '')
$$;

-- '' -> NULL, '+91 98765 43210' -> '9876543210', anything else -> error
CREATE OR REPLACE FUNCTION public.volunteer__phone(p_text text) RETURNS text
LANGUAGE plpgsql IMMUTABLE SET search_path = '' AS $$
DECLARE v text := regexp_replace(coalesce(p_text, ''), '\D', '', 'g');
BEGIN
  IF v = '' THEN RETURN NULL; END IF;
  IF length(v) = 12 AND left(v, 2) = '91' THEN v := right(v, 10); END IF;
  IF length(v) = 11 AND left(v, 1) = '0' THEN v := right(v, 10); END IF;
  IF v !~ '^[6-9][0-9]{9}$' THEN RAISE EXCEPTION 'bad_phone'; END IF;
  RETURN v;
END $$;

-- The same admins as the Mr Chikoo admin panel (a trigger there stops people from setting this themselves).
CREATE OR REPLACE FUNCTION public.volunteer__is_chikoo_admin(p_auth uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT EXISTS (SELECT 1 FROM public.profiles WHERE id = p_auth AND is_admin IS TRUE)
$$;

-- The signed-in, active volunteer. Every volunteer function starts here.
CREATE OR REPLACE FUNCTION public.volunteer__by_auth(p_auth uuid) RETURNS public.volunteer_profiles
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE v public.volunteer_profiles;
BEGIN
  SELECT * INTO v FROM public.volunteer_profiles WHERE auth_user_id = p_auth AND is_active;
  IF v.id IS NULL THEN RAISE EXCEPTION 'not_volunteer' USING ERRCODE = '42501'; END IF;
  IF public.volunteer__is_chikoo_admin(p_auth) THEN v.role := 'admin';
  ELSIF v.via_chikoo_admin THEN RAISE EXCEPTION 'not_volunteer' USING ERRCODE = '42501'; END IF;
  RETURN v;
END $$;

-- A Mr Chikoo admin who opens the app for the first time gets a profile here by themselves. Nobody else does.
CREATE OR REPLACE FUNCTION public.volunteer__let_chikoo_admin_in(p_auth uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE u record; v_code text;
BEGIN
  IF EXISTS (SELECT 1 FROM public.volunteer_profiles WHERE auth_user_id = p_auth) OR NOT public.volunteer__is_chikoo_admin(p_auth) THEN RETURN; END IF;
  SELECT lower(email) AS email, public.volunteer__clean(coalesce(raw_user_meta_data->>'full_name', raw_user_meta_data->>'name'), 60) AS name
    INTO u FROM auth.users WHERE id = p_auth;
  IF u.email IS NULL THEN RETURN; END IF;
  INSERT INTO public.volunteer_profiles (auth_user_id, volunteer_code, full_name, email, role, via_chikoo_admin)
  VALUES (p_auth, public.volunteer__next_code(), coalesce(u.name, left(split_part(u.email, '@', 1), 60)), u.email, 'admin', true)
  ON CONFLICT DO NOTHING RETURNING volunteer_code INTO v_code;
  IF v_code IS NOT NULL THEN PERFORM public.volunteer__audit(NULL, 'admin_granted', v_code, NULL); END IF;
END $$;

CREATE OR REPLACE FUNCTION public.volunteer__admin_by_auth(p_auth uuid) RETURNS public.volunteer_profiles
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE v public.volunteer_profiles := public.volunteer__by_auth(p_auth);
BEGIN
  IF v.role <> 'admin' THEN RAISE EXCEPTION 'not_admin' USING ERRCODE = '42501'; END IF;
  RETURN v;
END $$;

CREATE OR REPLACE FUNCTION public.volunteer__campaign() RETURNS public.volunteer_campaigns
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT * FROM public.volunteer_campaigns WHERE is_current
$$;

CREATE OR REPLACE FUNCTION public.volunteer__audit(p_actor uuid, p_action text, p_entity text, p_detail jsonb) RETURNS void
LANGUAGE sql SECURITY DEFINER SET search_path = '' AS $$
  INSERT INTO public.volunteer_audit_logs (actor_id, action, entity_id, detail) VALUES (p_actor, p_action, p_entity, coalesce(p_detail, '{}'::jsonb))
$$;

CREATE OR REPLACE FUNCTION public.volunteer__notify(p_volunteer uuid, p_kind text, p_message text, p_key text) RETURNS void
LANGUAGE sql SECURITY DEFINER SET search_path = '' AS $$
  INSERT INTO public.volunteer_notifications (volunteer_id, kind, message, dedupe_key)
  VALUES (p_volunteer, p_kind, p_message, p_key) ON CONFLICT (dedupe_key) DO NOTHING
$$;

-- What one donation row adds to the official totals.
CREATE OR REPLACE FUNCTION public.volunteer__net(d public.volunteer_donations) RETURNS bigint
LANGUAGE sql IMMUTABLE SET search_path = '' AS $$
  SELECT CASE WHEN (d).payment_status IN ('verified', 'partially_refunded', 'refunded')
              THEN (d).actual_amount_paise - (d).refunded_paise ELSE 0 END
$$;

CREATE OR REPLACE FUNCTION public.volunteer__raised_on(p_volunteer uuid, p_campaign uuid, p_day date) RETURNS bigint
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT coalesce(sum(public.volunteer__net(d)), 0)::bigint FROM public.volunteer_donations d
   WHERE d.volunteer_id = p_volunteer AND d.campaign_id = p_campaign
     AND d.received_at >= (p_day::timestamp AT TIME ZONE 'Asia/Kolkata')
     AND d.received_at <  ((p_day + 1)::timestamp AT TIME ZONE 'Asia/Kolkata')
$$;

-- ── 3. Ledger rules ─────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.volunteer__no_delete() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN RAISE EXCEPTION '% rows cannot be changed or deleted', TG_TABLE_NAME USING ERRCODE = '42501'; END $$;

DROP TRIGGER IF EXISTS volunteer_donations_no_delete ON public.volunteer_donations;
CREATE TRIGGER volunteer_donations_no_delete BEFORE DELETE ON public.volunteer_donations
  FOR EACH ROW EXECUTE FUNCTION public.volunteer__no_delete();
DROP TRIGGER IF EXISTS volunteer_refunds_no_change ON public.volunteer_refunds;
CREATE TRIGGER volunteer_refunds_no_change BEFORE UPDATE OR DELETE ON public.volunteer_refunds
  FOR EACH ROW EXECUTE FUNCTION public.volunteer__no_delete();
DROP TRIGGER IF EXISTS volunteer_audit_no_change ON public.volunteer_audit_logs;
CREATE TRIGGER volunteer_audit_no_change BEFORE UPDATE OR DELETE ON public.volunteer_audit_logs
  FOR EACH ROW EXECUTE FUNCTION public.volunteer__no_delete();

-- Who, how much and which payment can never change once written.
CREATE OR REPLACE FUNCTION public.volunteer__donation_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  IF (NEW.volunteer_id, NEW.campaign_id, NEW.actual_amount_paise, NEW.payment_method, NEW.razorpay_payment_id, NEW.received_at)
     IS DISTINCT FROM
     (OLD.volunteer_id, OLD.campaign_id, OLD.actual_amount_paise, OLD.payment_method, OLD.razorpay_payment_id, OLD.received_at) THEN
    RAISE EXCEPTION 'donation facts cannot be changed' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS volunteer_donations_guard ON public.volunteer_donations;
CREATE TRIGGER volunteer_donations_guard BEFORE UPDATE ON public.volunteer_donations
  FOR EACH ROW EXECUTE FUNCTION public.volunteer__donation_guard();

-- Totals, achievements and notifications. `x = x + delta` takes the row lock, so parallel donations add up.
CREATE OR REPLACE FUNCTION public.volunteer__donation_totals() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  v_old      bigint := CASE WHEN TG_OP = 'UPDATE' THEN public.volunteer__net(OLD) ELSE 0 END;
  v_new      bigint := public.volunteer__net(NEW);
  v_delta    bigint := v_new - v_old;
  v_count    int    := (v_new > 0)::int - (v_old > 0)::int;
  v_campaign bigint;
  v_mine     bigint;
  v_day      date := public.volunteer__day(NEW.received_at);
  v_today    bigint;
  v_target   bigint;
  v_step     constant bigint := 5000000;               -- a campaign milestone every ₹50,000
  a          record;
BEGIN
  IF v_delta = 0 AND v_count = 0 THEN RETURN NULL; END IF;

  UPDATE public.volunteer_campaign_totals
     SET raised_paise = raised_paise + v_delta, donation_count = donation_count + v_count, updated_at = now()
   WHERE campaign_id = NEW.campaign_id RETURNING raised_paise INTO v_campaign;
  INSERT INTO public.volunteer_totals AS t (campaign_id, volunteer_id, raised_paise, donation_count, reached_at)
  VALUES (NEW.campaign_id, NEW.volunteer_id, v_delta, v_count, clock_timestamp())
  ON CONFLICT (campaign_id, volunteer_id) DO UPDATE
     SET raised_paise = t.raised_paise + v_delta, donation_count = t.donation_count + v_count,
         reached_at = CASE WHEN v_delta > 0 THEN clock_timestamp() ELSE t.reached_at END
  RETURNING raised_paise INTO v_mine;

  IF v_delta < 0 THEN RETURN NULL; END IF;

  PERFORM public.volunteer__notify(NEW.volunteer_id, 'payment',
    CASE WHEN NEW.payment_method = 'upi' THEN 'You received ' || public.volunteer__inr(NEW.actual_amount_paise) || '.'
         ELSE 'Your cash donation of ' || public.volunteer__inr(NEW.actual_amount_paise) || ' was verified.' END,
    'payment:' || NEW.id);

  FOR a IN
    INSERT INTO public.volunteer_achievements (volunteer_id, code)
    SELECT NEW.volunteer_id, code FROM public.volunteer_achievement_types WHERE threshold_paise <= v_mine
    ON CONFLICT DO NOTHING RETURNING code
  LOOP
    PERFORM public.volunteer__notify(NEW.volunteer_id, 'achievement',
      'New achievement: ' || (SELECT title FROM public.volunteer_achievement_types WHERE code = a.code) || '!',
      'achievement:' || NEW.volunteer_id || ':' || a.code);
  END LOOP;

  SELECT target_amount_paise INTO v_target FROM public.volunteer_daily_targets
   WHERE volunteer_id = NEW.volunteer_id AND campaign_id = NEW.campaign_id AND target_date = v_day;
  IF v_target IS NOT NULL THEN
    v_today := public.volunteer__raised_on(NEW.volunteer_id, NEW.campaign_id, v_day);
    IF v_today >= v_target THEN
      INSERT INTO public.volunteer_achievements (volunteer_id, code) VALUES (NEW.volunteer_id, 'daily_target') ON CONFLICT DO NOTHING;
      PERFORM public.volunteer__notify(NEW.volunteer_id, 'target',
        CASE WHEN v_day = public.volunteer__day(now()) THEN 'You achieved today''s fundraising target!'
             ELSE 'You achieved your fundraising target for ' || to_char(v_day, 'FMDD Mon') || '!' END,
        'target:' || NEW.volunteer_id || ':' || v_day);
    END IF;
  END IF;

  IF v_campaign / v_step > (v_campaign - v_delta) / v_step THEN
    PERFORM public.volunteer__notify(NULL, 'milestone',
      'Together we have raised ' || public.volunteer__inr((v_campaign / v_step) * v_step) || '.',
      'milestone:' || NEW.campaign_id || ':' || (v_campaign / v_step));
  END IF;
  RETURN NULL;
END $$;
DROP TRIGGER IF EXISTS volunteer_donations_totals ON public.volunteer_donations;
CREATE TRIGGER volunteer_donations_totals AFTER INSERT OR UPDATE ON public.volunteer_donations
  FOR EACH ROW EXECUTE FUNCTION public.volunteer__donation_totals();

-- ── 4. Volunteer functions (called by the browser, identity = auth.uid()) ───

CREATE OR REPLACE FUNCTION public.volunteer_dashboard() RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  me  public.volunteer_profiles;
  c   public.volunteer_campaigns := public.volunteer__campaign();
  v_today date := public.volunteer__day(now());
BEGIN
  PERFORM public.volunteer__let_chikoo_admin_in(auth.uid());
  me := public.volunteer__by_auth(auth.uid());
  RETURN jsonb_build_object(
    'me', jsonb_build_object('id', me.id, 'code', me.volunteer_code, 'name', me.full_name, 'avatar_url', me.avatar_url, 'role', me.role),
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

CREATE OR REPLACE FUNCTION public.volunteer_set_daily_target(p_amount_paise bigint) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  me public.volunteer_profiles := public.volunteer__by_auth(auth.uid());
  c  public.volunteer_campaigns := public.volunteer__campaign();
BEGIN
  IF p_amount_paise IS NULL OR p_amount_paise < 100 OR p_amount_paise > 1000000000 OR p_amount_paise % 100 <> 0 THEN
    RAISE EXCEPTION 'bad_amount';
  END IF;
  INSERT INTO public.volunteer_daily_targets (volunteer_id, campaign_id, target_amount_paise, target_date)
  VALUES (me.id, c.id, p_amount_paise, public.volunteer__day(now()))
  ON CONFLICT (volunteer_id, campaign_id, target_date)
  DO UPDATE SET target_amount_paise = excluded.target_amount_paise, updated_at = now();
END $$;

CREATE OR REPLACE FUNCTION public.volunteer__donation_json(d public.volunteer_donations) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT jsonb_build_object('id', (d).id, 'no', (d).donation_no, 'donor_name', (d).donor_name, 'amount_paise', (d).actual_amount_paise,
    'refunded_paise', (d).refunded_paise, 'method', (d).payment_method, 'status', (d).payment_status,
    'reference', (d).razorpay_payment_id, 'received_at', (d).received_at,
    'volunteer_code', (SELECT volunteer_code FROM public.volunteer_profiles WHERE id = (d).volunteer_id),
    'campaign', (SELECT name FROM public.volunteer_campaigns WHERE id = (d).campaign_id))
$$;

-- Newest first. p_before / p_before_id = the last row of the previous page.
CREATE OR REPLACE FUNCTION public.volunteer_history(
  p_method text DEFAULT NULL, p_from date DEFAULT NULL, p_to date DEFAULT NULL,
  p_before timestamptz DEFAULT NULL, p_before_id uuid DEFAULT NULL, p_limit int DEFAULT 20) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  me public.volunteer_profiles := public.volunteer__by_auth(auth.uid());
  v_limit int := least(greatest(coalesce(p_limit, 20), 1), 50);
  v_rows jsonb;
BEGIN
  SELECT coalesce(jsonb_agg(public.volunteer__donation_json(d) ORDER BY d.received_at DESC, d.id DESC), '[]'::jsonb) INTO v_rows
    FROM (SELECT * FROM public.volunteer_donations x
           WHERE x.volunteer_id = me.id
             AND (p_method IS NULL OR x.payment_method = p_method)
             AND (p_from IS NULL OR x.received_at >= (p_from::timestamp AT TIME ZONE 'Asia/Kolkata'))
             AND (p_to IS NULL OR x.received_at < ((p_to + 1)::timestamp AT TIME ZONE 'Asia/Kolkata'))
             AND (p_before IS NULL OR (x.received_at, x.id) < (p_before, p_before_id))
           ORDER BY x.received_at DESC, x.id DESC LIMIT v_limit) d;
  RETURN jsonb_build_object('rows', v_rows, 'more', jsonb_array_length(v_rows) = v_limit);
END $$;

-- Names and totals only: no phone, email, volunteer code or donor data.
CREATE OR REPLACE FUNCTION public.volunteer_leaderboard() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  me public.volunteer_profiles := public.volunteer__by_auth(auth.uid());
  c  public.volunteer_campaigns := public.volunteer__campaign();
BEGIN
  RETURN (SELECT coalesce(jsonb_agg(jsonb_build_object('rank', r.rank, 'name', r.name, 'avatar_url', r.avatar_url,
                    'raised_paise', r.raised, 'you', r.id = me.id) ORDER BY r.rank), '[]'::jsonb)
    FROM (SELECT p.id, p.avatar_url, coalesce(t.raised_paise, 0) AS raised,
                 split_part(p.full_name, ' ', 1)
                   || CASE WHEN p.full_name LIKE '% %' THEN ' ' || left(regexp_replace(p.full_name, '^.* ', ''), 1) || '.' ELSE '' END AS name,
                 row_number() OVER (ORDER BY coalesce(t.raised_paise, 0) DESC, t.reached_at ASC NULLS LAST, p.created_at, p.id) AS rank
            FROM public.volunteer_profiles p
            LEFT JOIN public.volunteer_totals t ON t.volunteer_id = p.id AND t.campaign_id = c.id
           WHERE (p.role = 'volunteer' AND p.is_active) OR coalesce(t.raised_paise, 0) > 0) r);
END $$;

CREATE OR REPLACE FUNCTION public.volunteer_record_cash(
  p_amount_paise bigint, p_donor_name text, p_donor_phone text, p_client_key uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  me public.volunteer_profiles := public.volunteer__by_auth(auth.uid());
  c  public.volunteer_campaigns := public.volunteer__campaign();
  d  public.volunteer_donations;
BEGIN
  IF p_client_key IS NULL THEN RAISE EXCEPTION 'bad_request'; END IF;
  -- One volunteer at a time, so a double tap finds the first row instead of racing it.
  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('volunteer:' || me.id, 0));
  SELECT * INTO d FROM public.volunteer_donations WHERE volunteer_id = me.id AND client_key = p_client_key;
  IF d.id IS NOT NULL THEN RETURN public.volunteer__donation_json(d); END IF;

  IF c.status <> 'active' THEN RAISE EXCEPTION 'campaign_paused'; END IF;
  IF p_amount_paise IS NULL OR p_amount_paise < 100 OR p_amount_paise > 10000000 OR p_amount_paise % 100 <> 0 THEN
    RAISE EXCEPTION 'bad_amount';
  END IF;
  IF (SELECT count(*) FROM public.volunteer_donations
       WHERE volunteer_id = me.id AND payment_method = 'cash' AND created_at > now() - interval '10 minutes') >= 40 THEN
    RAISE EXCEPTION 'too_many';
  END IF;

  INSERT INTO public.volunteer_donations (volunteer_id, campaign_id, donor_name, donor_phone, actual_amount_paise,
                                          payment_method, payment_status, received_at, client_key)
  VALUES (me.id, c.id, public.volunteer__clean(p_donor_name, 60), public.volunteer__phone(p_donor_phone), p_amount_paise,
          'cash', 'recorded', now(), p_client_key)
  RETURNING * INTO d;
  PERFORM public.volunteer__audit(me.id, 'cash_recorded', d.donation_no, jsonb_build_object('amount_paise', p_amount_paise));
  RETURN public.volunteer__donation_json(d);
END $$;

CREATE OR REPLACE FUNCTION public.volunteer_inbox() RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  me public.volunteer_profiles := public.volunteer__by_auth(auth.uid());
BEGIN
  UPDATE public.volunteer_profiles SET notifications_read_at = now() WHERE id = me.id;
  RETURN (SELECT coalesce(jsonb_agg(jsonb_build_object('id', n.id, 'kind', n.kind, 'message', n.message, 'at', n.created_at,
                          'unread', n.created_at > me.notifications_read_at) ORDER BY n.created_at DESC, n.id), '[]'::jsonb)
            FROM (SELECT * FROM public.volunteer_notifications x
                   WHERE x.volunteer_id = me.id OR (x.volunteer_id IS NULL AND x.created_at >= me.created_at)
                   ORDER BY x.created_at DESC LIMIT 30) n);
END $$;

-- What the QR screen needs. The donation is there only when Razorpay's payment was verified.
CREATE OR REPLACE FUNCTION public.volunteer__session_json(s public.volunteer_donation_sessions) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT jsonb_build_object('id', (s).id, 'mode', (s).amount_mode, 'amount_paise', (s).expected_amount_paise,
    'status', (s).status, 'expires_at', (s).expires_at, 'now', now(),
    'qr_image_url', (SELECT qr_image_url FROM public.volunteer_qr_codes WHERE id = (s).qr_code_id),
    'donation', (SELECT public.volunteer__donation_json(d) FROM public.volunteer_donations d
                  WHERE d.session_id = (s).id ORDER BY d.created_at LIMIT 1))
$$;
CREATE OR REPLACE FUNCTION public.volunteer_session(p_session uuid) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  me public.volunteer_profiles := public.volunteer__by_auth(auth.uid());
  s  public.volunteer_donation_sessions;
BEGIN
  SELECT * INTO s FROM public.volunteer_donation_sessions WHERE id = p_session AND volunteer_id = me.id;
  IF s.id IS NULL THEN RAISE EXCEPTION 'not_found'; END IF;
  RETURN public.volunteer__session_json(s);
END $$;

-- ── 5. Payment functions (service_role only, called by the payment backend) ─

CREATE OR REPLACE FUNCTION public.volunteer_srv_session_start(
  p_auth uuid, p_mode text, p_amount_paise bigint, p_donor_name text, p_donor_phone text, p_client_key uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  me public.volunteer_profiles := public.volunteer__by_auth(p_auth);
  c  public.volunteer_campaigns := public.volunteer__campaign();
  s  public.volunteer_donation_sessions;
  q  public.volunteer_qr_codes;
BEGIN
  IF p_client_key IS NULL OR p_mode NOT IN ('open', 'fixed') THEN RAISE EXCEPTION 'bad_request'; END IF;
  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('volunteer:' || me.id, 0));

  SELECT * INTO s FROM public.volunteer_donation_sessions WHERE volunteer_id = me.id AND client_key = p_client_key;
  IF s.id IS NOT NULL THEN
    IF s.status = 'creating' THEN RAISE EXCEPTION 'in_progress'; END IF;
    RETURN jsonb_build_object('ready', true, 'session', public.volunteer__session_json(s));
  END IF;

  IF c.status <> 'active' THEN RAISE EXCEPTION 'campaign_paused'; END IF;
  IF p_mode = 'fixed' AND (p_amount_paise IS NULL OR p_amount_paise < 100 OR p_amount_paise > 10000000 OR p_amount_paise % 100 <> 0) THEN
    RAISE EXCEPTION 'bad_amount';
  END IF;
  IF (SELECT count(*) FROM public.volunteer_donation_sessions
       WHERE volunteer_id = me.id AND created_at > now() - interval '10 minutes') >= 30 THEN
    RAISE EXCEPTION 'too_many';
  END IF;

  -- Only one collection is on screen at a time. Money that still arrives for an older one is credited all the same.
  UPDATE public.volunteer_donation_sessions SET status = 'cancelled', ended_at = now()
   WHERE volunteer_id = me.id AND status IN ('creating', 'active');

  IF p_mode = 'open' THEN
    SELECT * INTO q FROM public.volunteer_qr_codes
     WHERE volunteer_id = me.id AND campaign_id = c.id AND qr_type = 'open' AND provider_status = 'active';
  END IF;
  INSERT INTO public.volunteer_donation_sessions (volunteer_id, campaign_id, qr_code_id, amount_mode, expected_amount_paise,
                                                  donor_name, donor_phone, client_key, status)
  VALUES (me.id, c.id, q.id, p_mode, CASE WHEN p_mode = 'fixed' THEN p_amount_paise END,
          public.volunteer__clean(p_donor_name, 60), public.volunteer__phone(p_donor_phone), p_client_key,
          CASE WHEN q.id IS NULL THEN 'creating' ELSE 'active' END)
  RETURNING * INTO s;
  RETURN jsonb_build_object('ready', q.id IS NOT NULL, 'session', public.volunteer__session_json(s),
    'volunteer_code', me.volunteer_code, 'campaign_id', c.id, 'campaign_name', c.name);
END $$;

CREATE OR REPLACE FUNCTION public.volunteer_srv_session_qr(
  p_session uuid, p_qr_id text, p_image_url text, p_expires_at timestamptz) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE s public.volunteer_donation_sessions; v_qr uuid;
BEGIN
  SELECT * INTO s FROM public.volunteer_donation_sessions WHERE id = p_session FOR UPDATE;
  IF s.id IS NULL THEN RAISE EXCEPTION 'not_found'; END IF;
  INSERT INTO public.volunteer_qr_codes (volunteer_id, campaign_id, razorpay_qr_id, qr_image_url, qr_type)
  VALUES (s.volunteer_id, s.campaign_id, p_qr_id, p_image_url, s.amount_mode) RETURNING id INTO v_qr;
  UPDATE public.volunteer_donation_sessions
     SET qr_code_id = v_qr, expires_at = p_expires_at, status = CASE WHEN status = 'creating' THEN 'active' ELSE status END
   WHERE id = p_session RETURNING * INTO s;
  RETURN public.volunteer__session_json(s);
END $$;

CREATE OR REPLACE FUNCTION public.volunteer_srv_session_failed(p_session uuid) RETURNS void
LANGUAGE sql SECURITY DEFINER SET search_path = '' AS $$
  UPDATE public.volunteer_donation_sessions SET status = 'failed', ended_at = now() WHERE id = p_session AND status = 'creating'
$$;

-- Status check fallback. ask_razorpay is true at most once every 8 seconds per session.
CREATE OR REPLACE FUNCTION public.volunteer_srv_session_check(p_auth uuid, p_session uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  me public.volunteer_profiles := public.volunteer__by_auth(p_auth);
  s  public.volunteer_donation_sessions;
  v_ask boolean;
BEGIN
  SELECT * INTO s FROM public.volunteer_donation_sessions WHERE id = p_session AND volunteer_id = me.id FOR UPDATE;
  IF s.id IS NULL THEN RAISE EXCEPTION 'not_found'; END IF;
  v_ask := s.status IN ('active', 'cancelled', 'expired') AND s.qr_code_id IS NOT NULL
           AND (s.checked_at IS NULL OR s.checked_at < now() - interval '8 seconds');
  IF v_ask THEN UPDATE public.volunteer_donation_sessions SET checked_at = now() WHERE id = s.id; END IF;
  RETURN jsonb_build_object('session', public.volunteer__session_json(s), 'ask_razorpay', v_ask,
    'since', s.created_at, 'razorpay_qr_id', (SELECT razorpay_qr_id FROM public.volunteer_qr_codes WHERE id = s.qr_code_id));
END $$;

-- p_expired: the backend saw a fixed QR pass its close time with no payment.
CREATE OR REPLACE FUNCTION public.volunteer_srv_session_end(p_auth uuid, p_session uuid, p_expired boolean) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  me public.volunteer_profiles := public.volunteer__by_auth(p_auth);
  s  public.volunteer_donation_sessions;
BEGIN
  UPDATE public.volunteer_donation_sessions
     SET status = CASE WHEN p_expired THEN 'expired' ELSE 'cancelled' END, ended_at = now()
   WHERE id = p_session AND volunteer_id = me.id AND status IN ('creating', 'active')
     AND (NOT p_expired OR (amount_mode = 'fixed' AND expires_at <= now()));
  SELECT * INTO s FROM public.volunteer_donation_sessions WHERE id = p_session AND volunteer_id = me.id;
  IF s.id IS NULL THEN RAISE EXCEPTION 'not_found'; END IF;
  RETURN jsonb_build_object('session', public.volunteer__session_json(s),
    'close_qr_id', (SELECT razorpay_qr_id FROM public.volunteer_qr_codes
                     WHERE id = s.qr_code_id AND qr_type = 'fixed' AND provider_status = 'active' AND s.status = 'cancelled'));
END $$;

CREATE OR REPLACE FUNCTION public.volunteer_srv_qr_closed(p_qr_id text) RETURNS void
LANGUAGE sql SECURITY DEFINER SET search_path = '' AS $$
  UPDATE public.volunteer_qr_codes SET provider_status = 'closed' WHERE razorpay_qr_id = p_qr_id
$$;

-- The ONLY way an online donation is created. Values come from Razorpay's payment record, not from the browser.
-- p_ours: the payment carries this app's note, so an unknown QR is our problem and not another shop QR.
CREATE OR REPLACE FUNCTION public.volunteer_srv_credit(
  p_payment_id text, p_qr_id text, p_amount_paise bigint, p_fee_paise bigint, p_tax_paise bigint,
  p_paid_at timestamptz, p_ours boolean) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  q       public.volunteer_qr_codes;
  s       public.volunteer_donation_sessions;
  d       public.volunteer_donations;
  v_issue text;
  v_donor boolean := true;
BEGIN
  IF coalesce(p_payment_id, '') = '' OR p_amount_paise IS NULL OR p_amount_paise <= 0 OR p_paid_at IS NULL THEN
    RAISE EXCEPTION 'bad_request';
  END IF;
  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('volunteer-pay:' || p_payment_id, 0));
  SELECT * INTO d FROM public.volunteer_donations WHERE razorpay_payment_id = p_payment_id;
  IF d.id IS NOT NULL THEN RETURN jsonb_build_object('result', 'duplicate', 'donation_id', d.id); END IF;
  IF EXISTS (SELECT 1 FROM public.volunteer_reconciliation_queue WHERE razorpay_payment_id = p_payment_id) THEN
    RETURN jsonb_build_object('result', 'queued');
  END IF;

  SELECT * INTO q FROM public.volunteer_qr_codes WHERE razorpay_qr_id = p_qr_id FOR UPDATE;
  IF q.id IS NULL THEN
    IF NOT p_ours THEN RETURN jsonb_build_object('result', 'ignored'); END IF;
    INSERT INTO public.volunteer_reconciliation_queue (kind, razorpay_payment_id, razorpay_qr_id, amount_paise, fee_paise, tax_paise, paid_at)
    VALUES ('unknown_qr', p_payment_id, p_qr_id, p_amount_paise, coalesce(p_fee_paise, 0), coalesce(p_tax_paise, 0), p_paid_at);
    PERFORM public.volunteer__audit(NULL, 'payment_queued', p_payment_id, jsonb_build_object('amount_paise', p_amount_paise));
    RETURN jsonb_build_object('result', 'queued');
  END IF;

  IF q.qr_type = 'fixed' THEN
    -- A fixed QR belongs to exactly one session, so even a late payment has a certain donor.
    SELECT * INTO s FROM public.volunteer_donation_sessions WHERE qr_code_id = q.id FOR UPDATE;
    IF s.status = 'completed' THEN v_issue := 'extra_payment'; s := NULL;
    ELSIF s.expected_amount_paise <> p_amount_paise THEN v_issue := 'amount_mismatch';
    END IF;
  ELSE
    -- The reusable QR: the session that was on screen when the donor paid (Razorpay's time has whole seconds).
    SELECT * INTO s FROM public.volunteer_donation_sessions
     WHERE qr_code_id = q.id AND status IN ('active', 'cancelled')
       AND created_at <= p_paid_at + interval '1 second' AND (ended_at IS NULL OR ended_at >= p_paid_at)
     ORDER BY created_at DESC LIMIT 1 FOR UPDATE;
    IF s.id IS NULL THEN
      v_issue := CASE WHEN EXISTS (SELECT 1 FROM public.volunteer_donation_sessions
                                    WHERE qr_code_id = q.id AND status = 'completed' AND created_at <= p_paid_at + interval '1 second'
                                      AND completed_at > p_paid_at - interval '10 minutes')
                      THEN 'extra_payment' ELSE 'late_payment' END;
    ELSIF (s.donor_name IS NOT NULL OR s.donor_phone IS NOT NULL)
      AND EXISTS (SELECT 1 FROM public.volunteer_donation_sessions o
                   WHERE o.qr_code_id = q.id AND o.id <> s.id AND o.status = 'cancelled'
                     AND o.created_at < s.created_at AND o.ended_at > p_paid_at - interval '10 minutes') THEN
      -- Someone else was shown this same QR minutes ago and had not paid: this may be them.
      v_issue := 'ambiguous_donor'; v_donor := false;
    END IF;
  END IF;

  INSERT INTO public.volunteer_donations (volunteer_id, campaign_id, session_id, donor_name, donor_phone, actual_amount_paise,
    fee_paise, tax_paise, payment_method, payment_status, razorpay_payment_id, razorpay_qr_id, received_at, verified_at)
  VALUES (q.volunteer_id, q.campaign_id, s.id, CASE WHEN v_donor THEN s.donor_name END, CASE WHEN v_donor THEN s.donor_phone END,
    p_amount_paise, coalesce(p_fee_paise, 0), coalesce(p_tax_paise, 0), 'upi', 'verified', p_payment_id, p_qr_id, p_paid_at, now())
  RETURNING * INTO d;

  -- After the donation: the phone reacts to this row, and the donation must already be readable.
  IF s.id IS NOT NULL THEN
    UPDATE public.volunteer_donation_sessions SET status = 'completed', completed_at = now(), ended_at = coalesce(ended_at, now()) WHERE id = s.id;
  END IF;
  IF q.qr_type = 'fixed' THEN UPDATE public.volunteer_qr_codes SET provider_status = 'closed' WHERE id = q.id; END IF;
  IF v_issue IS NOT NULL THEN
    INSERT INTO public.volunteer_reconciliation_queue (kind, razorpay_payment_id, razorpay_qr_id, amount_paise, fee_paise, tax_paise, paid_at, volunteer_id, donation_id)
    VALUES (v_issue, p_payment_id, p_qr_id, p_amount_paise, d.fee_paise, d.tax_paise, p_paid_at, q.volunteer_id, d.id);
  END IF;
  PERFORM public.volunteer__audit(NULL, 'payment_verified', d.donation_no,
    jsonb_build_object('payment_id', p_payment_id, 'amount_paise', p_amount_paise, 'issue', v_issue));
  RETURN jsonb_build_object('result', 'credited', 'donation_id', d.id, 'session_id', s.id, 'issue', v_issue);
END $$;

-- Only refunds Razorpay reports as processed. false = the payment is not a volunteer donation.
CREATE OR REPLACE FUNCTION public.volunteer_srv_refund(
  p_refund_id text, p_payment_id text, p_amount_paise bigint, p_refunded_at timestamptz) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE d public.volunteer_donations; v_total bigint;
BEGIN
  SELECT * INTO d FROM public.volunteer_donations WHERE razorpay_payment_id = p_payment_id FOR UPDATE;
  IF d.id IS NULL THEN RETURN false; END IF;
  INSERT INTO public.volunteer_refunds (razorpay_refund_id, donation_id, amount_paise, refunded_at)
  VALUES (p_refund_id, d.id, p_amount_paise, p_refunded_at) ON CONFLICT (razorpay_refund_id) DO NOTHING;
  IF NOT FOUND THEN RETURN true; END IF;
  SELECT least(sum(amount_paise), d.actual_amount_paise) INTO v_total FROM public.volunteer_refunds WHERE donation_id = d.id;
  UPDATE public.volunteer_donations
     SET refunded_paise = v_total, payment_status = CASE WHEN v_total >= actual_amount_paise THEN 'refunded' ELSE 'partially_refunded' END
   WHERE id = d.id;
  PERFORM public.volunteer__audit(NULL, 'refund_processed', d.donation_no,
    jsonb_build_object('refund_id', p_refund_id, 'amount_paise', p_amount_paise));
  RETURN true;
END $$;

-- false = this event was already handled.
CREATE OR REPLACE FUNCTION public.volunteer_srv_event_begin(p_event_id text, p_type text) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE v_status text;
BEGIN
  INSERT INTO public.volunteer_webhook_events AS e (event_id, event_type) VALUES (p_event_id, p_type)
  ON CONFLICT (event_id) DO UPDATE SET attempts = e.attempts + 1 RETURNING status INTO v_status;
  RETURN v_status NOT IN ('processed', 'ignored');
END $$;
CREATE OR REPLACE FUNCTION public.volunteer_srv_event_end(p_event_id text, p_status text, p_error text) RETURNS void
LANGUAGE sql SECURITY DEFINER SET search_path = '' AS $$
  UPDATE public.volunteer_webhook_events SET status = p_status, error = left(p_error, 300), processed_at = now() WHERE event_id = p_event_id
$$;

-- Login created by the backend -> volunteer record with the next MCV code.
CREATE OR REPLACE FUNCTION public.volunteer_srv_add(
  p_admin_auth uuid, p_auth_user uuid, p_name text, p_email text, p_phone text, p_role text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  a public.volunteer_profiles := public.volunteer__admin_by_auth(p_admin_auth);
  v public.volunteer_profiles;
BEGIN
  IF public.volunteer__clean(p_name, 60) IS NULL THEN RAISE EXCEPTION 'bad_name'; END IF;
  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('volunteer-code', 0));
  INSERT INTO public.volunteer_profiles (auth_user_id, volunteer_code, full_name, email, phone, role)
  VALUES (p_auth_user, public.volunteer__next_code(), public.volunteer__clean(p_name, 60), lower(btrim(p_email)),
          public.volunteer__phone(p_phone), coalesce(p_role, 'volunteer'))
  RETURNING * INTO v;
  PERFORM public.volunteer__audit(a.id, 'volunteer_created', v.volunteer_code, jsonb_build_object('role', v.role));
  RETURN jsonb_build_object('code', v.volunteer_code, 'name', v.full_name, 'email', v.email);
END $$;
CREATE OR REPLACE FUNCTION public.volunteer__next_code() RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE n text := nextval('public.volunteer_code_seq')::text;
BEGIN RETURN 'MCV-' || lpad(n, greatest(3, length(n)), '0'); END $$;

-- Admin check + everything that can fail about one new account, BEFORE a login is created for it.
CREATE OR REPLACE FUNCTION public.volunteer_srv_add_check(p_admin_auth uuid, p_name text, p_email text, p_phone text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE v_email text := lower(btrim(coalesce(p_email, '')));
BEGIN
  PERFORM public.volunteer__admin_by_auth(p_admin_auth);
  IF public.volunteer__clean(p_name, 60) IS NULL THEN RAISE EXCEPTION 'bad_name'; END IF;
  IF v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' THEN RAISE EXCEPTION 'bad_email'; END IF;
  PERFORM public.volunteer__phone(p_phone);
  IF EXISTS (SELECT 1 FROM public.volunteer_profiles WHERE lower(email) = v_email) THEN RAISE EXCEPTION 'already_volunteer'; END IF;
  -- Someone who already uses Mr Chikoo keeps their login and password.
  RETURN jsonb_build_object('auth_user_id', (SELECT id FROM auth.users WHERE lower(email) = v_email ORDER BY created_at LIMIT 1));
END $$;

-- Open QRs that could have received money lately, for the admin's "Sync with Razorpay".
CREATE OR REPLACE FUNCTION public.volunteer_srv_sync_list(p_admin_auth uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE a public.volunteer_profiles := public.volunteer__admin_by_auth(p_admin_auth);
BEGIN
  PERFORM public.volunteer__audit(a.id, 'razorpay_sync', NULL, NULL);
  RETURN (SELECT coalesce(jsonb_agg(x.razorpay_qr_id), '[]'::jsonb) FROM (
    SELECT q.razorpay_qr_id FROM public.volunteer_qr_codes q
     WHERE EXISTS (SELECT 1 FROM public.volunteer_donation_sessions s
                    WHERE s.qr_code_id = q.id AND s.created_at > now() - interval '3 days'
                      AND (q.qr_type = 'open' OR s.status <> 'completed'))
     ORDER BY q.created_at DESC LIMIT 400) x);
END $$;

-- First admin. Run once in the SQL editor: SELECT volunteer_srv_make_admin('you@example.com', 'Your Name');
CREATE OR REPLACE FUNCTION public.volunteer_srv_make_admin(p_email text, p_name text) RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE v_auth uuid; v_code text;
BEGIN
  SELECT id INTO v_auth FROM auth.users WHERE lower(email) = lower(btrim(p_email)) ORDER BY created_at LIMIT 1;
  IF v_auth IS NULL THEN RAISE EXCEPTION 'No login with this email. Create it first in Supabase > Authentication > Users.'; END IF;
  UPDATE public.volunteer_profiles SET role = 'admin', is_active = true, via_chikoo_admin = false WHERE auth_user_id = v_auth RETURNING volunteer_code INTO v_code;
  IF v_code IS NULL THEN
    INSERT INTO public.volunteer_profiles (auth_user_id, volunteer_code, full_name, email, role)
    VALUES (v_auth, public.volunteer__next_code(), p_name, lower(btrim(p_email)), 'admin') RETURNING volunteer_code INTO v_code;
  END IF;
  PERFORM public.volunteer__audit(NULL, 'admin_granted', v_code, NULL);
  RETURN v_code;
END $$;

-- Donor phone numbers and names are removed once they are no longer needed (docs/VOLUNTEERS.md: run monthly).
CREATE OR REPLACE FUNCTION public.volunteer_srv_forget_donors(p_days int DEFAULT 365) RETURNS int
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE n int;
BEGIN
  IF p_days < 30 THEN RAISE EXCEPTION 'Keep at least 30 days.'; END IF;
  UPDATE public.volunteer_donation_sessions SET donor_name = NULL, donor_phone = NULL
   WHERE created_at < now() - make_interval(days => p_days) AND (donor_name IS NOT NULL OR donor_phone IS NOT NULL);
  UPDATE public.volunteer_donations SET donor_name = NULL, donor_phone = NULL
   WHERE received_at < now() - make_interval(days => p_days) AND (donor_name IS NOT NULL OR donor_phone IS NOT NULL);
  GET DIAGNOSTICS n = ROW_COUNT;
  PERFORM public.volunteer__audit(NULL, 'donor_data_removed', NULL, jsonb_build_object('donations', n));
  RETURN n;
END $$;

-- ── 6. Admin functions (browser, role checked here) ─────────────────────────

CREATE OR REPLACE FUNCTION public.volunteer_admin_overview() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  a public.volunteer_profiles := public.volunteer__admin_by_auth(auth.uid());
  c public.volunteer_campaigns := public.volunteer__campaign();
BEGIN
  RETURN jsonb_build_object(
    'campaign', jsonb_build_object('id', c.id, 'name', c.name, 'status', c.status, 'target_paise', c.target_amount_paise),
    'raised_paise', (SELECT raised_paise FROM public.volunteer_campaign_totals WHERE campaign_id = c.id),
    'donation_count', (SELECT donation_count FROM public.volunteer_campaign_totals WHERE campaign_id = c.id),
    'money', (SELECT jsonb_build_object(
        'online_gross', coalesce(sum(actual_amount_paise) FILTER (WHERE payment_method = 'upi'), 0),
        'cash_gross',   coalesce(sum(actual_amount_paise) FILTER (WHERE payment_method = 'cash' AND payment_status = 'verified'), 0),
        'cash_waiting', coalesce(sum(actual_amount_paise) FILTER (WHERE payment_status = 'recorded'), 0),
        'refunded',     coalesce(sum(refunded_paise), 0),
        'fees',         coalesce(sum(fee_paise), 0))
      FROM public.volunteer_donations WHERE campaign_id = c.id),
    'volunteers', (SELECT count(*) FROM public.volunteer_profiles WHERE role = 'volunteer' AND is_active),
    'issues', (SELECT count(*) FROM public.volunteer_reconciliation_queue WHERE status = 'open'),
    'failed_events', (SELECT count(*) FROM public.volunteer_webhook_events WHERE status = 'failed'),
    'series', (SELECT jsonb_object_agg(g.unit, g.points) FROM (
        SELECT u.unit, (SELECT jsonb_agg(jsonb_build_object('at', b.at::date, 'raised_paise', coalesce(x.raised, 0), 'count', coalesce(x.n, 0)) ORDER BY b.at)
            FROM generate_series(date_trunc(u.unit, now() AT TIME ZONE 'Asia/Kolkata') - (u.n - 1) * ('1 ' || u.unit)::interval,
                                 date_trunc(u.unit, now() AT TIME ZONE 'Asia/Kolkata'), ('1 ' || u.unit)::interval) b(at)
            LEFT JOIN (SELECT date_trunc(u.unit, d.received_at AT TIME ZONE 'Asia/Kolkata') AS at,
                              sum(public.volunteer__net(d)) AS raised, count(*) FILTER (WHERE public.volunteer__net(d) > 0) AS n
                         FROM public.volunteer_donations d WHERE d.campaign_id = c.id GROUP BY 1) x ON x.at = b.at) AS points
          FROM (VALUES ('day', 14), ('week', 12), ('month', 12)) u(unit, n)) g));
END $$;

CREATE OR REPLACE FUNCTION public.volunteer_admin_people(p_search text DEFAULT NULL, p_offset int DEFAULT 0) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  a public.volunteer_profiles := public.volunteer__admin_by_auth(auth.uid());
  c public.volunteer_campaigns := public.volunteer__campaign();
  v_find text := '%' || replace(replace(replace(coalesce(btrim(p_search), ''), '\', '\\'), '%', '\%'), '_', '\_') || '%';
  v_rows jsonb;
BEGIN
  SELECT coalesce(jsonb_agg(to_jsonb(r) ORDER BY r.raised_paise DESC, r.code), '[]'::jsonb) INTO v_rows FROM (
    SELECT p.id, p.volunteer_code AS code, p.full_name AS name, p.email, p.phone, p.role, p.is_active,
           coalesce(t.raised_paise, 0) AS raised_paise, coalesce(t.donation_count, 0) AS count,
           (SELECT coalesce(sum(actual_amount_paise), 0) FROM public.volunteer_donations d WHERE d.volunteer_id = p.id AND d.payment_status = 'recorded') AS cash_waiting
      FROM public.volunteer_profiles p
      LEFT JOIN public.volunteer_totals t ON t.volunteer_id = p.id AND t.campaign_id = c.id
     WHERE p.full_name ILIKE v_find OR p.volunteer_code ILIKE v_find OR p.email ILIKE v_find OR p.phone LIKE v_find
     ORDER BY coalesce(t.raised_paise, 0) DESC, p.volunteer_code LIMIT 50 OFFSET greatest(p_offset, 0)) r;
  RETURN jsonb_build_object('rows', v_rows, 'more', jsonb_array_length(v_rows) = 50);
END $$;

CREATE OR REPLACE FUNCTION public.volunteer_admin_set_active(p_volunteer uuid, p_active boolean) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE a public.volunteer_profiles := public.volunteer__admin_by_auth(auth.uid()); v_code text;
BEGIN
  IF p_volunteer = a.id THEN RAISE EXCEPTION 'not_yourself'; END IF;
  UPDATE public.volunteer_profiles SET is_active = p_active WHERE id = p_volunteer RETURNING volunteer_code INTO v_code;
  IF v_code IS NULL THEN RAISE EXCEPTION 'not_found'; END IF;
  PERFORM public.volunteer__audit(a.id, CASE WHEN p_active THEN 'volunteer_activated' ELSE 'volunteer_deactivated' END, v_code, NULL);
END $$;

CREATE OR REPLACE FUNCTION public.volunteer_admin_campaign(p_target_paise bigint, p_status text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  a public.volunteer_profiles := public.volunteer__admin_by_auth(auth.uid());
  c public.volunteer_campaigns := public.volunteer__campaign();
BEGIN
  IF p_target_paise IS NULL OR p_target_paise < 100 OR p_target_paise > 100000000000 THEN RAISE EXCEPTION 'bad_amount'; END IF;
  IF p_status NOT IN ('active', 'paused') THEN RAISE EXCEPTION 'bad_request'; END IF;
  UPDATE public.volunteer_campaigns SET target_amount_paise = p_target_paise, status = p_status WHERE id = c.id;
  UPDATE public.volunteer_campaign_totals SET updated_at = now() WHERE campaign_id = c.id;   -- wakes every phone
  PERFORM public.volunteer__audit(a.id, 'campaign_changed', c.name, jsonb_build_object(
    'target_paise', jsonb_build_array(c.target_amount_paise, p_target_paise), 'status', jsonb_build_array(c.status, p_status)));
END $$;

CREATE OR REPLACE FUNCTION public.volunteer_admin_donations(
  p_search text DEFAULT NULL, p_method text DEFAULT NULL, p_status text DEFAULT NULL,
  p_from date DEFAULT NULL, p_to date DEFAULT NULL, p_offset int DEFAULT 0, p_limit int DEFAULT 50) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  a public.volunteer_profiles := public.volunteer__admin_by_auth(auth.uid());
  v_find text := '%' || replace(replace(replace(coalesce(btrim(p_search), ''), '\', '\\'), '%', '\%'), '_', '\_') || '%';
  v_limit int := least(greatest(p_limit, 1), 1000);
  v_rows jsonb;
BEGIN
  SELECT coalesce(jsonb_agg(to_jsonb(r) ORDER BY r.received_at DESC, r.id), '[]'::jsonb) INTO v_rows FROM (
    SELECT d.id, d.donation_no AS no, d.received_at, p.volunteer_code, p.full_name AS volunteer, d.donor_name, d.donor_phone,
           d.payment_method AS method, d.payment_status AS status, d.actual_amount_paise AS amount_paise, d.refunded_paise,
           d.fee_paise, d.razorpay_payment_id AS reference
      FROM public.volunteer_donations d JOIN public.volunteer_profiles p ON p.id = d.volunteer_id
     WHERE (p_method IS NULL OR d.payment_method = p_method)
       AND (p_status IS NULL OR d.payment_status = p_status OR (p_status = 'refunded' AND d.refunded_paise > 0))
       AND (p_from IS NULL OR d.received_at >= (p_from::timestamp AT TIME ZONE 'Asia/Kolkata'))
       AND (p_to IS NULL OR d.received_at < ((p_to + 1)::timestamp AT TIME ZONE 'Asia/Kolkata'))
       AND (d.donation_no ILIKE v_find OR p.full_name ILIKE v_find OR p.volunteer_code ILIKE v_find
            OR d.donor_name ILIKE v_find OR d.razorpay_payment_id ILIKE v_find)
     ORDER BY d.received_at DESC, d.id LIMIT v_limit OFFSET greatest(p_offset, 0)) r;
  RETURN jsonb_build_object('rows', v_rows, 'more', jsonb_array_length(v_rows) = v_limit);
END $$;

CREATE OR REPLACE FUNCTION public.volunteer_admin_export_log(p_rows int) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE a public.volunteer_profiles := public.volunteer__admin_by_auth(auth.uid());
BEGIN PERFORM public.volunteer__audit(a.id, 'donations_exported', NULL, jsonb_build_object('rows', p_rows)); END $$;

CREATE OR REPLACE FUNCTION public.volunteer_admin_cash() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE a public.volunteer_profiles := public.volunteer__admin_by_auth(auth.uid());
BEGIN
  RETURN jsonb_build_object(
    'waiting', (SELECT coalesce(jsonb_agg(jsonb_build_object('volunteer_id', p.id, 'code', p.volunteer_code, 'name', p.full_name,
                    'own', p.id = a.id, 'total_paise', w.total, 'rows', w.rows) ORDER BY w.oldest), '[]'::jsonb)
      FROM (SELECT d.volunteer_id, sum(d.actual_amount_paise) AS total, min(d.received_at) AS oldest,
                   jsonb_agg(jsonb_build_object('id', d.id, 'no', d.donation_no, 'donor_name', d.donor_name,
                     'amount_paise', d.actual_amount_paise, 'received_at', d.received_at) ORDER BY d.received_at) AS rows
              FROM public.volunteer_donations d WHERE d.payment_status = 'recorded' GROUP BY d.volunteer_id) w
      JOIN public.volunteer_profiles p ON p.id = w.volunteer_id),
    'handovers', (SELECT coalesce(jsonb_agg(to_jsonb(h) ORDER BY h.verified_at DESC), '[]'::jsonb) FROM (
        SELECT h.id, h.amount_paise, h.verified_at, p.full_name AS name, p.volunteer_code AS code, v.full_name AS verified_by
          FROM public.volunteer_cash_handovers h JOIN public.volunteer_profiles p ON p.id = h.volunteer_id
          JOIN public.volunteer_profiles v ON v.id = h.verified_by ORDER BY h.verified_at DESC LIMIT 30) h));
END $$;

-- One handover = the notes one volunteer gave to one admin. All the entries or none.
CREATE OR REPLACE FUNCTION public.volunteer_admin_verify_cash(p_volunteer uuid, p_donations uuid[]) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  a public.volunteer_profiles := public.volunteer__admin_by_auth(auth.uid());
  v_ids uuid[]; v_sum bigint; v_campaign uuid; v_handover uuid;
BEGIN
  IF p_volunteer = a.id THEN RAISE EXCEPTION 'own_cash' USING ERRCODE = '42501'; END IF;
  SELECT array_agg(x.id), sum(x.actual_amount_paise), min(x.campaign_id::text)::uuid INTO v_ids, v_sum, v_campaign
    FROM (SELECT * FROM public.volunteer_donations
           WHERE id = ANY (p_donations) AND volunteer_id = p_volunteer AND payment_method = 'cash' AND payment_status = 'recorded'
           ORDER BY id FOR UPDATE) x;
  IF v_ids IS NULL OR cardinality(v_ids) <> (SELECT count(DISTINCT u) FROM unnest(p_donations) u) THEN RAISE EXCEPTION 'cash_changed'; END IF;
  INSERT INTO public.volunteer_cash_handovers (volunteer_id, campaign_id, amount_paise, verified_by)
  VALUES (p_volunteer, v_campaign, v_sum, a.id) RETURNING id INTO v_handover;
  UPDATE public.volunteer_donations SET payment_status = 'verified', verified_at = now(), handover_id = v_handover WHERE id = ANY (v_ids);
  PERFORM public.volunteer__audit(a.id, 'cash_verified', v_handover::text, jsonb_build_object('amount_paise', v_sum, 'entries', cardinality(v_ids)));
END $$;

CREATE OR REPLACE FUNCTION public.volunteer_admin_reject_cash(p_donation uuid, p_reason text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE a public.volunteer_profiles := public.volunteer__admin_by_auth(auth.uid()); v_no text;
BEGIN
  IF public.volunteer__clean(p_reason, 200) IS NULL THEN RAISE EXCEPTION 'reason_needed'; END IF;
  UPDATE public.volunteer_donations SET payment_status = 'rejected', reject_reason = public.volunteer__clean(p_reason, 200)
   WHERE id = p_donation AND payment_status = 'recorded' AND volunteer_id <> a.id RETURNING donation_no INTO v_no;
  IF v_no IS NULL THEN RAISE EXCEPTION 'cash_changed'; END IF;
  PERFORM public.volunteer__audit(a.id, 'cash_rejected', v_no, jsonb_build_object('reason', public.volunteer__clean(p_reason, 200)));
END $$;

CREATE OR REPLACE FUNCTION public.volunteer_admin_issues() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE a public.volunteer_profiles := public.volunteer__admin_by_auth(auth.uid());
BEGIN
  RETURN jsonb_build_object(
    'queue', (SELECT coalesce(jsonb_agg(to_jsonb(r) ORDER BY r.paid_at DESC), '[]'::jsonb) FROM (
        SELECT q.id, q.kind, q.razorpay_payment_id AS reference, q.razorpay_qr_id AS qr, q.amount_paise, q.paid_at, q.donation_id IS NOT NULL AS counted,
               p.full_name AS volunteer, p.volunteer_code AS code
          FROM public.volunteer_reconciliation_queue q LEFT JOIN public.volunteer_profiles p ON p.id = q.volunteer_id
         WHERE q.status = 'open' ORDER BY q.paid_at DESC LIMIT 200) r),
    'refunds', (SELECT coalesce(jsonb_agg(to_jsonb(r) ORDER BY r.refunded_at DESC), '[]'::jsonb) FROM (
        SELECT f.razorpay_refund_id AS id, f.amount_paise, f.refunded_at, d.donation_no AS no, p.full_name AS volunteer
          FROM public.volunteer_refunds f JOIN public.volunteer_donations d ON d.id = f.donation_id
          JOIN public.volunteer_profiles p ON p.id = d.volunteer_id ORDER BY f.refunded_at DESC LIMIT 100) r),
    'failed_events', (SELECT coalesce(jsonb_agg(to_jsonb(r) ORDER BY r.received_at DESC), '[]'::jsonb) FROM (
        SELECT event_id, event_type, attempts, error, received_at FROM public.volunteer_webhook_events
         WHERE status = 'failed' ORDER BY received_at DESC LIMIT 50) r));
END $$;

-- With a volunteer code: an uncounted payment becomes a donation of that volunteer. Without: only marked as checked.
CREATE OR REPLACE FUNCTION public.volunteer_admin_resolve(p_issue uuid, p_volunteer_code text, p_note text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  a public.volunteer_profiles := public.volunteer__admin_by_auth(auth.uid());
  c public.volunteer_campaigns := public.volunteer__campaign();
  q public.volunteer_reconciliation_queue;
  v uuid; v_donation uuid;
BEGIN
  SELECT * INTO q FROM public.volunteer_reconciliation_queue WHERE id = p_issue AND status = 'open' FOR UPDATE;
  IF q.id IS NULL THEN RAISE EXCEPTION 'not_found'; END IF;
  IF public.volunteer__clean(p_volunteer_code, 20) IS NOT NULL THEN
    IF q.donation_id IS NOT NULL THEN RAISE EXCEPTION 'already_counted'; END IF;
    SELECT id INTO v FROM public.volunteer_profiles WHERE volunteer_code = upper(btrim(p_volunteer_code));
    IF v IS NULL THEN RAISE EXCEPTION 'unknown_volunteer'; END IF;
    INSERT INTO public.volunteer_donations (volunteer_id, campaign_id, actual_amount_paise, fee_paise, tax_paise, payment_method, payment_status,
                                            razorpay_payment_id, razorpay_qr_id, received_at, verified_at)
    VALUES (v, c.id, q.amount_paise, q.fee_paise, q.tax_paise, 'upi', 'verified', q.razorpay_payment_id, q.razorpay_qr_id, q.paid_at, now())
    RETURNING id INTO v_donation;
  END IF;
  UPDATE public.volunteer_reconciliation_queue
     SET status = 'resolved', note = public.volunteer__clean(p_note, 200), resolved_by = a.id, resolved_at = now(),
         donation_id = coalesce(donation_id, v_donation), volunteer_id = coalesce(volunteer_id, v)
   WHERE id = q.id;
  PERFORM public.volunteer__audit(a.id, 'issue_resolved', q.razorpay_payment_id,
    jsonb_build_object('kind', q.kind, 'assigned_to', upper(btrim(p_volunteer_code)), 'note', public.volunteer__clean(p_note, 200)));
END $$;

CREATE OR REPLACE FUNCTION public.volunteer_admin_announce(p_message text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE a public.volunteer_profiles := public.volunteer__admin_by_auth(auth.uid());
BEGIN
  IF public.volunteer__clean(p_message, 300) IS NULL THEN RAISE EXCEPTION 'bad_request'; END IF;
  PERFORM public.volunteer__notify(NULL, 'announcement', public.volunteer__clean(p_message, 300), NULL);
  PERFORM public.volunteer__audit(a.id, 'announcement', NULL, jsonb_build_object('message', public.volunteer__clean(p_message, 300)));
END $$;

CREATE OR REPLACE FUNCTION public.volunteer_admin_audit(p_before bigint DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE a public.volunteer_profiles := public.volunteer__admin_by_auth(auth.uid());
BEGIN
  RETURN (SELECT coalesce(jsonb_agg(to_jsonb(r) ORDER BY r.id DESC), '[]'::jsonb) FROM (
    SELECT l.id, l.action, l.entity_id AS entity, l.detail, l.created_at, coalesce(p.full_name, 'Payment system') AS actor
      FROM public.volunteer_audit_logs l LEFT JOIN public.volunteer_profiles p ON p.id = l.actor_id
     WHERE p_before IS NULL OR l.id < p_before ORDER BY l.id DESC LIMIT 50) r);
END $$;

-- ── 7. Row level security, grants, realtime ─────────────────────────────────

-- For policies: no error, just NULL when the visitor is not an active volunteer.
CREATE OR REPLACE FUNCTION public.volunteer__my_id() RETURNS uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT id FROM public.volunteer_profiles WHERE auth_user_id = auth.uid() AND is_active
$$;

DO $$
DECLARE r record;
BEGIN
  FOR r IN SELECT c.oid::regclass AS t FROM pg_catalog.pg_class c JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
            WHERE n.nspname = 'public' AND c.relkind = 'r' AND c.relname LIKE 'volunteer\_%' LOOP
    EXECUTE format('ALTER TABLE %s ENABLE ROW LEVEL SECURITY', r.t);
    EXECUTE format('REVOKE ALL ON %s FROM PUBLIC, anon, authenticated', r.t);
  END LOOP;
  FOR r IN SELECT c.oid::regclass AS t FROM pg_catalog.pg_class c JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
            WHERE n.nspname = 'public' AND c.relkind = 'S' AND c.relname LIKE 'volunteer\_%' LOOP
    EXECUTE format('REVOKE ALL ON SEQUENCE %s FROM PUBLIC, anon, authenticated', r.t);
  END LOOP;
  -- Supabase lets everyone run new functions by default. Close all of ours, then open the public ones by name.
  FOR r IN SELECT p.oid::regprocedure AS f, p.proname FROM pg_catalog.pg_proc p JOIN pg_catalog.pg_namespace n ON n.oid = p.pronamespace
            WHERE n.nspname = 'public' AND p.proname LIKE 'volunteer\_%' LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC, anon, authenticated, service_role', r.f);
    IF r.proname LIKE 'volunteer\_srv\_%' THEN
      EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO service_role', r.f);
    ELSIF r.proname LIKE 'volunteer\_admin\_%' OR r.proname IN ('volunteer_dashboard', 'volunteer_set_daily_target', 'volunteer_history',
          'volunteer_leaderboard', 'volunteer_record_cash', 'volunteer_inbox', 'volunteer_session', 'volunteer__my_id') THEN
      EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO authenticated', r.f);
    END IF;
  END LOOP;
END $$;

-- Realtime needs SELECT on what it sends. These three are all a browser can read directly.
GRANT SELECT ON public.volunteer_campaign_totals TO authenticated;
GRANT SELECT (id, volunteer_id, status) ON public.volunteer_donation_sessions TO authenticated;
GRANT SELECT ON public.volunteer_notifications TO authenticated;

DROP POLICY IF EXISTS volunteer_totals_read ON public.volunteer_campaign_totals;
CREATE POLICY volunteer_totals_read ON public.volunteer_campaign_totals FOR SELECT TO authenticated
  USING ((SELECT public.volunteer__my_id()) IS NOT NULL);
DROP POLICY IF EXISTS volunteer_sessions_own ON public.volunteer_donation_sessions;
CREATE POLICY volunteer_sessions_own ON public.volunteer_donation_sessions FOR SELECT TO authenticated
  USING (volunteer_id = (SELECT public.volunteer__my_id()));
DROP POLICY IF EXISTS volunteer_notifications_own ON public.volunteer_notifications;
CREATE POLICY volunteer_notifications_own ON public.volunteer_notifications FOR SELECT TO authenticated
  USING (volunteer_id = (SELECT public.volunteer__my_id()) OR (volunteer_id IS NULL AND (SELECT public.volunteer__my_id()) IS NOT NULL));

DO $$
DECLARE t text;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_catalog.pg_publication WHERE pubname = 'supabase_realtime') THEN RETURN; END IF;
  FOREACH t IN ARRAY ARRAY['volunteer_campaign_totals', 'volunteer_donation_sessions', 'volunteer_notifications'] LOOP
    IF NOT EXISTS (SELECT 1 FROM pg_catalog.pg_publication_tables WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = t) THEN
      EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I', t);
    END IF;
  END LOOP;
END $$;
