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
    const byId = [...out.options].sort((a: any, b: any) => a.id.localeCompare(b.id));
    expect(byId).toEqual([
      { id: 'opt_0', text: 'A', isCorrect: false },
      { id: 'opt_1', text: 'B', isCorrect: true },
    ]);
  });
});

describe('normalizeChallengeShape: choice options are shuffled', () => {
  const mcq = {
    type: 'c1_multiple_choice',
    question: 'Q',
    options: ['Right', 'Wrong 1', 'Wrong 2', 'Wrong 3'],
    correctAnswer: 'Right',
  };

  it('keeps the same options and the answer', () => {
    const out = normalizeChallengeShape(mcq);
    expect([...out.options].sort()).toEqual([...mcq.options].sort());
    expect(out.correctAnswer).toBe('Right');
    expect(mcq.options[0]).toBe('Right'); // input not mutated
  });

  it('puts the answer in every position over many sessions', () => {
    const positions = new Set<number>();
    for (let i = 0; i < 200; i++) positions.add(normalizeChallengeShape(mcq).options.indexOf('Right'));
    expect(positions).toEqual(new Set([0, 1, 2, 3]));
  });

  it('shuffles fill-in-blank and c16 too, keeping c16 isCorrect flags with their text', () => {
    const fib = normalizeChallengeShape({ ...mcq, type: 'c2_fill_in_blank' });
    expect([...fib.options].sort()).toEqual([...mcq.options].sort());
    const c16 = normalizeChallengeShape({ type: 'c16_eliminate_wrong', options: ['A', 'B', 'C'], correctAnswer: 'C' });
    expect(c16.options.find((o: any) => o.text === 'C').isCorrect).toBe(true);
    expect(c16.options.filter((o: any) => o.isCorrect)).toHaveLength(1);
  });

  it('leaves other types alone', () => {
    const tf = { type: 'c9_true_false', options: ['true', 'false'], correctAnswer: 'true' };
    expect(normalizeChallengeShape(tf)).toBe(tf);
  });
});

describe('normalizeChallengeShape: c5_bucket_sort', () => {
  const grade = (c: any, ass: Record<string, string>) => c.items.every((it: any) => ass[it.id] === it.correct_bucket);

  it('accepts string buckets and items with correctBucket = label', () => {
    const out = normalizeChallengeShape({
      type: 'c5_bucket_sort',
      buckets: ['RAG', 'Fine-tuning'],
      items: [{ text: 'Retrieve a policy', correctBucket: 'RAG' }, { text: 'Train further', correctBucket: 'Fine-tuning' }],
    });
    expect(out.buckets).toEqual([{ id: 'RAG', label: 'RAG' }, { id: 'Fine-tuning', label: 'Fine-tuning' }]);
    expect(out.items.map((i: any) => i.id)).toEqual(['item_0', 'item_1']);
    expect(grade(out, { item_0: 'RAG', item_1: 'Fine-tuning' })).toBe(true);
    expect(grade(out, { item_0: 'Fine-tuning', item_1: 'Fine-tuning' })).toBe(false);
  });

  it('accepts object buckets and items with correctBucket = bucket id', () => {
    const out = normalizeChallengeShape({
      type: 'c5_bucket_sort',
      buckets: [{ id: 'text', label: 'Text' }, { id: 'image', label: 'Image' }],
      items: [{ id: 'a', text: 'Write a poem', correctBucket: 'text' }, { id: 'b', text: 'Draw a cat', correctBucket: 'Image' }],
    });
    expect(grade(out, { a: 'text', b: 'image' })).toBe(true);
  });

  it('keeps the existing correct_bucket shape working', () => {
    const out = normalizeChallengeShape({
      type: 'c5_bucket_sort',
      buckets: [{ id: 'x', label: 'X' }],
      items: [{ id: 'i1', text: 'One', correct_bucket: 'x' }],
    });
    expect(grade(out, { i1: 'x' })).toBe(true);
  });
});

describe('normalizeChallengeShape: c3_sentence_builder from options + correctAnswer', () => {
  it('derives chips from the sentence and extra options', () => {
    const out = normalizeChallengeShape({
      type: 'c3_sentence_builder',
      options: ['A', 'vector', 'is', 'a', 'list', 'of', 'numbers', 'letters'],
      correctAnswer: 'A vector is a list of numbers',
    });
    expect(out.targetSentence).toBe('A vector is a list of numbers');
    expect(out.chipsCorrect).toEqual(['A', 'vector', 'is', 'a', 'list', 'of', 'numbers']);
    expect(out.chipsDistractor).toEqual(['letters']);
  });

  it('leaves authored chips alone', () => {
    const c = { type: 'c3_sentence_builder', targetSentence: 'x y', chipsCorrect: ['x', 'y'], chipsDistractor: [] };
    expect(normalizeChallengeShape(c)).toBe(c);
  });
});
