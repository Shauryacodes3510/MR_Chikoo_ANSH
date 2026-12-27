import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { bootDb, world } from './setup';

let w: Awaited<ReturnType<typeof world>>;
beforeAll(bootDb, 90_000);
beforeEach(async () => { w = await world(); });

// Volunteer A = Akshat, volunteer B = Rahul. One degree of latitude is about 111,195 metres.
const HOME = { lat: 18.5204, lng: 73.8567 };
const north = (metres: number) => ({ lat: HOME.lat + metres / 111_195, lng: HOME.lng });
const save = (user: string, at: { lat: number; lng: number }, accuracy = 12, age = 0) =>
  w.rpc(user, 'volunteer_location_save', { p_lat: at.lat, p_lng: at.lng, p_accuracy: accuracy, p_age_ms: age });
const start = (user: string, over = {}) => w.rpc(user, 'volunteer_sharing_set', { p_adult: true, p_location: true, p_nearby: true, ...over });
const sharing = (user: string, p_location: boolean, p_nearby: boolean) => w.rpc(user, 'volunteer_sharing_set', { p_adult: null, p_location, p_nearby });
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

describe('shift', () => {
  const state = (user: string) => w.rpc(user, 'volunteer_sharing');
  const count = async (id = w.rahulId) => (await w.one('SELECT count(*)::int AS n FROM volunteer_locations WHERE volunteer_id = $1', [id])).n;

  it('is off at first, needs an age once, and has no time limit', async () => {
    expect(await state(w.akshat)).toMatchObject({ on: false, nearby: false, adult: null, since: null, paused: false });
    await expect(start(w.akshat, { p_adult: null })).rejects.toThrow('age_needed');
    await start(w.akshat); await save(w.akshat, HOME);
    await w.db.pg.exec(`UPDATE volunteer_profiles SET sharing_since = now() - interval '30 days'; SELECT volunteer__tick()`);
    const long = await state(w.akshat);
    expect(long).toMatchObject({ on: true, nearby: true, adult: true });
    await older(20); await save(w.akshat, HOME);
    // Changing an option does not start a new shift.
    expect((await sharing(w.akshat, true, false)).since).toBe(long.since);
  });

  it('closing the app keeps the shift: admins see the last position, and it goes on without a new start', async () => {
    await bothOnShift();
    await older(3 * 86_400); await w.db.pg.exec('SELECT volunteer__tick()');
    const map = async () => (await w.rpc(w.admin, 'volunteer_admin_map')).people.find((p: any) => p.id === w.akshatId);
    const last = await map();
    expect(last).toMatchObject({ lat: HOME.lat, lng: HOME.lng });
    expect(Date.now() - Date.parse(last.at)).toBeGreaterThan(2.9 * 86_400_000);
    await save(w.akshat, north(50));
    expect((await map()).lat).toBe(north(50).lat);
  });

  it('End shift and signing out remove the person from the map; the next shift has a new start time', async () => {
    await bothOnShift();
    await w.db.pg.exec(`UPDATE volunteer_profiles SET sharing_since = now() - interval '2 hours'`);
    expect(await sharing(w.rahul, false, false)).toMatchObject({ on: false, since: null });
    await w.rpc(w.akshat, 'volunteer_sign_out', { p_endpoint: null });
    expect([await count(), await count(w.akshatId), (await state(w.akshat)).on]).toEqual([0, 0, false]);
    expect((await w.rpc(w.admin, 'volunteer_admin_map')).people).toEqual([]);
    expect(Date.now() - Date.parse((await start(w.rahul)).since)).toBeLessThan(60_000);
  });

  it('ending, deactivating and pausing the campaign all remove the position', async () => {
    await bothOnShift();
    await sharing(w.rahul, false, false);
    expect([await count(), await names(w.akshat), (await state(w.rahul)).on]).toEqual([0, [], false]);
    await expect(save(w.rahul, north(100))).rejects.toThrow('sharing_off');
    await sharing(w.rahul, true, true); await save(w.rahul, north(100));
    expect(await names(w.akshat)).toEqual(['Rahul']);
    await w.rpc(w.admin, 'volunteer_admin_set_active', { p_volunteer: w.rahulId, p_active: false });
    expect([await count(), await names(w.akshat)]).toEqual([0, []]);
    await expect(start(w.rahul)).rejects.toThrow('not_volunteer');
    await w.db.pg.exec(`UPDATE volunteer_campaigns SET status = 'paused'; SELECT volunteer__tick()`);
    await expect(save(w.akshat, HOME)).rejects.toThrow('sharing_off');
    expect(await state(w.akshat)).toMatchObject({ on: true, paused: true });
    expect(await count(w.akshatId)).toBe(0);
    await w.db.pg.exec(`UPDATE volunteer_campaigns SET status = 'active'`);
    await save(w.akshat, HOME);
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
    expect(n.people).toEqual([{ id: w.rahulId, name: 'Rahul', avatar_url: null, metres: 150, at: expect.any(String) }]);
  });

  it.each([[395, 1], [405, 0], [5000, 0]])('%i metres away: %i people', async (metres, n) => {
    await bothOnShift(metres);
    expect(await names(w.akshat)).toHaveLength(n);
    if (!n) await expect(w.rpc(w.akshat, 'volunteer_nearby_map', { p_volunteer: w.rahulId })).rejects.toThrow('not_nearby');
  });

  it('keeps a person who locked the phone for up to 10 minutes, and says what is wrong with your own position', async () => {
    await bothOnShift();
    await older(300);
    expect(await nearby(w.akshat)).toEqual({ state: 'no_position', people: [] });
    await save(w.akshat, HOME);
    const { state, people } = await nearby(w.akshat);
    expect([state, people.length, Math.round((Date.now() - Date.parse(people[0].at)) / 60_000)]).toEqual(['ok', 1, 5]);
    expect((await w.rpc(w.akshat, 'volunteer_nearby_map', { p_volunteer: w.rahulId })).person.lat).toBe(north(150).lat);
    await older(301); await save(w.akshat, HOME);
    expect(await nearby(w.akshat)).toEqual({ state: 'ok', people: [] });
  });

  it('hides a position that is not exact, and never replaces a newer one', async () => {
    await bothOnShift();
    await older(10); await save(w.rahul, north(100), 400);
    expect([await names(w.akshat), (await nearby(w.rahul)).state]).toEqual([[], 'weak_gps']);
    await older(10); await save(w.rahul, north(100), 200);
    expect(await names(w.akshat)).toEqual(['Rahul']);
    await older(10); await save(w.rahul, north(5000), 12, 200_000);
    expect(await names(w.akshat)).toEqual(['Rahul']);
  });

  it('two admins on shift see each other without an approval', async () => {
    await w.db.pg.query(`UPDATE volunteer_profiles SET role = 'admin' WHERE id = $1`, [w.rahulId]);
    await start(w.admin); await start(w.rahul);
    await save(w.rahul, north(100)); await save(w.admin, HOME);
    expect([await names(w.admin), await names(w.rahul)]).toEqual([['Rahul'], ['Ansh']]);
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
    expect(s).toMatchObject({ adult: false, may_share: false, on: false, nearby: false });
    await expect(save(w.rahul, HOME)).rejects.toThrow('sharing_off');
    expect((await sharing(w.rahul, true, true)).on).toBe(false);
    // Saying something else later changes nothing.
    expect((await start(w.rahul, { p_adult: true })).may_share).toBe(false);
    await approve(w.rahulId);
    expect(await sharing(w.rahul, true, true)).toMatchObject({ on: true, nearby: true });
    await save(w.rahul, HOME);
    await approve(w.rahulId, false);
    expect((await w.one('SELECT count(*)::int AS n FROM volunteer_locations')).n).toBe(0);
    expect((await w.rpc(w.rahul, 'volunteer_sharing')).on).toBe(false);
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
  it('volunteers cannot read positions, contacts or old alerts from the tables', async () => {
    await bothOnShift();
    await w.db.pg.query('INSERT INTO volunteer_emergency_alerts (volunteer_id, campaign_id, client_key) SELECT $1, id, gen_random_uuid() FROM volunteer_campaigns WHERE is_current', [w.rahulId]);
    const read = (user: string, sql: string) => w.db.as('authenticated', user, sql);
    expect(await read(w.akshat, 'SELECT volunteer_id FROM volunteer_locations')).toEqual([]);
    expect(await read(w.akshat, 'SELECT id FROM volunteer_emergency_alerts')).toEqual([]);
    expect(await read(w.rahul, 'SELECT status FROM volunteer_emergency_alerts')).toEqual([{ status: 'sent' }]);
    expect(await read(w.admin, 'SELECT volunteer_id FROM volunteer_locations')).toHaveLength(2);
    for (const user of [w.akshat, w.admin]) {
      for (const sql of ['SELECT lat FROM volunteer_locations', 'SELECT lat FROM volunteer_emergency_alerts', 'SELECT * FROM volunteer_shifts', 'SELECT * FROM volunteer_proximity',
        'SELECT * FROM volunteer_support_contacts', 'SELECT * FROM volunteer_push_subscriptions', 'SELECT * FROM volunteer_private_settings', 'SELECT * FROM volunteer_emergency_events',
        'DELETE FROM volunteer_locations', 'SELECT volunteer__tick()', `SELECT volunteer__around('${w.rahulId}', 400)`]) {
        await expect(read(user, sql), sql).rejects.toThrow('permission denied');
      }
    }
    await expect(w.db.as('anon', null, 'SELECT volunteer_contacts()')).rejects.toThrow('permission denied');
  });

  it('admin functions refuse volunteers', async () => {
    const id = crypto.randomUUID();
    for (const [name, args] of Object.entries({
      volunteer_admin_map: {}, volunteer_admin_contacts: {}, volunteer_admin_contact_remove: { p_id: id }, volunteer_admin_contacts_order: { p_ids: [id] },
      volunteer_admin_location_approve: { p_volunteer: w.akshatId, p_on: true },
    })) await expect(w.rpc(w.akshat, name, args), name).rejects.toThrow('not_admin');
  });

  it('the admin map has the details an admin needs', async () => {
    await bothOnShift();
    const map = await w.rpc(w.admin, 'volunteer_admin_map');
    expect(map.volunteers).toBe(3);
    expect(map.people).toHaveLength(2);
    expect(map.people[0]).toMatchObject({ name: 'Akshat Kumar', phone: '9876543210', lat: HOME.lat, accuracy: 12, since: expect.any(String), today_paise: 0 });
  });
});

it('SOS sends nothing: the functions for alerts and pushes are gone', async () => {
  const { rows } = await w.db.pg.query(`SELECT proname FROM pg_proc WHERE proname ~ '^volunteer.*(sos|push|shift|srv_setting)'`);
  expect(rows).toEqual([]);
  await w.db.pg.exec('SELECT volunteer__tick()');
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
