import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { bootDb, world } from './setup';

let w: Awaited<ReturnType<typeof world>>;
beforeAll(bootDb, 90_000);
beforeEach(async () => { w = await world(); });

const raised = async () => (await w.home(w.akshat)).campaign.raised_paise;

describe('QR creation', () => {
  it('asks Razorpay for a single-use 5 minute QR when the amount is fixed', async () => {
    const r = await w.start(w.akshat, { mode: 'fixed', amount_paise: 50000, donor_name: 'Neha S.' });
    expect(r.status).toBe(200);
    expect(r.body).toMatchObject({ status: 'active', amount_paise: 50000, donation: null });
    expect(r.body.qr_image_url).toMatch(/^https:/);
    const sent = w.razorpay.requests.at(-1)!.body;
    expect(sent).toMatchObject({ type: 'upi_qr', usage: 'single_use', fixed_amount: true, payment_amount: 50000 });
    expect(sent.close_by - Date.now() / 1000).toBeGreaterThan(290);
    expect(sent.notes.volunteer_id).toBe('MCV-002');
    expect(JSON.stringify(sent)).not.toContain('Neha');
  });

  it('uses one reusable QR per volunteer when the donor chooses the amount', async () => {
    const a = await w.start(w.akshat, { mode: 'open' });
    const b = await w.start(w.akshat, { mode: 'open' });
    const c = await w.start(w.rahul, { mode: 'open' });
    const sent = w.razorpay.requests.filter((r) => r.path === '/payments/qr_codes').map((r) => r.body);
    expect(sent).toHaveLength(2);
    expect(sent[0]).toMatchObject({ usage: 'multiple_use', fixed_amount: false });
    expect(sent[0].close_by).toBeUndefined();
    expect(a.body.expires_at).toBeNull();
    expect(await w.qrOf(a.body.id)).toBe(await w.qrOf(b.body.id));
    expect(await w.qrOf(c.body.id)).not.toBe(await w.qrOf(a.body.id));
    const open = await w.one(`SELECT count(*)::int AS n FROM volunteer_donation_sessions WHERE volunteer_id = $1 AND status = 'active'`, [w.akshatId]);
    expect(open.n).toBe(1);
  });

  it('gives a double tap the same session', async () => {
    const key = crypto.randomUUID();
    const a = await w.start(w.akshat, { mode: 'fixed', amount_paise: 50000, client_key: key });
    const b = await w.start(w.akshat, { mode: 'fixed', amount_paise: 50000, client_key: key });
    expect(b.body.id).toBe(a.body.id);
    expect(w.razorpay.qrs.size).toBe(1);
  });

  it('fails safely', async () => {
    expect((await w.start(w.akshat, { mode: 'fixed', amount_paise: 0 })).body.error).toBe('bad_amount');
    expect((await w.start(w.akshat, { mode: 'fixed', amount_paise: -500 })).body.error).toBe('bad_amount');
    expect((await w.start(w.akshat, { mode: 'open', donor_phone: '123' })).body.error).toBe('bad_phone');
    expect((await w.api.call(null, '/sessions', { mode: 'open' })).status).toBe(401);
    w.razorpay.openQrAllowed = false;
    expect((await w.start(w.akshat, { mode: 'open' })).body.error).toBe('open_unavailable');
    w.razorpay.down = true;
    expect((await w.start(w.akshat, { mode: 'fixed', amount_paise: 50000 })).body.error).toBe('razorpay_down');
    await w.rpc(w.admin, 'volunteer_admin_campaign', { p_target_paise: 30000000, p_status: 'paused' });
    expect((await w.start(w.akshat, { mode: 'fixed', amount_paise: 50000 })).body.error).toBe('campaign_paused');
  });
});

it('makes no QR at all until payments are switched on', async () => {
  const off = await world({ VOLUNTEER_PAYMENTS_ENABLED: '' });
  expect(await off.start(off.akshat, { mode: 'open' })).toMatchObject({ status: 503, body: { error: 'payments_off' } });
  expect(off.razorpay.requests).toHaveLength(0);
});

