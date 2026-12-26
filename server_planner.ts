/**
 * Mr.Chikoo Planner API (docs/CHIKOO_PLANNER.md section 8, contract: src/features/planner/plannerTypes.ts).
 *
 * Every route checks the bearer token itself and takes the user only from it. The planner tables have RLS on and
 * no policies, so this server (service role) is the only reader and writer: each query must filter by that user.
 * Rules live in src/features/planner/lib/engine.ts; this file only loads, saves and answers.
 *
 * Env: PLANNER_AI_ENABLED ('true' turns AI on), PLANNER_MODEL, PLANNER_AI_DAILY_CAP, GEMINI_API_KEY.
 */
import type { Express, Request, Response } from 'express';
import { GoogleGenAI } from '@google/genai';
import {
  BOARD_WORD_MAX, DEADLINE_MAX_DAYS, GOAL_TYPES, NOTE_BODY_MAX, NOTE_TITLE_MAX, TAKEAWAY_MAX, LETTER_MAX, LETTER_OPENS, MAX_TASKS_PER_DAY, MAX_TASKS_WITH_EXTRA, PLANNER_SELLING, WINS_MAX, WIN_MAX,
  type AdminPlannerReport, type DailyMinutes, type GoalLevel, type GoalStatus, type GoalType, type GroupMember,
  type MemberProfile, type PlannerError, type PlannerGoal, type PlannerGroup, type PlannerHome, type PlannerKeepsakes, type PlannerNote, type PlannerRoadmap,
  type PlannerTask, type PlannerTemplate, type ReportReason, type TaskActionResult,
} from './src/features/planner/plannerTypes';
import { activeDaysBetween, addDays, istToday, mondayOf, monthStart, weekday } from './src/features/planner/lib/dates';
import {
  BACK_PREFIX, MAX_PACE, PLAN_DAYS, SMALL_MINUTES, accessFor, buildRoadmap, finishDay, isAway, lastFreeDay, makeRoom, nextActiveDay, partIsDone, partShare,
  planTasks, rankMembers, settleOverdue, taskQueue, toNewTask,
  type EnginePart, type EngineTask, type KeyRow, type NewTask, type PlanWindow, type RoadmapEdits,
} from './src/features/planner/lib/engine';
import {
  readRoadmapReply, readWeekReply, roadmapRequest, weekRequest, type AiGenerate, type AiRequest,
} from './src/features/planner/lib/aiPlan';
import { CARE_MESSAGE, needsCare, plannerPersonalInfo, unsafeForTemplate } from './src/features/planner/lib/textChecks';
import { MAX_MINUTES, MIN_MINUTES } from './src/features/planner/lib/timeSplit';
import { TEMPLATES } from './src/features/planner/templates';
import { examTemplate } from './src/features/planner/templates/exams';

type Templates = Record<GoalType, PlannerTemplate>;

export interface PlannerRouteDeps {
  /** Service-role Supabase client (null when the database is not configured). */
  getSupabase: () => any;
  isAdmin: (req: Request) => Promise<boolean>;
  /** Is the Rs 99 plan on sale? When not, everyone has the full planner. */
  selling?: boolean;
  /** Tests only. */
  now?: () => number;
  templates?: Templates;
  generate?: AiGenerate;
}

/** Stands in for a payment date while the planner is free. Old, so it never makes a week be planned again. */
const NOT_SELLING = '2026-01-01T00:00:00Z';
const PHOTO_BUCKET = 'planner-photos';
const PHOTO_MAX_BYTES = 700 * 1024;
const PHOTO_URL_SECONDS = 3600;
const MAX_GOALS_EVER = 60;
/** People see no limit. This only stops a script from filling the table. */
const MAX_WISHES = 500;
const MAX_NOTES = 3000;
const AI_MONTH_CAP = 6;
const AI_TIMEOUT_MS = 8000;
/** planner_weeks.created_at set to this = "days, minutes or status changed: plan the rest of this week again". */
const DIRTY = '2000-01-01T00:00:00+00:00';
const DIRTY_BEFORE = Date.parse('2001-01-01T00:00:00Z');
const REASONS: readonly ReportReason[] = ['contact_info', 'rude', 'unsafe', 'other'];
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const TASK_COLS = 'id, goal_id, part_id, template_key, day, title, how, minutes, small_title, is_small, count_target, count_done, status, moves, done_day, created_at';
/** Every column: deadline came later (20261226_planner_deadline.sql), and the planner must open without it too. */
const GOAL_COLS = '*';

/* ── Errors ───────────────────────────────────────────────────────────────── */

class Fail extends Error {
  constructor(public status: number, public code: NonNullable<PlannerError['code']>, message: string) { super(message); }
}
const bad = (message = 'Something in this request is not right.') => new Fail(400, 'bad_request', message);
const notFound = (message = 'We could not find that.') => new Fail(404, 'not_found', message);
const resting = () => new Fail(503, 'unavailable', 'The planner is resting. Please try again soon.');

const MISSING_CODES = new Set(['42P01', '42703', '42883', 'PGRST202', 'PGRST204', 'PGRST205']);

/** board_word came with the second migration (20261226_planner_more.sql): the planner still opens without it. */
async function readUser({ sb, uid }: { sb: any; uid: string }): Promise<any> {
  const read = (cols: string) => must(sb.from('planner_users').select(cols).eq('user_id', uid).maybeSingle());
  try {
    return await read('started_on, last_seen, board_style, board_word');
  } catch (err: any) {
    if (err?.code !== '42703' && err?.code !== 'PGRST204') throw err;
    return read('started_on, last_seen, board_style');
  }
}

/** Unwraps a Supabase reply; a database error is thrown as it is and never reaches the client. */
async function must(query: PromiseLike<any>): Promise<any> {
  const { data, error } = await query;
  if (error) throw error;
  return data;
}

/** All rows, past the 1000-row page limit. `make` must build a fresh, ordered query each time. */
async function allRows(make: () => any): Promise<any[]> {
  const PAGE = 1000;
  const out: any[] = [];
  for (let from = 0; ; from += PAGE) {
    const rows = (await must(make().range(from, from + PAGE - 1))) ?? [];
    out.push(...rows);
    if (rows.length < PAGE) return out;
  }
}

/* ── Input ────────────────────────────────────────────────────────────────── */

const cleanText = (s: string) => s.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\ufeff]+/g, ' ').replace(/\s+/g, ' ').trim();

/** Goal title or "what have you tried": safe to store, or throws the right answer for the person. */
function checkedText(value: unknown, max: number, required: boolean): string {
  if (value === undefined && !required) return '';
  if (typeof value !== 'string') throw bad();
  const text = cleanText(value.slice(0, 5000));
  if (text && needsCare(text)) throw new Fail(422, 'care', `${CARE_MESSAGE.title}. ${CARE_MESSAGE.body}`);
  if (required && !text) throw bad('Please write your goal.');
  if (text.length > max) throw bad(`Please keep it under ${max} letters.`);
  if (!text) return '';
  const personal = plannerPersonalInfo(text);
  if (personal) throw new Fail(400, 'personal_info', personal);
  const unsafe = unsafeForTemplate(text, { source: 'user' });
  if (unsafe) throw bad(unsafe);
  return text;
}

/** Text only the person sees (wins, letter). Line breaks stay. Never judged as a plan, but still kind and private. */
function privateText(value: unknown, max: number): string {
  if (typeof value !== 'string') throw bad();
  const text = value.slice(0, 5000).split(/\r?\n/).map(cleanText).join('\n').replace(/\n{3,}/g, '\n\n').trim();
  if (text && needsCare(text)) throw new Fail(422, 'care', `${CARE_MESSAGE.title}. ${CARE_MESSAGE.body}`);
  if (text.length > max) throw bad(`Please keep it under ${max} letters.`);
  const personal = text && plannerPersonalInfo(text);
  if (personal) throw new Fail(400, 'personal_info', personal);
  return text;
}

function checkedMinutes(v: unknown): DailyMinutes {
  if (!Number.isInteger(v) || (v as number) < MIN_MINUTES || (v as number) > MAX_MINUTES || (v as number) % 5) throw bad('Please pick your minutes.');
  return v as number;
}

function checkedDays(v: unknown): number[] {
  if (!Array.isArray(v) || v.length < 1 || v.length > 7 || new Set(v).size !== v.length
    || !v.every((d) => Number.isInteger(d) && d >= 1 && d <= 7)) throw bad('Please pick your days.');
  return [...v].sort((a, b) => a - b);
}

/** A day after today, at most about 5 years away. null = no deadline. */
function checkedDeadline(v: unknown, today: string): string | null {
  if (v === undefined || v === null) return null;
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) throw bad('Please pick a date.');
  const real = new Date(`${v}T00:00:00Z`);
  if (Number.isNaN(real.getTime()) || real.toISOString().slice(0, 10) !== v) throw bad('Please pick a date.');
  if (v <= today || v > addDays(today, DEADLINE_MAX_DAYS)) throw bad('Please pick a day after today, up to 5 years away.');
  return v;
}

function checkedBool(v: unknown): boolean {
  if (typeof v !== 'boolean') throw bad();
  return v;
}

/**
 * Reads a JPEG and returns it without metadata: location, camera, comments and anything hidden after the picture.
 * Only the picture itself, JFIF, colour profile and Adobe colour segments are kept. null = not a proper JPEG.
 */
