/**
 * Planning rules (docs/CHIKOO_PLANNER.md 3.2, 3.6, 9). Pure: no database, no clock, no network.
 * Rows use the column names of supabase/migrations/20261226_planner.sql.
 */
import {
  FREE_DAYS, FREE_MAX_GOALS, FREE_WEEKLY_TASKS, MAX_TASKS_PER_DAY, MAX_TASKS_WITH_EXTRA, PAID_MAX_GOALS,
  type GoalLevel, type GoalType, type PlannerAccess, type PlannerTemplate, type PlannerTemplateTask,
} from '../plannerTypes';
import { activeDaysBetween, addDays, daysBetween, mondayOf, monthStart, weekday } from './dates';

export const PLAN_DAYS = 7;
export const AWAY_DAYS = 7;
export const SMALL_MINUTES = 5;
/** Marks the single small task a person gets on the day they return. The rest of the key is the real one. */
export const BACK_PREFIX = 'back:';
const RHYTHM_PREFIX = 'rhythm:';

export interface EngineGoal { id: string; type: GoalType; level: GoalLevel; minutes: number; days: number[]; title?: string; deadline?: string | null }
export interface EnginePart { id: string; goal_id: string; position: number; tasks: PlannerTemplateTask[] }
export interface KeyRow { goal_id: string; template_key: string; status: 'todo' | 'done' | 'returned' }
export interface EngineTask extends KeyRow { id: string; day: string; minutes: number; moves: number }
export interface NewTask {
  goal_id: string; part_id: string | null; template_key: string; day: string; week_start: string;
  title: string; how: string[]; minutes: number; small_title: string; is_small: boolean; count_target: number | null;
}
export interface RoadmapEdits {
  /** Reworded text by part key. */
  text: Record<string, { title: string; doneWhen: string }>;
  /** Part keys to leave out. */
  skip: string[];
}
export interface NewStep {
  key: string; title: string;
  parts: { key: string; title: string; done_when: string; month: string; tasks: PlannerTemplateTask[] }[];
}

export const baseKey = (key: string): string => (key.startsWith(BACK_PREFIX) ? key.slice(BACK_PREFIX.length) : key);

export const tasksForLevel = (tasks: PlannerTemplateTask[], level: GoalLevel): PlannerTemplateTask[] =>
  tasks.filter((t) => !t.levels || t.levels.includes(level));

/* ── Access ───────────────────────────────────────────────────────────────── */

export function accessFor(paid: boolean, startedOn: string | null, today: string): PlannerAccess {
  const dayNumber = startedOn ? Math.max(1, daysBetween(startedOn, today) + 1) : 1;
  return {
    paid,
    dayNumber,
    freeDaysLeft: Math.max(0, FREE_DAYS + 1 - dayNumber), // today included
    showOffer: !paid && dayNumber >= FREE_DAYS - 1,
    maxGoals: paid ? PAID_MAX_GOALS : FREE_MAX_GOALS,
  };
}

/** Last day of the full free tasks. */
export const lastFreeDay = (startedOn: string): string => addDays(startedOn, FREE_DAYS - 1);

/* ── Roadmap ──────────────────────────────────────────────────────────────── */

/** The day task number `count` of `all` should be done: one per active day, or faster when a deadline is closer than that. */
export function finishDay(count: number, all: number, opts: { days: number[]; today: string; deadline?: string | null }): string {
  const easy = Math.ceil((count * 7) / opts.days.length) - 1;
  if (!opts.deadline || opts.deadline < opts.today || all <= activeDaysBetween(opts.days, opts.today, opts.deadline)) return addDays(opts.today, easy);
  return addDays(opts.today, Math.ceil((count * (daysBetween(opts.today, opts.deadline) + 1)) / all) - 1);
}

/** Most tasks one goal gets on a day, however close its deadline is. */
export const MAX_PACE = 3;
/** Tasks a goal needs on each active day to be ready in time. 1 without a deadline or after it. */
export function paceFor(goal: Pick<EngineGoal, 'days' | 'deadline'>, tasksLeft: number, from: string): number {
  if (!goal.deadline || goal.deadline < from) return 1;
  return Math.min(MAX_PACE, Math.max(1, Math.ceil(tasksLeft / Math.max(1, activeDaysBetween(goal.days, from, goal.deadline)))));
}

