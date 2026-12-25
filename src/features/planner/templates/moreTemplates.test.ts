import { describe, expect, it } from 'vitest';
import type { GoalLevel, GoalType, PlannerTemplate, PlannerTemplateTask } from '../plannerTypes';
import { needsCare, unsafeForTemplate } from '../lib/textChecks';

/** The dreams added after the first five. Prefix of every key, per type. */
const TYPES: [GoalType, string][] = [
  ['career', 'ca-'], ['travel', 'tr-'], ['stage', 'sg-'], ['home', 'ho-'],
  ['family', 'fa-'], ['give', 'gi-'], ['ride', 'ri-'], ['custom', 'cu-'],
];
const files = import.meta.glob<Record<string, PlannerTemplate>>(['./*.ts', '!./*.test.ts', '!./index.ts'], { eager: true });
const VERBS = new Set(('add ask answer beat break build call change check choose circle clean clear collect compare cook copy count cross cut decide describe do draw explain '
  + 'fill film find finish fix follow give go have help hold improve invite join keep learn list listen look make mark match move name note offer open pack pick plan play '
  + 'practise prepare put read record redo remake repair repeat reply rewrite review save say score set share show sketch solve sort split start stick swap take talk teach tell '
  + 'test thank time track try turn update use visit walk watch work write').split(' '));
const LEVELS: GoalLevel[] = ['beginner', 'tried', 'doing'];
const plain = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]/g, '').trim();
const verb = (s: string) => VERBS.has(s.split(/[ :,]/)[0].toLowerCase());

describe.each(TYPES)('%s template', (type, prefix) => {
  const t = files[`./${type}.ts`]?.[type];
  const parts = (t?.steps ?? []).flatMap((s) => s.parts);
  const road = parts.flatMap((p) => p.tasks);
  const all = [...road, ...(t?.rhythm ?? [])];
  const bad = (broken: (x: PlannerTemplateTask) => boolean) => all.filter(broken).map((x) => x.key);

  it('has 5 to 7 steps with 2 or 3 parts, and enough tasks for every level', () => {
    expect(t?.type).toBe(type);
    expect(t.titles.length).toBeGreaterThanOrEqual(3);
    expect(t.steps.length).toBeGreaterThanOrEqual(5);
    expect(t.steps.length).toBeLessThanOrEqual(7);
    for (const s of t.steps) expect([2, 3], s.key).toContain(s.parts.length);
    for (const p of parts) {
      expect(p.title.length, p.key).toBeLessThanOrEqual(60);
      expect(p.doneWhen.length, p.key).toBeGreaterThan(15);
      for (const l of LEVELS) expect(p.tasks.some((x) => !x.levels || x.levels.includes(l)), `${p.key} ${l}`).toBe(true);
    }
    for (const l of LEVELS) expect(road.filter((x) => !x.levels || x.levels.includes(l)).length, l).toBeGreaterThanOrEqual(38);
    expect(t.rhythm.length).toBeGreaterThanOrEqual(8);
  });

  it('has unique, prefixed keys and no repeated wording', () => {
    const keys = [...t.steps, ...parts, ...all].map((x) => x.key);
    expect(keys.filter((k, i) => keys.indexOf(k) !== i)).toEqual([]);
    expect(keys.filter((k) => !k.startsWith(prefix) || !/^[a-z0-9]+(-[a-z0-9]+)+$/.test(k))).toEqual([]);
    for (const list of [all.map((x) => plain(x.title)), all.map((x) => plain(x.small))]) {
      expect(list.filter((s, i) => list.indexOf(s) !== i)).toEqual([]);
    }
    expect(bad((x) => plain(x.title) === plain(x.small))).toEqual([]);
  });

  it('keeps every task small and clear', () => {
    expect(bad((x) => !verb(x.title) || !verb(x.small))).toEqual([]);
    expect(bad((x) => x.title.length > 90 || x.small.length > 90 || x.small.length < 6)).toEqual([]);
    expect(bad((x) => x.how.length < 2 || x.how.length > 3 || x.how.some((h) => !h.trim() || h.length > 140))).toEqual([]);
    expect(bad((x) => !Number.isInteger(x.minutes) || x.minutes < 5 || x.minutes > 30)).toEqual([]);
    expect(all.filter((x) => x.minutes <= 10).length * 2).toBeGreaterThanOrEqual(all.length);
    expect(bad((x) => x.count !== undefined && (x.count < 2 || !new RegExp(`\\b${x.count}\\b`).test(x.title)))).toEqual([]);
  });

  it('is safe for children', () => {
    const text = (x: PlannerTemplateTask) => [x.title, ...x.how].join(' ');
    const strings = [...t.titles, ...t.steps.map((s) => s.title), ...parts.flatMap((p) => [p.title, p.doneWhen]), ...all.flatMap((x) => [x.title, x.small, ...x.how])];
    expect(strings.filter((s) => unsafeForTemplate(s, { source: 'ai' }) || needsCare(s))).toEqual([]);
    const people = /family|home|friend|classmate|relative|neighbour|parent|teacher|cousin|brother|sister|grand/i;
    expect(bad((x) => /^(ask|show|tell|teach|explain|offer|invite|call|talk|interview)\b/i.test(x.title) && !people.test(text(x)))).toEqual([]);
    expect(bad((x) => /\b(neighbours?|sell|selling|buy|pay|post|upload|publish|visit|travel|trip|shop|online)\b/i.test(x.title) && !/parent|family|adult/i.test(text(x)))).toEqual([]);
    expect(bad((x) => /stranger|https?:|www\.|\S@\S|\d{6,}/i.test([text(x), x.small].join(' ')))).toEqual([]);
  });
});
