import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { ADMIN_CASH, bootDb, MIGRATION, world } from './setup';

let w: Awaited<ReturnType<typeof world>>;
beforeAll(bootDb, 90_000);
beforeEach(async () => { w = await world(); });

const cash = (user: string, amount: number, over = {}) =>
  w.rpc(user, 'volunteer_record_cash', { p_amount_paise: amount, p_donor_name: null, p_donor_phone: null, p_client_key: crypto.randomUUID(), ...over });
const verified = (volunteer: string, amount: number, at: string) => w.db.pg.query(
  `INSERT INTO volunteer_donations (volunteer_id, campaign_id, actual_amount_paise, payment_method, payment_status, razorpay_payment_id, received_at)
   SELECT $1, id, $2, 'upi', 'verified', 'pay_' || gen_random_uuid(), ${at} FROM volunteer_campaigns`, [volunteer, amount]);

describe('cash', () => {
  it('counts only after another person, an admin, verifies the handover', async () => {
    const key = crypto.randomUUID();
    const d = await cash(w.akshat, 50000, { p_client_key: key, p_donor_name: '  Neha <b>S.</b> ', p_donor_phone: '+91 98765 43210' });
    expect(d).toMatchObject({ status: 'recorded', donor_name: 'Neha b S. /b' });
    expect((await cash(w.akshat, 50000, { p_client_key: key })).id).toBe(d.id);
    expect((await w.home(w.akshat)).totals).toEqual({ raised_paise: 0, count: 0 });
    await expect(w.rpc(w.akshat, 'volunteer_admin_verify_cash', { p_volunteer: w.akshatId, p_donations: [d.id] })).rejects.toThrow('not_admin');
    await w.rpc(w.admin, 'volunteer_admin_verify_cash', { p_volunteer: w.akshatId, p_donations: [d.id] });
    await expect(w.rpc(w.admin, 'volunteer_admin_verify_cash', { p_volunteer: w.akshatId, p_donations: [d.id] })).rejects.toThrow('cash_changed');
    const h = await w.home(w.akshat);
    expect([h.totals.raised_paise, h.campaign.raised_paise, h.today.raised_paise]).toEqual([50000, 50000, 50000]);
  });

  it('an admin’s own cash counts at once, and only once', async () => {
    const key = crypto.randomUUID();
    const d = await cash(w.admin, 50000, { p_client_key: key });
    expect(d.status).toBe('verified');
    expect((await cash(w.admin, 50000, { p_client_key: key })).id).toBe(d.id);
    const h = await w.home(w.admin);
    expect([h.totals.raised_paise, h.campaign.raised_paise]).toEqual([50000, 50000]);
    expect((await w.rpc(w.admin, 'volunteer_admin_cash')).waiting).toEqual([]);
  });

  it('a new admin cannot verify the cash they collected as a volunteer', async () => {
    const d = await cash(w.akshat, 50000);
    await w.db.pg.query(`UPDATE volunteer_profiles SET role = 'admin' WHERE id = $1`, [w.akshatId]);
    await w.db.pg.exec(MIGRATION);   // running all files again changes nothing
    expect((await w.home(w.akshat)).totals.raised_paise).toBe(0);
    await expect(w.rpc(w.akshat, 'volunteer_admin_verify_cash', { p_volunteer: w.akshatId, p_donations: [d.id] })).rejects.toThrow('own_cash');
    await w.rpc(w.admin, 'volunteer_admin_verify_cash', { p_volunteer: w.akshatId, p_donations: [d.id] });
    expect((await w.home(w.akshat)).totals.raised_paise).toBe(50000);
  });

  it('the update counts cash of admins that was still waiting, and leaves volunteers’ cash waiting', async () => {
    const me = (await w.home(w.admin)).me.id;
    await cash(w.akshat, 30000);
    await w.db.pg.query(`INSERT INTO volunteer_donations (volunteer_id, campaign_id, actual_amount_paise, payment_method, payment_status, received_at)
      SELECT $1, id, 20000, 'cash', 'recorded', now() FROM volunteer_campaigns`, [me]);
    await w.db.pg.exec(`DELETE FROM volunteer_private_settings WHERE key = 'admin_cash_counted'`);
    await w.db.pg.exec(ADMIN_CASH);
    const h = await w.home(w.admin);
    expect([h.totals.raised_paise, h.campaign.raised_paise]).toEqual([20000, 20000]);
    expect((await w.rpc(w.admin, 'volunteer_admin_cash')).waiting.map((x: any) => x.total_paise)).toEqual([30000]);
  });

  it('rejected cash never counts, and bad amounts are refused', async () => {
    const d = await cash(w.akshat, 50000);
    await w.rpc(w.admin, 'volunteer_admin_reject_cash', { p_donation: d.id, p_reason: 'Entered twice' });
    expect((await w.home(w.akshat)).totals.raised_paise).toBe(0);
    for (const bad of [0, -100, 50, 10000100]) await expect(cash(w.akshat, bad)).rejects.toThrow('bad_amount');
  });
});

