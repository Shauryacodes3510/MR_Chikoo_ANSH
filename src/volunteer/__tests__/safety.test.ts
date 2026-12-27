import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { localApi } from '../local/localBackend';
import { bootDb, world } from './setup';

let w: Awaited<ReturnType<typeof world>>;
beforeAll(bootDb, 90_000);
beforeEach(async () => { w = await world(); });

// Volunteer A = Akshat, volunteer B = Rahul. One degree of latitude is about 111,195 metres.
const HOME = { lat: 18.5204, lng: 73.8567 };
const north = (metres: number) => ({ lat: HOME.lat + metres / 111_195, lng: HOME.lng });
const save = (user: string, at: { lat: number; lng: number }, accuracy = 12, age = 0) =>
  w.rpc(user, 'volunteer_location_save', { p_lat: at.lat, p_lng: at.lng, p_accuracy: accuracy, p_age_ms: age });
const start = (user: string, over = {}) => w.rpc(user, 'volunteer_shift_start', { p_adult: true, p_location: true, p_nearby: true, ...over });
const sharing = (user: string, p_location: boolean, p_nearby: boolean) => w.rpc(user, 'volunteer_shift_sharing', { p_location, p_nearby });
const approve = (id: string, p_on = true) => w.rpc(w.admin, 'volunteer_admin_location_approve', { p_volunteer: id, p_on });
const nearby = (user: string) => w.rpc(user, 'volunteer_nearby');
const names = async (user: string) => (await nearby(user)).people.map((p: any) => p.name);
/** Lets time pass for the saved positions. */
const older = (seconds: number) => w.db.pg.query(`UPDATE volunteer_locations SET captured_at = captured_at - $1 * interval '1 second', updated_at = updated_at - $1 * interval '1 second'`, [seconds]);

async function bothOnShift(metres = 150) {
  for (const id of [w.akshatId, w.rahulId]) await approve(id);
  await start(w.akshat); await start(w.rahul);
  await save(w.rahul, north(metres));
  return save(w.akshat, HOME);
}

describe('shifts', () => {
  it('starts once, lasts 8 hours by the server clock, and needs an age the first time', async () => {
    await expect(start(w.akshat, { p_adult: null })).rejects.toThrow('age_needed');
    const a = (await start(w.akshat)).shift;
    expect(Date.parse(a.expires_at) - Date.parse(a.started_at)).toBe(8 * 3_600_000);
    expect((await start(w.akshat, { p_adult: null })).shift.id).toBe(a.id);
    expect((await w.rpc(w.akshat, 'volunteer_shift')).shift).toMatchObject({ id: a.id, location: true, nearby: true });
  });

  it('is gone after 8 hours with its position, and cannot be continued', async () => {
    await bothOnShift();
    await w.db.pg.exec(`UPDATE volunteer_shifts SET started_at = now() - interval '9 hours', expires_at = now() - interval '1 hour'`);
    await expect(save(w.akshat, HOME)).rejects.toThrow('no_shift');
    expect((await nearby(w.akshat)).state).toBe('no_shift');
    expect((await w.rpc(w.akshat, 'volunteer_shift')).shift).toBeNull();
    expect((await w.one('SELECT count(*)::int AS n FROM volunteer_locations')).n).toBe(0);
    expect((await w.one(`SELECT count(*)::int AS n FROM volunteer_shifts WHERE status = 'expired'`)).n).toBe(2);
  });

  it('ending, hiding, deactivating and pausing the campaign all remove the position', async () => {
    const count = async () => (await w.one('SELECT count(*)::int AS n FROM volunteer_locations WHERE volunteer_id = $1', [w.rahulId])).n;
    await bothOnShift();
    await sharing(w.rahul, false, false);
    expect([await count(), await names(w.akshat)]).toEqual([0, []]);
    await expect(save(w.rahul, north(100))).rejects.toThrow('no_shift');
    await sharing(w.rahul, true, true); await save(w.rahul, north(100));
    expect(await names(w.akshat)).toEqual(['Rahul']);
    await w.rpc(w.rahul, 'volunteer_shift_end');
    expect([await count(), await names(w.akshat)]).toEqual([0, []]);
    await start(w.rahul); await save(w.rahul, north(100));
    await w.rpc(w.admin, 'volunteer_admin_set_active', { p_volunteer: w.rahulId, p_active: false });
    expect([await count(), await names(w.akshat)]).toEqual([0, []]);
    await w.db.pg.exec(`UPDATE volunteer_campaigns SET status = 'paused'`);
    await expect(save(w.akshat, HOME)).rejects.toThrow('no_shift');
    await expect(start(w.rahul)).rejects.toThrow('not_volunteer');
    expect((await w.rpc(w.akshat, 'volunteer_shift')).shift).toBeNull();
    expect((await w.one('SELECT count(*)::int AS n FROM volunteer_locations')).n).toBe(0);
  });

  it('refuses impossible positions and keeps one row per person', async () => {
    await start(w.akshat);
    for (const bad of [[91, 0, 5, 0], [0, 181, 5, 0], [NaN, 0, 5, 0], [0, 0, -1, 0], [0, 0, 5, 9e9]]) {
      await expect(w.rpc(w.akshat, 'volunteer_location_save', { p_lat: bad[0], p_lng: bad[1], p_accuracy: bad[2], p_age_ms: bad[3] })).rejects.toThrow('bad_request');
    }
    await save(w.akshat, HOME); await older(30); await save(w.akshat, north(40));
    expect(await w.one('SELECT count(*)::int AS n, max(lat) AS lat FROM volunteer_locations')).toMatchObject({ n: 1, lat: north(40).lat });
  });
});