describe('verified payments', () => {
  it('a donor who chooses ₹347 counts as exactly ₹347 everywhere', async () => {
    const s = (await w.start(w.akshat, { mode: 'open', donor_name: 'Neha S.' })).body;
    const p = w.razorpay.pay(await w.qrOf(s.id), 34700);
    expect((await w.api.credited(p)).status).toBe(200);
    const after = await w.rpc(w.akshat, 'volunteer_session', { p_session: s.id });
    expect(after.status).toBe('completed');
    expect(after.donation).toMatchObject({ amount_paise: 34700, donor_name: 'Neha S.', reference: p.id, volunteer_code: 'MCV-002', status: 'verified' });
    const h = await w.home(w.akshat);
    expect(h.campaign.raised_paise).toBe(34700);
    expect(h.today.raised_paise).toBe(34700);
    expect(h.totals).toEqual({ raised_paise: 34700, count: 1 });
    expect((await w.home(w.rahul)).campaign.raised_paise).toBe(34700);
    expect((await w.home(w.rahul)).totals.raised_paise).toBe(0);
    expect((await w.rpc(w.akshat, 'volunteer_history')).rows[0].amount_paise).toBe(34700);
    expect((await w.rpc(w.rahul, 'volunteer_leaderboard'))[0]).toMatchObject({ rank: 1, name: 'Akshat K.', raised_paise: 34700, you: false });
  });

  it('counts a payment once, however often it is reported', async () => {
    const s = (await w.start(w.akshat, { mode: 'fixed', amount_paise: 50000 })).body;
    const p = w.razorpay.pay(await w.qrOf(s.id), 50000);
    await w.api.credited(p, { id: 'evt_1' });
    expect((await w.api.credited(p, { id: 'evt_1' })).body.status).toBe('already_done');
    await Promise.all([w.api.credited(p), w.api.credited(p), w.api.call(w.akshat, `/sessions/${s.id}/check`)]);
    expect(await raised()).toBe(50000);
    expect((await w.home(w.akshat)).totals.count).toBe(1);
  });

  it('adds up many donations arriving together', async () => {
    const a = (await w.start(w.akshat, { mode: 'open' })).body;
    const b = (await w.start(w.rahul, { mode: 'open' })).body;
    const qa = await w.qrOf(a.id);
    const qb = await w.qrOf(b.id);
    const pays = Array.from({ length: 30 }, (_, i) => w.razorpay.pay(i % 2 ? qa : qb, 10000 + i * 100));
    await Promise.all(pays.map((p) => w.api.credited(p)));
    expect(await raised()).toBe(pays.reduce((n, p) => n + p.amount, 0));
    const sum = await w.one('SELECT sum(raised_paise)::int AS n FROM volunteer_totals');
    expect(sum.n).toBe(await raised());
  });

  it('takes the amount from Razorpay, not from the webhook body', async () => {
    const s = (await w.start(w.akshat, { mode: 'open' })).body;
    const p = w.razorpay.pay(await w.qrOf(s.id), 10000);
    await w.api.credited({ ...p, amount: 99900000 });
    expect(await raised()).toBe(10000);
  });

  it('rejects unsigned, forged and foreign webhooks', async () => {
    const s = (await w.start(w.akshat, { mode: 'open' })).body;
    const p = w.razorpay.pay(await w.qrOf(s.id), 10000);
    expect((await w.api.credited(p, { signature: '' })).status).toBe(400);
    expect((await w.api.credited(p, { signature: 'a'.repeat(64) })).status).toBe(400);
    // Signed, but the payment does not exist on our Razorpay account
    expect((await w.api.credited({ ...p, id: 'pay_Invented' })).status).toBe(500);
    expect(await raised()).toBe(0);
  });

  it('ignores failed and foreign-currency payments, and retries one that is not captured yet', async () => {
    const s = (await w.start(w.akshat, { mode: 'open' })).body;
    const qr = await w.qrOf(s.id);
    const failed = w.razorpay.pay(qr, 10000, { status: 'failed', captured: false });
    expect((await w.api.credited(failed, { id: 'evt_x' })).status).toBe(500);
    await w.api.credited(w.razorpay.pay(qr, 10000, { currency: 'USD' }));
    expect(await raised()).toBe(0);
    Object.assign(w.razorpay.payments.get(failed.id), { status: 'captured', captured: true });
    expect((await w.api.credited(failed, { id: 'evt_x' })).status).toBe(200);
    expect(await raised()).toBe(10000);
  });

  it('finds the payment without any webhook through the status check, at most every 8 seconds', async () => {
    const s = (await w.start(w.akshat, { mode: 'open' })).body;
    expect((await w.api.call(w.akshat, `/sessions/${s.id}/check`)).body.status).toBe('active');
    w.razorpay.pay(await w.qrOf(s.id), 34700);
    const calls = w.razorpay.requests.length;
    expect((await w.api.call(w.akshat, `/sessions/${s.id}/check`)).body.status).toBe('active');
    expect(w.razorpay.requests.length).toBe(calls);
    await w.db.pg.query(`UPDATE volunteer_donation_sessions SET checked_at = now() - interval '9 seconds'`);
    expect((await w.api.call(w.akshat, `/sessions/${s.id}/check`)).body).toMatchObject({ status: 'completed', donation: { amount_paise: 34700 } });
    expect((await w.api.call(w.rahul, `/sessions/${s.id}/check`)).status).toBe(404);
  });
});

