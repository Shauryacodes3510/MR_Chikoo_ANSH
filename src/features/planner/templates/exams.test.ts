import { describe, expect, it } from 'vitest';
import type { GoalLevel } from '../plannerTypes';
import { EXAMS, examOf } from '../lib/exams';
import { needsCare, unsafeForTemplate } from '../lib/textChecks';
import { PLANNER_HI, PLANNER_MR } from '../plannerI18n';
import { EXAM_TEMPLATES, examTemplate } from './exams';

const LEVELS: GoalLevel[] = ['beginner', 'tried', 'doing'];

describe('finding the exam in a goal', () => {
  it('every suggested title gets its own plan and is allowed as a goal', () => {
    for (const e of EXAMS) for (const title of [e.name, ...e.titles]) {
      if (e.id !== 'govt' || title !== e.name) expect(examOf('studies', title)?.id, title).toBe(e.id);
      expect(title.length).toBeLessThanOrEqual(60);
      expect(unsafeForTemplate(title, { source: 'user' }) || needsCare(title), title).toBeFalsy();
    }
  });
  it('still works when the ready title is in Hindi or Marathi', () => {
    for (const e of EXAMS) for (const title of e.titles) for (const words of [PLANNER_HI, PLANNER_MR]) {
      expect(words[title], title).toBeTruthy();
      expect(examOf('studies', words[title])?.id, words[title]).toBe(e.id);
      expect(words[title].length).toBeLessThanOrEqual(60);
    }
  });
  it.each([
    ['I want to crack jee 2028', 'jee'], ['IIT Bombay', 'jee'], ['जेईई पास करना है', 'jee'], ['NEET 650+', 'neet'], ['12th boards', 'class12'], ['HSC', 'class12'],
    ['Board exams', 'class10'], ['10वीं में 90%', 'class10'], ['SSC CGL', 'govt'], ['Bank PO', 'govt'], ['Become an IAS', 'upsc'], ['MPSC', 'upsc'],
  ])('%s', (title, id) => expect(examOf('custom', title)?.id).toBe(id));
  it.each(['Finally understand maths', 'Read 12 books this year', 'Keep my desk neat', 'Learn to draw anything', 'Learn 10 songs'])('leaves "%s" alone', (title) => {
    expect(examTemplate('studies', title)).toBeNull();
  });
  it('only looks at study goals', () => expect(examOf('travel', 'See the IIT campus')).toBeNull());
});

describe.each(EXAMS.map((e) => e.id))('%s plan', (id) => {
  const t = EXAM_TEMPLATES[id];
  const parts = t.steps.flatMap((s) => s.parts);
  const all = [...parts.flatMap((p) => p.tasks), ...t.rhythm];

  it('has 7 main steps with 2 to 5 parts, and tasks for every level', () => {
    expect(t.steps).toHaveLength(7);
    for (const s of t.steps) expect(s.parts.length >= 2 && s.parts.length <= 5, s.key).toBe(true);
    for (const l of LEVELS) {
      for (const p of parts) expect(p.tasks.some((x) => !x.levels || x.levels.includes(l)), `${p.key} ${l}`).toBe(true);
      expect(parts.flatMap((p) => p.tasks).filter((x) => !x.levels || x.levels.includes(l)).length).toBeGreaterThanOrEqual(55);
    }
  });
  it('has unique keys and wording, inside the limits', () => {
    for (const list of [[...t.steps, ...parts, ...all].map((x) => x.key), all.map((x) => x.title), all.map((x) => x.small), parts.map((p) => p.title)]) {
      expect(list.filter((s, i) => list.indexOf(s) !== i)).toEqual([]);
    }
    expect(parts.filter((p) => p.title.length > 60).map((p) => p.title)).toEqual([]);
    expect(all.filter((x) => x.title.length > 90 || x.small.length > 90 || x.how.length !== 3 || x.how.some((h) => h.length > 140) || x.minutes > 30).map((x) => x.key)).toEqual([]);
    expect(all.filter((x) => x.count && !x.title.includes(String(x.count))).map((x) => x.key)).toEqual([]);
  });
  it('is safe and has no dashes', () => {
    const strings = [...t.steps.map((s) => s.title), ...parts.flatMap((p) => [p.title, p.doneWhen]), ...all.flatMap((x) => [x.title, x.small, ...x.how])];
    expect(strings.filter((s) => unsafeForTemplate(s, { source: 'ai' }) || needsCare(s) || /[—–]/.test(s))).toEqual([]);
  });
});