/** The person's copy of the template: only their level's tasks, each part in the month it should be finished. */
export function buildRoadmap(
  template: PlannerTemplate,
  opts: { level: GoalLevel; days: number[]; today: string; deadline?: string | null; edits?: RoadmapEdits | null },
): NewStep[] {
  const skip = new Set(opts.edits?.skip ?? []);
  const all = template.steps.flatMap((s) => s.parts).filter((p) => !skip.has(p.key))
    .reduce((sum, p) => sum + tasksForLevel(p.tasks, opts.level).length, 0);
  let count = 0;
  const steps: NewStep[] = [];
  for (const step of template.steps) {
    const parts: NewStep['parts'] = [];
    for (const part of step.parts) {
      const tasks = tasksForLevel(part.tasks, opts.level);
      if (skip.has(part.key) || tasks.length === 0) continue; // an empty part could never be finished
      count += tasks.length;
      const text = opts.edits?.text[part.key];
      parts.push({
        key: part.key, title: text?.title ?? part.title, done_when: text?.doneWhen ?? part.doneWhen,
        month: monthStart(finishDay(count, all, opts)), tasks,
      });
    }
    if (parts.length) steps.push({ key: step.key, title: step.title, parts });
  }
  return steps;
}

/* ── Queue: which task comes next ─────────────────────────────────────────── */

export interface QueueItem { partId: string | null; key: string; task: PlannerTemplateTask }

/** Hands out the goal's next tasks in order; when the roadmap is used up, rhythm tasks in rotation. */
export function taskQueue(
  goal: EngineGoal, parts: EnginePart[], rows: KeyRow[], rhythm: PlannerTemplateTask[],
): () => QueueItem | null {
  const mine = rows.filter((r) => r.goal_id === goal.id);
  const used = new Set(mine.filter((r) => r.status !== 'returned').map((r) => baseKey(r.template_key)));
  const open: QueueItem[] = parts
    .filter((p) => p.goal_id === goal.id)
    .sort((a, b) => a.position - b.position)
    .flatMap((p) => p.tasks.filter((t) => !used.has(t.key)).map((task) => ({ partId: p.id, key: task.key, task })));
  const loop = tasksForLevel(rhythm, goal.level);
  let n = mine.reduce((max, r) => {
    const key = baseKey(r.template_key);
    return key.startsWith(RHYTHM_PREFIX) ? Math.max(max, Number(key.split(':')[1]) + 1 || 0) : max;
  }, 0);
  return () => {
    const next = open.shift();
    if (next) return next;
    if (!loop.length) return null;
    const task = loop[n % loop.length];
    return { partId: null, key: `${RHYTHM_PREFIX}${n++}:${task.key}`, task };
  };
}

/** A database row for a template task. Uses the small version when the full one is longer than the person's day. */
export function toNewTask(goal: EngineGoal, item: QueueItem, day: string, back = false): NewTask {
  const t = item.task;
  const small = back || t.minutes > goal.minutes;
  return {
    goal_id: goal.id, part_id: item.partId, template_key: back ? BACK_PREFIX + item.key : item.key,
    day, week_start: mondayOf(day),
    title: small ? t.small : t.title, how: t.how, minutes: small ? SMALL_MINUTES : t.minutes,
    small_title: t.small, is_small: small, count_target: !small && t.count && t.count >= 2 ? t.count : null,
  };
}

/* ── Planning ─────────────────────────────────────────────────────────────── */

export interface PlanWindow {
  goal: EngineGoal;
  /** The stretch of days this plan belongs to; tasks are only added from `from` on. */
  start: string; end: string; from: string;
}

/** k places spread evenly over a list. */
function spread<T>(list: T[], k: number): T[] {
  if (k <= 0) return [];
  if (k >= list.length) return list;
  return Array.from({ length: k }, (_, i) => list[Math.floor(((i + 0.5) * list.length) / k)]);
}

/**
 * One task per goal on each of its active days, never above 3 a day in total. A goal with a close deadline gets more
 * on the same day, while its minutes allow it and the day stays at 5 or less.
 * `tasks` = everything already on those days; `rows` = every row ever made for these goals (for the queue).
 */
