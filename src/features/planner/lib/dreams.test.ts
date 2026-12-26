import { describe, expect, it } from 'vitest';
import { PLANNER_HI, PLANNER_MR } from '../plannerI18n';
import type { GoalType } from '../plannerTypes';
import { ALL_QUESTIONS } from './dreamQuestions';
import { DREAMS } from './dreams';
import { EXAMS, examOf } from './exams';
import { needsCare, unsafeForTemplate } from './textChecks';

const LISTS: [string, string[]][] = [
  ...Object.entries(DREAMS).map(([k, d]): [string, string[]] => [k, d.titles]),
  ...EXAMS.map((e): [string, string[]] => [e.id, e.titles]),
];

describe('quick ideas', () => {
  it.each(LISTS)('%s: 5 or 6 different ideas, allowed in every language', (_, titles) => {
    expect(titles.length >= 5 && titles.length <= 6).toBe(true);
    for (const list of [titles, titles.map((s) => PLANNER_HI[s]), titles.map((s) => PLANNER_MR[s])]) {
      expect(new Set(list).size).toBe(titles.length);
      for (const s of list) {
        expect(s).toBeTruthy();
        expect(s.length, s).toBeLessThanOrEqual(60);
        expect(unsafeForTemplate(s, { source: 'user' }) || needsCare(s), s).toBeFalsy();
        expect(/[—–]/.test(s), s).toBe(false);
      }
    }
  });
  it('an ordinary idea is never taken for an exam', () => {
    for (const [type, d] of Object.entries(DREAMS)) for (const s of d.titles) {
      for (const x of [s, PLANNER_HI[s], PLANNER_MR[s]]) expect(examOf(type as GoalType, x), x).toBeNull();
    }
  });
});

describe('answers', () => {
  it('are 4 different ones, in every language', () => {
    for (const q of ALL_QUESTIONS) for (const words of [null, PLANNER_HI, PLANNER_MR]) {
      const list = q.answers.map((a) => (words ? words[a] : a));
      expect(list.every(Boolean) && new Set(list).size === 4, q.ask).toBe(true);
      expect(words ? words[q.ask] : q.ask, q.ask).toBeTruthy();
    }
  });
});
