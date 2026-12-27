// Demo mode (VITE_VOLUNTEER_MODE=demo): the real database rules and payment backend, running inside this browser tab.
// Nothing leaves the phone and no money can move. main.tsx never loads this file in a live build.
import { PGlite } from '@electric-sql/pglite';
import migration from '../../../supabase/migrations/20261227_volunteers.sql?raw';
import details from '../../../supabase/migrations/20261228_volunteer_details.sql?raw';
import capture from '../../../supabase/migrations/20261230_volunteer_capture.sql?raw';
import share from '../../../supabase/migrations/20261231_volunteer_share_qr.sql?raw';
import safety from '../../../supabase/migrations/20270101_volunteer_safety.sql?raw';
import { leaveDevice } from '../safety/device';
import { FakeRazorpay, LocalDb, localApi } from '../local/localBackend';
import { AppError, KNOWN_CODES, type Backend, type LiveEvent } from './types';

const USER_KEY = 'chikoo-volunteer-demo-user';

/** Names and totals from the approved design. The rest make the campaign total ₹1,46,500. */
const PEOPLE: [name: string, rupees: number][] = [
  ['Aman', 12400], ['Rahul', 10200], ['Priya', 9500], ['Akshat', 8450], ['Rohan', 7300], ['Kavya', 6250], ['Dev', 5900],
  ['Meera Nair', 5850], ['Arjun Singh', 5800], ['Sana Khan', 5700], ['Vikram Rao', 5650], ['Isha Patel', 5600], ['Kabir Das', 5500], ['Nisha Gupta', 5450],
  ['Aditya Joshi', 5400], ['Pooja Iyer', 5350], ['Farhan Ali', 5300], ['Riya Sen', 5250], ['Manav Shah', 5200], ['Tara Bose', 5150], ['Yash Verma', 5100],
  ['Diya Menon', 5050], ['Harsh Jain', 5150],
];

async function seed(db: LocalDb) {
  for (const [name] of PEOPLE) await db.pg.query('INSERT INTO auth.users (email) VALUES ($1)', [`${name.split(' ')[0].toLowerCase()}@demo.local`]);
  await db.addLogin('admin@demo.local');
  // MCV-001 Aman ... MCV-004 Akshat, as in the design
  await db.pg.query(`INSERT INTO volunteer_profiles (auth_user_id, volunteer_code, full_name, email, created_at)
    SELECT u.id, volunteer__next_code(), p.name, u.email, now() - interval '30 days'
      FROM unnest($1::text[]) WITH ORDINALITY p(name, n) JOIN auth.users u ON u.email = lower(split_part(p.name, ' ', 1)) || '@demo.local' ORDER BY p.n`,
    [PEOPLE.map((p) => p[0])]);
  await db.rpc('service_role', null, 'volunteer_srv_make_admin', { p_email: 'admin@demo.local', p_name: 'Demo Admin' });

  const insert = (code: string, donor: string | null, rupees: number, method: string, at: string) => db.pg.query(
    `INSERT INTO volunteer_donations (volunteer_id, campaign_id, donor_name, actual_amount_paise, fee_paise, payment_method, payment_status, razorpay_payment_id, received_at, verified_at)
     SELECT p.id, c.id, $2, $3::bigint * 100, CASE WHEN $4 = 'upi' THEN $3::bigint * 2 ELSE 0 END, $4, 'verified',
            CASE WHEN $4 = 'upi' THEN 'pay_Demo' || substr(md5(random()::text), 1, 10) END, ${at}, now()
       FROM volunteer_profiles p, volunteer_campaigns c WHERE p.volunteer_code = $1`, [code, donor, rupees, method]);

  await db.pg.exec('BEGIN');
  for (const [i, [, total]] of PEOPLE.entries()) {
    if (i === 3) continue;
    const code = `MCV-${String(i + 1).padStart(3, '0')}`;
    await insert(code, null, Math.floor(total / 200) * 100, 'upi', `now() - interval '${3 + (i % 9)} days'`);
    await insert(code, null, total - Math.floor(total / 200) * 100, 'upi', `now() - interval '${2 + (i % 5)} days'`);
  }
  // Akshat: 32 donations, ₹8,450 in all, ₹1,200 of them today
  const day = (back: number, time: string) => `(((now() AT TIME ZONE 'Asia/Kolkata')::date - ${back}) + time '${time}') AT TIME ZONE 'Asia/Kolkata'`;
  for (let i = 0; i < 27; i++) await insert('MCV-004', i % 3 ? null : 'Well-wisher', i < 26 ? 200 : 550, i % 4 ? 'upi' : 'cash', day(2 + (i >> 2), `${10 + (i % 8)}:1${i % 10}`));
  await insert('MCV-004', 'Aman', 200, 'upi', day(1, '11:07'));
  await insert('MCV-004', 'Priya', 300, 'cash', day(1, '14:18'));
  await insert('MCV-004', 'Rahul', 1000, 'upi', day(1, '16:32'));
  // 9:15 and 10:24 like the design, or a moment ago when the demo is opened earlier in the day
  await insert('MCV-004', null, 700, 'cash', `least(${day(0, '09:15')}, greatest(now() - interval '70 minutes', ${day(0, '00:00')}))`);
  await insert('MCV-004', 'Neha S.', 500, 'upi', `least(${day(0, '10:24')}, now() - interval '1 minute')`);
  // The seed writes a month of history at once: keep only the newest message and those that read well today
  await db.pg.exec(`DELETE FROM volunteer_notifications WHERE volunteer_id IS NULL OR (kind = 'payment' AND message NOT LIKE '%₹500.%' AND message NOT LIKE '%₹700%')`);
  await db.pg.exec('COMMIT');

  const akshat = (await db.pg.query<{ id: string }>(`SELECT id FROM auth.users WHERE email = 'akshat@demo.local'`)).rows[0].id;
  await db.rpc('authenticated', akshat, 'volunteer_set_daily_target', { p_amount_paise: 200000 });

  // Everyone but Dev is approved for sharing. These numbers belong to nobody.
  await db.pg.exec(`UPDATE volunteer_profiles SET is_adult = true, location_approved = true, phone = '98765' || lpad(substr(volunteer_code, 5), 5, '0') WHERE role = 'volunteer' AND volunteer_code NOT IN ('MCV-004', 'MCV-007');
    UPDATE volunteer_profiles SET location_approved = true WHERE volunteer_code = 'MCV-004';
    UPDATE volunteer_profiles SET is_adult = false, phone = '9876500007' WHERE volunteer_code = 'MCV-007';
    INSERT INTO volunteer_support_contacts (name, designation, phone, availability, emergency_role, priority) VALUES
      ('Asha Kulkarni', 'Volunteers lead', '9876500101', '9 am to 9 pm', 'primary', 1), ('Nikhil Joshi', 'Co-ordinator', '9876500102', NULL, 'primary', 2),
      ('Sara Pinto', 'Content head', '9876500103', NULL, 'backup', 3), ('Om Patil', 'Videography', '9876500104', NULL, NULL, 4);`);
}