describe('contact details', () => {
  const save = (user: string, p_name: string, p_phone: string) => w.rpc(user, 'volunteer_save_details', { p_name, p_phone });

  it('a volunteer saves their own name and number, and an admin sees them', async () => {
    expect((await w.home(w.rahul)).me).toMatchObject({ phone: null, email: 'rahul@test.local' });
    await save(w.rahul, ' Rahul  Verma ', '+91 91234 56789');
    expect((await w.home(w.rahul)).me).toMatchObject({ name: 'Rahul Verma', phone: '9123456789' });
    const { rows } = await w.rpc(w.admin, 'volunteer_admin_people', { p_search: '9123456789' });
    expect(rows).toMatchObject([{ name: 'Rahul Verma', phone: '9123456789' }]);
    expect((await w.home(w.akshat)).me).toMatchObject({ name: 'Akshat Kumar', phone: '9876543210' });
  });

  it('anyone who signs in becomes a volunteer once, and can collect; a deactivated person stays out', async () => {
    const neha = (await w.db.pg.query<any>(`INSERT INTO auth.users (email, raw_user_meta_data) VALUES ('Neha@test.local', '{"full_name": "Neha Sharma"}') RETURNING id`)).rows[0].id;
    expect((await w.start(neha, { mode: 'open' })).status).toBe(403);
    const first = (await w.home(neha)).me;
    expect(first).toMatchObject({ code: 'MCV-004', name: 'Neha Sharma', email: 'neha@test.local', role: 'volunteer', phone: null });
    expect((await w.home(neha)).me.id).toBe(first.id);
    await save(neha, 'Neha Sharma', '9123456789');
    expect((await w.start(neha, { mode: 'open' })).status).toBe(200);
    await w.rpc(w.admin, 'volunteer_admin_set_active', { p_volunteer: first.id, p_active: false });
    await expect(w.home(neha)).rejects.toThrow('not_volunteer');
    expect((await w.one('SELECT count(*)::int AS n FROM volunteer_profiles')).n).toBe(4);
  });

  it('refuses a missing name or number, and never shows a number to other volunteers or in the log', async () => {
    for (const bad of ['', '12345', '1234567890', 'abc']) await expect(save(w.rahul, 'Rahul', bad)).rejects.toThrow('phone_needed');
    await expect(save(w.rahul, ' ', '9123456789')).rejects.toThrow('bad_name');
    await save(w.rahul, 'Rahul', '9123456789');
    await expect(w.rpc(w.akshat, 'volunteer_admin_people')).rejects.toThrow('not_admin');
    expect(JSON.stringify(await w.rpc(w.akshat, 'volunteer_leaderboard'))).not.toContain('9123456789');
    expect(JSON.stringify(await w.rpc(w.admin, 'volunteer_admin_audit'))).not.toContain('9123456789');
    await expect(w.db.as('anon', null, "SELECT volunteer_save_details('x', '9123456789')")).rejects.toThrow('permission denied');
  });
});

