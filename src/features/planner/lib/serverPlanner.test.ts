import { randomUUID } from 'node:crypto';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import express from 'express';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { registerPlannerRoutes, safeName, stripJpeg } from '../../../../server_planner';
import { deleteUserAccount } from '../../../../server_account';
import type { GoalType, PlannerTemplate, PlannerTemplateTask } from '../plannerTypes';
import { addDays, istToday, mondayOf } from './dates';

/* ── Fixture template ─────────────────────────────────────────────────────── */
const tt = (key: string, over: Partial<PlannerTemplateTask> = {}): PlannerTemplateTask =>
  ({ key, title: `Do task ${key}`, how: ['First step', 'Second step'], minutes: 20, small: `Small task ${key}`, ...over });
const fixture = (type: GoalType): PlannerTemplate => ({
  type, titles: ['My goal'],
  steps: [
    { key: 's1', title: 'First step', parts: [
      { key: 'p1', title: 'Part one', doneWhen: 'Two done', tasks: [tt('k1', { count: 4, title: 'Ask 4 people' }), tt('k2')] },
      { key: 'p2', title: 'Part two', doneWhen: 'Three done', tasks: [tt('k3'), tt('k4'), tt('k5')] }] },
    { key: 's2', title: 'Second step', parts: [{ key: 'p3', title: 'Part three', doneWhen: 'All done', tasks: Array.from({ length: 12 }, (_, i) => tt(`m${i}`)) }] },
  ],
  rhythm: [tt('r1')],
});
const templates = Object.fromEntries((['startup', 'studies', 'content', 'fitness', 'money'] as GoalType[]).map((t) => [t, fixture(t)])) as Record<GoalType, PlannerTemplate>;

/* ── Fake Supabase: tables in memory, the migration's unique rules and functions ── */
type Row = Record<string, any>;
const clone = <T,>(v: T): T => (v === undefined ? v : JSON.parse(JSON.stringify(v)));

class FakeDb {
  t: Record<string, Row[]> = {};
  files = new Map<string, Buffer>();
  streakCalls: string[] = [];
  missing = false;
  clock = () => Date.now();
  rows(name: string) { return (this.t[name] ??= []); }

  defaults(name: string, row: Row): Row {
    const created_at = new Date(this.clock()).toISOString();
    const extra: Record<string, Row> = {
      planner_tasks: { id: randomUUID(), status: 'todo', moves: 0, count_done: 0, done_day: null, done_at: null, is_small: false, count_target: null },
      planner_reports: { id: randomUUID(), status: 'open' },
      planner_wins: { id: randomUUID() },
      planner_wishes: { id: randomUUID() },
      planner_notes: { id: randomUUID(), title: '', body: '', takeaway: '', mood: null, saved: false, photo_path: null },
    };
    return { created_at, ...extra[name], ...clone(row) };
  }
  conflict(name: string, row: Row): boolean {
    const same = (...cols: string[]) => this.rows(name).some((r) => cols.every((c) => r[c] === row[c]));
    if (name === 'planner_tasks') return row.status === 'todo' && this.rows(name).some((r) => r.status === 'todo' && r.goal_id === row.goal_id && r.template_key === row.template_key);
    if (name === 'planner_cheers') return same('from_user', 'to_user', 'day');
    if (name === 'planner_reports') return same('reporter_id', 'reported_user', 'reason');
    if (name === 'planner_members') return same('user_id');
    return false;
  }

  from(name: string) {
    const db = this;
    const tests: ((r: Row) => boolean)[] = [];
    let kind = 'select'; let payload: any; let cols: string | null = null; let head = false; let count = false; let one = false;
    let sort: [string, boolean] | null = null; let from = 0; let to = 999;
    const run = () => {
      if (db.missing) return { data: null, error: { code: 'PGRST205', message: `Could not find the table public.${name}` } };
      const all = db.rows(name);
      let hit = all.filter((r) => tests.every((f) => f(r)));
      if (kind === 'insert' || kind === 'upsert') {
        const list = (Array.isArray(payload) ? payload : [payload]).map((r) => db.defaults(name, r));
        if (list.some((r) => db.conflict(name, r))) {
          if (kind === 'insert') return { data: null, error: { code: '23505', message: 'duplicate key' } };
          db.t[name] = all.filter((r) => !list.some((x) => x.user_id === r.user_id));
        }
        db.rows(name).push(...list);
        hit = list;
      } else if (kind === 'update') {
        hit.forEach((r) => Object.assign(r, clone(payload)));
      } else if (kind === 'delete') {
        db.t[name] = all.filter((r) => !hit.includes(r));
      }
      const total = hit.length;
      if (sort) hit = [...hit].sort((a, b) => (a[sort![0]] < b[sort![0]] ? -1 : a[sort![0]] > b[sort![0]] ? 1 : 0) * (sort![1] ? 1 : -1));
      hit = hit.slice(from, to + 1);
      if (kind !== 'select' && cols === null) return { data: null, error: null };
      const wanted = (cols ?? '*').split(',').map((c) => c.trim());
      const data = hit.map((r) => clone(wanted[0] === '*' ? r : Object.fromEntries(wanted.map((c) => [c, r[c] ?? null]))));
      return { data: head ? null : one ? data[0] ?? null : data, error: null, count: count ? total : null };
    };
    const q: any = {
      select: (c = '*', o: any = {}) => { cols = c; head = !!o.head; count = !!o.count; return q; },
      insert: (v: any) => { kind = 'insert'; payload = v; return q; },
      upsert: (v: any) => { kind = 'upsert'; payload = v; return q; },
      update: (v: any) => { kind = 'update'; payload = v; return q; },
      delete: () => { kind = 'delete'; return q; },
      eq: (c: string, v: any) => { tests.push((r) => r[c] === v); return q; },
      neq: (c: string, v: any) => { tests.push((r) => r[c] !== v); return q; },
      in: (c: string, v: any[]) => { tests.push((r) => v.includes(r[c])); return q; },
      gte: (c: string, v: any) => { tests.push((r) => r[c] >= v); return q; },
      lte: (c: string, v: any) => { tests.push((r) => r[c] <= v); return q; },
      order: (c: string, o: any = {}) => { sort = [c, o.ascending !== false]; return q; },
      limit: (n: number) => { to = n - 1; return q; },
      range: (a: number, b: number) => { from = a; to = b; return q; },
      maybeSingle: () => { one = true; return q; },
      // The reply is worked out when it is awaited, one macrotask later, so parallel requests really interleave.
      then: (ok: any, no: any) => new Promise((r) => setImmediate(r)).then(run).then(ok, no),
    };
    return q;
  }

