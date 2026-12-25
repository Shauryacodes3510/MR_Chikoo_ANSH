import { describe, expect, it } from 'vitest';
import type { GoalLevel, PlannerTemplate, PlannerTemplateTask } from '../plannerTypes';
import { content } from './content';
import { startup } from './startup';
import { studies } from './studies';

const LEVELS: GoalLevel[] = ['beginner', 'tried', 'doing'];
const roadmap = (t: PlannerTemplate) => t.steps.flatMap((s) => s.parts.flatMap((p) => p.tasks));
const forLevel = (tasks: PlannerTemplateTask[], level: GoalLevel) => tasks.filter((t) => !t.levels || t.levels.includes(level));
const plain = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
/** Keys of the tasks that break a rule, so a failure names them. */
const bad = (tasks: PlannerTemplateTask[], broken: (t: PlannerTemplateTask) => boolean) => tasks.filter(broken).map((t) => t.key);

const VERBS = new Set((
  'add answer ask build change check choose circle clear compare copy count create cross cut decide delete deliver describe do draw '
  + 'edit explain fill film find finish fix get give go improve join lean list look make mark move name offer pack pick plan post '
  + 'practise prepare put read record redo remake reply reread revise rewrite say set share show sketch solve sort split start study '
  + 'take talk teach tell test time trim try turn update use watch work write'
).split(' '));

const STEPS = {
  startup: ['Find an idea', 'Check that people want it', 'Make a simple version', 'Get the first sale', 'Reach 10 customers', 'Track your money', 'Improve and grow'],
  studies: ['Find your weak spots', 'Fix a daily slot', 'Learn one chapter at a time', 'Test yourself', 'Fix mistakes', 'Do full papers', 'Revise'],
  content: ['Pick your topic', 'Study 10 good videos', 'Make 5 practice videos', 'Post the first one', 'Keep a weekly rhythm', 'Learn from the numbers', 'Build a small community'],
};