describe('daily target', () => {
  it('starts again at midnight in India and never touches the lifetime total', async () => {
    const midnight = `(((now() AT TIME ZONE 'Asia/Kolkata')::date)::timestamp AT TIME ZONE 'Asia/Kolkata')`;
    await verified(w.akshatId, 30000, `${midnight} - interval '1 second'`);
    await verified(w.akshatId, 20000, midnight);
    const h = await w.home(w.akshat);
    expect(h.today.raised_paise).toBe(20000);
    expect(h.totals.raised_paise).toBe(50000);
  });

  it('can be changed any time, keeps old days, and refuses nonsense', async () => {
    expect((await w.home(w.akshat)).today.target_paise).toBeNull();
    await w.db.pg.query(`INSERT INTO volunteer_daily_targets (volunteer_id, campaign_id, target_amount_paise, target_date)
      SELECT $1, id, 70000, (now() AT TIME ZONE 'Asia/Kolkata')::date - 1 FROM volunteer_campaigns`, [w.akshatId]);
    await w.rpc(w.akshat, 'volunteer_set_daily_target', { p_amount_paise: 200000 });
    await w.rpc(w.akshat, 'volunteer_set_daily_target', { p_amount_paise: 100000 });
    expect((await w.home(w.akshat)).today.target_paise).toBe(100000);
    expect((await w.one('SELECT count(*)::int AS n FROM volunteer_daily_targets')).n).toBe(2);
    for (const bad of [0, -100, 150, null]) await expect(w.rpc(w.akshat, 'volunteer_set_daily_target', { p_amount_paise: bad })).rejects.toThrow('bad_amount');
  });

  it('unlocks achievements and tells the volunteer once', async () => {
    await w.rpc(w.akshat, 'volunteer_set_daily_target', { p_amount_paise: 200000 });
    await verified(w.akshatId, 250000, 'now()');
    await verified(w.akshatId, 50000, 'now()');
    const h = await w.home(w.akshat);
    expect(h.today).toMatchObject({ raised_paise: 300000, target_paise: 200000 });
    expect(h.achievements.filter((a: any) => a.unlocked).map((a: any) => a.code)).toEqual(['first_gift', 'raised_1k', 'daily_target']);
    const inbox = await w.rpc(w.akshat, 'volunteer_inbox');
    const kinds = inbox.map((n: any) => n.kind);
    expect(kinds.filter((k: string) => k === 'target')).toHaveLength(1);
    expect(kinds.filter((k: string) => k === 'payment')).toHaveLength(2);
    expect(inbox.some((n: any) => n.message === 'You received ₹2,500.')).toBe(true);
    expect((await w.home(w.akshat)).unread).toBe(0);
  });
});

it('tells everyone about campaign milestones in Indian number format', async () => {
  await verified(w.rahulId, 14900000, 'now()');
  await verified(w.rahulId, 200000, 'now()');
  const inbox = await w.rpc(w.akshat, 'volunteer_inbox');
  expect(inbox.map((n: any) => n.message).sort()).toEqual(['Together we have raised ₹1,00,000.', 'Together we have raised ₹1,50,000.']);
});

it('ranks by verified total; on a tie the first to get there leads', async () => {
  await verified(w.rahulId, 50000, 'now()');
  await verified(w.akshatId, 50000, 'now()');
  await cash(w.akshat, 90000);
  const board = await w.rpc(w.akshat, 'volunteer_leaderboard');
  expect(board.map((r: any) => [r.rank, r.name, r.you])).toEqual([[1, 'Rahul', false], [2, 'Akshat K.', true]]);
  expect(Object.keys(board[0]).sort()).toEqual(['avatar_url', 'name', 'raised_paise', 'rank', 'you']);
});

it('history pages through everything without gaps', async () => {
  for (let i = 0; i < 25; i++) await verified(w.akshatId, 100 * (i + 1), `now() - interval '${i % 5} hours'`);
  const seen = new Set<string>();
  let last: any = null;
  for (let more = true; more;) {
    const page: any = await w.rpc(w.akshat, 'volunteer_history', { p_limit: 10, p_before: last?.received_at ?? null, p_before_id: last?.id ?? null });
    page.rows.forEach((r: any) => seen.add(r.id));
    last = page.rows.at(-1);
    more = page.more;
  }
  expect(seen.size).toBe(25);
  expect((await w.rpc(w.akshat, 'volunteer_history', { p_method: 'cash' })).rows).toHaveLength(0);
});