export function planTasks(input: {
  windows: PlanWindow[]; parts: EnginePart[]; rows: KeyRow[]; tasks: EngineTask[];
  rhythm: (type: GoalType, goal: EngineGoal) => PlannerTemplateTask[]; paid: boolean; startedOn: string;
}): NewTask[] {
  const { windows, parts, rows, tasks, paid } = input;
  const freeEnd = lastFreeDay(input.startedOn);
  const live = tasks.filter((t) => t.status !== 'returned');
  const perDay = new Map<string, number>();
  for (const t of live) perDay.set(t.day, (perDay.get(t.day) ?? 0) + 1);
  const add = (day: string, n = 1) => perDay.set(day, (perDay.get(day) ?? 0) + n);

  // First every goal gets its one task a day, so a hurried goal never takes another goal's place.
  let given = 0;
  const plans = windows.map(({ goal, start, end, from }) => {
    const free: string[] = [];
    const later: string[] = [];
    const hurry: string[] = [];
    // A brand new goal gets its first task right away, even when today is a rest day.
    const isNew = !rows.some((r) => r.goal_id === goal.id);
    for (let day = from; day <= end; day = addDays(day, 1)) {
      if (!goal.days.includes(weekday(day)) && !(isNew && day === from)) continue;
      hurry.push(day);
      if ((perDay.get(day) ?? 0) >= MAX_TASKS_PER_DAY) continue;
      if (live.some((t) => t.goal_id === goal.id && t.day === day)) continue;
      (paid || day <= freeEnd ? free : later).push(day);
    }
    if (later.length) {
      // After the free days: 3 tasks in these 7 days for the person, whatever they already had included.
      const had = tasks.filter((t) => t.day > freeEnd && t.day >= start && t.day <= end).length + given;
      const some = spread(later, FREE_WEEKLY_TASKS - had);
      given += some.length;
      free.push(...some);
    }
    for (const day of free) add(day);
    return { goal, from, hurry, slots: new Map(free.map((day) => [day, 1])) };
  });

  // Then the goals that would not be ready in time get more, in turns.
  const paces = plans.map(({ goal, from }) => {
    const used = new Set(rows.filter((r) => r.goal_id === goal.id && r.status !== 'returned').map((r) => baseKey(r.template_key)));
    const left = parts.filter((p) => p.goal_id === goal.id).reduce((sum, p) => sum + p.tasks.filter((t) => !used.has(t.key)).length, 0);
    return paid ? paceFor(goal, left, from) : 1;
  });
  for (let round = 2; round <= MAX_PACE; round++) {
    plans.forEach(({ goal, hurry, slots }, i) => {
      if (paces[i] < round) return;
      for (const day of hurry) {
        if (goal.deadline && day > goal.deadline) continue;
        const has = live.filter((t) => t.goal_id === goal.id && t.day === day).length + (slots.get(day) ?? 0);
        if (has >= round || (perDay.get(day) ?? 0) >= MAX_TASKS_WITH_EXTRA) continue;
        slots.set(day, (slots.get(day) ?? 0) + 1);
        add(day);
      }
    });
  }

  const out: NewTask[] = [];
  for (const { goal, slots } of plans) {
    const next = taskQueue(goal, parts, rows, input.rhythm(goal.type, goal));
    let held: QueueItem | null = null;
    for (const day of [...slots.keys()].sort()) {
      let minutes = live.filter((t) => t.goal_id === goal.id && t.day === day).reduce((sum, t) => sum + t.minutes, 0);
      for (let n = slots.get(day)!; n > 0; n--) {
        const item = held ?? next();
        held = null;
        if (!item) break;
        const task = toNewTask(goal, item, day);
        if (minutes > 0 && minutes + task.minutes > goal.minutes) { held = item; break; } // no time left that day
        out.push(task);
        minutes += task.minutes;
      }
    }
  }
  return out;
}

/* ── Moving and carry-over ────────────────────────────────────────────────── */

/** First active day after `day` (never `day` itself). */
export function nextActiveDay(days: number[], day: string): string {
  for (let i = 1; i <= 7; i++) {
    const d = addDays(day, i);
    if (days.includes(weekday(d))) return d;
  }
  return addDays(day, 1);
}

