import { describe, it, expect } from 'vitest';
import { QUESTION_BANK } from '../../data/questionBank';
import { buildTest } from '../buildTest';

describe('questionBank & buildTest', () => {
  it('contains 75 questions: 15 topics with 5 questions each', () => {
    expect(QUESTION_BANK).toHaveLength(75);
    for (let s = 1; s <= 15; s++) {
      const pool = QUESTION_BANK.filter((q) => q.section === s);
      expect(pool).toHaveLength(5);
      for (const q of pool) {
        const opts = new Set([q.correct, ...q.distractors]);
        expect(opts.size).toBe(4);
      }
    }
  });

  it('builds a 15-question test with 1 question per topic and valid correctIndex', () => {
    const test = buildTest();
    expect(test).toHaveLength(15);
    test.forEach((q, idx) => {
      const bankItem = QUESTION_BANK.find((b) => b.id === q.id);
      expect(bankItem).toBeDefined();
      expect(bankItem!.section).toBe(idx + 1);
      expect(q.options).toHaveLength(4);
      expect(q.options[q.correctIndex]).toBe(bankItem!.correct);
    });
  });

  it('uniformly randomizes question selection (5 per topic) and option positions (4 slots)', () => {
    const seenTopic1Ids = new Set<number>();
    const seenCorrectSlots = new Set<number>();
    for (let i = 0; i < 120; i++) {
      const test = buildTest();
      seenTopic1Ids.add(test[0].id);
      seenCorrectSlots.add(test[0].correctIndex);
    }
    expect(seenTopic1Ids.size).toBe(5);
    expect(seenCorrectSlots.size).toBe(4);
  });
});