describe('what a browser cannot do', () => {
  const tables = ['volunteer_profiles', 'volunteer_campaigns', 'volunteer_campaign_totals', 'volunteer_totals', 'volunteer_daily_targets', 'volunteer_qr_codes',
    'volunteer_donation_sessions', 'volunteer_cash_handovers', 'volunteer_donations', 'volunteer_refunds', 'volunteer_achievements', 'volunteer_notifications',
    'volunteer_webhook_events', 'volunteer_reconciliation_queue', 'volunteer_audit_logs'];

  it('write to any table, as a volunteer or as an admin', async () => {
    for (const t of tables) {
      for (const user of [w.akshat, w.admin]) {
        await expect(w.db.as('authenticated', user, `DELETE FROM ${t}`), t).rejects.toThrow(/permission denied/);
        await expect(w.db.as('authenticated', user, `INSERT INTO ${t} DEFAULT VALUES`), t).rejects.toThrow(/permission denied/);
      }
    }
    await expect(w.db.as('authenticated', w.akshat, 'UPDATE volunteer_campaign_totals SET raised_paise = 1')).rejects.toThrow(/permission denied/);
  });

  it('read anyone else’s donations, sessions or notifications', async () => {
    await cash(w.rahul, 50000);
    await w.start(w.rahul, { mode: 'open', donor_phone: '9876543210' });
    await verified(w.rahulId, 100, 'now()');
    expect((await w.rpc(w.akshat, 'volunteer_history')).rows).toHaveLength(0);
    await expect(w.db.as('authenticated', w.akshat, 'SELECT * FROM volunteer_donations')).rejects.toThrow(/permission denied/);
    await expect(w.db.as('authenticated', w.akshat, 'SELECT donor_phone FROM volunteer_donation_sessions')).rejects.toThrow(/permission denied/);
    expect(await w.db.as('authenticated', w.akshat, 'SELECT id FROM volunteer_donation_sessions')).toHaveLength(0);
    expect(await w.db.as('authenticated', w.akshat, 'SELECT id FROM volunteer_notifications')).toHaveLength(0);
  });

  it('call payment functions, internal helpers or admin functions', async () => {
    const fns = await w.db.pg.query<any>(`SELECT p.oid::regprocedure::text AS f, proname, has_function_privilege('authenticated', p.oid, 'EXECUTE') AS auth,
      has_function_privilege('anon', p.oid, 'EXECUTE') AS anon FROM pg_proc p WHERE proname LIKE 'volunteer\\_%'`);
    expect(fns.rows.length).toBeGreaterThan(40);
    expect(fns.rows.filter((r) => r.anon)).toEqual([]);
    expect(fns.rows.filter((r) => r.auth && /^volunteer_(srv_|_)/.test(r.proname)).map((r) => r.proname)).toEqual(['volunteer__i_am_admin', 'volunteer__my_id']);
    const admin = fns.rows.filter((r) => r.proname.startsWith('volunteer_admin_'));
    for (const f of admin) {
      const nulls = f.f.replace(/^.*\(|\)$/g, '').split(',').filter(Boolean).map((t: string) => `NULL::${t}`).join(',');
      await expect(w.db.as('authenticated', w.akshat, `SELECT ${f.proname}(${nulls})`), f.proname).rejects.toThrow('not_admin');
    }
  });

  it('get in without a login, or with a deactivated account', async () => {
    await expect(w.home(crypto.randomUUID())).rejects.toThrow('not_volunteer');
    await w.rpc(w.admin, 'volunteer_admin_set_active', { p_volunteer: w.akshatId, p_active: false });
    await expect(w.home(w.akshat)).rejects.toThrow('not_volunteer');
    expect((await w.start(w.akshat, { mode: 'open' })).status).toBe(403);
    expect(await w.db.as('authenticated', w.akshat, 'SELECT * FROM volunteer_campaign_totals')).toHaveLength(0);
  });
});

it('the ledger itself refuses deletes and changed amounts', async () => {
  await verified(w.akshatId, 50000, 'now()');
  await expect(w.db.pg.exec('DELETE FROM volunteer_donations')).rejects.toThrow();
  await expect(w.db.pg.exec('UPDATE volunteer_donations SET actual_amount_paise = 1')).rejects.toThrow('donation facts');
  await expect(w.db.pg.exec('DELETE FROM volunteer_audit_logs')).rejects.toThrow();
});