describe('nearby volunteers', () => {
  it('shows a volunteer within 400 metres with a rounded distance and no coordinates or number', async () => {
    const { nearby: n } = await bothOnShift(150);
    expect(n.state).toBe('ok');
    expect(n.people).toEqual([{ id: w.rahulId, name: 'Rahul', avatar_url: null, metres: 150 }]);
  });

  it.each([[395, 1], [405, 0], [5000, 0]])('%i metres away: %i people', async (metres, n) => {
    await bothOnShift(metres);
    expect(await names(w.akshat)).toHaveLength(n);
    if (!n) await expect(w.rpc(w.akshat, 'volunteer_nearby_map', { p_volunteer: w.rahulId })).rejects.toThrow('not_nearby');
  });

  it('hides people whose position is old or not exact, and says what is wrong with your own', async () => {
    await bothOnShift();
    await older(100);
    expect(await nearby(w.akshat)).toEqual({ state: 'no_position', people: [] });
    await save(w.akshat, HOME);
    expect(await nearby(w.akshat)).toEqual({ state: 'ok', people: [] });
    await save(w.rahul, north(100), 400);
    expect(await names(w.akshat)).toEqual([]);
    expect((await nearby(w.rahul)).state).toBe('weak_gps');
    await older(10); await save(w.rahul, north(100));
    expect(await names(w.akshat)).toEqual(['Rahul']);
    await older(10); await save(w.rahul, north(100), 12, 200_000);
    expect(await names(w.akshat)).toEqual(['Rahul']);           // an older reading never replaces a newer one
  });

  it('needs the approval and the consent of both sides', async () => {
    await bothOnShift();
    await sharing(w.rahul, true, false);
    expect([await names(w.akshat), (await nearby(w.rahul)).state]).toEqual([[], 'nearby_off']);
    await sharing(w.rahul, true, true);
    await approve(w.rahulId, false);
    expect([await names(w.akshat), (await nearby(w.rahul)).state]).toEqual([[], 'not_approved']);
  });

  it('under 18: nothing is shared until an admin approves, and an approval can be taken back', async () => {
    const s = await start(w.rahul, { p_adult: false });
    expect(s).toMatchObject({ adult: false, may_share: false, shift: { location: false, nearby: false } });
    await expect(save(w.rahul, HOME)).rejects.toThrow('no_shift');
    expect((await sharing(w.rahul, true, true)).shift.location).toBe(false);
    // Saying something else later changes nothing.
    await w.rpc(w.rahul, 'volunteer_shift_end');
    expect((await start(w.rahul, { p_adult: true })).may_share).toBe(false);
    await approve(w.rahulId);
    expect((await sharing(w.rahul, true, true)).shift).toMatchObject({ location: true, nearby: true });
    await save(w.rahul, HOME);
    await approve(w.rahulId, false);
    expect((await w.one('SELECT count(*)::int AS n FROM volunteer_locations')).n).toBe(0);
  });

  it('gives the position of one near person only, and stops at once when they stop sharing', async () => {
    await bothOnShift();
    const map = await w.rpc(w.akshat, 'volunteer_nearby_map', { p_volunteer: w.rahulId });
    expect(map.person).toMatchObject({ name: 'Rahul', lat: north(150).lat, accuracy: 12 });
    expect(JSON.stringify(map)).not.toContain('phone');
    await sharing(w.rahul, false, false);
    await expect(w.rpc(w.akshat, 'volunteer_nearby_map', { p_volunteer: w.rahulId })).rejects.toThrow('not_nearby');
  });

  it('tells about an arrival once, not again within 15 minutes, not for drift at the edge, and not when switched off', async () => {
    expect((await bothOnShift(150)).arrived).toEqual([{ id: w.rahulId, name: 'Rahul', metres: 150 }]);
    const move = async (metres: number) => { await older(20); await save(w.rahul, north(metres)); return (await save(w.akshat, HOME)).arrived.length; };
    expect(await move(160)).toBe(0);
    const later = () => w.db.pg.exec(`UPDATE volunteer_proximity SET notified_at = notified_at - interval '16 minutes'`);
    await later();
    expect(await move(430)).toBe(0);                             // just outside
    expect(await move(380)).toBe(0);                             // back in: they never really left
    expect(await move(700)).toBe(0);
    expect(await move(200)).toBe(1);
    expect([await move(700), await move(200)]).toEqual([0, 0]);  // within 15 minutes
    await later();
    await w.rpc(w.akshat, 'volunteer_nearby_alerts', { p_on: false });
    expect([await move(700), await move(200)]).toEqual([0, 0]);
  });
});