describe('authorized payments', () => {
  const captures = () => w.razorpay.requests.filter((r) => r.path.endsWith('/capture'));
  const authorized = (payment: any, opts = {}) => w.api.webhook('payment.authorized', { payment }, opts);
  const statusOf = (id: string) => w.razorpay.payments.get(id).status;
  const allowCheck = () => w.db.pg.query(`UPDATE volunteer_donation_sessions SET checked_at = now() - interval '9 seconds'`);

  it('are captured for the exact amount and credited once, also when the webhook is sent again', async () => {
    const s = (await w.start(w.akshat, { mode: 'open', donor_name: 'Neha S.' })).body;
    const p = w.razorpay.authorize(await w.qrOf(s.id), 34700);
    expect((await w.api.credited(p, { id: 'evt_1' })).status).toBe(200);
    expect((await w.api.credited(p, { id: 'evt_1' })).body.status).toBe('already_done');
    expect((await w.api.credited(p)).status).toBe(200);
    expect((await authorized(p)).status).toBe(200);
    expect(captures()).toMatchObject([{ method: 'POST', path: `/payments/${p.id}/capture`, body: { amount: 34700, currency: 'INR' } }]);
    expect(statusOf(p.id)).toBe('captured');
    expect(await raised()).toBe(34700);
    const row = await w.one('SELECT fee_paise::int AS fee, donor_name FROM volunteer_donations');
    expect(row).toEqual({ fee: w.razorpay.payments.get(p.id).fee, donor_name: 'Neha S.' });
  });

  it('are found from payment.authorized alone, for both kinds of QR', async () => {
    const a = (await w.start(w.akshat, { mode: 'open' })).body;
    const b = (await w.start(w.rahul, { mode: 'fixed', amount_paise: 50000 })).body;
    expect((await authorized(w.razorpay.authorize(await w.qrOf(a.id), 20000, { notes: [] }))).status).toBe(200);
    expect((await authorized(w.razorpay.authorize(await w.qrOf(b.id), 50000, { notes: [] }))).status).toBe(200);
    expect((await w.home(w.akshat)).totals.raised_paise).toBe(20000);
    expect((await w.home(w.rahul)).totals.raised_paise).toBe(50000);
  });

  it('are captured by the status check and by the admin sync', async () => {
    const s = (await w.start(w.akshat, { mode: 'fixed', amount_paise: 50000 })).body;
    w.razorpay.authorize(await w.qrOf(s.id), 50000);
    expect((await w.api.call(w.akshat, `/sessions/${s.id}/check`)).body).toMatchObject({ status: 'completed', donation: { amount_paise: 50000 } });
    const open = (await w.start(w.rahul, { mode: 'open' })).body;
    w.razorpay.authorize(await w.qrOf(open.id), 20000);
    expect((await w.api.call(w.admin, '/admin/sync')).body).toEqual({ checked: 1, credited: 1, failed: 0 });
    expect(await raised()).toBe(70000);
  });

  it('are tried again when the capture fails', async () => {
    const s = (await w.start(w.akshat, { mode: 'open' })).body;
    const qr = await w.qrOf(s.id);
    const p = w.razorpay.authorize(qr, 20000);
    w.razorpay.captureDown = true;
    expect((await w.api.credited(p, { id: 'evt_1' })).status).toBe(500);
    expect((await w.api.call(w.akshat, `/sessions/${s.id}/check`)).body.status).toBe('active');
    expect((await w.api.call(w.admin, '/admin/sync')).body).toEqual({ checked: 1, credited: 0, failed: 1 });
    expect(await raised()).toBe(0);
    w.razorpay.captureDown = false;
    expect((await w.api.credited(p, { id: 'evt_1' })).status).toBe(200);
    expect(await raised()).toBe(20000);
  });

  it('do not hold up other payments to the same QR', async () => {
    const s = (await w.start(w.akshat, { mode: 'open' })).body;
    const qr = await w.qrOf(s.id);
    w.razorpay.authorize(qr, 20000);
    w.razorpay.pay(qr, 30000);
    w.razorpay.captureDown = true;
    await allowCheck();
    expect((await w.api.call(w.akshat, `/sessions/${s.id}/check`)).body).toMatchObject({ status: 'completed', donation: { amount_paise: 30000 } });
  });

  it('are credited once when two captures race, or when the answer to a capture is lost', async () => {
    const s = (await w.start(w.akshat, { mode: 'open' })).body;
    const qr = await w.qrOf(s.id);
    const p = w.razorpay.authorize(qr, 20000);
    w.razorpay.beforeCapture = (x) => { if (x.status === 'authorized') w.razorpay.capture(x.id); };
    const all = await Promise.all([w.api.credited(p), authorized(p), w.api.call(w.akshat, `/sessions/${s.id}/check`)]);
    expect(all.map((r) => r.status)).toEqual([200, 200, 200]);
    expect(await raised()).toBe(20000);
    w.razorpay.captureDown = true;                       // captured at Razorpay, but we get an error
    expect((await w.api.credited(w.razorpay.authorize(qr, 30000))).status).toBe(200);
    expect(await raised()).toBe(50000);
    expect((await w.home(w.akshat)).totals.count).toBe(2);
  });

  it('are never captured for a QR we do not know, or for other products', async () => {
    w.razorpay.qrs.set('qr_Shop', { id: 'qr_Shop' });
    const shop = w.razorpay.authorize('qr_Shop', 70000);
    expect((await w.api.credited(shop)).status).toBe(200);
    expect((await authorized(shop)).status).toBe(200);
    expect((await authorized(w.razorpay.authorize('no_qr', 70000))).status).toBe(200);
    const lost = w.razorpay.authorize('qr_Lost', 70000, { notes: { app: 'mr-chikoo-volunteers' } });
    expect((await w.api.credited(lost)).status).toBe(500);
    expect((await authorized(lost)).status).toBe(500);
    const before = w.razorpay.requests.length;
    expect((await authorized(w.razorpay.authorize('no_qr', 9900, { order_id: 'order_Certificate' }))).status).toBe(200);
    expect(w.razorpay.requests.length).toBe(before);     // not even looked up
    expect(captures()).toHaveLength(0);
    expect(await raised()).toBe(0);
  });

  it('wait safely while the database does not have volunteer_srv_qr yet, and captured payments still count', async () => {
    const s = (await w.start(w.akshat, { mode: 'open' })).body;
    const qr = await w.qrOf(s.id);
    await w.db.pg.exec('DROP FUNCTION volunteer_srv_qr(text)');      // the next test's migration run puts it back
    const p = w.razorpay.authorize(qr, 20000);
    expect((await w.api.credited(p)).status).toBe(500);
    expect((await w.api.credited(w.razorpay.pay(qr, 30000))).status).toBe(200);
    expect(captures()).toHaveLength(0);
    expect(await raised()).toBe(30000);
  });

  it('are never captured for a wrong amount or currency', async () => {
    const s = (await w.start(w.akshat, { mode: 'fixed', amount_paise: 50000 })).body;
    const qr = await w.qrOf(s.id);
    expect((await w.api.credited(w.razorpay.authorize(qr, 40000))).status).toBe(500);
    expect((await w.api.credited(w.razorpay.authorize(qr, 50000, { currency: 'USD' }))).status).toBe(500);
    expect(captures()).toHaveLength(0);
    expect(await raised()).toBe(0);
  });
});