describe('admin', () => {
  it('adds volunteers with their own MCV id; keeps existing logins; reports bad rows', async () => {
    await w.db.addLogin('student@test.local');
    const r = await w.api.call(w.admin, '/admin/volunteers', { people: [
      { name: 'Priya', email: 'PRIYA@test.local' }, { name: 'Student', email: 'student@test.local' },
      { name: 'Again', email: 'akshat@test.local' }, { name: '', email: 'x@test.local' }, { name: 'Bad', email: 'nope' }, { name: 'Bad', email: 'b@test.local', phone: '12' },
    ] });
    const [priya, student, ...bad] = r.body.results;
    expect(priya).toMatchObject({ ok: true, code: 'MCV-004' });
    expect(priya.password).toHaveLength(12);
    expect(student).toMatchObject({ ok: true, code: 'MCV-005', password: null });
    expect(bad.map((b: any) => b.error)).toEqual(['already_volunteer', 'bad_name', 'bad_email', 'bad_phone']);
    expect((await w.one(`SELECT count(*)::int AS n FROM auth.users WHERE email IN ('x@test.local', 'b@test.local')`)).n).toBe(0);
    expect((await w.api.call(w.akshat, '/admin/volunteers', { people: [{ name: 'X', email: 'x@test.local' }] })).status).toBe(403);
  });

  it('keeps gross, fees and refunds apart, and logs every action', async () => {
    const s = (await w.start(w.akshat, { mode: 'fixed', amount_paise: 100000 })).body;
    const p = w.razorpay.pay(await w.qrOf(s.id), 100000);
    await w.api.credited(p);
    await w.api.webhook('refund.processed', { refund: w.razorpay.refund(p.id, 25000) });
    await cash(w.rahul, 30000);
    await w.rpc(w.admin, 'volunteer_admin_campaign', { p_target_paise: 40000000, p_status: 'active' });
    const o = await w.rpc(w.admin, 'volunteer_admin_overview');
    expect(o.money).toEqual({ online_gross: 100000, cash_gross: 0, cash_waiting: 30000, refunded: 25000, fees: p.fee });
    expect(o.raised_paise).toBe(75000);
    expect(o.series.day).toHaveLength(14);
    expect(o.series.day.at(-1)).toMatchObject({ raised_paise: 75000, count: 1 });
    expect(o.series.month.at(-1).raised_paise).toBe(75000);
    expect((await w.home(w.akshat)).campaign.target_paise).toBe(40000000);
    const actions = (await w.rpc(w.admin, 'volunteer_admin_audit')).map((a: any) => a.action);
    expect(actions).toEqual(expect.arrayContaining(['campaign_changed', 'cash_recorded', 'refund_processed', 'payment_verified', 'volunteer_created']));
    expect((await w.rpc(w.admin, 'volunteer_admin_donations', { p_search: 'akshat' })).rows).toHaveLength(1);
    expect((await w.rpc(w.admin, 'volunteer_admin_people', { p_search: 'MCV-003' })).rows[0]).toMatchObject({ name: 'Rahul', cash_waiting: 30000 });
    expect((await w.rpc(w.admin, 'volunteer_admin_cash')).waiting[0]).toMatchObject({ code: 'MCV-003', total_paise: 30000 });
  });

  it('lets Mr Chikoo admins in as admins, and everybody else as a volunteer', async () => {
    const boss = await w.db.addLogin('boss@test.local');
    const student = await w.db.addLogin('student@test.local');
    await w.db.pg.query('INSERT INTO public.profiles (id, is_admin) VALUES ($1, true), ($2, false), ($3, true)', [boss, student, w.rahul]);
    expect((await w.home(student)).me).toMatchObject({ name: 'student', role: 'volunteer', phone: null });
    await expect(w.rpc(student, 'volunteer_admin_overview')).rejects.toThrow('not_admin');
    expect((await w.home(boss)).me).toMatchObject({ name: 'boss', role: 'admin' });
    expect((await w.home(boss)).me.role).toBe('admin');
    await w.rpc(boss, 'volunteer_admin_overview');
    expect((await w.home(w.rahul)).me.role).toBe('admin');
    expect((await w.home(w.akshat)).me.role).toBe('volunteer');
    // No longer a Mr Chikoo admin: access here ends as well; a real volunteer stays a volunteer
    await w.db.pg.exec('UPDATE public.profiles SET is_admin = false');
    await expect(w.home(boss)).rejects.toThrow('not_volunteer');
    expect((await w.home(w.rahul)).me.role).toBe('volunteer');
    await expect(w.rpc(w.rahul, 'volunteer_admin_overview')).rejects.toThrow('not_admin');
  });
});
