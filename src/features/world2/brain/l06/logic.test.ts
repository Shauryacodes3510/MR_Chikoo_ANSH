import { describe, expect, it } from 'vitest';
import { applyCap, drawName, GOOD_CARD, NAME_ODDS, QUIZ_PIECES, type OutputShape } from '../engine/settings';
import { emptyState, getBrain, patchBrain, resetBrainLesson } from '../engine/store';
import { ANSWER, asText, buildProblem, CAPS, checkCard, DAMAGED, FACT, NEEDED, readFields, smallestFit, SPLIT, STRIP_FOUR, STRIP_NINE, withMarker, withMiddle, WORDINGS } from './logic';
import lesson from './lesson';

describe('2.6 pieces and caps', () => {
  it('shows a word, a word part and punctuation, and strips of 4 and 9', () => {
    expect(new Set(SPLIT.map(p => p.kind))).toEqual(new Set(['word', 'part', 'mark']));
    expect([STRIP_FOUR.length, STRIP_NINE.length]).toEqual([4, 9]);
  });
  it('4 loses the choices, 12 is the smallest cap that fits, 24 adds nothing', () => {
    expect(applyCap(QUIZ_PIECES, 4)).toEqual({ text: 'What is 6 × 7?', complete: false, used: 4 });
    expect(smallestFit(CAPS)).toBe(12);
    expect(applyCap(QUIZ_PIECES, 24)).toEqual(applyCap(QUIZ_PIECES, 12));
    expect(smallestFit([4])).toBeNull();
  });
});

describe('2.6 temperature', () => {
  it('forced common and rare draws work on both settings', () => {
    for (const w of ['steady', 'varied'] as const) {
      expect(drawName(w, () => 0)).toBe('Star Coders');
      expect(drawName(w, () => 0.99)).toBe('Robo Rockets');
      expect(Object.values(NAME_ODDS[w]).reduce((a, b) => a + b, 0)).toBe(100);
    }
    expect(drawName('steady', () => 0.7)).toBe('Star Coders');
    expect(drawName('varied', () => 0.7)).toBe('Code Tigers');
  });
  it('the locked fact is worked out, whatever the wording', () => {
    expect(ANSWER).toBe(String(FACT.a * FACT.b));
    expect(ANSWER).toBe('42');
    expect(new Set(WORDINGS).size).toBe(3);
  });
});

describe('2.6 shapes', () => {
  it.each(['paragraph', 'list', 'table', 'json'] as OutputShape[])('%s carries the same facts', shape => {
    const text = asText(GOOD_CARD, shape);
    for (const fact of [GOOD_CARD.question, ...GOOD_CARD.options]) expect(text).toContain(fact);
    expect(readFields(text)).toEqual(shape === 'json' ? [...NEEDED] : []);
    if (shape === 'json') expect(JSON.parse(text)).toEqual(GOOD_CARD);
    else expect(text).toMatch(/right answer(:| is| \|) 42/i);
  });
});

describe('2.6 quiz card rescue', () => {
  it('needs all three fields and three different choices with the answer', () => {
    expect(buildProblem({ question: DAMAGED.question, options: GOOD_CARD.options })).toBe('fields');
    expect(buildProblem(DAMAGED)).toBe('options');
    expect(buildProblem(withMiddle(DAMAGED, '36'))).toBe('duplicate');
    expect(buildProblem(withMiddle(DAMAGED, '54'))).toBe('noAnswer');
    expect(buildProblem(withMiddle(DAMAGED, ANSWER))).toBeNull();
  });
  it('catches a marker outside the list, then a wrong key, then passes', () => {
    const card = withMiddle(DAMAGED, ANSWER);
    expect(checkCard(card)).toEqual(['index']);
    expect(checkCard(withMarker(card, 0))).toEqual(['wrongKey']);
    expect(checkCard(withMarker(card, 2))).toEqual(['wrongKey']);
    expect(checkCard(withMarker(card, 1))).toEqual([]);
    expect(withMarker(card, 1)).toEqual(GOOD_CARD);
  });
  it('saves the card and settings, and a reset clears only those', () => {
    patchBrain({ model: 'smart', quiz: GOOD_CARD, settings: { cap: 12, wording: 'steady', shape: 'json' } });
    expect(getBrain().quiz).toEqual(GOOD_CARD);
    resetBrainLesson(6);
    expect(getBrain()).toMatchObject({ quiz: emptyState().quiz, settings: null, model: 'smart' });
  });
  it('has 11 screens', () => expect(lesson.challenges).toHaveLength(11));
});
