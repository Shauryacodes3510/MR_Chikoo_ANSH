import { describe, expect, it } from 'vitest';
import { BRAIN_LESSONS } from './lessons';

const SCREENS: Record<number, number> = { 1: 11, 2: 10, 3: 11, 4: 10, 5: 10, 6: 11, 7: 11, 8: 11, 9: 11, 10: 11, 11: 13 };

describe('Unit 2 lessons', () => {
  it('has all 11 lessons and 120 screens in order', () => {
    expect(BRAIN_LESSONS.map(l => l.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
    expect(BRAIN_LESSONS.flatMap(l => l.challenges)).toHaveLength(120);
  });
  it.each(BRAIN_LESSONS.map(l => [l.title, l] as const))('%s: ids, levels and text', (_t, l) => {
    expect(l.challenges).toHaveLength(SCREENS[l.n]);
    l.challenges.forEach((c, i) => {
      expect(c.id).toBe(`w2.u2.l${String(l.n).padStart(2, '0')}.s${String(i + 1).padStart(2, '0')}`);
      expect(c.question.length).toBeGreaterThan(3);
      expect(c.explanation.text.length).toBeGreaterThan(10);
      if (i) expect(c.brain.level).toBeGreaterThanOrEqual(l.challenges[i - 1].brain.level);
    });
    expect(new Set(l.challenges.map(c => c.brain.level)).size).toBe(3);
  });
});