export function stripJpeg(buf: Buffer): Buffer | null {
  if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8 || buf[2] !== 0xff) return null;
  const out: Buffer[] = [buf.subarray(0, 2)];
  let i = 2;
  let hasFrame = false;
  let hasScan = false;
  while (i < buf.length) {
    if (buf[i] !== 0xff) return null;
    while (buf[i + 1] === 0xff) i++; // fill bytes
    const marker = buf[i + 1];
    if (marker === 0xd9) {
      if (!hasFrame || !hasScan) return null;
      out.push(Buffer.from([0xff, 0xd9]));
      return Buffer.concat(out);
    }
    if (marker === undefined || marker < 0xc0 || (marker >= 0xd0 && marker <= 0xd8) || i + 4 > buf.length) return null;
    const end = i + 2 + buf.readUInt16BE(i + 2);
    if (end < i + 4 || end > buf.length) return null;
    const isApp = marker >= 0xe0 && marker <= 0xef;
    const keep = isApp
      ? marker === 0xe0 || marker === 0xee || (marker === 0xe2 && buf.toString('latin1', i + 4, i + 15) === 'ICC_PROFILE')
      : marker !== 0xfe;
    if (keep) out.push(buf.subarray(i, end));
    if (marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) hasFrame = true;
    i = end;
    if (marker === 0xda) {
      hasScan = true;
      // Picture data runs until the next real marker (FF00 and FFD0-FFD7 belong to the data).
      while (i + 1 < buf.length && !(buf[i] === 0xff && buf[i + 1] !== 0 && buf[i + 1] !== 0xff && !(buf[i + 1] >= 0xd0 && buf[i + 1] <= 0xd7))) i++;
      out.push(buf.subarray(end, i));
    }
  }
  return null;
}

function checkedPhoto(v: unknown): Buffer {
  const prefix = 'data:image/jpeg;base64,';
  const wrong = 'Please use a photo (JPEG).';
  if (typeof v !== 'string' || !v.startsWith(prefix)) throw bad(wrong);
  const b64 = v.slice(prefix.length);
  if (b64.length > Math.ceil(PHOTO_MAX_BYTES / 3) * 4) throw bad('That photo is too big. Please pick a smaller one.');
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(b64)) throw bad(wrong);
  const clean = stripJpeg(Buffer.from(b64, 'base64'));
  if (!clean) throw bad(wrong);
  if (clean.length > PHOTO_MAX_BYTES) throw bad('That photo is too big. Please pick a smaller one.');
  return clean;
}

/* ── Group replies: built field by field, never by copying a row ──────────── */

/** A name that could be a way to contact someone is never shown. */
export function safeName(name: unknown): string {
  const s = typeof name === 'string' ? cleanText(name) : '';
  if (!s || s.includes('@') || /(?:\d[\s().-]*){6,}/.test(s) || /https?:|www\.|\.(?:com|in|net|org)\b/i.test(s) || plannerPersonalInfo(s)) return 'Student';
  return s.slice(0, 40);
}

const httpsUrl = (v: unknown): string | null => {
  if (typeof v !== 'string') return null;
  try { return new URL(v).protocol === 'https:' ? v : null; } catch { return null; }
};

const isGoalType = (v: unknown): v is GoalType => GOAL_TYPES.includes(v as GoalType);

function toMember(row: any, me: string, cheered = false): GroupMember {
  const title = typeof row.goal_title === 'string' && !plannerPersonalInfo(row.goal_title) ? row.goal_title : null;
  return {
    userId: String(row.user_id),
    name: safeName(row.display_name),
    avatarId: typeof row.avatar_id === 'string' && /^[\w-]{1,40}$/.test(row.avatar_id) ? row.avatar_id : null,
    avatarUrl: httpsUrl(row.avatar_url),
    goalTypes: [...new Set<GoalType>((Array.isArray(row.goal_types) ? row.goal_types : []).filter(isGoalType))],
    goalTitle: title,
    streak: Number(row.streak) || 0,
    planned: Number(row.planned) || 0,
    done: Number(row.done) || 0,
    rank: row.rank === null || row.rank === undefined ? null : Number(row.rank),
    isMe: row.user_id === me,
    cheered,
  };
}

/* ── AI ───────────────────────────────────────────────────────────────────── */

const geminiGenerate: AiGenerate = async ({ system, prompt, schema }) => {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
  const response = await ai.models.generateContent({
    model: process.env.PLANNER_MODEL || 'gemini-3.5-flash',
    contents: prompt,
    config: {
      systemInstruction: system,
      responseMimeType: 'application/json',
      responseSchema: schema as any,
      abortSignal: AbortSignal.timeout(AI_TIMEOUT_MS),
    },
  });
  return response.text || '';
};

/* ── Routes ───────────────────────────────────────────────────────────────── */

interface GoalRow {
  id: string; type: GoalType; title: string; level: GoalLevel; minutes: DailyMinutes; days: number[];
  status: GoalStatus; only_me: boolean; photo_path: string | null; created_at: string;
  deadline?: string | null;
}
interface TaskRow extends EngineTask {
  part_id: string | null; title: string; how: string[]; small_title: string; is_small: boolean;
  count_target: number | null; count_done: number; done_day: string | null; created_at: string;
}
interface WeekRow { goal_id: string; start_day: string; end_day: string; created_at: string }
interface State {
  today: string; user: { started_on: string; last_seen: string; board_style: string; board_word: string } | null;
  paidAt: string | null; goals: GoalRow[]; active: GoalRow[]; tasks: TaskRow[]; weeks: WeekRow[]; welcomeBack: boolean;
}

