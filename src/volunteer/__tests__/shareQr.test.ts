import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { saveFile, sharePicture } from '../lib/share';
import { bootDb, world } from './setup';

let w: Awaited<ReturnType<typeof world>>;
beforeAll(bootDb, 90_000);
beforeEach(async () => { w = await world(); });

const make = (user: string) => w.api.call(user, '/share-qr');
const mine = (user: string) => w.rpc(user, 'volunteer_share_qr');
const idOf = async (volunteer: string) => (await w.one(`SELECT razorpay_qr_id AS id FROM volunteer_qr_codes WHERE volunteer_id = $1 AND qr_type = 'share' AND provider_status = 'active'`, [volunteer])).id as string;
const issues = async () => (await w.rpc(w.admin, 'volunteer_admin_issues')).queue;

describe('permanent QR', () => {
  it('is made once per volunteer, for any amount, without an end', async () => {
    expect((await mine(w.akshat)).qr).toBeNull();
    expect((await make(w.akshat)).body).toEqual({ created: true });
    expect((await make(w.akshat)).body).toEqual({ created: false });
    await make(w.rahul);
    const sent = w.razorpay.requests.filter((r) => r.path === '/payments/qr_codes').map((r) => r.body);
    expect(sent).toHaveLength(2);
    expect(sent[0]).toMatchObject({ usage: 'multiple_use', fixed_amount: false, notes: { volunteer_id: 'MCV-002' } });
    expect(sent[0]).not.toHaveProperty('close_by');
    expect(sent[0]).not.toHaveProperty('payment_amount');
    expect(await idOf(w.akshatId)).not.toBe(await idOf(w.rahulId));
  });

  it('two taps at once leave one QR, and close the spare one', async () => {
    await Promise.all([make(w.akshat), make(w.akshat)]);
    const open = [...w.razorpay.qrs.values()].filter((q) => q.status === 'active');
    expect(open.map((q) => q.id)).toEqual([await idOf(w.akshatId)]);
  });

  it('takes many payments, all for its volunteer, with no issues for the admin', async () => {
    await make(w.akshat);
    await make(w.rahul);
    const a = await idOf(w.akshatId);
    const pays = Array.from({ length: 12 }, (_, i) => w.razorpay.pay(a, 10000 + i * 100));
    await Promise.all(pays.map((p) => w.api.credited(p)));
    await w.api.credited(pays[0]);                         // reported twice
    await w.api.credited(w.razorpay.authorize(await idOf(w.rahulId), 7700));
    const total = pays.reduce((n, p) => n + p.amount, 0);
    expect(await mine(w.akshat)).toMatchObject({ raised_paise: total, count: 12 });
    expect((await mine(w.akshat)).recent).toHaveLength(10);
    expect(await mine(w.rahul)).toMatchObject({ raised_paise: 7700, count: 1 });
    expect((await w.home(w.akshat)).totals).toEqual({ raised_paise: total, count: 12 });
    expect((await w.home(w.akshat)).campaign.raised_paise).toBe(total + 7700);
    expect(await issues()).toEqual([]);
  });

  it('never touches the donor who is standing in front of the volunteer', async () => {
    await make(w.akshat);
    const s = (await w.start(w.akshat, { mode: 'open', donor_name: 'Neha S.' })).body;
    expect(await w.qrOf(s.id)).not.toBe(await idOf(w.akshatId));
    await w.api.credited(w.razorpay.pay(await idOf(w.akshatId), 5000));
    expect((await w.rpc(w.akshat, 'volunteer_session', { p_session: s.id })).status).toBe('active');
    expect((await w.rpc(w.akshat, 'volunteer_history')).rows).toMatchObject([{ donor_name: null, share_qr: true, amount_paise: 5000 }]);
    await w.api.credited(w.razorpay.pay(await w.qrOf(s.id), 9000));
    expect((await w.rpc(w.akshat, 'volunteer_session', { p_session: s.id })).donation).toMatchObject({ donor_name: 'Neha S.', share_qr: false });
    expect(await mine(w.akshat)).toMatchObject({ raised_paise: 5000, count: 1 });
  });

  it('shows admins which volunteer it came from', async () => {
    await make(w.akshat);
    await w.api.credited(w.razorpay.pay(await idOf(w.akshatId), 5000));
    const s = (await w.start(w.akshat, { mode: 'open' })).body;
    await w.api.credited(w.razorpay.pay(await w.qrOf(s.id), 9000));
    const rows = async (p_method: string | null) => (await w.rpc(w.admin, 'volunteer_admin_donations', { p_method })).rows;
    expect(await rows('share')).toMatchObject([{ volunteer_code: 'MCV-002', amount_paise: 5000, share_qr: true }]);
    expect(await rows('upi')).toHaveLength(2);
    expect(await rows(null)).toHaveLength(2);
    expect((await w.rpc(w.admin, 'volunteer_admin_people', { p_search: 'MCV-002' })).rows[0]).toMatchObject({ raised_paise: 14000, share_paise: 5000 });
  });

  it('keeps counting while the campaign is paused, but no new one can be made', async () => {
    await make(w.akshat);
    await w.rpc(w.admin, 'volunteer_admin_campaign', { p_target_paise: 30000000, p_status: 'paused' });
    await w.api.credited(w.razorpay.pay(await idOf(w.akshatId), 5000));
    expect((await mine(w.akshat)).raised_paise).toBe(5000);
    expect((await make(w.akshat)).status).toBe(200);
    expect((await make(w.rahul)).body.error).toBe('campaign_paused');
  });

  it('finds payments without a webhook: from its own screen and from the admin sync', async () => {
    await make(w.akshat);
    w.razorpay.pay(await idOf(w.akshatId), 5000);
    expect((await w.api.call(w.akshat, '/share-qr/check')).body).toEqual({ credited: 1 });
    w.razorpay.pay(await idOf(w.akshatId), 6000);
    expect((await w.api.call(w.akshat, '/share-qr/check')).body).toEqual({ credited: 0 });      // asked a moment ago
    expect((await w.api.call(w.admin, '/admin/sync')).body).toEqual({ checked: 1, credited: 1, failed: 0 });
    expect(await mine(w.akshat)).toMatchObject({ raised_paise: 11000, count: 2 });
  });

  it('follows refunds', async () => {
    await make(w.akshat);
    const p = w.razorpay.pay(await idOf(w.akshatId), 5000);
    await w.api.credited(p);
    await w.api.webhook('refund.processed', { refund: w.razorpay.refund(p.id, 5000) });
    expect(await mine(w.akshat)).toMatchObject({ raised_paise: 0, count: 0 });
  });

  it('can be made again if it was closed at Razorpay', async () => {
    await make(w.akshat);
    const old = await idOf(w.akshatId);
    await w.api.webhook('qr_code.closed', { qr_code: { id: old } });
    expect((await mine(w.akshat)).qr).toBeNull();
    expect((await make(w.akshat)).body).toEqual({ created: true });
    expect(await idOf(w.akshatId)).not.toBe(old);
  });

  it('gives the UPI text when Razorpay sends it, and otherwise the picture', async () => {
    await make(w.akshat);
    expect((await mine(w.akshat)).qr.upi_text).toBeNull();
    expect((await w.api.call(w.akshat, '/share-qr/image')).body.image).toBe('data:image/png;base64,iVBORw==');
    w.razorpay.image.type = 'text/html';
    expect((await w.api.call(w.akshat, '/share-qr/image')).status).toBe(502);
    expect((await w.api.call(w.rahul, '/share-qr/image')).status).toBe(404);
    w.razorpay.imageContent = true;
    await make(w.rahul);
    expect((await mine(w.rahul)).qr.upi_text).toMatch(/^upi:\/\/pay\?/);
  });

  it('is only for signed-in, active volunteers, and only when payments are on', async () => {
    for (const path of ['/share-qr', '/share-qr/image', '/share-qr/check']) expect((await w.api.call(null, path)).status).toBe(401);
    await w.rpc(w.admin, 'volunteer_admin_set_active', { p_volunteer: w.akshatId, p_active: false });
    expect((await make(w.akshat)).status).toBe(403);
    w.razorpay.down = true;
    expect((await make(w.rahul)).body.error).toBe('razorpay_down');
    expect((await mine(w.rahul)).qr).toBeNull();
    const off = await world({ VOLUNTEER_PAYMENTS_ENABLED: '' });
    expect((await off.api.call(off.akshat, '/share-qr')).body.error).toBe('payments_off');
  });
});

