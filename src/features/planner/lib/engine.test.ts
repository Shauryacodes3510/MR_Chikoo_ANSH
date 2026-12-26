import { describe, expect, it } from 'vitest';
import type { PlannerTemplate, PlannerTemplateTask } from '../plannerTypes';
import {
  accessFor, buildRoadmap, finishDay, paceFor, isAway, makeRoom, nextActiveDay, partIsDone, planTasks, rankMembers, settleOverdue, taskQueue, toNewTask,
  type EngineGoal, type EnginePart, type EngineTask, type KeyRow,
} from './engine';
import { addDays, weekday } from './dates';

const MON = '2026-12-28';
const task = (key: string, over: Partial<PlannerTemplateTask> = {}): PlannerTemplateTask =>
  ({ key, title: `Do ${key}`, how: ['One', 'Two'], minutes: 20, small: `Small ${key}`, ...over });
const goal = (over: Partial<EngineGoal> = {}): EngineGoal =>
  ({ id: 'g1', type: 'startup', level: 'beginner', minutes: 30, days: [1, 2, 3, 4, 5], ...over });
const parts = (goalId = 'g1', n = 10): EnginePart[] => [
  { id: `${goalId}-p1`, goal_id: goalId, position: 0, tasks: Array.from({ length: n }, (_, i) => task(`${goalId}-a${i}`)) },
];
const row = (over: Partial<EngineTask>): EngineTask =>
  ({ id: 'x', goal_id: 'g1', template_key: 'x', status: 'todo', day: MON, minutes: 20, moves: 0, ...over });
const rhythm = () => [task('r1'), task('r2')];
const plan = (over: Partial<Parameters<typeof planTasks>[0]> = {}) => planTasks({
  windows: [{ goal: goal(), start: MON, end: addDays(MON, 6), from: MON }],
  parts: parts(), rows: [], tasks: [], rhythm, paid: true, startedOn: MON, ...over,
});

describe('access', () => {
  it('counts free days and shows the offer from day 6', () => {
    expect(accessFor(false, null, MON)).toEqual({ paid: false, dayNumber: 1, freeDaysLeft: 7, showOffer: false, maxGoals: 1 });
    expect(accessFor(false, MON, addDays(MON, 4)).showOffer).toBe(false);
    expect(accessFor(false, MON, addDays(MON, 5))).toMatchObject({ dayNumber: 6, freeDaysLeft: 2, showOffer: true });
    expect(accessFor(false, MON, addDays(MON, 7)).freeDaysLeft).toBe(0);
    expect(accessFor(true, MON, addDays(MON, 9))).toMatchObject({ showOffer: false, maxGoals: 3 });
  });
});

describe('roadmap', () => {
  const template: PlannerTemplate = {
    type: 'startup', titles: ['T'], rhythm: [],
    steps: [
      { key: 's1', title: 'S1', parts: [
        { key: 'p1', title: 'P1', doneWhen: 'D1', tasks: [task('a'), task('b', { levels: ['doing'] })] },
        { key: 'p2', title: 'P2', doneWhen: 'D2', tasks: Array.from({ length: 10 }, (_, i) => task(`c${i}`)) }] },
      { key: 's2', title: 'S2', parts: [{ key: 'p3', title: 'P3', doneWhen: 'D3', tasks: [task('d', { levels: ['doing'] })] }] },
    ],
  };
  it('keeps only the level\'s tasks, drops empty parts and steps, spreads months by pace', () => {
    const out = buildRoadmap(template, { level: 'beginner', days: [1, 2], today: MON });
    expect(out.map((s) => s.key)).toEqual(['s1']);
    expect(out[0].parts[0].tasks.map((t) => t.key)).toEqual(['a']);
    expect(out[0].parts.map((p) => p.month)).toEqual(['2026-12-01', '2027-02-01']); // 11 tasks at 2 a week
  });
  it('applies AI wording and skips', () => {
    const out = buildRoadmap(template, { level: 'doing', days: [1], today: MON, edits: { skip: ['p1'], text: { p2: { title: 'New', doneWhen: 'Ok' } } } });
    expect(out[0].parts.map((p) => [p.key, p.title, p.done_when])).toEqual([['p2', 'New', 'Ok']]);
    expect(out[1].parts).toHaveLength(1);
  });
});