/**
 * Which open tasks must go back to the queue so `task` fits on `day`: the goal's minutes, then 3 a day in total.
 * null = no room even then.
 */
export function makeRoom(goal: EngineGoal, task: EngineTask, day: string, tasks: EngineTask[]): string[] | null {
  let there = tasks.filter((t) => t.id !== task.id && t.day === day && t.status !== 'returned');
  const out: string[] = [];
  const drop = (t: EngineTask) => { out.push(t.id); there = there.filter((x) => x.id !== t.id); };
  // A day that a deadline made fuller stays as full, never fuller.
  const cap = Math.max(MAX_TASKS_PER_DAY, there.length);
  const minutes = () => there.filter((t) => t.goal_id === goal.id).reduce((sum, t) => sum + t.minutes, 0);
  while (minutes() + task.minutes > goal.minutes || there.length >= cap) {
    const open = there.filter((t) => t.status === 'todo');
    const rival = open.find((t) => t.goal_id === goal.id)
      // Only the total is too high: take one from a goal that has two that day.
      ?? (minutes() + task.minutes <= goal.minutes
        ? open.find((t) => there.some((x) => x.id !== t.id && x.goal_id === t.goal_id)) : undefined);
    if (!rival) return null;
    drop(rival);
  }
  return out;
}

export interface Settled { move: { id: string; from: string; day: string; moves: number } | null; returned: string[] }

/** Missed tasks: the newest moves to the goal's next active day (today counts), the others go back to the queue. */
export function settleOverdue(goals: EngineGoal[], tasks: EngineTask[], today: string): Settled {
  const byId = new Map(goals.map((g) => [g.id, g]));
  const overdue = tasks
    .filter((t) => t.status === 'todo' && t.day < today && byId.has(t.goal_id))
    .sort((a, b) => b.day.localeCompare(a.day) || a.id.localeCompare(b.id));
  if (!overdue.length) return { move: null, returned: [] };
  const [newest, ...older] = overdue;
  const goal = byId.get(newest.goal_id)!;
  const day = nextActiveDay(goal.days, addDays(today, -1));
  const room = makeRoom(goal, newest, day, tasks);
  if (!room) return { move: null, returned: overdue.map((t) => t.id) };
  return {
    move: { id: newest.id, from: newest.day, day, moves: newest.moves + 1 },
    returned: [...older.map((t) => t.id), ...room],
  };
}

export const isAway = (lastSeen: string, today: string): boolean => daysBetween(lastSeen, today) >= AWAY_DAYS;

/* ── Progress ─────────────────────────────────────────────────────────────── */

/** A part is finished when each of its tasks has been done (the small version counts). */
export function partIsDone(part: Pick<EnginePart, 'tasks'>, rows: Pick<KeyRow, 'template_key' | 'status'>[]): boolean {
  const done = new Set(rows.filter((r) => r.status === 'done').map((r) => baseKey(r.template_key)));
  return part.tasks.length > 0 && part.tasks.every((t) => done.has(t.key));
}

/** How much of a part is done, 0 to 1. */
export function partShare(part: Pick<EnginePart, 'tasks'>, rows: Pick<KeyRow, 'template_key' | 'status'>[]): number {
  const done = new Set(rows.filter((r) => r.status === 'done').map((r) => baseKey(r.template_key)));
  return part.tasks.length ? part.tasks.filter((t) => done.has(t.key)).length / part.tasks.length : 0;
}

/** Weekly ranking: share of planned tasks done, ties by streak; null below 3 planned. Returns a new sorted list. */
export function rankMembers<T extends { planned: number; done: number; streak: number; rank: number | null }>(list: T[]): T[] {
  const cmp = (a: T, b: T) => b.done / b.planned - a.done / a.planned || b.streak - a.streak;
  const ranked = list.filter((m) => m.planned >= 3).sort(cmp);
  let rank = 0;
  const out = ranked.map((m, i) => {
    if (i === 0 || cmp(ranked[i - 1], m) !== 0) rank = i + 1;
    return { ...m, rank };
  });
  return [...out, ...list.filter((m) => m.planned < 3).sort((a, b) => b.streak - a.streak).map((m) => ({ ...m, rank: null }))];
}
