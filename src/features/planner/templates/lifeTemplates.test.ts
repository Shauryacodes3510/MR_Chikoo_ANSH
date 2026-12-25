import { describe, expect, it } from 'vitest';
import type { GoalLevel, PlannerTemplate, PlannerTemplateTask } from '../plannerTypes';
import { needsCare, unsafeForTemplate } from '../lib/textChecks';
import { fitness } from './fitness';
import { money } from './money';

const LEVELS: GoalLevel[] = ['beginner', 'tried', 'doing'];
const VERBS = new Set(('add ask beat break change check choose circle climb collect compare count dance decide divide do draw explain fill film find finish fix '
  + 'give have help hold invite lead learn link list look make mark march move offer open pack pick plan play practise prepare put raise repair repeat '
  + 'review score set show split stretch swap take teach tell test thank time track try turn visit walk watch work write').split(' '));
const has = (t: PlannerTemplateTask, l: GoalLevel) => !t.levels || t.levels.includes(l);
const numbers = (s: string) => (s.match(/\d+/g) ?? []).map(Number);

const cases: [string, PlannerTemplate, string, string[]][] = [
  ['fitness', fitness, 'fi-', ['Start moving', 'Fix your sleep time', 'Learn one activity properly', 'Build a weekly routine', 'Join others', 'Take on a fun challenge']],
  ['money', money, 'mo-', ['See where money goes', 'Set one saving goal', 'Make a simple budget', 'Save on a fixed day', 'Cut one waste', 'Earn a little extra', 'Review and reset']],
];

describe.each(cases)('%s template', (type, tpl, prefix, stepTitles) => {
  const parts = tpl.steps.flatMap(s => s.parts);
  const road = parts.flatMap(p => p.tasks);
  const all = [...road, ...tpl.rhythm];

  it('has the planned main steps with 2 to 5 parts each', () => {
    expect(tpl.type).toBe(type);
    expect(tpl.titles.length).toBeGreaterThan(0);
    expect(tpl.steps.map(s => s.title)).toEqual(stepTitles);
    for (const s of tpl.steps) {
      expect(s.parts.length, s.key).toBeGreaterThanOrEqual(2);
      expect(s.parts.length, s.key).toBeLessThanOrEqual(5);
    }
    for (const p of parts) {
      expect(p.title.length, p.key).toBeLessThanOrEqual(60);
      expect(p.doneWhen.length, p.key).toBeGreaterThan(15);
    }
  });

  it('has enough tasks for every level', () => {
    expect(road.length).toBeGreaterThanOrEqual(60);
    expect(tpl.rhythm.length).toBeGreaterThanOrEqual(12);
    for (const l of LEVELS) {
      expect(road.filter(t => has(t, l)).length, l).toBeGreaterThanOrEqual(40);
      for (const p of parts) {
        // Also one that fits a 10-minute day, so nobody gets stuck on a part.
        expect(p.tasks.some(t => has(t, l) && t.minutes <= 10), `${p.key} ${l}`).toBe(true);
      }
    }
  });

  it('has unique, prefixed, kebab-case keys and no repeated wording', () => {
    const keys = [...tpl.steps, ...parts, ...all].map(x => x.key);
    expect(new Set(keys).size).toBe(keys.length);
    for (const k of keys) expect(k).toMatch(new RegExp(`^${prefix}[a-z0-9]+(-[a-z0-9]+)*$`));
    for (const list of [all.map(t => t.title), all.map(t => t.small), parts.map(p => p.title)]) {
      const low = list.map(s => s.toLowerCase());
      expect(low.filter((s, i) => low.indexOf(s) !== i)).toEqual([]);
    }
  });

  it.each(all.map(t => [t.key, t] as const))('%s follows the task rules', (_key, t) => {
    expect(VERBS.has(t.title.split(' ')[0].toLowerCase()), t.title).toBe(true);
    expect(t.title.length).toBeLessThanOrEqual(90);
    expect(t.how.length).toBeGreaterThanOrEqual(2);
    expect(t.how.length).toBeLessThanOrEqual(3);
    for (const h of t.how) expect(h.length, h).toBeLessThanOrEqual(140);
    expect(t.small.length).toBeGreaterThan(5);
    expect(t.small.length).toBeLessThanOrEqual(90);
    expect(t.small).not.toBe(t.title);
    expect(t.minutes).toBeGreaterThanOrEqual(5);
    expect(t.minutes).toBeLessThanOrEqual(30);
    if (t.levels) expect(t.levels.length).toBeGreaterThan(0);
    if (t.count !== undefined) {
      expect(t.count).toBeGreaterThanOrEqual(2);
      expect(numbers(t.title)).toContain(t.count);
    }
  });

  it('keeps at least half of the tasks at 10 minutes or less', () => {
    expect(all.filter(t => t.minutes <= 10).length * 2).toBeGreaterThanOrEqual(all.length);
  });

  it('passes the strictest safety check on every string', () => {
    const strings = [
      ...tpl.titles, ...tpl.steps.map(s => s.title), ...parts.flatMap(p => [p.title, p.doneWhen]),
      ...all.flatMap(t => [t.title, t.small, ...t.how]),
    ];
    expect(strings.filter(s => unsafeForTemplate(s, { source: 'ai' }) || needsCare(s))).toEqual([]);
  });
});