describe('deadlines', () => {
  const many = (id: string, n: number): EnginePart[] => [{ id: `${id}-p`, goal_id: id, position: 0, tasks: Array.from({ length: n }, (_, i) => task(`${id}-t${String(i).padStart(2, '0')}`)) }];
  const perDay = (out: ReturnType<typeof planTasks>) => out.reduce<Record<string, number>>((m, t) => ({ ...m, [t.day]: (m[t.day] ?? 0) + 1 }), {});
  const all = [1, 2, 3, 4, 5, 6, 7];
  const win = (over: object) => ({ goal: { ...goal(), days: all, minutes: 120, ...over }, start: MON, end: addDays(MON, 6), from: MON });

  it('asks for more a day only when the date needs it, never more than 3', () => {
    const g = { days: all, deadline: addDays(MON, 9) };
    expect([paceFor(g, 10, MON), paceFor(g, 11, MON), paceFor(g, 500, MON), paceFor({ days: all }, 500, MON), paceFor(g, 500, addDays(MON, 20))]).toEqual([1, 2, 3, 1, 1]);
  });
  it('plans in order, two a day, and stops the extra ones at the deadline', () => {
    const out = plan({ windows: [win({ deadline: addDays(MON, 3) })], parts: many('g1', 8) });
    expect(out.slice(0, 8).map((t) => t.template_key)).toEqual(Array.from({ length: 8 }, (_, i) => `g1-t0${i}`));
    expect(perDay(out)[MON]).toBe(2);
    expect(perDay(out)[addDays(MON, 4)]).toBe(1);
  });
  it('fits the minutes the person has', () => {
    const out = plan({ windows: [win({ deadline: addDays(MON, 3), minutes: 20 })], parts: many('g1', 30) });
    expect(Math.max(...Object.values(perDay(out)))).toBe(1);
  });
  it('three hurried goals share 5 a day and each keeps its own task', () => {
    const ids = ['a', 'b', 'c'];
    const out = plan({ windows: ids.map((id) => win({ id, deadline: addDays(MON, 5) })), parts: ids.flatMap((id) => many(id, 60)) });
    for (const [day, n] of Object.entries(perDay(out))) expect(n, day).toBe(day <= addDays(MON, 5) ? 5 : 3);
    for (const id of ids) expect(new Set(out.filter((t) => t.goal_id === id).map((t) => t.day)).size).toBe(7);
  });
  it('the path is squeezed to end by the date, and an easy date changes nothing', () => {
    const end = addDays(MON, 30);
    expect(finishDay(60, 60, { days: [1, 2, 3], today: MON, deadline: end })).toBe(end);
    expect(finishDay(5, 5, { days: all, today: MON, deadline: end })).toBe(finishDay(5, 5, { days: all, today: MON }));
  });
});

