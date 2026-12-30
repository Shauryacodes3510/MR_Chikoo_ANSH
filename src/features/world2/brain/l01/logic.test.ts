import { beforeEach, describe, expect, it } from 'vitest';
import { emptyState, getBrain, patchBrain, resetBrainLesson } from '../engine/store';
import { BATTER_ODDS, cheapestFor, drawCard, EXPLAIN_BRIEF, fitsBrief, gains, PIECES, STEPS, TENNIS_ODDS, topGain } from './logic';
import lesson from './lesson';

const sum = (o: Record<string, number>) => Object.values(o).reduce((a, b) => a + b, 0);

describe('2.1 Word Race', () => {
  it('can draw the common and the rare word, and the marker sits on that word', () => {
    expect(drawCard(BATTER_ODDS, () => 0)).toEqual({ at: 0, word: 'bat' });
    expect(drawCard(BATTER_ODDS, () => 0.849).word).toBe('bat');
    expect(drawCard(BATTER_ODDS, () => 0.9).word).toBe('racket');
    const rare = drawCard(BATTER_ODDS, () => 0.99);
    expect(rare.word).toBe('umbrella');
    expect(rare.at).toBeGreaterThan(95);
    expect(drawCard(BATTER_ODDS, () => 1).word).toBe('umbrella');
  });
  it('racket gains 80 points after the clue swap', () => {
    expect(gains(BATTER_ODDS, TENNIS_ODDS)).toEqual({ bat: -77, racket: 80, umbrella: -3 });
    expect(topGain(BATTER_ODDS, TENNIS_ODDS)).toBe('racket');
  });
  it('every set of chances adds up to 100', () => {
    for (const o of [BATTER_ODDS, TENNIS_ODDS, ...STEPS]) expect(sum(o)).toBe(100);
  });
  it('the piece loop makes the cricket sentence', () => {
    expect(PIECES).toEqual(['India', 'won', 'the', '2011', 'Cricket', 'World', 'Cup']);
  });
});

describe('2.1 briefs', () => {
  beforeEach(() => resetBrainLesson(1));
  it('Flash is the cheapest for short replies, only Smart meets the maths brief', () => {
    expect(cheapestFor({ steps: false, budget: Infinity })).toBe('flash');
    expect(cheapestFor(EXPLAIN_BRIEF)).toBe('smart');
    expect(fitsBrief('flash', EXPLAIN_BRIEF)).toBe(false);
    expect(fitsBrief('deep', EXPLAIN_BRIEF)).toBe(false);
  });
  it('the saved model can be read back and reset', () => {
    patchBrain({ model: 'smart' });
    expect(getBrain().model).toBe('smart');
    resetBrainLesson(1);
    expect(getBrain().model).toBe(emptyState().model);
  });
  it('has 11 screens', () => expect(lesson.challenges).toHaveLength(11));
});
