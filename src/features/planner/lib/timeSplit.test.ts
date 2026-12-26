import { describe, expect, it } from 'vitest';
import { ALL_QUESTIONS, questionFor } from './dreamQuestions';
import { needsCare, plannerPersonalInfo } from './textChecks';
import { mostFor, scaleTime, setPart, splitTime, stepTime } from './timeSplit';

const neet = { type: 'studies' as const, title: 'Crack NEET' };
const shop = { type: 'startup' as const, title: 'Build an AI app' };
const fit = { type: 'fitness' as const, title: 'Get fit' };

describe('splitTime', () => {
  it('gives the exam the most', () => {
    expect(splitTime(120, [neet, shop, fit])).toEqual([75, 30, 15]);
    expect(splitTime(45, [fit])).toEqual([45]);
  });
  it('always adds up, in blocks of 5, with something for everyone', () => {
    for (const dreams of [[neet], [fit, neet], [neet, shop, fit], [neet, neet, fit]]) {
      for (let total = 5 * dreams.length; total <= 600; total += 5) {
        const parts = splitTime(total, dreams);
        expect(parts.reduce((a, b) => a + b, 0)).toBe(total);
        expect(parts.every((p) => p >= 5 && p % 5 === 0)).toBe(true);
      }
    }
  });
  it('changing one dream never changes the total', () => {
    expect(setPart([115, 45, 20], 0, 120)).toEqual([120, 40, 20]);
    expect(setPart([120, 40, 20], 0, 115)).toEqual([115, 45, 20]);
    expect(setPart([115, 45, 20], 1, 999)).toEqual([5, 170, 5]);
    for (let i = 0; i < 3; i++) for (let m = 0; m <= 200; m += 5) {
      const out = setPart([115, 45, 20], i, m);
      expect(out.reduce((a, b) => a + b, 0)).toBe(180);
      expect(out.every((p) => p >= 5 && p % 5 === 0)).toBe(true);
    }
  });
  it('saved dreams keep their time', () => {
    expect(setPart([60, 60, 60], 0, 90, [false, true, false])).toEqual([90, 60, 30]);
    expect(mostFor([60, 60, 60], 0, [false, true, false])).toBe(115);
    expect(setPart([60, 60], 0, 90, [false, true])).toEqual([60, 60]);
  });
  it('a new total keeps the own split', () => {
    expect(scaleTime(120, [60, 60, 60])).toEqual([40, 40, 40]);
    expect(scaleTime(60, [90, 30])).toEqual([45, 15]);
  });
  it('steps stay inside the limits', () => {
    expect([stepTime(5, false), stepTime(55, true), stepTime(60, false), stepTime(600, true)]).toEqual([5, 60, 55, 600]);
  });
});

describe('questions', () => {
  it('fit the dream', () => {
    expect(questionFor('studies', 'Crack NEET').answers[3]).toBe('Revising now');
    expect(questionFor('startup', 'x').answers[0]).toBe('Just an idea');
    expect(questionFor('custom', 'x').answers[0]).toBe('Total beginner');
    expect(questionFor('ride', 'x').answers[3]).toBe('Almost ready to buy it');
  });
  it('have answers the server takes', () => {
    for (const a of ALL_QUESTIONS.flatMap((q) => q.answers)) {
      expect(needsCare(a)).toBeFalsy();
      expect(plannerPersonalInfo(a)).toBeFalsy();
    }
  });
});