describe.each([
  { name: 'startup' as const, t: startup, prefix: 'st-' },
  { name: 'studies' as const, t: studies, prefix: 'su-' },
  { name: 'content' as const, t: content, prefix: 'co-' },
])('$name template', ({ name, t, prefix }) => {
  const main = roadmap(t);
  const all = [...main, ...t.rhythm];
  const parts = t.steps.flatMap((s) => s.parts);

  it('has the main steps from the plan', () => {
    expect(t.type).toBe(name);
    expect(t.titles.length).toBeGreaterThan(0);
    expect(t.steps.map((s) => s.title)).toEqual(STEPS[name]);
  });

  it('has 2 to 5 sub parts per step, each with a done when', () => {
    for (const s of t.steps) {
      expect(s.parts.length, s.key).toBeGreaterThanOrEqual(2);
      expect(s.parts.length, s.key).toBeLessThanOrEqual(5);
    }
    for (const p of parts) {
      expect(p.title.length, p.key).toBeLessThanOrEqual(60);
      expect(p.doneWhen.length, p.key).toBeGreaterThan(15);
    }
  });

  it('has enough tasks in total, for each level, and in each part', () => {
    expect(main.length).toBeGreaterThanOrEqual(60);
    for (const level of LEVELS) {
      expect(forLevel(main, level).length, level).toBeGreaterThanOrEqual(40);
      expect(parts.filter((p) => forLevel(p.tasks, level).length === 0).map((p) => p.key), level).toEqual([]);
      expect(forLevel(t.rhythm, level).length, `rhythm ${level}`).toBeGreaterThanOrEqual(12);
    }
  });

  it('has unique kebab-case keys with the right prefix', () => {
    const keys = [...t.steps.map((s) => s.key), ...parts.map((p) => p.key), ...all.map((x) => x.key)];
    expect(keys.filter((k, i) => keys.indexOf(k) !== i)).toEqual([]);
    expect(keys.filter((k) => !k.startsWith(prefix) || !/^[a-z0-9]+(-[a-z0-9]+)+$/.test(k))).toEqual([]);
  });

  it('keeps every text inside its limit', () => {
    expect(bad(all, (x) => !x.title.trim() || x.title.length > 90)).toEqual([]);
    expect(bad(all, (x) => !x.small.trim() || x.small.length > 90)).toEqual([]);
    expect(bad(all, (x) => x.how.length < 2 || x.how.length > 3 || x.how.some((h) => !h.trim() || h.length > 140))).toEqual([]);
  });

  it('starts every title and smaller version with a verb', () => {
    const noVerb = (s: string) => !VERBS.has(s.split(/[ :]/)[0].toLowerCase());
    expect(bad(all, (x) => noVerb(x.title))).toEqual([]);
    expect(bad(all, (x) => noVerb(x.small))).toEqual([]);
  });

  it('takes 5 to 30 minutes, and at least half take 10 or less', () => {
    expect(bad(all, (x) => !Number.isInteger(x.minutes) || x.minutes < 5 || x.minutes > 30)).toEqual([]);
    const short = (list: PlannerTemplateTask[]) => list.filter((x) => x.minutes <= 10).length / list.length;
    expect(short(main)).toBeGreaterThanOrEqual(0.5);
    expect(short(all)).toBeGreaterThanOrEqual(0.5);
  });

  it('only counts when the title has that number', () => {
    expect(bad(all, (x) => x.count !== undefined && (x.count < 2 || !new RegExp(`\\b${x.count}\\b`).test(x.title)))).toEqual([]);
  });

  it('has no repeated titles or smaller versions', () => {
    for (const list of [all.map((x) => plain(x.title)), all.map((x) => plain(x.small))]) {
      expect(list.filter((s, i) => list.indexOf(s) !== i)).toEqual([]);
    }
    expect(bad(all, (x) => plain(x.title) === plain(x.small))).toEqual([]);
    expect(bad(all, (x) => /\ba (little )?bit\b/i.test(x.small))).toEqual([]);
  });

  it('keeps children safe', () => {
    const text = (x: PlannerTemplateTask) => [x.title, ...x.how].join(' ');
    // Selling, posting or meeting: the text itself must bring in a parent.
    const risky = /^(offer|deliver|post|reply|share)\b|\b(customers?|buyers?|publish|upload|meet)\b/i;
    const allowed = /^(write|draw|make|rewrite|work|sort|describe|use|build|time)\b/i; // done alone, in a notebook
    expect(bad(all, (x) => risky.test(x.title) && !allowed.test(x.title) && !/parent/i.test(text(x)))).toEqual([]);
    // Talking to people: say which safe people.
    const people = /family|home|friend|classmate|relative|neighbour|parent|teacher/i;
    expect(bad(all, (x) => /^(ask|show|tell|teach|explain|offer)\b/i.test(x.title) && !people.test(text(x)))).toEqual([]);
    expect(bad(all, (x) => /neighbour/i.test(x.title) && !/parent/i.test(text(x)))).toEqual([]);
    expect(bad(all, (x) => /stranger|https?:|www\.|\S@\S|\d{6,}/i.test([text(x), x.small].join(' ')))).toEqual([]);
  });
});

it('starts a startup beginner with the worked example week', () => {
  const week = forLevel(roadmap(startup), 'beginner').slice(0, 5);
  expect(week.map((x) => x.title)).toEqual([
    'List 5 things you or your family paid for this week',
    'Ask 3 people at home what annoyed them this week',
    'Ask 3 friends what annoyed them this week',
    'Ask 4 neighbours or relatives about their problems, with a parent',
    'Pick your top 3 problems',
  ]);
  expect(week.map((x) => x.count)).toEqual([undefined, 3, 3, 4, undefined]);
});

it('never repeats a key across the three goals', () => {
  const keys = [startup, studies, content].flatMap((t) => [...roadmap(t), ...t.rhythm].map((x) => x.key));
  expect(new Set(keys).size).toBe(keys.length);
});