  rpc(name: string, a: Row) {
    const run = () => {
      if (this.missing) return { data: null, error: { code: 'PGRST202', message: 'no function' } };
      return { error: null, data: clone(this.fn(name, a)) };
    };
    const work = () => { try { return run(); } catch (e: any) { return { data: null, error: { code: 'P0001', message: e.message } }; } };
    const p: any = { then: (ok: any, no: any) => new Promise((r) => setImmediate(r)).then(work).then(ok, no) };
    p.range = () => p;
    return p;
  }
  fn(name: string, a: Row): any {
    if (name === 'planner_create_goal') {
      if (this.rows('planner_goals').filter((g) => g.user_id === a.p_user && g.status === 'active').length >= a.p_max_active) throw new Error('goal_limit');
      if (!this.rows('planner_users').some((u) => u.user_id === a.p_user)) {
        this.rows('planner_users').push({ user_id: a.p_user, started_on: a.p_today, last_seen: a.p_today, board_style: 'chikoo', board_word: '', letter: '', letter_sealed_at: null });
      }
      const id = randomUUID();
      this.rows('planner_goals').push({ id, user_id: a.p_user, status: 'active', photo_path: null, created_at: new Date(this.clock() + this.rows('planner_goals').length).toISOString(), ...clone(a.p_goal) });
      let n = 0;
      a.p_steps.forEach((s: Row, position: number) => {
        const step = randomUUID();
        this.rows('planner_steps').push({ id: step, goal_id: id, position, key: s.key, title: s.title });
        for (const p of s.parts) this.rows('planner_parts').push({ id: randomUUID(), goal_id: id, step_id: step, position: n++, status: 'todo', done_at: null, ...clone(p) });
      });
      return id;
    }
    if (name === 'planner_save_week') {
      const fresh = a.p_goals.filter((g: string) => this.rows('planner_goals').some((x) => x.id === g && x.user_id === a.p_user && x.status === 'active')
        && !this.rows('planner_weeks').some((w) => w.goal_id === g && w.end_day >= a.p_start));
      for (const g of fresh) this.rows('planner_weeks').push({ goal_id: g, start_day: a.p_start, end_day: a.p_end, source: a.p_source, created_at: new Date(this.clock()).toISOString() });
      let n = 0;
      for (const x of a.p_tasks) {
        const row = this.defaults('planner_tasks', { ...x, user_id: a.p_user });
        if (!fresh.includes(x.goal_id) || this.conflict('planner_tasks', row)) continue;
        this.rows('planner_tasks').push(row);
        n++;
      }
      return n;
    }
    if (name === 'planner_ai_reserve') {
      const used = this.rows('planner_ai_usage');
      if (used.length >= a.p_day_cap || used.filter((u) => u.user_id === a.p_user && u.kind === a.p_kind).length >= a.p_month_cap) return false;
      used.push({ user_id: a.p_user, kind: a.p_kind });
      return true;
    }
    if (name === 'record_streak_activity') {
      this.streakCalls.push(a.p_user_id);
      const p = this.rows('profiles').find((x) => x.id === a.p_user_id)!;
      const today = istToday(this.clock());
      if (p.last_streak_date !== today) p.streak = p.last_streak_date === addDays(today, -1) ? p.streak + 1 : 1;
      p.last_streak_date = today;
      return { success: true, streak: p.streak };
    }
    if (name === 'planner_group_list') {
      const list = this.rows('planner_members').map((m) => {
        const p = this.rows('profiles').find((x) => x.id === m.user_id)!;
        const tasks = this.rows('planner_tasks').filter((t) => t.user_id === m.user_id && t.week_start === a.p_week);
        const goals = this.rows('planner_goals').filter((g) => g.user_id === m.user_id && g.status === 'active' && !g.only_me);
        // Worse than the real function on purpose: the whole profile row is here, the server must still not leak it.
        return { ...p, user_id: m.user_id, goal_types: goals.map((g) => g.type), goal_title: goals[0]?.title ?? null, planned: tasks.length, done: tasks.filter((t) => t.status === 'done').length, rank: null as number | null } as Row;
      });
      const ranked = list.filter((m) => m.planned >= 3).sort((x, y) => y.done / y.planned - x.done / x.planned);
      ranked.forEach((m, i) => { m.rank = i + 1; });
      return [...ranked, ...list.filter((m) => m.planned < 3)];
    }
    throw new Error(`unknown function ${name}`);
  }

  auth = { getUser: async (token: string) => {
    const u = this.rows('profiles').find((p) => `token-${p.id}` === token);
    return u ? { data: { user: { id: u.id, email: u.email } }, error: null } : { data: { user: null }, error: { message: 'bad token' } };
  } };
  storage = { from: (bucket: string) => ({
    upload: async (path: string, data: Buffer) => { this.files.set(`${bucket}/${path}`, data); return { data: { path }, error: null }; },
    remove: async (paths: string[]) => { paths.forEach((p) => this.files.delete(`${bucket}/${p}`)); return { data: [], error: null }; },
    createSignedUrl: async (path: string) => ({ data: { signedUrl: `https://signed.example/${path}?token=x` }, error: null }),
  }) };
}

/* ── Harness ──────────────────────────────────────────────────────────────── */
const ANU = '11111111-1111-4111-8111-111111111111';
const BEN = '22222222-2222-4222-8222-222222222222';
const CAT = '33333333-3333-4333-8333-333333333333';
const MON = '2026-12-28';

let db: FakeDb;
let clock: number;
let servers: Server[];
let base: string;
let generate: ReturnType<typeof vi.fn>;
let admin = false;

const at = (day: string, time = '10:00') => { clock = Date.parse(`${day}T${time}:00+05:30`); };

async function start(selling = true): Promise<string> {
  const app = express();
  app.use(express.json({ limit: '1mb' })); // the limit in server.app.ts
  registerPlannerRoutes(app, { getSupabase: () => db, isAdmin: async () => admin, now: () => clock, selling, templates, generate: generate as any });
  const server = await new Promise<Server>((r) => { const s = app.listen(0, '127.0.0.1', () => r(s)); });
  servers.push(server);
  return `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
}

async function api(user: string | null, method: string, path: string, body?: unknown, host = base): Promise<{ status: number; body: any }> {
  const res = await fetch(host + path, {
    method, headers: { 'Content-Type': 'application/json', ...(user ? { Authorization: `Bearer token-${user}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: res.status, body: await res.json() };
}
const home = async (user = ANU) => (await api(user, 'GET', '/api/planner/home')).body;
const week = (user = ANU, host = base) => api(user, 'POST', '/api/planner/week', {}, host);
const act = (id: string, action: string, extra: object = {}, user = ANU) => api(user, 'POST', `/api/planner/tasks/${id}`, { action, ...extra });
const goalBody = { type: 'startup', title: 'Start a lunch shop', level: 'beginner', minutes: 30, days: [1, 2, 3, 4, 5], tried: '' };
const newGoal = async (over: object = {}, user = ANU) => (await api(user, 'POST', '/api/planner/goals', { ...goalBody, ...over })).body.goalId as string;
const pay = (user = ANU) => db.rows('planner_access').push({ user_id: user, paid_at: new Date(clock).toISOString() });
const tasksOf = (user = ANU, status?: string) => db.rows('planner_tasks').filter((t) => t.user_id === user && (!status || t.status === status)).sort((a, b) => a.day.localeCompare(b.day));