export function registerPlannerRoutes(app: Express, deps: PlannerRouteDeps) {
  const now = deps.now ?? Date.now;
  const selling = deps.selling ?? PLANNER_SELLING;
  const templates = deps.templates ?? (TEMPLATES as Templates);
  /** A goal like "Crack JEE" gets that exam's own chapters. */
  const templateFor = (type: GoalType, title = '') => examTemplate(type, title) ?? templates[type];
  const rhythmOf = (type: GoalType, goal: { title?: string }) => templateFor(type, goal.title)?.rhythm ?? [];

  /* One request at a time per person on this server. Two servers at once are covered by the SQL functions,
   * the unique indexes and the conditional updates below. */
  const queues = new Map<string, Promise<unknown>>();
  async function inTurn<T>(key: string, job: () => Promise<T>): Promise<T> {
    const before = queues.get(key) ?? Promise.resolve();
    const run = before.then(job, job);
    const tail = run.catch(() => {});
    queues.set(key, tail);
    try { return await run; } finally { if (queues.get(key) === tail) queues.delete(key); }
  }

  type Ctx = { sb: any; uid: string; today: string; req: Request };
  function route(method: 'get' | 'post' | 'patch', path: string, handler: (c: Ctx) => Promise<object>, admin = false) {
    app[method](path, async (req: Request, res: Response) => {
      res.setHeader('Cache-Control', 'no-store');
      try {
        const sb = deps.getSupabase();
        let uid = '';
        if (admin) {
          if (!(await deps.isAdmin(req))) return res.status(403).json({ success: false, error: 'Unauthorized: Admin access required' });
          if (!sb) throw resting();
        } else {
          const token = /^Bearer\s+(\S+)$/i.exec(req.headers.authorization ?? '')?.[1];
          if (!token) throw new Fail(401, 'signin', 'Please sign in again.');
          if (!sb) throw resting();
          const got = await sb.auth.getUser(token).catch(() => null);
          uid = got && !got.error && got.data?.user?.id ? String(got.data.user.id) : '';
          if (!uid) throw new Fail(401, 'signin', 'Please sign in again.');
        }
        const ctx: Ctx = { sb, uid, today: istToday(now()), req };
        const out = uid ? await inTurn(uid, () => handler(ctx)) : await handler(ctx);
        return res.json({ success: true, ...out });
      } catch (err: any) {
        const code = String(err?.code ?? '');
        const fail = err instanceof Fail ? err : MISSING_CODES.has(code) ? resting()
          : new Fail(500, 'unavailable', 'Something went wrong. Please try again.');
        // The code is enough to find the problem; database messages can carry what the person typed.
        if (!(err instanceof Fail)) console.error(`[planner] ${method} ${path} failed:`, code || err?.name || 'unknown');
        return res.status(fail.status).json({ success: false, error: fail.message, code: fail.code } satisfies PlannerError);
      }
    });
  }

  /* ── Loading ─────────────────────────────────────────────────────────── */

  const myGoals = ({ sb, uid }: Ctx): Promise<GoalRow[]> =>
    must(sb.from('planner_goals').select(GOAL_COLS).eq('user_id', uid).order('created_at', { ascending: true }));

  async function myGoal({ sb, uid }: Ctx, id: string): Promise<GoalRow> {
    const row = UUID_RE.test(id) && await must(sb.from('planner_goals').select(GOAL_COLS).eq('id', id).eq('user_id', uid).maybeSingle());
    if (!row) throw notFound('We could not find that goal.');
    return row;
  }

  const paidSince = async ({ sb, uid }: Ctx): Promise<string | null> => !selling ? NOT_SELLING :
    (await must(sb.from('planner_access').select('paid_at').eq('user_id', uid).maybeSingle()))?.paid_at ?? null;

  /** Open tasks (however old) and everything of the last 7 days and later. */
  async function recentTasks({ sb, uid, today }: Ctx): Promise<TaskRow[]> {
    const base = () => sb.from('planner_tasks').select(TASK_COLS).eq('user_id', uid);
    const [open, recent] = await Promise.all([
      must(base().eq('status', 'todo')), must(base().gte('day', addDays(today, -7))),
    ]);
    return [...new Map<string, TaskRow>([...open, ...recent].map((t: TaskRow) => [t.id, t])).values()]
      .sort((a, b) => a.day.localeCompare(b.day) || a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id));
  }

  async function load(c: Ctx): Promise<State> {
    const [user, paidAt, goals, tasks] = await Promise.all([
      readUser(c),
      paidSince(c), myGoals(c), recentTasks(c),
    ]);
    const active = goals.filter((g) => g.status === 'active');
    const weeks = active.length
      ? await must(c.sb.from('planner_weeks').select('goal_id, start_day, end_day, created_at')
        .in('goal_id', active.map((g) => g.id)).lte('start_day', c.today).gte('end_day', c.today)) : [];
    const welcomeBack = tasks.some((t) => t.template_key.startsWith(BACK_PREFIX) && istToday(Date.parse(t.created_at)) === c.today);
    return { today: c.today, user, paidAt, goals, active, tasks, weeks, welcomeBack };
  }

  /** What the queue needs: the parts with their tasks, and every key already used. Heals a part left open by a crash. */
  async function loadQueue(c: Ctx, goals: GoalRow[]): Promise<{ parts: EnginePart[]; rows: KeyRow[] }> {
    const ids = goals.map((g) => g.id);
    const [parts, rows] = await Promise.all([
      allRows(() => c.sb.from('planner_parts').select('id, goal_id, position, tasks, status').in('goal_id', ids).order('id')),
      allRows(() => c.sb.from('planner_tasks').select('id, goal_id, template_key, status').eq('user_id', c.uid).in('goal_id', ids).order('id')),
    ]);
    for (const p of parts) {
      if (p.status === 'todo' && partIsDone(p, rows.filter((r) => r.goal_id === p.goal_id))) await finishPart(c, p.id);
    }
    return { parts, rows };
  }

  const finishPart = async (c: Ctx, partId: string): Promise<boolean> =>
    (await must(c.sb.from('planner_parts').update({ status: 'done', done_at: new Date(now()).toISOString() })
      .eq('id', partId).eq('status', 'todo').select('id'))).length > 0;

  /** Conditional update: only while the task is still open on the day we think it is. */
  const updateOpen = async (c: Ctx, id: string, day: string, change: object): Promise<boolean> =>
    (await must(c.sb.from('planner_tasks').update(change)
      .eq('id', id).eq('user_id', c.uid).eq('status', 'todo').eq('day', day).select('id'))).length > 0;

  async function returnTasks(c: Ctx, ids: string[]) {
    if (ids.length) {
      await must(c.sb.from('planner_tasks').update({ status: 'returned' }).eq('user_id', c.uid).eq('status', 'todo').in('id', ids));
    }
  }

  const insertTasks = (c: Ctx, tasks: NewTask[]) =>
    must(c.sb.from('planner_tasks').insert(tasks.map((t) => ({ ...t, user_id: c.uid }))).select(TASK_COLS));

  /* ── Bringing a person's plan up to today ────────────────────────────── */

  async function refresh(c: Ctx): Promise<State> {
    let s = await load(c);
    if (!s.user) return s;
    let changed = false;
    const away = isAway(s.user.last_seen, c.today);

    if (s.user.last_seen !== c.today) {
      // Conditional: of two loads at the same moment, one gets to do the "7 days away" work.
      const claimed = (await must(c.sb.from('planner_users').update({ last_seen: c.today })
        .eq('user_id', c.uid).eq('last_seen', s.user.last_seen).select('user_id'))).length > 0;
      if (away && claimed && s.active.length) {
        const ids = new Set(s.active.map((g) => g.id));
        await returnTasks(c, s.tasks.filter((t) => t.status === 'todo' && t.day <= c.today && ids.has(t.goal_id)).map((t) => t.id));
        const goal = s.active[0];
        const { parts, rows } = await loadQueue(c, [goal]);
        const item = taskQueue(goal, parts, rows, rhythmOf(goal.type, goal))();
        if (item) await insertTasks(c, [toNewTask(goal, item, c.today, true)]);
        changed = true;
      }
    }
    if (!away) {
      const settled = settleOverdue(s.active, s.tasks, c.today);
      await returnTasks(c, settled.returned);
      if (settled.move) await updateOpen(c, settled.move.id, settled.move.from, { day: settled.move.day, moves: settled.move.moves });
      changed = !!settled.move || settled.returned.length > 0;
    }
    if (changed) s = await load(c);
    if (await replanRest(c, s)) s = await load(c);
    return away ? { ...s, welcomeBack: true } : s;
  }

  /**
   * Plans the rest of the current 7 days again after paying mid-week, resuming a goal, or changing days or minutes.
   * The week row is claimed first (its created_at changes), so this happens once however often home is opened.
   */
  async function replanRest(c: Ctx, s: State): Promise<boolean> {
    const paidMs = s.paidAt ? Date.parse(s.paidAt) : 0;
    const stamp = new Date(Math.max(now(), paidMs + 1000)).toISOString();
    const claimed: WeekRow[] = [];
    for (const w of s.weeks) {
      const made = Date.parse(w.created_at);
      if (made >= DIRTY_BEFORE && made >= paidMs) continue;
      const won = await must(c.sb.from('planner_weeks').update({ created_at: stamp })
        .eq('goal_id', w.goal_id).eq('start_day', w.start_day).eq('created_at', w.created_at).select('goal_id'));
      if (won.length) claimed.push(w);
    }
    if (!claimed.length) return false;
    try {
      const goals = s.active.filter((g) => claimed.some((w) => w.goal_id === g.id));
      await clearAhead(c, goals, s.tasks);
      const tasks = await recentTasks(c);
      // A goal that comes back may push today over the limit.
      for (const goal of goals) {
        const today = tasks.filter((t) => t.day === c.today && t.status !== 'returned' && s.active.some((g) => g.id === t.goal_id));
        for (const t of today.filter((x) => x.goal_id === goal.id && x.status === 'todo')) {
          if (today.length > (s.active.some((g) => g.deadline) ? MAX_TASKS_WITH_EXTRA : MAX_TASKS_PER_DAY)) {
            await returnTasks(c, [t.id]);
            t.status = 'returned';
          } else if (t.minutes > goal.minutes) {
            await updateOpen(c, t.id, t.day, shrink(t));
          }
        }
      }
      const planned = await planFor(c, s, goals.map((goal) => {
        const w = claimed.find((x) => x.goal_id === goal.id)!;
        return { goal, start: w.start_day, end: w.end_day, from: s.welcomeBack ? addDays(c.today, 1) : c.today };
      }), tasks);
      if (planned.length) await insertTasks(c, planned);
    } catch (err) {
      for (const w of claimed) {
        await c.sb.from('planner_weeks').update({ created_at: DIRTY }).eq('goal_id', w.goal_id).eq('start_day', w.start_day);
      }
      throw err;
    }
    return true;
  }

  /** Takes future tasks off the calendar. Untouched ones vanish; moved ones stay on record as returned. */
  async function clearAhead(c: Ctx, goals: GoalRow[], tasks: TaskRow[]) {
    const ids = new Set(goals.map((g) => g.id));
    const ahead = tasks.filter((t) => ids.has(t.goal_id) && t.status === 'todo' && t.day > c.today);
    const fresh = ahead.filter((t) => t.moves === 0).map((t) => t.id);
    if (fresh.length) await must(c.sb.from('planner_tasks').delete().eq('user_id', c.uid).eq('status', 'todo').in('id', fresh));
    await returnTasks(c, ahead.filter((t) => t.moves > 0).map((t) => t.id));
  }

  async function planFor(c: Ctx, s: State, windows: PlanWindow[], tasks: TaskRow[]): Promise<NewTask[]> {
    if (!windows.length) return [];
    const { parts, rows } = await loadQueue(c, windows.map((w) => w.goal as GoalRow));
    const active = new Set(s.active.map((g) => g.id));
    return planTasks({
      windows, parts, rows, 
      // What was done today for a dream that has stopped since still fills the day.
      tasks: tasks.filter((t) => active.has(t.goal_id) || (t.status === 'done' && t.done_day === c.today)), rhythm: rhythmOf,
      paid: !!s.paidAt, startedOn: s.user?.started_on ?? c.today,
    });
  }

  const shrink = (t: TaskRow) => ({ title: t.small_title, minutes: SMALL_MINUTES, is_small: true, count_target: null, count_done: 0 });

  /* ── AI: one try, any problem means the template ─────────────────────── */

  async function askAi<T>(c: Ctx, kind: 'roadmap' | 'week', request: () => AiRequest, read: (raw: string) => T | null): Promise<T | null> {
    if (process.env.PLANNER_AI_ENABLED !== 'true' || (!deps.generate && !process.env.GEMINI_API_KEY)) return null;
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const cap = Number(process.env.PLANNER_AI_DAILY_CAP || 300);
      const ok = await must(c.sb.rpc('planner_ai_reserve', {
        p_user: c.uid, p_day: c.today, p_kind: kind, p_month_cap: AI_MONTH_CAP, p_day_cap: Number.isFinite(cap) ? Math.floor(cap) : 300,
      }));
      if (ok !== true) return null;
      const late = new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new Error('timeout')), AI_TIMEOUT_MS); });
      const out = read(await Promise.race([(deps.generate ?? geminiGenerate)(request()), late]));
      if (!out) console.warn(`[planner] AI ${kind} reply rejected, using the template`);
      return out;
    } catch (err: any) {
      console.warn(`[planner] AI ${kind} failed, using the template:`, err?.status || err?.code || err?.name || 'unknown');
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  /* ── Reply shapes ────────────────────────────────────────────────────── */

  type StepRow = { id: string; goal_id: string; position: number; title: string };
  type PartRow = { id: string; goal_id: string; step_id: string; position: number; title: string; done_when: string; month: string; status: 'todo' | 'done'; tasks?: any[] };

  /** Steps and parts of these goals, in order. */
  async function outline(sb: any, goalIds: string[], withTasks = false): Promise<{ steps: StepRow[]; parts: PartRow[] }> {
    if (!goalIds.length) return { steps: [], parts: [] };
    const [steps, parts] = await Promise.all([
      allRows(() => sb.from('planner_steps').select('id, goal_id, position, title').in('goal_id', goalIds).order('id')),
      allRows(() => sb.from('planner_parts')
        .select(`id, goal_id, step_id, position, title, done_when, month, status${withTasks ? ', tasks' : ''}`).in('goal_id', goalIds).order('id')),
    ]);
    const byPosition = (a: { position: number }, b: { position: number }) => a.position - b.position;
    return { steps: steps.sort(byPosition), parts: parts.sort(byPosition) };
  }

  function progress(goalId: string, o: { steps: StepRow[]; parts: PartRow[] }) {
    const parts = o.parts.filter((p) => p.goal_id === goalId);
    const part = parts.find((p) => p.status === 'todo') ?? null;
    return {
      partsDone: parts.filter((p) => p.status === 'done').length,
      partsTotal: parts.length,
      part,
      step: (part && o.steps.find((x) => x.id === part.step_id)) ?? null,
    };
  }

  /** How much of each active goal's current part is done, so every finished task adds colour. */
  async function partShares(c: Ctx, goals: { id: string }[], o: { steps: StepRow[]; parts: PartRow[] }, uid = c.uid): Promise<Map<string, number>> {
    const current = goals.flatMap((g) => progress(g.id, o).part ?? []);
    if (!current.length) return new Map();
    const ids = current.map((p) => p.id);
    const [parts, rows] = await Promise.all([
      must(c.sb.from('planner_parts').select('id, goal_id, tasks').in('id', ids)),
      must(c.sb.from('planner_tasks').select('part_id, template_key, status').eq('user_id', uid).eq('status', 'done').in('part_id', ids)),
    ]);
    return new Map(parts.map((p: any) => [p.goal_id, partShare(p, rows.filter((r: any) => r.part_id === p.id))]));
  }

  const stepsFinished = (o: { steps: StepRow[]; parts: PartRow[] }) => o.steps.filter((step) => {
    const mine = o.parts.filter((p) => p.step_id === step.id);
    return mine.length > 0 && mine.every((p) => p.status === 'done');
  }).length;

  async function toGoal(c: Ctx, g: GoalRow, o: { steps: StepRow[]; parts: PartRow[] }): Promise<PlannerGoal> {
    const p = progress(g.id, o);
    let photoUrl: string | null = null;
    if (g.photo_path) {
      const signed = await c.sb.storage.from(PHOTO_BUCKET).createSignedUrl(g.photo_path, PHOTO_URL_SECONDS).catch(() => null);
      photoUrl = signed?.data?.signedUrl ?? null;
    }
    return {
      id: g.id, type: g.type, title: g.title, level: g.level, minutes: g.minutes, days: g.days, status: g.status,
      onlyMe: g.only_me, deadline: g.deadline ?? null, photoUrl, partsDone: p.partsDone, partsTotal: p.partsTotal,
      currentStep: p.step?.title ?? null, currentPart: p.part?.title ?? null,
    };
  }

  const toTask = (t: TaskRow, goal: GoalRow, partTitle: string | null): PlannerTask => ({
    id: t.id, goalId: t.goal_id, goalTitle: goal.title, goalType: goal.type, partId: t.part_id, partTitle,
    day: t.day, title: t.title, how: t.how, minutes: t.minutes, smallTitle: t.small_title, isSmall: t.is_small,
    countTarget: t.count_target, countDone: t.count_done, status: t.status === 'done' ? 'done' : 'todo',
    moves: t.moves, carried: t.moves > 0,
  });

  async function taskReply(c: Ctx, t: TaskRow, goal: GoalRow): Promise<PlannerTask> {
    const part = t.part_id ? await must(c.sb.from('planner_parts').select('title').eq('id', t.part_id).maybeSingle()) : null;
    return toTask(t, goal, part?.title ?? null);
  }

  const profileOf = ({ sb, uid }: Ctx) =>
    must(sb.from('profiles').select('display_name, username, streak, last_streak_date').eq('id', uid).maybeSingle());

  /** profiles.streak keeps its old number until the next login check, so a missed day is counted here too. */
  const liveStreak = (p: any, today: string): number =>
    p?.last_streak_date && String(p.last_streak_date).slice(0, 10) >= addDays(today, -1) ? Number(p.streak) || 0 : 0;

  const groupRows = (sb: any, today: string): Promise<any[]> =>
    allRows(() => sb.rpc('planner_group_list', { p_week: mondayOf(today) }));

  const isMember = async (sb: any, uid: string): Promise<boolean> =>
    !!(await must(sb.from('planner_members').select('user_id').eq('user_id', uid).maybeSingle()));

  async function mustBeMember(c: Ctx) {
    if (!(await isMember(c.sb, c.uid))) throw new Fail(403, 'not_member', 'Join the group first.');
  }

  /** The person an action is about: another member. */
  async function otherMember(c: Ctx): Promise<string> {
    const id = c.req.body?.userId;
    if (typeof id !== 'string' || !UUID_RE.test(id)) throw bad();
    await mustBeMember(c);
    if (id.toLowerCase() === c.uid.toLowerCase()) throw bad('That is you!');
    if (!(await isMember(c.sb, id))) throw notFound('This person is not in the group any more.');
    return id;
  }

  /* ── Home, week, roadmap ─────────────────────────────────────────────── */

  route('get', '/api/planner/home', async (c) => {
    const s = await refresh(c);
    const { today } = c;
    const [o, profile, joined, cheers, finished] = await Promise.all([
      outline(c.sb, s.goals.map((g) => g.id)),
      profileOf(c),
      isMember(c.sb, c.uid),
      c.sb.from('planner_cheers').select('from_user', { count: 'exact', head: true }).eq('to_user', c.uid).eq('day', today),
      c.sb.from('planner_tasks').select('id', { count: 'exact', head: true }).eq('user_id', c.uid).eq('status', 'done'),
    ]);
    if (cheers.error) throw cheers.error;
    if (finished.error) throw finished.error;
    let rank: number | null = null;
    let members = 0;
    if (joined) {
      const rows = await groupRows(c.sb, today);
      members = rows.length;
      rank = rows.find((r) => r.user_id === c.uid)?.rank ?? null;
    } else {
      const { count, error } = await c.sb.from('planner_members').select('user_id', { count: 'exact', head: true });
      if (error) throw error;
      members = count ?? 0;
    }

    const shares = await partShares(c, s.active, o);
    const goalOf = new Map(s.goals.map((g) => [g.id, g]));
    const partTitle = new Map(o.parts.map((p) => [p.id, p.title]));
    const view = (t: TaskRow) => toTask(t, goalOf.get(t.goal_id)!, (t.part_id && partTitle.get(t.part_id)) || null);
    const open = s.tasks.filter((t) => t.status === 'todo' && goalOf.get(t.goal_id)?.status === 'active');
    const tasks = s.tasks.filter((t) => (t.status === 'done' && t.done_day === today) || (t.day === today && open.includes(t)));
    const next = open.find((t) => t.day > today);
    const first = safeName(profile?.display_name || profile?.username).split(' ')[0];

    return {
      today,
      firstName: first,
      streak: liveStreak(profile, today),
      access: accessFor(!!s.paidAt, s.user?.started_on ?? null, today),
      boardStyle: s.user?.board_style ?? 'chikoo',
      boardWord: s.user?.board_word ?? '',
      goals: await Promise.all(s.goals.map(async (g) => ({ ...(await toGoal(c, g, o)), partShare: shares.get(g.id) ?? 0 }))),
      tasks: tasks.map(view),
      restDay: s.active.length > 0 && tasks.length === 0 && !s.active.some((g) => g.days.includes(weekday(today))),
      next: next ? view(next) : null,
      needsWeek: s.active.some((g) => !s.weeks.some((w) => w.goal_id === g.id)),
      welcomeBack: s.welcomeBack,
      week: Array.from({ length: 7 }, (_, i) => {
        const day = addDays(today, i - 6);
        const mine = s.tasks.filter((t) => (t.done_day ?? t.day) === day);
        return { day, planned: mine.length, done: mine.filter((t) => t.status === 'done').length };
      }),
      monthSteps: s.active.flatMap((g) => {
        const { step } = progress(g.id, o);
        if (!step) return [];
        const mine = o.parts.filter((p) => p.step_id === step.id);
        return [{ goalId: g.id, goalTitle: g.title, stepTitle: step.title, partsDone: mine.filter((p) => p.status === 'done').length, partsTotal: mine.length }];
      }),
      group: { joined, rank, members, cheersToday: cheers.count ?? 0 },
      totals: { tasksDone: finished.count ?? 0, partsDone: o.parts.filter((p) => p.status === 'done').length, stepsDone: stepsFinished(o) },
    } satisfies Omit<PlannerHome, 'success'>;
  });

  route('post', '/api/planner/week', async (c) => {
    const s = await refresh(c);
    const goals = s.active.filter((g) => !s.weeks.some((w) => w.goal_id === g.id));
    if (!goals.length) return { created: false };
    const end = addDays(c.today, PLAN_DAYS - 1);
    // On the day someone returns they only get the one small task.
    const from = s.welcomeBack ? addDays(c.today, 1) : c.today;
    const plan = await planFor(c, s, goals.map((goal) => ({ goal, start: c.today, end, from })), s.tasks);
    const worded = plan.some((t) => !t.is_small)
      ? await askAi(c, 'week', () => weekRequest(plan, goals), (raw) => readWeekReply(raw, plan)) : null;
    const n = await must(c.sb.rpc('planner_save_week', {
      p_user: c.uid, p_start: c.today, p_end: end, p_goals: goals.map((g) => g.id), p_tasks: worded ?? plan, p_source: worded ? 'ai' : 'template',
    }));
    return { created: Number(n) > 0 };
  });

  route('get', '/api/planner/steps/:goalId', async (c) => {
    const goal = await myGoal(c, c.req.params.goalId);
    const [o, rows] = await Promise.all([
      outline(c.sb, [goal.id], true),
      allRows(() => c.sb.from('planner_tasks').select('id, part_id, title, day, status, minutes')
        .eq('user_id', c.uid).eq('goal_id', goal.id).neq('status', 'returned').order('id')),
    ]);
    rows.sort((a, b) => a.day.localeCompare(b.day));
    const current = progress(goal.id, o).step?.id;
    return {
      goal: await toGoal(c, goal, o),
      today: c.today,
      steps: o.steps.map((step) => {
        const parts = o.parts.filter((p) => p.step_id === step.id);
        return {
          id: step.id, title: step.title,
          state: parts.every((p) => p.status === 'done') ? 'done' as const : step.id === current ? 'current' as const : 'later' as const,
          parts: parts.map((p) => {
            const tasks = rows.filter((t) => t.part_id === p.id);
            return {
              id: p.id, title: p.title, doneWhen: p.done_when, month: p.month, status: p.status,
              tasksDone: tasks.filter((t) => t.status === 'done').length, tasksTotal: p.tasks?.length ?? 0,
              tasks: tasks.map((t) => ({ id: t.id, title: t.title, day: t.day, status: t.status, minutes: t.minutes })),
            };
          }),
        };
      }),
    } satisfies Omit<PlannerRoadmap, 'success'>;
  });

  /* ── Goals ───────────────────────────────────────────────────────────── */

  const limitReached = (paid: boolean) => paid
    ? new Fail(403, 'goal_limit', 'You can have 3 active goals. Pause or replace one to start another.')
    : new Fail(403, 'needs_access', 'The free planner has 1 active goal.');

  /** A new deadline: the open sub parts move to the months they belong in now. */
  async function respread(c: Ctx, goal: GoalRow) {
    const parts = (await must(c.sb.from('planner_parts').select('id, position, month, status, tasks').eq('goal_id', goal.id).order('position')))
      .filter((p: any) => p.status === 'todo');
    const all = parts.reduce((sum: number, p: any) => sum + p.tasks.length, 0);
    let count = 0;
    await Promise.all(parts.map((p: any) => {
      count += p.tasks.length;
      const month = monthStart(finishDay(count, all, { days: goal.days, today: c.today, deadline: goal.deadline }));
      return month === p.month ? null : must(c.sb.from('planner_parts').update({ month }).eq('id', p.id).eq('goal_id', goal.id));
    }));
  }

  /** A goal that was paused, replaced or finished: its coming days are free again. */
  async function stopGoal(c: Ctx, goal: GoalRow) {
    await clearAhead(c, [goal], await recentTasks(c)); // stopped weeks must not count against them
    await must(c.sb.from('planner_weeks').update({ created_at: DIRTY }).eq('goal_id', goal.id).gte('end_day', c.today));
  }

  route('post', '/api/planner/goals', async (c) => {
    const b = c.req.body ?? {};
    if (!isGoalType(b.type)) throw bad('Please pick a goal.');
    const type: GoalType = b.type;
    if (!['beginner', 'tried', 'doing'].includes(b.level)) throw bad('Please pick where you are now.');
    const level = b.level as GoalLevel;
    const title = checkedText(b.title, 60, true);
    const tried = checkedText(b.tried, 200, false);
    const minutes = checkedMinutes(b.minutes);
    const days = checkedDays(b.days);
    const onlyMe = b.onlyMe === undefined ? false : checkedBool(b.onlyMe);
    const deadline = checkedDeadline(b.deadline, c.today);
    for (const id of [b.replaceGoalId, b.wishId]) if (id !== undefined && (typeof id !== 'string' || !UUID_RE.test(id))) throw bad();

    const [paidAt, goals] = await Promise.all([paidSince(c), myGoals(c)]);
    const max = accessFor(!!paidAt, null, c.today).maxGoals;
    // Already paused = this is a second try after a lost answer.
    const leaving = goals.find((g) => g.id === b.replaceGoalId && g.status === 'active');
    if (goals.filter((g) => g.status === 'active' && g !== leaving).length >= max) throw limitReached(!!paidAt); // before spending an AI call
    if (goals.length >= MAX_GOALS_EVER) throw new Fail(403, 'goal_limit', 'You have made a lot of goals. Please use one you already have.');

    const template = templateFor(type, title);
    const edits = await askAi<RoadmapEdits>(c, 'roadmap', () => roadmapRequest(template, { title, level, minutes, days, tried, deadline }),
      (raw) => readRoadmapReply(raw, template, level));
    const setStatus = (status: string) => must(c.sb.from('planner_goals')
      .update({ status, updated_at: new Date(now()).toISOString() }).eq('id', leaving!.id).eq('user_id', c.uid));
    if (leaving) await setStatus('paused');
    const steps = buildRoadmap(template, { level, days, today: c.today, deadline, edits });
    const { data, error } = await c.sb.rpc('planner_create_goal', {
      p_user: c.uid, p_today: c.today, p_max_active: max,
      p_goal: { type, title, level, minutes, days, tried, only_me: onlyMe },
      p_steps: steps,
    });
    if (error) {
      if (leaving) await setStatus('active');
      if (String(error.message).includes('goal_limit')) throw limitReached(!!paidAt);
      throw error;
    }
    if (leaving) await stopGoal(c, leaving);
    if (b.wishId) await c.sb.from('planner_wishes').delete().eq('id', b.wishId).eq('user_id', c.uid); // the goal is saved: a problem here must not hide that
    if (deadline) {
      const { error: late } = await c.sb.from('planner_goals').update({ deadline }).eq('id', data).eq('user_id', c.uid);
      if (late) console.error('[planner] deadline not saved:', late.code || 'unknown'); // the goal itself is saved
    }
    const count = steps.reduce((sum, x) => sum + x.parts.reduce((n, p) => n + p.tasks.length, 0), 0);
    const perDay = Math.min(MAX_PACE, Math.max(1, Math.floor(minutes / 15)));
    return { goalId: data as string, tight: !!deadline && count > perDay * activeDaysBetween(days, c.today, deadline) };
  });

  route('patch', '/api/planner/goals/:id', async (c) => {
    const b = c.req.body ?? {};
    const goal = await myGoal(c, c.req.params.id);
    const change: Record<string, unknown> = {};
    if (b.title !== undefined) change.title = checkedText(b.title, 60, true);
    if (b.onlyMe !== undefined) change.only_me = checkedBool(b.onlyMe);
    if (b.minutes !== undefined) change.minutes = checkedMinutes(b.minutes);
    if (b.days !== undefined) change.days = checkedDays(b.days);
    if (b.deadline !== undefined) change.deadline = checkedDeadline(b.deadline, c.today);
    if (b.status !== undefined) {
      if (!['active', 'paused', 'done'].includes(b.status)) throw bad();
      change.status = b.status;
    }
    const photo = b.photo === undefined || b.photo === null ? null : checkedPhoto(b.photo);
    if (!Object.keys(change).length && b.photo === undefined) throw bad();

    const resuming = change.status === 'active' && goal.status !== 'active';
    const paidAt = resuming ? await paidSince(c) : null;
    const max = accessFor(!!paidAt, null, c.today).maxGoals;
    const activeCount = async () => (await myGoals(c)).filter((g) => g.status === 'active').length;
    if (resuming && (await activeCount()) >= max) throw limitReached(!!paidAt);

    if (b.photo !== undefined) {
      const bucket = c.sb.storage.from(PHOTO_BUCKET);
      const path = `${c.uid}/${goal.id}.jpg`;
      const { error } = photo
        ? await bucket.upload(path, photo, { contentType: 'image/jpeg', upsert: true })
        : goal.photo_path ? await bucket.remove([goal.photo_path]) : { error: null };
      if (error) {
        console.error('[planner] photo storage failed:', error?.statusCode || error?.name || 'unknown');
        throw new Fail(503, 'unavailable', 'We could not save the photo. Please try again.');
      }
      change.photo_path = photo ? path : null;
    }
    const save = (values: object) => must(c.sb.from('planner_goals')
      .update({ ...values, updated_at: new Date(now()).toISOString() }).eq('id', goal.id).eq('user_id', c.uid));
    await save(change);
    if (resuming && (await activeCount()) > max) { // two goals resumed at the same moment
      await save({ status: goal.status });
      throw limitReached(!!paidAt);
    }

    const stopping = change.status !== undefined && change.status !== 'active' && goal.status === 'active';
    const newTimes = (change.minutes !== undefined && change.minutes !== goal.minutes)
      || (change.days !== undefined && String(change.days) !== String(goal.days))
      || (change.deadline !== undefined && change.deadline !== (goal.deadline ?? null));
    if (change.deadline !== undefined) await respread(c, { ...goal, ...change } as GoalRow);
    if (stopping) await stopGoal(c, goal);
    // The next home load plans the rest of this week again.
    else if (resuming || newTimes) await must(c.sb.from('planner_weeks').update({ created_at: DIRTY }).eq('goal_id', goal.id).gte('end_day', c.today));
    return {};
  });

  /* ── Wishlist: dreams for later ──────────────────────────────────────── */

  const WISH_COLS = 'id, type, title';
  const myWishes = (c: Ctx): Promise<any[]> =>
    allRows(() => c.sb.from('planner_wishes').select(WISH_COLS).eq('user_id', c.uid).order('created_at', { ascending: false }).order('id'));

  route('get', '/api/planner/wishes', async (c) => ({ wishes: await myWishes(c) }));

  route('post', '/api/planner/wishes', async (c) => {
    const { type, title: words } = c.req.body ?? {};
    if (!isGoalType(type)) throw bad('Please pick a goal.');
    const title = checkedText(words, 60, true);
    const wishes = await myWishes(c);
    const same = wishes.find((w) => w.title === title);
    if (same) return { wish: same };
    if (wishes.length >= MAX_WISHES) throw bad('That is a lot of wishes! Take one out to add a new one.');
    const [wish] = await must(c.sb.from('planner_wishes').insert([{ user_id: c.uid, type, title }]).select(WISH_COLS));
    return { wish };
  });

  route('post', '/api/planner/wishes/:id/delete', async (c) => {
    if (!UUID_RE.test(c.req.params.id)) throw notFound();
    await must(c.sb.from('planner_wishes').delete().eq('id', c.req.params.id).eq('user_id', c.uid));
    return {};
  });

  route('patch', '/api/planner/settings', async (c) => {
    const { boardStyle: style, boardWord } = c.req.body ?? {};
    const change: Record<string, string> = {};
    if (style !== undefined) {
      if (typeof style !== 'string' || !/^[a-z0-9_-]{1,24}$/i.test(style)) throw bad();
      if (style !== 'chikoo' && !(await paidSince(c))) throw new Fail(403, 'needs_access', 'The other looks come with the full planner.');
      change.board_style = style;
    }
    // The word is drawn big on a picture people post, so it gets the same checks as a goal title.
    if (boardWord !== undefined) change.board_word = boardWord === '' ? '' : checkedText(boardWord, BOARD_WORD_MAX, true);
    if (!Object.keys(change).length) throw bad();
    const rows = await must(c.sb.from('planner_users').update(change).eq('user_id', c.uid).select('user_id'));
    if (!rows.length) throw notFound('Pick a goal first.');
    return {};
  });

  /* ── Only for the person: wins jar, letter, the year in dots ─────────── */

  const letterRow = async ({ sb, uid }: Ctx): Promise<{ letter: string; letter_sealed_at: string | null }> => {
    const row = await must(sb.from('planner_users').select('letter, letter_sealed_at').eq('user_id', uid).maybeSingle());
    if (!row) throw notFound('Pick a goal first.');
    return row;
  };
  const isSealed = (row: { letter_sealed_at: string | null }, today: string) => !!row.letter_sealed_at && today < LETTER_OPENS;

  route('get', '/api/planner/keepsakes', async (c) => {
    const [row, wins, days] = await Promise.all([
      letterRow(c),
      must(c.sb.from('planner_wins').select('id, text, day').eq('user_id', c.uid).order('created_at', { ascending: false }).limit(WINS_MAX)),
      allRows(() => c.sb.from('planner_tasks').select('id, done_day').eq('user_id', c.uid).eq('status', 'done')
        .gte('done_day', '2027-01-01').lte('done_day', '2027-12-31').order('id')),
    ]);
    const sealed = isSealed(row, c.today);
    return {
      wins: wins.map((w: any) => ({ id: w.id, text: w.text, day: w.day })),
      letter: { text: sealed ? null : row.letter, sealed },
      yearDays: [...new Set<string>(days.map((d: any) => d.done_day))].sort(),
    } satisfies Omit<PlannerKeepsakes, 'success'>;
  });

  route('post', '/api/planner/wins', async (c) => {
    const text = privateText(c.req.body?.text, WIN_MAX).replace(/\n+/g, ' ');
    if (!text) throw bad('Write your win first.');
    await letterRow(c); // only people who use the planner
    const { count, error } = await c.sb.from('planner_wins').select('id', { count: 'exact', head: true }).eq('user_id', c.uid);
    if (error) throw error;
    if ((count ?? 0) >= WINS_MAX) throw bad('Your jar is full. Take one out to add a new one.');
    const [win] = await must(c.sb.from('planner_wins').insert([{ user_id: c.uid, text, day: c.today }]).select('id, text, day'));
    return { win: { id: win.id, text: win.text, day: win.day } };
  });

  route('post', '/api/planner/wins/:id/delete', async (c) => {
    if (!UUID_RE.test(c.req.params.id)) throw notFound();
    await must(c.sb.from('planner_wins').delete().eq('id', c.req.params.id).eq('user_id', c.uid));
    return {};
  });

  route('post', '/api/planner/letter', async (c) => {
    const text = privateText(c.req.body?.text, LETTER_MAX);
    const seal = checkedBool(c.req.body?.seal);
    if (seal && !text) throw bad('Write your letter first.');
    if (isSealed(await letterRow(c), c.today)) throw bad('Your letter is sealed. Open it first to change it.');
    await must(c.sb.from('planner_users').update({ letter: text, letter_sealed_at: seal ? new Date(now()).toISOString() : null }).eq('user_id', c.uid));
    return {};
  });

  route('post', '/api/planner/letter/unseal', async (c) => {
    await must(c.sb.from('planner_users').update({ letter_sealed_at: null }).eq('user_id', c.uid));
    return {};
  });

  /* ── Task notes and the diary: only for the person ───────────────────── */

  const noteOf = async (c: Ctx, id: string): Promise<any> => {
    const row = UUID_RE.test(id) && await must(c.sb.from('planner_notes').select('*').eq('id', id).eq('user_id', c.uid).maybeSingle());
    if (!row) throw notFound('We could not find that note.');
    return row;
  };

  async function toNotes(c: Ctx, rows: any[]): Promise<PlannerNote[]> {
    if (!rows.length) return [];
    const goals = new Map((await myGoals(c)).map((g) => [g.id, g]));
    const bucket = c.sb.storage.from(PHOTO_BUCKET);
    const sign = async (path: string | null): Promise<string | null> =>
      path ? (await bucket.createSignedUrl(path, PHOTO_URL_SECONDS).catch(() => null))?.data?.signedUrl ?? null : null;
    return Promise.all(rows.map(async (n) => {
      const goal = n.goal_id ? goals.get(n.goal_id) : undefined;
      return {
        id: n.id, kind: n.kind, day: n.day, title: n.title, body: n.body, takeaway: n.takeaway, mood: n.mood ?? null, saved: !!n.saved,
        taskId: n.task_id ?? null, goalId: goal?.id ?? null, goalTitle: goal?.title ?? null, goalType: goal?.type ?? null, photoUrl: await sign(n.photo_path),
      };
    }));
  }

  /** The fields that were sent, checked. */
  function noteFields(b: any): Record<string, any> {
    const out: Record<string, any> = {};
    if (b.title !== undefined) out.title = privateText(b.title, NOTE_TITLE_MAX).replace(/\n+/g, ' ');
    if (b.body !== undefined) out.body = privateText(b.body, NOTE_BODY_MAX);
    if (b.takeaway !== undefined) out.takeaway = privateText(b.takeaway, TAKEAWAY_MAX);
    if (b.saved !== undefined) out.saved = checkedBool(b.saved);
    if (b.mood !== undefined) {
      if (b.mood !== null && !(Number.isInteger(b.mood) && b.mood >= 1 && b.mood <= 5)) throw bad();
      out.mood = b.mood;
    }
    return out;
  }
  const isEmptyNote = (n: any) => !n.title && !n.body && !n.takeaway && !n.mood && !n.photo_path;

  async function storeNotePhoto(c: Ctx, id: string, photo: Buffer): Promise<string> {
    const path = `${c.uid}/note-${id}.jpg`;
    const { error } = await c.sb.storage.from(PHOTO_BUCKET).upload(path, photo, { contentType: 'image/jpeg', upsert: true });
    if (error) {
      console.error('[planner] note photo failed:', error?.statusCode || error?.name || 'unknown');
      throw new Fail(503, 'unavailable', 'We could not save the photo. Please try again.');
    }
    return path;
  }
  async function dropPhoto(c: Ctx, path: string) {
    const { error } = await c.sb.storage.from(PHOTO_BUCKET).remove([path]);
    if (error) throw new Fail(503, 'unavailable', 'We could not remove the photo. Please try again.');
  }

  route('get', '/api/planner/notes', async (c) => {
    const { month, q, saved } = c.req.query;
    const mine = () => c.sb.from('planner_notes').select('*').eq('user_id', c.uid);
    const newest = (rows: any[]) => rows.sort((a, b) => b.day.localeCompare(a.day) || String(b.created_at).localeCompare(String(a.created_at)));
    if (typeof q === 'string' && q.trim()) {
      const words = cleanText(q.slice(0, 80)).toLocaleLowerCase();
      const rows = await allRows(() => mine().order('id'));
      return { notes: await toNotes(c, newest(rows.filter((n) => `${n.title}\n${n.body}\n${n.takeaway}`.toLocaleLowerCase().includes(words))).slice(0, 100)) };
    }
    if (saved === '1') return { notes: await toNotes(c, newest(await allRows(() => mine().eq('saved', true).order('id'))).slice(0, 200)) };
    if (typeof month !== 'string' || !/^20\d\d-(0[1-9]|1[0-2])$/.test(month)) throw bad();
    const last = addDays(monthStart(addDays(`${month}-01`, 32)), -1);
    return { notes: await toNotes(c, newest(await allRows(() => mine().gte('day', `${month}-01`).lte('day', last).order('id')))) };
  });

  route('post', '/api/planner/notes', async (c) => {
    const b = c.req.body ?? {};
    if (b.kind !== 'task' && b.kind !== 'diary') throw bad();
    const fields = noteFields(b);
    const photo = b.photo ? checkedPhoto(b.photo) : null;
    const task = b.kind === 'task' ? await myTask(c, String(b.taskId ?? '')) : null;
    let day = c.today;
    if (b.day !== undefined) {
      if (typeof b.day !== 'string' || !/^20\d\d-\d\d-\d\d$/.test(b.day) || addDays(b.day, 0) !== b.day || b.day > c.today) throw bad('Please pick today or a day before it.');
      day = b.day;
    }
    if (isEmptyNote(fields) && !photo) throw bad('Write something first.');
    await letterRow(c); // only people who use the planner
    const { count, error } = await c.sb.from('planner_notes').select('id', { count: 'exact', head: true }).eq('user_id', c.uid);
    if (error) throw error;
    if ((count ?? 0) >= MAX_NOTES) throw bad('Your journal is full. Delete an old note to add a new one.');
    let [row] = await must(c.sb.from('planner_notes').insert([{
      title: '', body: '', takeaway: '', ...fields, user_id: c.uid, kind: b.kind, day, goal_id: task?.goal_id ?? null, task_id: task?.id ?? null,
    }]).select('*'));
    if (photo) {
      try {
        const photo_path = await storeNotePhoto(c, row.id, photo);
        [row] = await must(c.sb.from('planner_notes').update({ photo_path }).eq('id', row.id).eq('user_id', c.uid).select('*'));
      } catch (err) {
        // The person is told it was not saved, so nothing may stay behind to appear twice.
        await must(c.sb.from('planner_notes').delete().eq('id', row.id).eq('user_id', c.uid));
        throw err;
      }
    }
    return { note: (await toNotes(c, [row]))[0] };
  });

  route('patch', '/api/planner/notes/:id', async (c) => {
    const old = await noteOf(c, c.req.params.id);
    const b = c.req.body ?? {};
    const change = noteFields(b);
    const photo = b.photo ? checkedPhoto(b.photo) : null;
    if (!Object.keys(change).length && b.photo === undefined) throw bad();
    if (isEmptyNote({ ...old, ...change, ...(b.photo !== undefined ? { photo_path: photo && 'new' } : {}) })) throw bad('Write something first.');
    if (photo) change.photo_path = await storeNotePhoto(c, old.id, photo);
    else if (b.photo === null && old.photo_path) {
      await dropPhoto(c, old.photo_path);
      change.photo_path = null;
    }
    const [row] = await must(c.sb.from('planner_notes').update({ ...change, updated_at: new Date(now()).toISOString() })
      .eq('id', old.id).eq('user_id', c.uid).select('*'));
    return { note: (await toNotes(c, [row]))[0] };
  });

  route('post', '/api/planner/notes/:id/delete', async (c) => {
    const old = await noteOf(c, c.req.params.id);
    if (old.photo_path) await dropPhoto(c, old.photo_path);
    await must(c.sb.from('planner_notes').delete().eq('id', old.id).eq('user_id', c.uid));
    return {};
  });

  /* ── Tasks ───────────────────────────────────────────────────────────── */

  async function myTask({ sb, uid }: Ctx, id: string): Promise<TaskRow> {
    const t = UUID_RE.test(id) && await must(sb.from('planner_tasks').select(TASK_COLS).eq('id', id).eq('user_id', uid).maybeSingle());
    if (!t || t.status === 'returned') throw notFound('We could not find that task.');
    return t;
  }

  route('post', '/api/planner/tasks/:id', async (c) => {
    const { sb, uid, today } = c;
    const b = c.req.body ?? {};
    const task = await myTask(c, c.req.params.id);
    const goal = await myGoal(c, task.goal_id);
    let partFinished: TaskActionResult['partFinished'] = null;
    let share: number | null = null;
    let streak: number | null = null;
    const update = (change: object) => updateOpen(c, task.id, task.day, change);
    const mustBeOpenToday = () => {
      if (goal.status !== 'active') throw bad('This goal is paused.');
      if (task.day > today) throw bad('That task is for another day.');
    };

    const finish = async (extra: object = {}) => {
      if (task.status === 'done') return;
      mustBeOpenToday();
      const won = await update({ ...extra, status: 'done', done_at: new Date(now()).toISOString(), done_day: today, day: today });
      if (!won) return; // someone was faster (double tap): the reply below shows the saved state
      if (task.part_id) {
        const [part, rows] = await Promise.all([
          must(sb.from('planner_parts').select('id, title, tasks').eq('id', task.part_id).eq('goal_id', goal.id).maybeSingle()),
          must(sb.from('planner_tasks').select('template_key, status').eq('user_id', uid).eq('part_id', task.part_id).eq('status', 'done')),
        ]);
        if (part) share = partShare(part, rows);
        if (part && partIsDone(part, rows) && await finishPart(c, part.id)) partFinished = { goalId: goal.id, partTitle: part.title };
      }
      const others = await must(sb.from('planner_tasks').select('id').eq('user_id', uid).eq('status', 'done').eq('done_day', today).neq('id', task.id).limit(1));
      if (!others.length) {
        // The one Mr.Chikoo streak. Never XP or cookies: people tick planner tasks themselves.
        const { data, error } = await sb.rpc('record_streak_activity', { p_activity_id: 'planner', p_user_id: uid });
        if (error) console.error('[planner] streak failed:', error.code || 'unknown');
        else if (Number.isFinite(Number(data?.streak))) streak = Number(data.streak);
      }
    };

    switch (b.action) {
      case 'done':
        await finish();
        break;
      case 'count': {
        if (task.status === 'done') break;
        const n = b.count;
        if (!task.count_target || !Number.isInteger(n) || n < 0 || n > task.count_target) throw bad();
        mustBeOpenToday();
        if (n === task.count_target) await finish({ count_done: n });
        else await update({ count_done: n });
        break;
      }
      case 'undo': {
        if (task.status === 'todo') break;
        if (task.done_day !== today) throw bad('Only tasks from today can be undone.');
        const count_done = task.count_target ? Math.min(task.count_done, task.count_target - 1) : task.count_done;
        const back = await must(sb.from('planner_tasks').update({ status: 'todo', done_at: null, done_day: null, count_done })
          .eq('id', task.id).eq('user_id', uid).eq('status', 'done').eq('done_day', today).select('id'));
        if (back.length && task.part_id) {
          await must(sb.from('planner_parts').update({ status: 'todo', done_at: null }).eq('id', task.part_id).eq('goal_id', goal.id).eq('status', 'done'));
        }
        break;
      }
      case 'tomorrow': {
        if (task.status === 'done') throw bad('That task is already done.');
        if (task.day > today) break; // second tap: it has moved already
        mustBeOpenToday();
        const day = nextActiveDay(goal.days, today);
        const active = new Set((await myGoals(c)).filter((g) => g.status === 'active').map((g) => g.id));
        const room = makeRoom(goal, task, day, (await recentTasks(c)).filter((t) => active.has(t.goal_id)));
        if (!room) throw bad('That day is full. Try the smaller version today.');
        if (await update({ day, moves: task.moves + 1 })) await returnTasks(c, room);
        break;
      }
      case 'smaller':
        if (task.status === 'done') throw bad('That task is already done.');
        if (!task.is_small) await update(shrink(task));
        break;
      default:
        throw bad();
    }

    const saved = await myTask(c, task.id);
    const [reply, goals, tasks] = await Promise.all([taskReply(c, saved, goal), myGoals(c), recentTasks(c)]);
    const active = new Set(goals.filter((g) => g.status === 'active').map((g) => g.id));
    return {
      task: reply,
      partFinished,
      partShare: share,
      allDoneToday: tasks.some((t) => t.status === 'done' && t.done_day === today)
        && !tasks.some((t) => t.status === 'todo' && t.day <= today && active.has(t.goal_id)),
      offerSmaller: saved.status === 'todo' && saved.moves >= 2 && !saved.is_small,
      streak: streak ?? liveStreak(await profileOf(c), today),
    } satisfies Omit<TaskActionResult, 'success'>;
  });

  route('post', '/api/planner/more', async (c) => {
    const s = await refresh(c);
    if (!s.user || !s.active.length) throw bad('Pick a goal first.');
    // From the Steps page: only this goal, and this very task when one is picked.
    const { goalId, taskId } = c.req.body ?? {};
    const goals = goalId === undefined ? s.active : s.active.filter((g) => g.id === goalId);
    if (!goals.length) throw bad('This goal is paused.');
    const goalOf = new Map(goals.map((g) => [g.id, g]));
    const live = s.tasks.filter((t) => t.status !== 'returned' && goalOf.has(t.goal_id) && (taskId === undefined || t.id === taskId));
    const reply = async (t: TaskRow) => ({ task: await taskReply(c, t, goalOf.get(t.goal_id)!) });
    const open = live.find((t) => t.status === 'todo' && t.day === c.today);
    if (open) return reply(open); // nothing to add yet, or a second tap
    const today = s.tasks.filter((t) => t.status === 'done' && t.done_day === c.today);
    if (today.length >= MAX_TASKS_WITH_EXTRA) throw bad('5 tasks in a day is plenty. See you tomorrow!');
    const waiting = s.tasks.filter((t) => t.status === 'todo' && t.day === c.today && s.active.some((g) => g.id === t.goal_id));
    if (today.length + waiting.length >= MAX_TASKS_WITH_EXTRA) throw bad('Today is full. Finish the tasks in Today first.');

    const planned = live.find((t) => t.status === 'todo' && t.day > c.today);
    if (planned) {
      await updateOpen(c, planned.id, planned.day, { day: c.today });
      return reply(await myTask(c, planned.id));
    }
    if (taskId !== undefined) throw notFound('We could not find that task.');
    if (!s.paidAt && c.today > lastFreeDay(s.user.started_on)) throw new Fail(403, 'needs_access', 'New tasks every week come with the full planner.');
    const doneToday = (g: GoalRow) => today.filter((t) => t.goal_id === g.id).length;
    const goal = [...goals].sort((a, b) => doneToday(a) - doneToday(b))[0];
    const { parts, rows } = await loadQueue(c, [goal]);
    const item = taskQueue(goal, parts, rows, rhythmOf(goal.type, goal))();
    if (!item) throw notFound('There is nothing left to add today.');
    return reply((await insertTasks(c, [toNewTask(goal, item, c.today)]))[0]);
  });

  /* ── Group ───────────────────────────────────────────────────────────── */

  route('get', '/api/planner/group', async (c) => {
    await mustBeMember(c);
    const filter = c.req.query.goal;
    if (filter !== undefined && !isGoalType(filter)) throw bad();
    const [rows, cheers] = await Promise.all([
      groupRows(c.sb, c.today),
      must(c.sb.from('planner_cheers').select('to_user').eq('from_user', c.uid).eq('day', c.today)),
    ]);
    const cheered = new Set(cheers.map((x: any) => x.to_user));
    let members = rows.map((r) => toMember(r, c.uid, cheered.has(r.user_id)));
    if (filter) {
      members = rankMembers(members.filter((m) => m.goalTypes.includes(filter as GoalType)))
        // goalTitle belongs to the first goal: don't show another goal's title under this filter.
        .map((m) => (m.goalTypes[0] === filter ? m : { ...m, goalTitle: null }));
    }
    return { weekStart: mondayOf(c.today), members } satisfies Omit<PlannerGroup, 'success'>;
  });

  route('get', '/api/planner/group/:userId', async (c) => {
    await mustBeMember(c);
    const id = c.req.params.userId.toLowerCase();
    if (!UUID_RE.test(id)) throw notFound('This person is not in the group any more.');
    const row = (await groupRows(c.sb, c.today)).find((r) => r.user_id === id);
    if (!row) throw notFound('This person is not in the group any more.');
    const [goals, user, cheer] = await Promise.all([
      must(c.sb.from('planner_goals').select('id, type, title, status').eq('user_id', id).eq('only_me', false).order('created_at', { ascending: true })),
      must(c.sb.from('planner_users').select('board_style').eq('user_id', id).maybeSingle()),
      must(c.sb.from('planner_cheers').select('day').eq('from_user', c.uid).eq('to_user', id).eq('day', c.today).maybeSingle()),
    ]);
    const o = await outline(c.sb, goals.map((g: any) => g.id));
    // The same percent the person sees on their own board.
    const shares = await partShares(c, goals.filter((g: any) => g.status === 'active'), o, id);
    return {
      member: toMember(row, c.uid, !!cheer),
      boardStyle: user?.board_style ?? 'chikoo',
      goals: goals.filter((g: any) => g.status === 'active').map((g: any) => {
        const p = progress(g.id, o);
        return { type: g.type, title: plannerPersonalInfo(g.title) ? 'My goal' : g.title, partsDone: p.partsDone, partsTotal: p.partsTotal, partShare: shares.get(g.id) ?? 0, currentStep: p.step?.title ?? null };
      }),
      stepsDone: stepsFinished(o),
      cheeredToday: !!cheer,
    } satisfies Omit<MemberProfile, 'success'>;
  });

  route('post', '/api/planner/group/join', async (c) => {
    const { adult, parentOk } = c.req.body ?? {};
    if (typeof adult !== 'boolean' || typeof parentOk !== 'boolean') throw bad();
    if (!adult && !parentOk) throw new Fail(403, 'parent_ok', "Please ask for a parent's okay first.");
    await must(c.sb.from('planner_members').upsert(
      { user_id: c.uid, is_adult: adult, parent_ok_at: adult ? null : new Date(now()).toISOString() }, { onConflict: 'user_id' }));
    return {};
  });

  route('post', '/api/planner/group/leave', async (c) => {
    await must(c.sb.from('planner_members').delete().eq('user_id', c.uid));
    return {};
  });

  /** Doing it twice is fine: the table keeps one row. */
  async function insertOnce(c: Ctx, table: string, row: object) {
    const { error } = await c.sb.from(table).insert(row);
    if (error && error.code !== '23505') throw error;
  }

  route('post', '/api/planner/group/cheer', async (c) => {
    const to = await otherMember(c);
    await insertOnce(c, 'planner_cheers', { from_user: c.uid, to_user: to, day: c.today });
    return {};
  });

  route('post', '/api/planner/group/report', async (c) => {
    const reason = c.req.body?.reason;
    if (!REASONS.includes(reason)) throw bad('Please pick a reason.');
    const to = await otherMember(c);
    await insertOnce(c, 'planner_reports', { reporter_id: c.uid, reported_user: to, reason });
    return {};
  });

  /* ── Admin (these may be registered before the /api/admin check, so route() checks isAdmin itself) ── */

  route('get', '/api/admin/planner/reports', async ({ sb }) => {
    const rows = await must(sb.from('planner_reports').select('id, reported_user, reason, created_at')
      .eq('status', 'open').order('created_at', { ascending: true }).limit(200));
    const ids = [...new Set<string>(rows.map((r: any) => r.reported_user))];
    const [people, goals] = ids.length ? await Promise.all([
      must(sb.from('profiles').select('id, display_name, username').in('id', ids)),
      must(sb.from('planner_goals').select('user_id, title').in('user_id', ids).eq('only_me', false)),
    ]) : [[], []];
    const reports: AdminPlannerReport[] = rows.map((r: any) => {
      const p = people.find((x: any) => x.id === r.reported_user);
      return {
        id: r.id, reason: r.reason, createdAt: r.created_at, reportedUser: r.reported_user,
        reportedName: p?.display_name || p?.username || 'Student',
        goalTitles: goals.filter((g: any) => g.user_id === r.reported_user).map((g: any) => g.title),
        count: rows.filter((x: any) => x.reported_user === r.reported_user).length,
      };
    });
    return { reports };
  }, true);

  route('post', '/api/admin/planner/reports/:id/close', async ({ sb, req }) => {
    const rows = UUID_RE.test(req.params.id)
      ? await must(sb.from('planner_reports').update({ status: 'closed' }).eq('id', req.params.id).select('id')) : [];
    if (!rows.length) throw notFound('We could not find that report.');
    return {};
  }, true);
}
