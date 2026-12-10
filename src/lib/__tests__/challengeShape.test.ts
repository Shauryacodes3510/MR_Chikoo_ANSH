import { describe, it, expect } from 'vitest';
import { normalizeChallengeShape } from '../challengeShape';

const timeline = {
  type: 'c6_timeline_sort',
  question: 'Put the feedback loop in order.',
  items: ['Try a decision', 'Observe the result', 'Use feedback', 'Adjust the next attempt'],
  correctOrder: [0, 1, 2, 3],
};

describe('normalizeChallengeShape: c6_timeline_sort', () => {
  it('builds steps from items and maps numeric correctOrder to step ids', () => {
    const out = normalizeChallengeShape(timeline);
    expect(out.steps).toHaveLength(4);
    expect(out.correctOrder).toEqual(['step_0', 'step_1', 'step_2', 'step_3']);
    const byId = Object.fromEntries(out.steps.map((s: any) => [s.id, s.text]));
    expect(out.correctOrder.map((id: string) => byId[id])).toEqual(timeline.items);
  });

  it('does not start already solved', () => {
    for (let i = 0; i < 50; i++) {
      const out = normalizeChallengeShape(timeline);
      expect(out.steps.map((s: any) => s.id)).not.toEqual(out.correctOrder);
    }
  });

  it('grades a correct arrangement as correct (same comparison LessonSession uses)', () => {
    const out = normalizeChallengeShape(timeline);
    const userOrder = [...out.correctOrder];
    const correct = userOrder.length === out.correctOrder.length && userOrder.every((id, idx) => id === out.correctOrder[idx]);
    expect(correct).toBe(true);
  });

  it('handles a non-identity correctOrder', () => {
    const out = normalizeChallengeShape({ ...timeline, items: ['C', 'A', 'B'], correctOrder: [1, 2, 0] });
    const byId = Object.fromEntries(out.steps.map((s: any) => [s.id, s.text]));
    expect(out.correctOrder.map((id: string) => byId[id])).toEqual(['A', 'B', 'C']);
  });

  it('leaves an empty timeline alone', () => {
    const c = { type: 'c6_timeline_sort', items: [] };
    expect(normalizeChallengeShape(c)).toBe(c);
  });
});

describe('normalizeChallengeShape: c16 string options (unchanged behaviour)', () => {
  it('marks the correctAnswer option as the keeper', () => {
    const out = normalizeChallengeShape({ type: 'c16_eliminate_wrong', options: ['A', 'B'], correctAnswer: 'B' });
    expect(out.options).toEqual([
      { id: 'opt_0', text: 'A', isCorrect: false },
      { id: 'opt_1', text: 'B', isCorrect: true },
    ]);
  });
});