/** Puts other demo volunteers around the person who tries the demo: 50, 150 and 350 metres away, one too far, one with an old position. */
const AROUND: [code: string, north: number, east: number, age: number][] = [['MCV-002', 150, 0, 0], ['MCV-003', 0, 50, 0], ['MCV-001', -280, -210, 0], ['MCV-005', 900, 300, 0], ['MCV-006', -600, 500, 170]];
async function placeOthers(db: LocalDb, lat: number, lng: number) {
  for (const [code, north, east, age] of AROUND) {
    await db.pg.query(`WITH p AS (SELECT p.id, c.id AS campaign FROM volunteer_profiles p, volunteer_campaigns c WHERE volunteer_code = $1),
        s AS (INSERT INTO volunteer_shifts (volunteer_id, campaign_id, started_at, location_consent, nearby_visibility)
              SELECT id, campaign, now() - interval '95 minutes', true, true FROM p ON CONFLICT DO NOTHING)
      SELECT 1`, [code]);
    await db.pg.query(`INSERT INTO volunteer_locations (volunteer_id, shift_id, campaign_id, lat, lng, accuracy_metres, captured_at)
      SELECT s.volunteer_id, s.id, s.campaign_id, $2, $3, 14, now() - $4::int * interval '1 second' FROM volunteer_shifts s JOIN volunteer_profiles p ON p.id = s.volunteer_id
       WHERE p.volunteer_code = $1 AND s.status = 'active'
      ON CONFLICT (volunteer_id) DO UPDATE SET lat = excluded.lat, lng = excluded.lng, captured_at = excluded.captured_at, updated_at = now()`,
      [code, lat + north / 111_195, lng + east / (111_195 * Math.cos((lat * Math.PI) / 180)), age]);
  }
}