describe('who can read what', () => {
  it('volunteers cannot read positions, contacts, alerts of others or push devices from the tables', async () => {
    await bothOnShift();
    await w.rpc(w.rahul, 'volunteer_sos_start', { p_client_key: crypto.randomUUID() });
    const read = (user: string, sql: string) => w.db.as('authenticated', user, sql);
    expect(await read(w.akshat, 'SELECT volunteer_id FROM volunteer_locations')).toEqual([]);
    expect(await read(w.akshat, 'SELECT id FROM volunteer_emergency_alerts')).toEqual([]);
    expect(await read(w.rahul, 'SELECT status FROM volunteer_emergency_alerts')).toEqual([{ status: 'sent' }]);
    expect(await read(w.admin, 'SELECT volunteer_id FROM volunteer_locations')).toHaveLength(2);
    for (const user of [w.akshat, w.admin]) {
      for (const sql of ['SELECT lat FROM volunteer_locations', 'SELECT lat FROM volunteer_emergency_alerts', 'SELECT * FROM volunteer_shifts', 'SELECT * FROM volunteer_proximity',
        'SELECT * FROM volunteer_support_contacts', 'SELECT * FROM volunteer_push_subscriptions', 'SELECT * FROM volunteer_private_settings', 'SELECT * FROM volunteer_emergency_events',
        'DELETE FROM volunteer_locations', `SELECT volunteer_srv_setting('cron_secret')`, 'SELECT volunteer__tick()', `SELECT volunteer__around('${w.rahulId}', 400)`]) {
        await expect(read(user, sql), sql).rejects.toThrow('permission denied');
      }
    }
    await expect(w.db.as('anon', null, 'SELECT volunteer_contacts()')).rejects.toThrow('permission denied');
  });

  it('admin functions refuse volunteers', async () => {
    const id = crypto.randomUUID();
    for (const [name, args] of Object.entries({
      volunteer_admin_map: {}, volunteer_admin_sos: {}, volunteer_admin_contacts: {}, volunteer_admin_contact_remove: { p_id: id }, volunteer_admin_contacts_order: { p_ids: [id] },
      volunteer_admin_sos_set: { p_alert: id, p_status: 'resolved' }, volunteer_admin_location_approve: { p_volunteer: w.akshatId, p_on: true },
      volunteer_admin_push_save: { p_endpoint: 'https://fcm.googleapis.com/x', p_keys: {}, p_backup: false }, volunteer_admin_push_remove: { p_endpoint: 'x' },
    })) await expect(w.rpc(w.akshat, name, args), name).rejects.toThrow('not_admin');
  });

  it('the admin map has the details an admin needs', async () => {
    await bothOnShift();
    const map = await w.rpc(w.admin, 'volunteer_admin_map');
    expect(map.volunteers).toBe(3);
    expect(map.people).toHaveLength(2);
    expect(map.people[0]).toMatchObject({ name: 'Akshat Kumar', phone: '9876543210', lat: HOME.lat, accuracy: 12, sos: false, sharing: true, today_paise: 0 });
  });
});