describe('late and unclear payments', () => {
  const issues = async () => (await w.rpc(w.admin, 'volunteer_admin_issues')).queue;

  it('still credits an expired or cancelled fixed QR to the right donor', async () => {
    const s = (await w.start(w.akshat, { mode: 'fixed', amount_paise: 50000, donor_name: 'Neha S.' })).body;
    await w.db.pg.query(`UPDATE volunteer_donation_sessions SET expires_at = now() - interval '1 second'`);
    expect((await w.api.call(w.akshat, `/sessions/${s.id}/check`)).body.status).toBe('expired');
    await w.api.credited(w.razorpay.pay(await w.qrOf(s.id), 50000));
    const after = await w.rpc(w.akshat, 'volunteer_session', { p_session: s.id });
    expect(after).toMatchObject({ status: 'completed', donation: { donor_name: 'Neha S.' } });
    expect(await issues()).toHaveLength(0);
  });

  it('records a payment to the reusable QR when nobody is collecting, without a donor name', async () => {
    const s = (await w.start(w.akshat, { mode: 'open', donor_name: 'Neha S.' })).body;
    const qr = await w.qrOf(s.id);
    await w.api.call(w.akshat, `/sessions/${s.id}/cancel`);
    expect(w.razorpay.qrs.get(qr).status).toBe('active');
    await w.api.credited(w.razorpay.pay(qr, 20000, { created_at: Math.floor(Date.now() / 1000) + 60 }));
    expect(await raised()).toBe(20000);
    expect((await w.rpc(w.akshat, 'volunteer_history')).rows[0].donor_name).toBeNull();
    expect(await issues()).toMatchObject([{ kind: 'late_payment', counted: true, code: 'MCV-002' }]);
  });

  it('records a second payment to the same screen as its own anonymous donation', async () => {
    const s = (await w.start(w.akshat, { mode: 'open', donor_name: 'Neha S.' })).body;
    const qr = await w.qrOf(s.id);
    await w.api.credited(w.razorpay.pay(qr, 20000));
    await w.api.credited(w.razorpay.pay(qr, 30000));
    expect(await raised()).toBe(50000);
    const rows = (await w.rpc(w.akshat, 'volunteer_history')).rows;
    expect(rows.map((r: any) => r.donor_name).sort()).toEqual(['Neha S.', null].sort());
    expect(await issues()).toMatchObject([{ kind: 'extra_payment', counted: true }]);
  });

  it('does not guess the donor when the previous one may still be paying', async () => {
    const first = (await w.start(w.akshat, { mode: 'open', donor_name: 'Rahul' })).body;
    await w.db.pg.query(`UPDATE volunteer_donation_sessions SET created_at = now() - interval '2 minutes'`);
    const second = (await w.start(w.akshat, { mode: 'open', donor_name: 'Priya' })).body;
    await w.api.credited(w.razorpay.pay(await w.qrOf(first.id), 20000, { created_at: Math.floor(Date.now() / 1000) + 2 }));
    const after = await w.rpc(w.akshat, 'volunteer_session', { p_session: second.id });
    expect(after).toMatchObject({ status: 'completed', donation: { amount_paise: 20000, donor_name: null } });
    expect(await issues()).toMatchObject([{ kind: 'ambiguous_donor' }]);
  });

  it('holds a payment to an unknown volunteer QR until an admin assigns it, once', async () => {
    const p = w.razorpay.pay('qr_Lost', 70000, { notes: { app: 'mr-chikoo-volunteers' } });
    await w.api.credited(p);
    await w.api.credited(p);
    expect(await raised()).toBe(0);
    const [issue] = await issues();
    expect(issue).toMatchObject({ kind: 'unknown_qr', counted: false });
    await w.rpc(w.admin, 'volunteer_admin_resolve', { p_issue: issue.id, p_volunteer_code: 'mcv-003', p_note: 'Rahul showed the receipt' });
    await w.api.credited(p);
    expect(await raised()).toBe(70000);
    expect((await w.home(w.rahul)).totals.raised_paise).toBe(70000);
    expect(await issues()).toHaveLength(0);
  });

  it('leaves other QR codes of the same merchant alone', async () => {
    await w.api.credited(w.razorpay.pay('qr_Shop', 70000));
    expect(await raised()).toBe(0);
    expect(await issues()).toHaveLength(0);
  });

  it('admin sync picks up payments whose webhook was lost', async () => {
    const s = (await w.start(w.akshat, { mode: 'open' })).body;
    w.razorpay.pay(await w.qrOf(s.id), 20000);
    expect((await w.api.call(w.akshat, '/admin/sync')).status).toBe(403);
    expect((await w.api.call(w.admin, '/admin/sync')).body).toEqual({ checked: 1, credited: 1, failed: 0 });
    expect(await raised()).toBe(20000);
  });
});