export async function demoBackend(): Promise<Backend> {
  const db = new LocalDb(await PGlite.create());
  await db.migrate([migration, details, capture, share, safety].join('\n'));
  await seed(db);
  const razorpay = new FakeRazorpay();
  razorpay.imageContent = true;
  const local = localApi(db, razorpay);
  const listeners = new Set<(e: LiveEvent) => void>();
  const emit = (...events: LiveEvent[]) => events.forEach((e) => listeners.forEach((l) => l(e)));
  const authListeners = new Set<(s: 'in' | 'out' | 'recovery') => void>();
  let user = sessionStorage.getItem(USER_KEY);
  const userId = async () => (await db.pg.query<{ id: string }>('SELECT id FROM auth.users WHERE email = $1', [user])).rows[0]?.id ?? null;
  const known = (err: any): never => {
    if (!KNOWN_CODES.has(err?.message)) console.error('[Volunteer demo]', err);
    throw new AppError(KNOWN_CODES.has(err?.message) ? err.message : 'unknown');
  };

  return {
    async rpc(name, args = {}) {
      if (name === 'volunteer_location_save') await placeOthers(db, args.p_lat as number, args.p_lng as number);
      const out = await db.rpc('authenticated', await userId(), name, args).catch(known);
      if (/^volunteer_(sos_|admin_sos_set)/.test(name)) emit({ type: 'sos' });
      if (name.startsWith('volunteer_admin_') && !/overview|people|donations|audit|issues|_cash$|sos|map|push|contact/.test(name) || /(verify|reject)_cash$/.test(name)) emit({ type: 'totals' }, { type: 'notification' });
      return out as any;
    },
    async api(path, body = {}) {
      const res = await local.call(await userId(), path, body);
      if (res.status >= 400) throw new AppError(res.body.error);
      return res.body;
    },
    subscribe(cb) { listeners.add(cb); return () => { listeners.delete(cb); }; },
    subscribeLocations() { return () => {}; },
    auth: {
      async signedIn() { return !!(await userId()); },
      async signIn(email) {
        const before = user;
        user = email.trim().toLowerCase();
        if (!(await userId())) { user = before; throw new AppError('bad_login'); }
        sessionStorage.setItem(USER_KEY, user);
        authListeners.forEach((l) => l('in'));
      },
      /** A new person, to try joining. */
      async google() {
        await db.pg.query(`INSERT INTO auth.users (email, raw_user_meta_data) VALUES ('neha@demo.local', '{"full_name": "Neha Sharma"}') ON CONFLICT DO NOTHING`);
        await this.signIn('neha@demo.local', '');
      },
      async signOut() { await leaveDevice(async (p_endpoint) => db.rpc('authenticated', await userId(), 'volunteer_sign_out', { p_endpoint })); user = null; sessionStorage.removeItem(USER_KEY); authListeners.forEach((l) => l('out')); },
      async sendReset() {},
      async setPassword() {},
      onChange(cb) { authListeners.add(cb); return () => { authListeners.delete(cb); }; },
    },
    demo: {
      accounts: [{ label: 'Volunteer (Akshat)', email: 'akshat@demo.local' }, { label: 'Administrator', email: 'admin@demo.local' }],
      async pay(sessionId, paise) {
        const { rows } = await db.pg.query<{ id: string }>(
          'SELECT q.razorpay_qr_id AS id FROM volunteer_qr_codes q JOIN volunteer_donation_sessions s ON s.qr_code_id = q.id WHERE s.id = $1', [sessionId]);
        await local.credited(razorpay.pay(rows[0].id, paise));
        emit({ type: 'session' }, { type: 'totals' }, { type: 'notification' });
      },
      async payShare(paise) {
        const { rows } = await db.pg.query<{ id: string }>(
          `SELECT q.razorpay_qr_id AS id FROM volunteer_qr_codes q JOIN volunteer_profiles p ON p.id = q.volunteer_id WHERE q.qr_type = 'share' AND p.auth_user_id = $1`, [await userId()]);
        await local.credited(razorpay.pay(rows[0].id, paise));
        emit({ type: 'totals' }, { type: 'notification' });
      },
      async othersDonate() {
        for (const [code, rupees] of [['MCV-005', 250], ['MCV-006', 1000]] as const) {
          await db.pg.query(`INSERT INTO volunteer_donations (volunteer_id, campaign_id, actual_amount_paise, payment_method, payment_status, razorpay_payment_id, received_at)
            SELECT p.id, c.id, $2, 'upi', 'verified', 'pay_Demo' || md5(random()::text), now() FROM volunteer_profiles p, volunteer_campaigns c WHERE p.volunteer_code = $1`, [code, rupees * 100]);
          emit({ type: 'totals' });
        }
      },
    },
  };
}