describe('queue', () => {
  const keys = (rows: KeyRow[], n: number, p = parts('g1', 2)) => {
    const next = taskQueue(goal(), p, rows, rhythm());
    return Array.from({ length: n }, () => next()?.key);
  };
  it('goes in part order and offers returned tasks again', () => {
    const p = [{ ...parts('g1', 1)[0], id: 'late', position: 5, tasks: [task('z')] }, ...parts('g1', 3)];
    expect(keys([row({ template_key: 'g1-a0', status: 'done' }), row({ template_key: 'back:g1-a1' }), row({ template_key: 'g1-a2', status: 'returned' })], 2, p))
      .toEqual(['g1-a2', 'z']);
  });
  it('rotates rhythm tasks with a new key every time', () => {
    expect(keys([], 5)).toEqual(['g1-a0', 'g1-a1', 'rhythm:0:r1', 'rhythm:1:r2', 'rhythm:2:r1']);
    const used = ['g1-a0', 'g1-a1', 'rhythm:0:r1', 'back:rhythm:1:r2'].map((template_key) => row({ template_key, status: 'done' }));
    expect(keys(used, 2)).toEqual(['rhythm:2:r1', 'rhythm:3:r2']);
  });
  it('ignores rows of another goal', () => {
    expect(keys([row({ goal_id: 'g2', template_key: 'g1-a0', status: 'done' })], 1)).toEqual(['g1-a0']);
  });
});

describe('planning 7 days', () => {
  it('gives one task on each active day and none on rest days', () => {
    const out = plan();
    expect(out.map((t) => weekday(t.day))).toEqual([1, 2, 3, 4, 5]);
    expect(out.map((t) => t.template_key)).toEqual(['g1-a0', 'g1-a1', 'g1-a2', 'g1-a3', 'g1-a4']);
    expect(new Set(out.map((t) => t.week_start))).toEqual(new Set([MON]));
  });
  it('week_start follows the Monday of each day when the window crosses a week', () => {
    const start = addDays(MON, 3);
    const out = plan({ windows: [{ goal: goal(), start, end: addDays(start, 6), from: start }] });
    expect(new Set(out.map((t) => t.week_start))).toEqual(new Set([MON, addDays(MON, 7)]));
  });
  it('uses the small version when the task is longer than the person\'s minutes', () => {
    const [t] = plan({ windows: [{ goal: goal({ minutes: 10 }), start: MON, end: MON, from: MON }], parts: [{ ...parts()[0], tasks: [task('k', { count: 4 })] }] });
    expect(t).toMatchObject({ is_small: true, minutes: 5, title: 'Small k', count_target: null });
  });
  it('never goes above 3 a day in total, carried tasks included', () => {
    const goals = ['g1', 'g2', 'g3'].map((id) => goal({ id }));
    const carried = [row({ id: 'c1', goal_id: 'g1', moves: 1 }), row({ id: 'c2', goal_id: 'g1', moves: 1 })];
    const out = plan({
      windows: goals.map((g) => ({ goal: g, start: MON, end: addDays(MON, 6), from: MON })),
      parts: goals.flatMap((g) => parts(g.id)), tasks: carried,
    });
    const onMonday = out.filter((t) => t.day === MON);
    expect(onMonday.map((t) => t.goal_id)).toEqual(['g2']);
    expect(out.filter((t) => t.day === addDays(MON, 1))).toHaveLength(3);
  });
  it('gives a free user full days first, then 3 tasks in 7 days', () => {
    expect(plan({ paid: false })).toHaveLength(5);
    const start = addDays(MON, 7);
    const windows = [{ goal: goal(), start, end: addDays(start, 6), from: start }];
    const later = plan({ paid: false, windows });
    expect(later).toHaveLength(3);
    expect(new Set(later.map((t) => t.day)).size).toBe(3);
    // what they already had in these 7 days counts
    expect(plan({ paid: false, windows, tasks: [row({ day: start, status: 'returned' }), row({ day: addDays(start, 1), status: 'done' })] })).toHaveLength(1);
    expect(plan({ paid: true, windows })).toHaveLength(5);
  });
});