beforeEach(async () => {
  db = new FakeDb();
  db.clock = () => clock;
  at(MON);
  admin = false;
  servers = [];
  generate = vi.fn(async () => { throw new Error('AI must not be called'); });
  vi.stubEnv('PLANNER_AI_ENABLED', '');
  vi.stubEnv('GEMINI_API_KEY', '');
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  for (const [id, name] of [[ANU, 'Anu Rao'], [BEN, 'ben@example.com'], [CAT, 'Cat']]) {
    db.rows('profiles').push({
      id, display_name: name, username: name, email: `${id}@mail.test`, phone: '9876543210', school_name: 'Green School', class: '7B', age: 12,
      avatar_id: 'otter', avatar_url: 'http://insecure.test/a.png', streak: 0, last_streak_date: null,
    });
  }
  base = await start();
});
afterEach(async () => {
  await Promise.all(servers.map((s) => new Promise((r) => s.close(r))));
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

/* ── Tests ────────────────────────────────────────────────────────────────── */

describe('sign-in and errors', () => {
  it.each([
    ['GET', '/home'], ['POST', '/goals'], ['PATCH', `/goals/${ANU}`], ['GET', `/steps/${ANU}`], ['POST', '/week'], ['POST', `/tasks/${ANU}`],
    ['POST', '/more'], ['PATCH', '/settings'], ['GET', '/group'], ['GET', `/group/${ANU}`], ['POST', '/group/join'], ['POST', '/group/leave'],
    ['POST', '/group/cheer'], ['POST', '/group/report'], ['GET', '/keepsakes'], ['GET', '/wishes'], ['POST', '/wishes'], ['POST', `/wishes/${ANU}/delete`], ['GET', '/notes?month=2026-12'], ['POST', '/notes'], ['PATCH', `/notes/${ANU}`], ['POST', `/notes/${ANU}/delete`], ['POST', '/wins'], ['POST', `/wins/${ANU}/delete`],
    ['POST', '/letter'], ['POST', '/letter/unseal'],
  ])('%s %s answers 401 without a valid token', async (method, path) => {
    const body = method === 'GET' ? undefined : { user_id: ANU, userId: ANU };
    for (const user of [null, 'someone-else']) {
      const r = await api(user, method, `/api/planner${path}`, body);
      expect([r.status, r.body.code]).toEqual([401, 'signin']);
    }
  });
  it('answers 503 when the tables are missing and never shows the database message', async () => {
    db.missing = true;
    const r = await api(ANU, 'GET', '/api/planner/home');
    expect([r.status, r.body.code]).toEqual([503, 'unavailable']);
    expect(JSON.stringify(r.body)).not.toMatch(/table|public\./);
  });
});

describe('creating a goal', () => {
  it('gives a beginner a full roadmap and a week with AI off', async () => {
    expect((await home()).goals).toEqual([]);
    const id = await newGoal();
    let h = await home();
    expect(h).toMatchObject({ firstName: 'Anu', needsWeek: true, today: MON, access: { paid: false, dayNumber: 1 } });
    expect(h.goals[0]).toMatchObject({ id, partsTotal: 3, partsDone: 0, currentStep: 'First step', currentPart: 'Part one' });
    expect((await week()).body).toEqual({ success: true, created: true });
    h = await home();
    expect(h.needsWeek).toBe(false);
    expect(h.tasks).toHaveLength(1);
    expect(h.tasks[0]).toMatchObject({ title: 'Ask 4 people', countTarget: 4, goalId: id, partTitle: 'Part one', carried: false });
    expect(h.next.day).toBe(addDays(MON, 1));
    expect(tasksOf()).toHaveLength(5);
    expect(generate).not.toHaveBeenCalled();
    const steps = (await api(ANU, 'GET', `/api/planner/steps/${id}`)).body.steps;
    expect(steps.map((s: any) => s.state)).toEqual(['current', 'later']);
    expect(steps[0].parts[0]).toMatchObject({ tasksTotal: 2, tasksDone: 0, month: '2026-12-01' });
    expect(steps[1].parts[0].tasks).toEqual([]);
  });
  it('stores nothing when someone may be in danger', async () => {
    const r = await api(ANU, 'POST', '/api/planner/goals', { ...goalBody, tried: 'I want to kill myself' });
    expect([r.status, r.body.code]).toEqual([422, 'care']);
    expect(typeof r.body.error).toBe('string');
    expect(db.rows('planner_goals')).toEqual([]);
    expect(db.rows('planner_users')).toEqual([]);
  });
  it('blocks contact details but not money', async () => {
    const r = await api(ANU, 'POST', '/api/planner/goals', { ...goalBody, title: 'Mail me at anu@example.com' });
    expect([r.status, r.body.code]).toEqual([400, 'personal_info']);
    expect(await newGoal({ title: 'Save ₹1000000', type: 'money' })).toBeTruthy();
  });
  it.each([
    { type: 'pets' }, { type: '__proto__' }, { title: '' }, { title: 5 }, { title: 'x'.repeat(61) }, { tried: 'y'.repeat(201) }, { level: 'pro' }, { minutes: '30' },
    { minutes: 0 }, { minutes: 33 }, { minutes: 605 }, { minutes: 12.5 }, { days: [] }, { days: [1, 1] }, { days: [0] }, { days: [1.5] }, { days: '1' }, { onlyMe: 'yes' },
  ])('rejects %j', async (over) => {
    const r = await api(ANU, 'POST', '/api/planner/goals', { ...goalBody, ...over });
    expect([r.status, r.body.code]).toEqual([400, 'bad_request']);
  });
  it('allows 1 active goal free and 3 with access, on create and on resume', async () => {
    const first = await newGoal();
    const second = () => api(ANU, 'POST', '/api/planner/goals', goalBody);
    expect((await second()).body.code).toBe('needs_access');
    await api(ANU, 'PATCH', `/api/planner/goals/${first}`, { status: 'paused' });
    expect((await second()).status).toBe(200);
    expect((await api(ANU, 'PATCH', `/api/planner/goals/${first}`, { status: 'active' })).body.code).toBe('needs_access');
    pay();
    expect((await api(ANU, 'PATCH', `/api/planner/goals/${first}`, { status: 'active' })).status).toBe(200);
    expect((await second()).status).toBe(200);
    expect((await second()).body.code).toBe('goal_limit');
  });
  it('the database limit also answers with the right code', async () => {
    const [a, b] = await Promise.all([base, await start()].map((h) => api(ANU, 'POST', '/api/planner/goals', goalBody, h)));
    expect([a.status, b.status].sort()).toEqual([200, 403]);
    expect([a, b].find((r) => r.status === 403)!.body.code).toBe('needs_access');
  });
});

describe('deadlines', () => {
  it('is saved, shown, moved and taken away, and the plan follows', async () => {
    pay();
    const end = addDays(MON, 6);
    const r = await api(ANU, 'POST', '/api/planner/goals', { ...goalBody, minutes: 120, days: [1, 2, 3, 4, 5, 6, 7], deadline: end });
    expect(r.body).toMatchObject({ success: true, tight: expect.any(Boolean) });
    const id = r.body.goalId;
    expect((await home()).goals[0].deadline).toBe(end);
    await week();
    expect((await home()).tasks.length).toBeGreaterThan(1);
    const late = addDays(MON, 300);
    expect((await api(ANU, 'PATCH', `/api/planner/goals/${id}`, { deadline: late })).status).toBe(200);
    expect((await home()).goals[0].deadline).toBe(late);
    const ahead = tasksOf(ANU, 'todo').filter((t) => t.day > MON).map((t) => t.day);
    expect(new Set(ahead).size).toBe(ahead.length); // one a day again
    await api(ANU, 'PATCH', `/api/planner/goals/${id}`, { deadline: null });
    expect((await home()).goals[0].deadline).toBe(null);
  });
  it.each(['2026-12-28', '2026-01-01', '2027-02-30', '2040-01-01', 'soon', 5])('says no to %j', async (deadline) => {
    expect((await api(ANU, 'POST', '/api/planner/goals', { ...goalBody, deadline })).status).toBe(400);
  });
});

describe('replacing, finishing and wishes', () => {
  const statusOf = (id: string) => db.rows('planner_goals').find((g) => g.id === id)!.status;
  const three = async () => { pay(); return [await newGoal({ title: 'One' }), await newGoal({ title: 'Two' }), await newGoal({ title: 'Three' })]; };
  it('a new dream takes the place of one that is paused, also on a second try', async () => {
    const [a, b] = await three();
    await week();
    const make = (over: object) => api(ANU, 'POST', '/api/planner/goals', { ...goalBody, title: 'Four', ...over });
    expect((await make({})).body.code).toBe('goal_limit');
    expect((await make({ replaceGoalId: BEN })).body.code).toBe('goal_limit');
    expect((await make({ replaceGoalId: 'x' })).body.code).toBe('bad_request');
    expect(statusOf(a)).toBe('active');
    expect((await make({ replaceGoalId: a })).status).toBe(200);
    expect([statusOf(a), statusOf(b)]).toEqual(['paused', 'active']);
    expect(tasksOf().some((t) => t.goal_id === a && t.status === 'todo' && t.day > MON)).toBe(false);
    expect((await make({ replaceGoalId: a, title: 'Five' })).body.code).toBe('goal_limit');
  });
  it('keeps the old dream running when the new one cannot be saved', async () => {
    const [a] = await three();
    const fn = db.fn.bind(db);
    db.fn = (name, x) => { if (name === 'planner_create_goal') throw new Error('broken'); return fn(name, x); };
    expect((await api(ANU, 'POST', '/api/planner/goals', { ...goalBody, title: 'Four', replaceGoalId: a })).status).toBeGreaterThanOrEqual(500);
    expect(statusOf(a)).toBe('active');
  });
  it('a finished dream opens a place, gives no more tasks and can come back', async () => {
    const [a] = await three();
    await week();
    expect((await api(ANU, 'PATCH', `/api/planner/goals/${a}`, { status: 'done' })).status).toBe(200);
    expect((await home()).tasks.some((t: any) => t.goalId === a)).toBe(false);
    expect(await newGoal({ title: 'Four' })).toBeTruthy();
    expect((await api(ANU, 'PATCH', `/api/planner/goals/${a}`, { status: 'active' })).body.code).toBe('goal_limit');
    expect((await api(ANU, 'PATCH', `/api/planner/goals/${a}`, { status: 'gone' })).status).toBe(400);
  });
  it('a dream that starts after a full day waits for tomorrow', async () => {
    const [a] = await three();
    await week();
    for (const t of (await home()).tasks) await act(t.id, 'done');
    await api(ANU, 'PATCH', `/api/planner/goals/${a}`, { status: 'done' });
    const four = await newGoal({ title: 'Four' });
    await week();
    expect((await home()).tasks).toHaveLength(3);
    expect(tasksOf().find((t) => t.goal_id === four)!.day).toBe(addDays(MON, 1));
  });
  it('the wishlist is private, has no doubles and lets go of a wish that starts', async () => {
    const add = (title: string, user = ANU) => api(user, 'POST', '/api/planner/wishes', { type: 'custom', title });
    for (let i = 0; i < 12; i += 1) expect((await add(`Wish ${i}`)).status).toBe(200);
    const again = await add('Wish 3');
    const list = async (user = ANU) => (await api(user, 'GET', '/api/planner/wishes')).body.wishes as any[];
    expect(await list()).toHaveLength(12);
    expect(await list(BEN)).toEqual([]);
    await api(BEN, 'POST', `/api/planner/wishes/${again.body.wish.id}/delete`, {});
    expect(await list()).toHaveLength(12);
    await newGoal({ title: 'Wish 3', wishId: again.body.wish.id });
    await api(ANU, 'POST', `/api/planner/wishes/${(await add('Wish 4')).body.wish.id}/delete`, {});
    expect(await list()).toHaveLength(10);
    expect((await add('Call me on 9876543210')).body.code).toBe('personal_info');
    expect((await api(ANU, 'POST', '/api/planner/wishes', { type: 'pets', title: 'A dog' })).status).toBe(400);
  });
});

describe('while the plan is not on sale', () => {
  it('everyone has the full planner: 3 goals, every look, new weeks, no offer', async () => {
    const host = await start(false);
    const call = (method: string, path: string, body?: unknown) => api(ANU, method, `/api/planner${path}`, body, host);
    for (const n of [1, 2, 3]) expect((await call('POST', '/goals', { ...goalBody, title: `Dream ${n}` })).status).toBe(200);
    expect((await call('POST', '/goals', { ...goalBody, title: 'Dream 4' })).body.code).toBe('goal_limit');
    expect((await call('PATCH', '/settings', { boardStyle: 'galaxy' })).status).toBe(200);
    at(addDays(MON, 21));
    expect((await call('GET', '/home')).body.access).toMatchObject({ paid: true, showOffer: false, maxGoals: 3 });
    expect((await call('POST', '/week', {})).body.created).toBe(true);
    expect((await call('GET', '/home')).body.tasks.length).toBeGreaterThan(0);
  });
});

describe('the week', () => {
  it('two calls at the same moment make one plan, also on two servers', async () => {
    await newGoal();
    const other = await start();
    const out = await Promise.all([week(), week(), week(ANU, other), week(ANU, other)]);
    expect(out.filter((r) => r.body.created)).toHaveLength(1);
    expect(tasksOf()).toHaveLength(5);
    expect(new Set(tasksOf().map((t) => t.template_key)).size).toBe(5);
  });
  it('starts a new day at midnight IST, not before', async () => {
    await newGoal(); await week();
    at(MON, '23:59');
    expect((await home()).today).toBe(MON);
    at(addDays(MON, 1), '00:00');
    const h = await home();
    expect(h.today).toBe(addDays(MON, 1));
    expect(h.tasks.map((t: any) => t.carried)).toEqual([true]); // Monday's task came along
  });
  it('a new goal gets its first task today even on a rest day; the next rest day is free', async () => {
    at(addDays(MON, 5)); // Saturday
    await newGoal(); await week();
    const first = await home();
    expect(first).toMatchObject({ restDay: false, next: { day: addDays(MON, 7) } });
    expect(first.tasks).toHaveLength(1);
    await act(first.tasks[0].id, 'done');
    at(addDays(MON, 6)); // Sunday
    expect(await home()).toMatchObject({ restDay: true, tasks: [], next: { day: addDays(MON, 7) } });
  });
  it('free user: 3 tasks a week after the free days; paying fills the week once', async () => {
    await newGoal(); await week();
    for (const t of tasksOf()) { at(t.day); await home(); await act(t.id, 'done'); }
    at(addDays(MON, 7));
    expect((await home()).needsWeek).toBe(true);
    await week();
    expect(tasksOf(ANU, 'todo')).toHaveLength(3);
    clock += 60_000;
    pay();
    clock += 60_000;
    await Promise.all([home(), home(), week()]);
    const open = tasksOf(ANU, 'todo');
    expect(open.map((t) => t.day)).toEqual([7, 8, 9, 10, 11].map((n) => addDays(MON, n)));
    expect(open.map((t) => t.template_key)).toEqual(['m0', 'm1', 'm2', 'm3', 'm4']);
    const ids = open.map((t) => t.id);
    await home(); await week();
    expect(tasksOf(ANU, 'todo').map((t) => t.id)).toEqual(ids);
  });
  it('three goals never give more than 3 tasks a day', async () => {
    pay();
    for (let i = 0; i < 3; i++) await newGoal({ minutes: 60 });
    await week();
    for (let d = 1; d <= 4; d++) {
      at(addDays(MON, d));
      const h = await home();
      expect(h.tasks.length).toBeLessThanOrEqual(3);
      expect(h.tasks.filter((t: any) => t.carried)).toHaveLength(1);
    }
  });
  it('changing days plans the rest of the week again', async () => {
    const id = await newGoal(); await week();
    await api(ANU, 'PATCH', `/api/planner/goals/${id}`, { days: [1, 6], minutes: 10 });
    const h = await home();
    expect(h.tasks[0]).toMatchObject({ isSmall: true, minutes: 5 });
    expect(tasksOf(ANU, 'todo').map((t) => t.day)).toEqual([MON, addDays(MON, 5)]);
  });
  it('pausing clears the days ahead, resuming brings them back', async () => {
    const id = await newGoal(); await week();
    await api(ANU, 'PATCH', `/api/planner/goals/${id}`, { status: 'paused' });
    expect((await home()).tasks).toEqual([]);
    expect(tasksOf(ANU, 'todo')).toHaveLength(1);
    await api(ANU, 'PATCH', `/api/planner/goals/${id}`, { status: 'active' });
    expect((await home()).tasks).toHaveLength(1);
    expect(tasksOf(ANU, 'todo')).toHaveLength(5);
  });
  it('after 7 days away: one small task today, still "welcome back" on reload, then a new week', async () => {
    await newGoal(); await week();
    at(addDays(MON, 7));
    const [a, b] = await Promise.all([home(), home()]);
    for (const h of [a, b, await home()]) {
      expect(h).toMatchObject({ welcomeBack: true, needsWeek: true });
      expect(h.tasks).toHaveLength(1);
      expect(h.tasks[0]).toMatchObject({ minutes: 5, isSmall: true, countTarget: null });
    }
    pay();
    await week();
    const h = await home();
    expect(h.tasks).toHaveLength(1);
    expect(h.next.day).toBe(addDays(MON, 8));
    expect(tasksOf(ANU, 'returned')).toHaveLength(5);
    at(addDays(MON, 8));
    expect((await home()).welcomeBack).toBe(false);
  });
});

describe('task actions', () => {
  let id: string;
  beforeEach(async () => { await newGoal(); await week(); id = tasksOf()[0].id; });

  it('done is safe to repeat, keeps one streak, and undo works today only', async () => {
    const [a, b] = await Promise.all([act(id, 'done'), act(id, 'done')]);
    expect(a.body).toMatchObject({ allDoneToday: true, streak: 1, task: { status: 'done' } });
    expect(b.body.task.status).toBe('done');
    expect(db.streakCalls).toEqual([ANU]);
    expect((await act(id, 'undo')).body.task.status).toBe('todo');
    await act(id, 'done');
    at(addDays(MON, 1));
    expect((await act(id, 'undo')).status).toBe(400);
  });
  it('every finished task adds colour: the share of the current part goes up, and back down on undo', async () => {
    const task = (await home()).tasks[0];
    expect((await home()).goals[0].partShare).toBe(0);
    expect((await act(task.id, 'done')).body.partShare).toBe(0.5); // part one has 2 tasks
    expect((await home()).goals[0]).toMatchObject({ partsDone: 0, partShare: 0.5 });
    expect((await act(task.id, 'undo')).body.partShare).toBeNull();
    expect((await home()).goals[0].partShare).toBe(0);
  });
  it('counts, and reaching the target finishes the task', async () => {
    expect((await act(id, 'count', { count: 3 })).body.task).toMatchObject({ countDone: 3, status: 'todo' });
    for (const count of [5, -1, 1.5, '4', undefined]) expect((await act(id, 'count', { count })).status).toBe(400);
    expect((await act(id, 'count', { count: 4 })).body.task).toMatchObject({ countDone: 4, status: 'done' });
    expect((await act(id, 'undo')).body.task.countDone).toBe(3);
  });
  it('finishing the last task finishes the part once; undo opens it again', async () => {
    expect((await act(id, 'done')).body.partFinished).toBeNull();
    at(addDays(MON, 1)); await home();
    const second = tasksOf()[1].id;
    const r = await act(second, 'done');
    expect(r.body.partFinished).toMatchObject({ partTitle: 'Part one' });
    expect(r.body.streak).toBe(2);
    expect((await home()).goals[0].partsDone).toBe(1);
    expect((await act(second, 'done')).body.partFinished).toBeNull();
    await act(second, 'undo');
    expect((await home()).goals[0].partsDone).toBe(0);
  });
  it('tomorrow moves once per day, keeps its week, and offers the smaller version after 2 moves', async () => {
    const first = await act(id, 'tomorrow');
    expect(first.body).toMatchObject({ offerSmaller: false, task: { day: addDays(MON, 1), moves: 1, carried: true } });
    expect((await act(id, 'tomorrow')).body.task.moves).toBe(1);
    expect(tasksOf(ANU, 'returned').map((t) => t.day)).toEqual([addDays(MON, 1)]); // 20 + 20 does not fit 30 minutes
    at(addDays(MON, 1)); await home();
    expect((await act(id, 'tomorrow')).body).toMatchObject({ offerSmaller: true, task: { moves: 2 } });
    at(addDays(MON, 2)); await home();
    const small = (await act(id, 'smaller')).body;
    expect(small).toMatchObject({ offerSmaller: false, task: { title: 'Small task k1', minutes: 5, countTarget: null, isSmall: true } });
    expect(db.rows('planner_tasks').find((t) => t.id === id)!.week_start).toBe(mondayOf(MON));
  });
  it('Friday moves to Monday and still counts for its own week', async () => {
    const friday = tasksOf()[4].id;
    at(addDays(MON, 4));
    await act(friday, 'tomorrow');
    expect(db.rows('planner_tasks').find((t) => t.id === friday)).toMatchObject({ day: addDays(MON, 7), week_start: MON });
  });
  it('rejects unknown actions and tasks of another day', async () => {
    expect((await act(id, 'delete')).status).toBe(400);
    expect((await act(tasksOf()[2].id, 'done')).status).toBe(400);
  });
  it('one more: pulls the next task to today, a second tap adds nothing, 5 is the limit', async () => {
    await act(id, 'done');
    const [a, b] = await Promise.all([api(ANU, 'POST', '/api/planner/more', {}), api(ANU, 'POST', '/api/planner/more', {})]);
    expect(a.body.task).toMatchObject({ day: MON, status: 'todo' });
    expect(b.body.task.id).toBe(a.body.task.id);
    await act(a.body.task.id, 'done');
    for (let i = 0; i < 3; i += 1) await act((await api(ANU, 'POST', '/api/planner/more', {})).body.task.id, 'done');
    expect((await api(ANU, 'POST', '/api/planner/more', {})).status).toBe(400);
    expect((await home()).tasks).toHaveLength(5);
  });
  it('from the Steps page: a planned task of one goal comes to today, up to 5 in a day', async () => {
    const more = (body: object, who = ANU) => api(who, 'POST', '/api/planner/more', body);
    const goalId = tasksOf()[0].goal_id;
    const steps = (await api(ANU, 'GET', `/api/planner/steps/${goalId}`)).body.steps;
    expect(steps[0].parts[0].tasks[0]).toMatchObject({ id, minutes: tasksOf()[0].minutes });
    expect((await more({ goalId, taskId: id })).body.task).toMatchObject({ id, day: MON }); // already today
    const later = tasksOf().filter((t) => t.day > MON).map((t) => t.id);
    expect((await more({ goalId, taskId: later[1] })).body.task).toMatchObject({ id: later[1], day: MON });
    expect(tasksOf().find((t) => t.id === later[0])!.day > MON).toBe(true);
    expect((await more({ goalId, taskId: 'nope' })).status).toBe(404);
    expect((await more({ goalId: 'nope' })).status).toBe(400);
    expect((await more({ goalId, taskId: later[0] }, BEN)).status).toBe(400);
    for (const x of [later[0], later[2], later[3]]) await more({ goalId, taskId: x });
    expect(tasksOf().filter((t) => t.day === MON)).toHaveLength(5);
    db.t.planner_tasks.push({ ...tasksOf()[0], id: '00000000-0000-4000-8000-0000000000aa', template_key: 'extra', day: addDays(MON, 1) });
    const full = await more({ goalId, taskId: '00000000-0000-4000-8000-0000000000aa' });
    expect([full.status, full.body.error]).toEqual([400, 'Today is full. Finish the tasks in Today first.']);
  });
  it('one more cannot be used to get past the free limit', async () => {
    at(addDays(MON, 8)); // free days over, nothing planned
    await home();
    db.t.planner_tasks = tasksOf().map((t) => ({ ...t, status: 'returned' }));
    expect((await api(ANU, 'POST', '/api/planner/more', {})).body.code).toBe('needs_access');
  });
});

describe('another person', () => {
  it('cannot read or change someone else\'s goals or tasks', async () => {
    const goal = await newGoal(); await week();
    const task = tasksOf()[0].id;
    const before = clone(db.t);
    const calls = await Promise.all([
      api(BEN, 'GET', `/api/planner/steps/${goal}`),
      api(BEN, 'PATCH', `/api/planner/goals/${goal}`, { title: 'Mine now' }),
      api(BEN, 'PATCH', `/api/planner/goals/${goal}`, { photo: null, user_id: ANU }),
      ...['done', 'undo', 'tomorrow', 'smaller'].map((a) => act(task, a, { user_id: ANU }, BEN)),
      act(task, 'count', { count: 1 }, BEN),
      act('not-an-id', 'done', {}, BEN),
    ]);
    for (const r of calls) expect([r.status, r.body.code]).toEqual([404, 'not_found']);
    expect(db.t).toEqual(before);
    expect((await home(BEN)).goals).toEqual([]);
  });
});

describe('group', () => {
  const join = (user: string) => api(user, 'POST', '/api/planner/group/join', { adult: false, parentOk: true });
  const MEMBER_KEYS = ['avatarId', 'avatarUrl', 'cheered', 'done', 'goalTitle', 'goalTypes', 'isMe', 'name', 'planned', 'rank', 'streak', 'userId'];

  it('needs an adult or a parent\'s okay, and only members can look', async () => {
    for (const path of ['', `/${BEN}`]) expect((await api(ANU, 'GET', `/api/planner/group${path}`)).body.code).toBe('not_member');
    expect((await api(ANU, 'POST', '/api/planner/group/join', { adult: false, parentOk: false })).body.code).toBe('parent_ok');
    expect((await api(ANU, 'POST', '/api/planner/group/join', { adult: 'yes', parentOk: 1 })).status).toBe(400);
    await join(ANU); await join(ANU);
    expect(db.rows('planner_members')).toHaveLength(1);
    expect((await api(ANU, 'GET', '/api/planner/group')).status).toBe(200);
  });
  it('returns only the allowed fields, and hidden goals stay hidden', async () => {
    pay(BEN);
    await newGoal({ title: 'Secret goal', onlyMe: true, type: 'money' }, BEN);
    await newGoal({ title: 'Open goal', tried: 'my private note' }, BEN);
    await week(BEN);
    for (const p of db.rows('planner_parts').filter((x) => x.goal_id === db.rows('planner_goals')[0].id)) p.status = 'done';
    await join(ANU); await join(BEN);

    const list = (await api(ANU, 'GET', '/api/planner/group')).body;
    expect(Object.keys(list).sort()).toEqual(['members', 'success', 'weekStart']);
    for (const m of list.members) expect(Object.keys(m).sort()).toEqual(MEMBER_KEYS);
    const ben = list.members.find((m: any) => m.userId === BEN);
    expect(ben).toMatchObject({ name: 'Student', avatarUrl: null, goalTypes: ['startup'], goalTitle: 'Open goal', planned: 10, isMe: false });

    const profile = (await api(ANU, 'GET', `/api/planner/group/${BEN}`)).body;
    expect(Object.keys(profile).sort()).toEqual(['boardStyle', 'cheeredToday', 'goals', 'member', 'stepsDone', 'success']);
    expect(Object.keys(profile.member).sort()).toEqual(MEMBER_KEYS);
    expect(profile.goals).toHaveLength(1);
    expect(Object.keys(profile.goals[0]).sort()).toEqual(['currentStep', 'partShare', 'partsDone', 'partsTotal', 'title', 'type']);
    expect(profile.stepsDone).toBe(0);
    for (const text of [JSON.stringify(list), JSON.stringify(profile)]) {
      expect(text).not.toMatch(/@|9876543210|Green School|7B|Secret|private note|signed|photo|email|phone|school|age"/i);
    }
  });
  it('filters by goal with new ranks', async () => {
    await newGoal(); await week();
    await newGoal({ type: 'fitness' }, BEN); await week(BEN);
    await act(tasksOf()[0].id, 'done');
    await join(ANU); await join(BEN); await join(CAT);
    const all = (await api(CAT, 'GET', '/api/planner/group')).body.members;
    expect(all.map((m: any) => m.rank)).toEqual([1, 2, null]);
    const fit = (await api(CAT, 'GET', '/api/planner/group?goal=fitness')).body.members;
    expect(fit.map((m: any) => [m.userId, m.rank])).toEqual([[BEN, 1]]);
    expect((await api(CAT, 'GET', '/api/planner/group?goal=pets')).status).toBe(400);
    expect((await home()).group).toMatchObject({ joined: true, rank: 1, members: 3 });
  });
  it('cheers once a day between members, reports once, and leaving hides at once', async () => {
    const cheer = (userId: unknown) => api(ANU, 'POST', '/api/planner/group/cheer', { userId });
    expect((await cheer(BEN)).body.code).toBe('not_member');
    await join(ANU);
    expect((await cheer(BEN)).body.code).toBe('not_found');
    await join(BEN);
    expect((await cheer(ANU)).status).toBe(400);
    expect((await cheer({ $ne: 1 })).status).toBe(400);
    await cheer(BEN);
    expect((await cheer(BEN)).status).toBe(200);
    expect(db.rows('planner_cheers')).toHaveLength(1);
    expect((await home(BEN)).group.cheersToday).toBe(1);
    expect((await api(ANU, 'GET', `/api/planner/group/${BEN}`)).body.cheeredToday).toBe(true);
    const seen = async (who: string) => (await api(who, 'GET', '/api/planner/group')).body.members.map((m: any) => [m.userId, m.cheered]);
    expect(Object.fromEntries(await seen(ANU))).toEqual({ [ANU]: false, [BEN]: true });
    expect(Object.fromEntries(await seen(BEN))).toEqual({ [ANU]: false, [BEN]: false });
    for (let i = 0; i < 2; i++) expect((await api(ANU, 'POST', '/api/planner/group/report', { userId: BEN, reason: 'rude' })).status).toBe(200);
    expect(db.rows('planner_reports')).toHaveLength(1);
    expect((await api(ANU, 'POST', '/api/planner/group/report', { userId: BEN, reason: 'x' })).status).toBe(400);
    await api(BEN, 'POST', '/api/planner/group/leave', {});
    expect((await api(ANU, 'GET', '/api/planner/group')).body.members).toHaveLength(1);
    expect((await api(ANU, 'GET', `/api/planner/group/${BEN}`)).status).toBe(404);
  });
  it('reports are for admins only', async () => {
    await join(ANU); await join(BEN);
    await api(ANU, 'POST', '/api/planner/group/report', { userId: BEN, reason: 'rude' });
    const id = db.rows('planner_reports')[0].id;
    expect((await api(ANU, 'GET', '/api/admin/planner/reports')).status).toBe(403);
    expect((await api(ANU, 'POST', `/api/admin/planner/reports/${id}/close`, {})).status).toBe(403);
    admin = true;
    expect((await api(ANU, 'GET', '/api/admin/planner/reports')).body.reports).toMatchObject([{ id, reason: 'rude', reportedUser: BEN, count: 1 }]);
    expect((await api(ANU, 'POST', `/api/admin/planner/reports/${id}/close`, {})).status).toBe(200);
    expect((await api(ANU, 'GET', '/api/admin/planner/reports')).body.reports).toEqual([]);
  });
  it('never shows a name that is a contact', () => {
    for (const n of ['a@b.co', '+91 98765 43210', 'www.me.com', '', null]) expect(safeName(n)).toBe('Student');
    expect(safeName(' Anu  Rao ')).toBe('Anu Rao');
  });
});

describe('photo and settings', () => {
  const seg = (marker: number, body: string | Buffer) => {
    const b = Buffer.from(body as string);
    return Buffer.concat([Buffer.from([0xff, marker, (b.length + 2) >> 8, (b.length + 2) & 255]), b]);
  };
  const SOI = Buffer.from([0xff, 0xd8]);
  const scan = Buffer.from([0x11, 0xff, 0x00, 0x22, 0xff, 0xd0, 0x33]);
  const body = [seg(0xdb, 'quant'), seg(0xc0, 'frame'), seg(0xda, 'scan'), scan, Buffer.from([0xff, 0xd9])];
  const jpeg = (...extra: Buffer[]) => Buffer.concat([SOI, seg(0xe0, 'JFIF'), ...extra, ...body]);
  const url = (b: Buffer) => `data:image/jpeg;base64,${b.toString('base64')}`;

  it('strips location data and everything after the picture', () => {
    const dirty = Buffer.concat([jpeg(seg(0xe1, 'Exif GPS 18.52'), seg(0xed, 'IPTC city'), seg(0xfe, 'comment')), Buffer.from('trailing GPS')]);
    expect(stripJpeg(dirty)).toEqual(jpeg());
    expect(stripJpeg(Buffer.from('<svg/>'))).toBeNull();
    expect(stripJpeg(dirty.subarray(0, 40))).toBeNull();
    expect(stripJpeg(Buffer.concat([SOI, Buffer.from([0xff, 0xd9])]))).toBeNull();
  });
  it('stores a clean private photo, gives a signed link, and removes it', async () => {
    const id = await newGoal();
    const patch = (photo: unknown) => api(ANU, 'PATCH', `/api/planner/goals/${id}`, { photo });
    const big = jpeg(seg(0xe1, 'Exif GPS'), ...Array.from({ length: 9 }, () => seg(0xdb, Buffer.alloc(65_000, 1)))); // ~585 KB fits the 1 MB body limit
    expect((await patch(url(big))).status).toBe(200);
    const saved = db.files.get(`planner-photos/${ANU}/${id}.jpg`)!;
    expect(saved.includes('GPS')).toBe(false);
    expect((await home()).goals[0].photoUrl).toMatch(/^https:\/\/signed/);
    for (const wrong of ['data:image/png;base64,AAAA', url(Buffer.from('nope')), 'https://x.test/a.jpg', 7]) expect((await patch(wrong)).status).toBe(400);
    expect((await patch(null)).status).toBe(200);
    expect(db.files.size).toBe(0);
    expect((await home()).goals[0].photoUrl).toBeNull();
  });
  it('other looks need the full planner', async () => {
    await newGoal();
    const set = (boardStyle: unknown) => api(ANU, 'PATCH', '/api/planner/settings', { boardStyle });
    expect((await set('neon')).body.code).toBe('needs_access');
    expect((await set('<script>')).status).toBe(400);
    pay();
    expect((await set('neon')).status).toBe(200);
    expect((await home()).boardStyle).toBe('neon');
  });
  it('saves an own word for the board with the same checks as a goal title', async () => {
    await newGoal();
    const set = (boardWord: unknown) => api(ANU, 'PATCH', '/api/planner/settings', { boardWord });
    expect((await home()).boardWord).toBe('');
    expect((await set('  जिद्द ')).status).toBe(200);
    expect(await home()).toMatchObject({ boardWord: 'जिद्द', boardStyle: 'chikoo' });
    for (const wrong of ['a word that is too long', 7, null, '   ']) expect((await set(wrong)).status, String(wrong)).toBe(400);
    expect((await set('kill myself')).body.code).toBe('care');
    expect((await set('')).status).toBe(200);
    expect((await home()).boardWord).toBe('');
    expect((await api(ANU, 'PATCH', '/api/planner/settings', {})).status).toBe(400);
  });
  it('deleting the account removes the planner photos first', async () => {
    const removed: string[] = [];
    const client = {
      storage: { from: (b: string) => ({ list: async () => ({ data: [{ name: 'x.jpg' }], error: null }), remove: async (p: string[]) => { removed.push(`${b}/${p[0]}`); return { error: null }; } }) },
      from: () => ({ delete: () => ({ in: async () => ({ error: null }) }) }),
      auth: { admin: { deleteUser: async () => ({ error: null }) } },
    };
    expect((await deleteUserAccount(client, ANU, '')).ok).toBe(true);
    expect(removed).toEqual([`avatars/${ANU}/x.jpg`, `planner-photos/${ANU}/x.jpg`]);
  });
});

describe('task notes and the diary', () => {
  const add = (body: object, user = ANU) => api(user, 'POST', '/api/planner/notes', body);
  const month = async (m = '2026-12', user = ANU) => (await api(user, 'GET', `/api/planner/notes?month=${m}`)).body.notes;
  const jpeg = `data:image/jpeg;base64,${Buffer.from([0xff, 0xd8, 0xff, 0xc0, 0, 3, 1, 0xff, 0xda, 0, 3, 1, 9, 0xff, 0xd9]).toString('base64')}`;

  it('keeps a task note with its dream, for its owner only', async () => {
    await newGoal();
    await newGoal({}, BEN);
    await week();
    const task = tasksOf()[0];
    const saved = await add({ kind: 'task', taskId: task.id, title: ' 5 customer\nproblems ', body: 'Late\nCold', takeaway: 'Fees', goalId: 'x', day: MON });
    expect(saved.status).toBe(200);
    const { note } = saved.body;
    expect(note).toMatchObject({ kind: 'task', title: '5 customer problems', body: 'Late\nCold', takeaway: 'Fees', taskId: task.id, goalId: task.goal_id, goalTitle: 'Start a lunch shop', day: MON, photoUrl: null });
    expect(note).not.toHaveProperty('user_id');
    expect(await month()).toEqual([note]);
    expect(await month('2027-01')).toEqual([]);
    expect(await month('2026-12', BEN)).toEqual([]);
    expect((await add({ kind: 'task', taskId: task.id, title: 'x' }, BEN)).status).toBe(404);
    expect((await api(BEN, 'PATCH', `/api/planner/notes/${note.id}`, { title: 'x' })).status).toBe(404);
    expect((await api(BEN, 'POST', `/api/planner/notes/${note.id}/delete`, {})).status).toBe(404);
    expect(await month()).toHaveLength(1);
  });
  it('writes, finds, changes and deletes diary days with a photo', async () => {
    await newGoal();
    const old = (await add({ kind: 'diary', title: 'Evening walk', body: 'The sky turned pink.', mood: 4, day: '2026-12-25' })).body.note;
    const now = (await add({ kind: 'diary', mood: 5, photo: jpeg })).body.note;
    expect(now).toMatchObject({ day: MON, mood: 5, title: '', photoUrl: expect.stringMatching(/^https/) });
    expect((await month()).map((n: any) => n.id)).toEqual([now.id, old.id]);
    expect((await api(ANU, 'GET', '/api/planner/notes?q=PINK')).body.notes.map((n: any) => n.id)).toEqual([old.id]);
    expect([...db.files.keys()]).toEqual([`planner-photos/${ANU}/note-${now.id}.jpg`]);
    const change = (id: string, body: object) => api(ANU, 'PATCH', `/api/planner/notes/${id}`, body);
    expect((await change(old.id, { saved: true, mood: null })).body.note).toMatchObject({ saved: true, mood: null, title: 'Evening walk' });
    expect((await api(ANU, 'GET', '/api/planner/notes?saved=1')).body.notes.map((n: any) => n.id)).toEqual([old.id]);
    expect((await change(now.id, { mood: null, photo: null })).status).toBe(400); // nothing would be left
    expect((await change(now.id, { body: 'Good day', photo: null })).body.note.photoUrl).toBeNull();
    expect(db.files.size).toBe(0);
    await api(ANU, 'POST', `/api/planner/notes/${old.id}/delete`, {});
    expect((await month()).map((n: any) => n.id)).toEqual([now.id]);
  });
  it('refuses empty, wrong and unsafe notes', async () => {
    expect((await add({ kind: 'diary', body: 'Hi' })).status).toBe(404); // no planner yet
    await newGoal();
    for (const wrong of [{}, { kind: 'x', body: 'a' }, { kind: 'diary' }, { kind: 'diary', body: ' ' }, { kind: 'diary', mood: 6 }, { kind: 'diary', body: 'a', day: '2026-12-29' },
      { kind: 'diary', body: 'a', day: '2026-02-31' }, { kind: 'diary', body: 'x'.repeat(4001) }, { kind: 'diary', title: 'x'.repeat(81) }, { kind: 'diary', body: 'a', photo: 'data:image/png;base64,AA' }]) {
      expect((await add(wrong)).status, JSON.stringify(wrong)).toBe(400);
    }
    expect((await add({ kind: 'task', title: 'a' })).status).toBe(404);
    expect((await add({ kind: 'diary', body: 'I want to kill myself' })).body.code).toBe('care');
    expect(db.rows('planner_notes')).toEqual([]);
    expect((await api(ANU, 'GET', '/api/planner/notes?month=2026-13')).status).toBe(400);
  });
});

describe('wins jar, letter and the year', () => {
  const keep = async (user = ANU) => (await api(user, 'GET', '/api/planner/keepsakes')).body;
  const win = (text: unknown, user = ANU) => api(user, 'POST', '/api/planner/wins', { text });
  const letter = (text: unknown, seal: unknown = false) => api(ANU, 'POST', '/api/planner/letter', { text, seal });

  it('needs a planner first', async () => {
    expect((await api(ANU, 'GET', '/api/planner/keepsakes')).status).toBe(404);
    expect((await win('I did it')).status).toBe(404);
    expect((await letter('Dear me')).status).toBe(404);
  });
  it('keeps wins for their owner only', async () => {
    await newGoal();
    await newGoal({}, BEN);
    const added = (await win(' I spoke\nin class ')).body.win;
    expect(added).toMatchObject({ text: 'I spoke in class', day: MON });
    expect((await keep()).wins).toEqual([added]);
    expect((await keep(BEN)).wins).toEqual([]);
    await api(BEN, 'POST', `/api/planner/wins/${added.id}/delete`, {});
    expect((await keep()).wins).toHaveLength(1);
    await api(ANU, 'POST', `/api/planner/wins/${added.id}/delete`, {});
    expect((await keep()).wins).toEqual([]);
    for (const wrong of ['', '  ', 5, 'x'.repeat(121)]) expect((await win(wrong)).status).toBe(400);
    expect((await win('call me on 9876543210')).body.code).toBe('personal_info');
    expect((await win('I want to kill myself')).body.code).toBe('care');
    expect(db.rows('planner_wins')).toEqual([]);
  });
  it('a sealed letter stays on the server until 31 December 2027', async () => {
    await newGoal();
    expect((await letter('Dear me,\n\nbe brave')).status).toBe(200);
    expect((await keep()).letter).toEqual({ text: 'Dear me,\n\nbe brave', sealed: false });
    expect((await letter('', true)).status).toBe(400);
    expect((await letter('hi', 'yes')).status).toBe(400);
    expect((await letter('I want to kill myself', true)).body.code).toBe('care');
    await letter('Dear me, be brave', true);
    expect((await keep()).letter).toEqual({ text: null, sealed: true });
    expect((await letter('changed')).status).toBe(400);
    at('2027-12-31', '00:05');
    expect((await keep()).letter).toEqual({ text: 'Dear me, be brave', sealed: false });
    at('2027-06-01');
    await api(ANU, 'POST', '/api/planner/letter/unseal', {});
    expect((await keep()).letter).toEqual({ text: 'Dear me, be brave', sealed: false });
  });
  it('lights the days of 2027 with a finished task', async () => {
    await newGoal();
    await week();
    db.rows('planner_tasks').forEach((x, i) => Object.assign(x, { status: 'done', done_day: ['2026-12-31', '2027-01-02', '2027-01-02', '2027-01-01', '2027-03-05'][i] }));
    expect((await keep()).yearDays).toEqual(['2027-01-01', '2027-01-02', '2027-03-05']);
  });
});

describe('AI', () => {
  /** A valid reworded week for whatever tasks were sent. */
  const goodWeek = async ({ prompt }: { prompt: string }) => {
    const items = JSON.parse(prompt.replace(/<\/?answers>/g, ''));
    return JSON.stringify({ tasks: items.map((x: any) => ({ id: x.id, title: `${x.title} at home`, how: x.how, small: x.small })) });
  };
  const weekWith = async (reply: (r: any) => Promise<string>) => {
    await newGoal();
    vi.stubEnv('PLANNER_AI_ENABLED', 'true');
    generate.mockImplementation(reply);
    await week();
  };
  it('uses a good reply and sends nothing about the person', async () => {
    await weekWith(goodWeek);
    expect(tasksOf()[0].title).toBe('Ask 4 people at home');
    expect(db.rows('planner_weeks')[0].source).toBe('ai');
    expect(JSON.stringify(generate.mock.calls)).not.toMatch(new RegExp(`Anu|@|${ANU}|${db.rows('planner_goals')[0].id}`));
  });
  it.each([
    ['broken', async () => '{oops'], ['empty', async () => ''], ['an error', async () => { throw new Error('quota'); }],
    ['unsafe', async (r: any) => (await goodWeek(r)).replace('Ask 4 people at home', 'Ask 4 people to buy crypto')],
  ])('falls back to the template when the reply is %s', async (_n, reply) => {
    await weekWith(reply as any);
    expect(generate).toHaveBeenCalledTimes(1);
    expect(tasksOf().map((t) => t.title)).toEqual(['Ask 4 people', 'Do task k2', 'Do task k3', 'Do task k4', 'Do task k5']);
    expect(db.rows('planner_weeks')[0].source).toBe('template');
  });
  it('a bad roadmap reply still gives the full template roadmap', async () => {
    vi.stubEnv('PLANNER_AI_ENABLED', 'true');
    generate.mockResolvedValue('{"parts":[{"key":"zz"}],"skip":[]}');
    expect(await newGoal()).toBeTruthy();
    expect(db.rows('planner_parts').map((p) => p.title)).toEqual(['Part one', 'Part two', 'Part three']);
  });
  it('stays off unless the setting is exactly "true", and stops at the caps', async () => {
    vi.stubEnv('PLANNER_AI_ENABLED', '1');
    await newGoal();
    vi.stubEnv('PLANNER_AI_ENABLED', 'true');
    vi.stubEnv('PLANNER_AI_DAILY_CAP', '0');
    await week();
    expect(generate).not.toHaveBeenCalled();
    expect(tasksOf()).toHaveLength(5);
  });
});