describe('SOS', () => {
  const sos = (user: string, key = crypto.randomUUID()) => w.rpc(user, 'volunteer_sos_start', { p_client_key: key });
  const set = (id: string, p_status: string) => w.rpc(w.admin, 'volunteer_admin_sos_set', { p_alert: id, p_status });
  const device = (name: string, p_backup = false) => w.rpc(w.admin, 'volunteer_admin_push_save', { p_endpoint: `https://fcm.googleapis.com/fcm/send/${name}`, p_keys: {}, p_backup });
  const wait = (seconds: number) => w.db.pg.query(`UPDATE volunteer_emergency_alerts SET created_at = created_at - $1 * interval '1 second',
    first_push_at = first_push_at - $1 * interval '1 second', last_push_at = last_push_at - $1 * interval '1 second', escalated_at = escalated_at - $1 * interval '1 second'`, [seconds]);

  /** The real backend with fake push services. */
  function pushApi(answer: (url: string) => number = () => 201) {
    const sent: { to: string; headers: Record<string, string>; body: unknown }[] = [];
    const fake = (async (url: any, init: any) => { sent.push({ to: String(url).split('/').pop()!, headers: init.headers, body: init.body }); return new Response(null, { status: answer(String(url)) }); }) as typeof fetch;
    const api = localApi(w.db, w.razorpay, {}, { fetch: fake });
    const dispatch = async (user: string | null = w.akshat, headers = {}) => { sent.length = 0; const r = await api.call(user, '/sos/dispatch', {}, headers); return [r.status, ...sent.map((s) => s.to).sort()]; };
    return { api, sent, dispatch };
  }

  it('works without a shift, a position or a phone number, and a retry is the same alert', async () => {
    const key = crypto.randomUUID();
    const a = await sos(w.rahul, key);
    expect(a).toMatchObject({ status: 'sent', admin: null, location_at: null });
    expect((await sos(w.rahul, key)).id).toBe(a.id);
    expect((await sos(w.rahul)).id).toBe(a.id);
    const { alerts } = await w.rpc(w.admin, 'volunteer_admin_sos');
    expect(alerts).toHaveLength(1);
    expect(alerts[0]).toMatchObject({ name: 'Rahul', code: 'MCV-003', lat: null, open: true, events: [{ type: 'created', by: 'Rahul' }] });
  });

  it('takes the last known position, then a fresh one, and only from the same person', async () => {
    await start(w.akshat); await save(w.akshat, HOME); await older(60);
    const a = await sos(w.akshat);
    const seen = async () => (await w.rpc(w.admin, 'volunteer_admin_sos')).alerts[0];
    expect(await seen()).toMatchObject({ lat: HOME.lat, accuracy: 12, phone: '9876543210' });
    const at = { p_alert: a.id, p_lat: north(90).lat, p_lng: HOME.lng, p_accuracy: 8, p_age_ms: 0 };
    await expect(w.rpc(w.rahul, 'volunteer_sos_location', at)).rejects.toThrow('not_found');
    await w.rpc(w.akshat, 'volunteer_sos_location', at);
    expect(await seen()).toMatchObject({ lat: north(90).lat, accuracy: 8 });
    expect(await w.rpc(w.rahul, 'volunteer_sos', { p_alert: a.id })).toBeNull();
    await expect(w.rpc(w.rahul, 'volunteer_sos_cancel', { p_alert: a.id })).rejects.toThrow('not_found');
  });

  it('shows the volunteer every step, and keeps who did it', async () => {
    const a = await sos(w.akshat);
    const status = async () => (await w.rpc(w.akshat, 'volunteer_sos', { p_alert: a.id }));
    await set(a.id, 'acknowledged');
    expect(await status()).toMatchObject({ status: 'acknowledged', admin: 'Ansh' });
    await expect(set(a.id, 'acknowledged')).rejects.toThrow('alert_changed');
    await set(a.id, 'in_progress');
    expect((await status()).status).toBe('in_progress');
    await set(a.id, 'resolved');
    expect((await status()).status).toBe('resolved');
    expect(await w.rpc(w.akshat, 'volunteer_sos')).toBeNull();
    const events = (await w.rpc(w.admin, 'volunteer_admin_sos')).alerts[0].events;
    expect(events.map((e: any) => [e.type, e.by])).toEqual([['created', 'Akshat Kumar'], ['acknowledged', 'Ansh'], ['in_progress', 'Ansh'], ['resolved', 'Ansh']]);
    const b = await sos(w.akshat);
    expect(b.id).not.toBe(a.id);
    expect((await w.rpc(w.akshat, 'volunteer_sos_cancel', { p_alert: b.id })).status).toBe('cancelled');
    await expect(set(b.id, 'acknowledged')).rejects.toThrow('alert_changed');
  });

  it('wakes the main admins at once, the backup after 30 seconds, then everybody every minute until someone answers', async () => {
    await device('main'); await device('backup', true);
    const { dispatch, sent } = pushApi();
    const a = await sos(w.akshat);
    expect(await dispatch()).toEqual([200, 'main']);
    expect(await dispatch()).toEqual([200]);                       // each step once
    await wait(29); expect(await dispatch()).toEqual([200]);
    await wait(2); expect(await dispatch()).toEqual([200, 'backup']);
    await wait(61); expect(await dispatch()).toEqual([200, 'backup', 'main']);
    expect(sent[0].headers).toMatchObject({ Urgency: 'high', TTL: '600' });
    expect(sent[0].body).toBeUndefined();
    await set(a.id, 'acknowledged');
    await wait(120); expect(await dispatch()).toEqual([200]);
  });

  it('wakes everybody when there is no main device, and forgets devices that are gone', async () => {
    await device('backup', true); await device('old', true);
    const { dispatch } = pushApi((url) => (url.endsWith('old') ? 410 : 201));
    await sos(w.akshat);
    expect(await dispatch()).toEqual([200, 'backup', 'old']);
    expect((await w.rpc(w.admin, 'volunteer_admin_sos')).devices).toMatchObject({ primary: 0, backup: 1 });
  });

  it('the scheduler needs its secret, and a stranger cannot call', async () => {
    const { dispatch } = pushApi();
    const secret = (await w.one(`SELECT value FROM volunteer_private_settings WHERE key = 'cron_secret'`)).value;
    expect(await dispatch(null)).toEqual([401]);
    expect(await dispatch(null, { 'x-volunteer-cron': 'wrong' })).toEqual([401]);
    expect(await dispatch(null, { 'x-volunteer-cron': secret })).toEqual([200]);
  });

  it('signs pushes with one key pair that every server shares', async () => {
    await device('main'); await sos(w.akshat);
    const { api, dispatch, sent } = pushApi();
    const key = (await api.call(w.admin, '/push/key')).body.key as string;
    expect((await pushApi().api.call(w.admin, '/push/key')).body.key).toBe(key);
    await dispatch();
    const [, head, body, sig, pub] = sent[0].headers.Authorization.match(/^vapid t=([\w-]+)\.([\w-]+)\.([\w-]+), k=([\w-]+)$/)!;
    expect(pub).toBe(key);
    expect(JSON.parse(Buffer.from(body, 'base64url').toString())).toMatchObject({ aud: 'https://fcm.googleapis.com' });
    const verifyKey = await crypto.subtle.importKey('raw', Buffer.from(key, 'base64url'), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
    expect(await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, verifyKey, Buffer.from(sig, 'base64url'), new TextEncoder().encode(`${head}.${body}`))).toBe(true);
  });

  it('refuses push addresses that are not a push service', async () => {
    for (const bad of ['https://evil.example/x', 'http://fcm.googleapis.com/x', 'https://fcm.googleapis.com.evil.example/x', 'https://evilfcm.googleapis.com.x/', 'https://a@evil.example/fcm.googleapis.com/']) {
      await expect(w.rpc(w.admin, 'volunteer_admin_push_save', { p_endpoint: bad, p_keys: {}, p_backup: false }), bad).rejects.toThrow('bad_request');
    }
    await w.rpc(w.admin, 'volunteer_admin_push_save', { p_endpoint: 'https://web.push.apple.com/abc', p_keys: {}, p_backup: false });
  });

  it('the scheduled job ends shifts and removes positions of closed alerts after a day', async () => {
    await start(w.akshat); await save(w.akshat, HOME);
    const a = await sos(w.akshat);
    await set(a.id, 'resolved');
    await w.db.pg.exec(`UPDATE volunteer_emergency_alerts SET resolved_at = now() - interval '25 hours'; UPDATE volunteer_shifts SET expires_at = now(); SELECT volunteer__tick()`);
    expect(await w.one('SELECT lat FROM volunteer_emergency_alerts')).toEqual({ lat: null });
    expect((await w.one('SELECT count(*)::int AS n FROM volunteer_locations')).n).toBe(0);
  });
});