describe('moving and carry-over', () => {
  const TUE = addDays(MON, 1);
  const WED = addDays(MON, 2);
  it('finds the next active day', () => {
    expect(nextActiveDay([1, 3], MON)).toBe(WED);
    expect(nextActiveDay([1], MON)).toBe(addDays(MON, 7));
  });
  it('carries only the newest missed task and returns the older ones', () => {
    const s = settleOverdue([goal()], [row({ id: 'a' }), row({ id: 'b', day: TUE })], WED);
    expect(s).toEqual({ move: { id: 'b', from: TUE, day: WED, moves: 1 }, returned: ['a'] });
  });
  it('moves over rest days', () => {
    expect(settleOverdue([goal({ days: [1, 5] })], [row({ id: 'a' })], TUE).move?.day).toBe(addDays(MON, 4));
  });
  it('returns the rival when both do not fit the person\'s minutes', () => {
    const tasks = [row({ id: 'a' }), row({ id: 'b', day: TUE })];
    expect(settleOverdue([goal()], tasks, TUE)).toEqual({ move: { id: 'a', from: MON, day: TUE, moves: 1 }, returned: ['b'] });
    expect(settleOverdue([goal({ minutes: 60 })], tasks, TUE).returned).toEqual([]);
  });
  it('keeps the day at 3 when three goals already have a task', () => {
    const goals = ['g1', 'g2', 'g3'].map((id) => goal({ id, minutes: 60 }));
    const tasks = [row({ id: 'old' }), ...goals.map((g) => row({ id: `t-${g.id}`, goal_id: g.id, day: TUE }))];
    expect(settleOverdue(goals, tasks, TUE)).toEqual({ move: { id: 'old', from: MON, day: TUE, moves: 1 }, returned: ['t-g1'] });
    // no rival of its own: a goal with two tasks gives one up
    const crowd = [row({ id: 'old' }), row({ id: 'x1', goal_id: 'g2', day: TUE }), row({ id: 'x2', goal_id: 'g2', day: TUE }), row({ id: 'y', goal_id: 'g3', day: TUE })];
    expect(makeRoom(goals[0], crowd[0], TUE, crowd)).toEqual(['x1']);
  });
  it('returns the missed task itself when finished tasks fill the day', () => {
    const done = [1, 2, 3].map((n) => row({ id: `d${n}`, day: TUE, status: 'done' }));
    expect(settleOverdue([goal({ minutes: 60 })], [row({ id: 'a' }), ...done], TUE)).toEqual({ move: null, returned: ['a'] });
  });
  it('leaves paused goals (not in the list) and today alone', () => {
    expect(settleOverdue([goal()], [row({ goal_id: 'g9' }), row({ day: TUE })], TUE)).toEqual({ move: null, returned: [] });
  });
  it('is away from 7 days on', () => {
    expect(isAway(MON, addDays(MON, 6))).toBe(false);
    expect(isAway(MON, addDays(MON, 7))).toBe(true);
  });
});

describe('progress and ranking', () => {
  it('finishes a part only when every task is done, small and comeback versions included', () => {
    const p = { tasks: [task('a'), task('b')] };
    expect(partIsDone(p, [{ template_key: 'a', status: 'done' }, { template_key: 'b', status: 'todo' }])).toBe(false);
    expect(partIsDone(p, [{ template_key: 'a', status: 'done' }, { template_key: 'back:b', status: 'done' }])).toBe(true);
    expect(partIsDone({ tasks: [] }, [])).toBe(false);
  });
  it('ranks by share done, ties by streak, nobody below 3 planned', () => {
    const m = (id: string, planned: number, done: number, streak: number) => ({ id, planned, done, streak, rank: 99 as number | null });
    const out = rankMembers([m('few', 2, 2, 9), m('half', 10, 5, 1), m('all', 3, 3, 1), m('tie', 5, 5, 1), m('best', 4, 4, 8)]);
    expect(out.map((x) => [x.id, x.rank])).toEqual([['best', 1], ['all', 2], ['tie', 2], ['half', 4], ['few', null]]);
  });
  it('a comeback task is small, 5 minutes and marked', () => {
    expect(toNewTask(goal(), { partId: 'p', key: 'k', task: task('k', { count: 5 }) }, MON, true))
      .toMatchObject({ template_key: 'back:k', is_small: true, minutes: 5, count_target: null });
  });
});