describe('refunds', () => {
  it('reduce every total by the refunded amount, once', async () => {
    const s = (await w.start(w.akshat, { mode: 'fixed', amount_paise: 50000 })).body;
    const p = w.razorpay.pay(await w.qrOf(s.id), 50000);
    await w.api.credited(p);
    const part = w.razorpay.refund(p.id, 20000);
    await w.api.webhook('refund.processed', { refund: part, payment: p });
    await w.api.webhook('refund.processed', { refund: part, payment: p });
    let h = await w.home(w.akshat);
    expect([h.campaign.raised_paise, h.totals.raised_paise, h.today.raised_paise, h.totals.count]).toEqual([30000, 30000, 30000, 1]);
    await w.api.webhook('refund.processed', { refund: w.razorpay.refund(p.id, 30000), payment: p });
    h = await w.home(w.akshat);
    expect([h.campaign.raised_paise, h.totals.raised_paise, h.totals.count]).toEqual([0, 0, 0]);
    expect((await w.rpc(w.akshat, 'volunteer_history')).rows[0]).toMatchObject({ status: 'refunded', amount_paise: 50000, refunded_paise: 50000 });
  });

  it('works when the refund is reported before the payment, and ignores other products', async () => {
    const s = (await w.start(w.akshat, { mode: 'open' })).body;
    const p = w.razorpay.pay(await w.qrOf(s.id), 50000);
    const r = w.razorpay.refund(p.id, 20000);
    expect((await w.api.webhook('refund.processed', { refund: r })).status).toBe(200);
    await w.api.credited(p);
    expect(await raised()).toBe(30000);
    expect((await w.api.webhook('refund.processed', { refund: { ...r, id: 'rfnd_c', payment_id: 'pay_certificate' } })).status).toBe(200);
    expect(await raised()).toBe(30000);
  });
});