describe('support contacts', () => {
  const put = (over = {}) => w.rpc(w.admin, 'volunteer_admin_contact_save',
    { p_id: null, p_name: 'Test Person', p_designation: 'Co-ordinator', p_phone: '98765 00001', p_avatar_url: null, p_availability: null, p_role: 'primary', p_active: true, ...over });

  it('an admin adds, orders, disables and removes them; volunteers see the active ones', async () => {
    await put(); await put({ p_name: 'Second', p_phone: '9876500002', p_role: null });
    const list = async () => (await w.rpc(w.akshat, 'volunteer_contacts')).map((c: any) => [c.name, c.phone, c.role]);
    expect(await list()).toEqual([['Test Person', '9876500001', 'primary'], ['Second', '9876500002', null]]);
    const ids = (await w.rpc(w.admin, 'volunteer_admin_contacts')).map((c: any) => c.id);
    await w.rpc(w.admin, 'volunteer_admin_contacts_order', { p_ids: [ids[1], ids[0]] });
    expect((await list())[0][0]).toBe('Second');
    await put({ p_id: ids[1], p_name: 'Second', p_active: false });
    expect(await list()).toHaveLength(1);
    await w.rpc(w.admin, 'volunteer_admin_contact_remove', { p_id: ids[0] });
    expect(await list()).toEqual([]);
    await expect(put({ p_phone: '12345' })).rejects.toThrow('bad_phone');
    await expect(put({ p_phone: '' })).rejects.toThrow('phone_needed');
    await expect(put({ p_avatar_url: 'javascript:alert(1)' })).rejects.toThrow('bad_request');
  });
});