describe('sharing the picture', () => {
  const file = new File(['x'], 'qr.png', { type: 'image/png' });
  const run = async (nav: any) => { const saved: File[] = []; return [await sharePicture(file, 'any', nav, async (f) => { saved.push(f); return true; }), saved.length]; };
  it('uses the share list, and downloads where there is none', async () => {
    expect(await run({ canShare: () => true, share: async () => {} })).toEqual(['shared', 0]);
    expect(await run({ canShare: () => true, share: async () => { throw new DOMException('', 'AbortError'); } })).toEqual(['closed', 0]);
    expect(await run({ canShare: () => true, share: async () => { throw new DOMException('', 'NotAllowedError'); } })).toEqual(['saved', 1]);
    expect(await run({ canShare: () => false })).toEqual(['saved', 1]);
    expect(await run({})).toEqual(['saved', 1]);
  });
  it('opens the chosen app directly inside the Android app', async () => {
    const calls: string[][] = [];
    const inApp = async (answer: string, saveWorks = true) => sharePicture(file, 'instagram_story', {} as any, async () => saveWorks,
      { share: (...a: string[]) => { calls.push(a); return answer; }, save: () => 'saved' });
    expect(await inApp('opened')).toBe('shared');
    expect(calls[0]).toEqual(['instagram_story', 'qr.png', 'image/png', btoa('x')]);
    expect(await inApp('missing')).toBe('missing');
    expect(await inApp('error')).toBe('saved');
    await expect(inApp('error', false)).rejects.toThrow();
    const csv = new File(['a,b'], 'x.csv', { type: 'text/csv;charset=utf-8' });
    const saved: string[][] = [];
    expect(await saveFile(csv, { share: () => 'error', save: (...a) => { saved.push(a); return 'saved'; } })).toBe(true);
    expect(saved[0]).toEqual(['x.csv', 'text/csv', btoa('a,b')]);
  });
});
