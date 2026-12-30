import { drawWeighted, type Counts, type Rng } from '../engine/predictor';
import { MODELS, type ModelId } from '../engine/models';

/** Word Race: sample chances for the last word, before and after one clue is swapped. */
export const WORDS = [
  { id: 'bat', emoji: '🏏' },
  { id: 'racket', emoji: '🎾' },
  { id: 'umbrella', emoji: '☂️' },
];
export const BATTER_ODDS: Counts = { bat: 85, racket: 10, umbrella: 5 };
export const TENNIS_ODDS: Counts = { bat: 8, racket: 90, umbrella: 2 };

/** One draw. `at` (0 to 100) is where the marker stops on the strip, so the marker and the word always agree. */
export interface Draw { at: number; word: string }
export function drawCard(odds: Counts, rng: Rng = Math.random): Draw {
  const r = Math.min(Math.max(rng(), 0), 0.999999);
  return { at: r * 100, word: drawWeighted(odds, () => r) };
}

/** Change in percentage points for each word. */
export const gains = (before: Counts, after: Counts): Counts =>
  Object.fromEntries(Object.keys(after).map(k => [k, after[k] - (before[k] ?? 0)]));
export const topGain = (before: Counts, after: Counts): string =>
  Object.entries(gains(before, after)).sort((a, b) => b[1] - a[1])[0][0];

/** S4: sample chances for each next piece. The likeliest one is added each time. */
export const STEPS: Counts[] = [
  { India: 72, Australia: 18, Rohan: 10 },
  { won: 81, played: 14, sang: 5 },
  { the: 88, a: 9, blue: 3 },
  { '2011': 76, first: 15, big: 9 },
  { Cricket: 84, Football: 11, Rain: 5 },
  { World: 90, Bat: 7, Lunch: 3 },
  { Cup: 95, Map: 4, Shoe: 1 },
];
export const likeliest = (odds: Counts): string => Object.entries(odds).sort((a, b) => b[1] - a[1])[0][0];
export const PIECES = STEPS.map(likeliest);

/** S9 and S10: does a model meet the brief? */
export interface Brief { steps: boolean; budget: number }
export const EXPLAIN_BRIEF: Brief = { steps: true, budget: 2 };
export const givesSteps = (m: ModelId): boolean => m !== 'flash';
export const fitsBrief = (m: ModelId, b: Brief): boolean => MODELS[m].credits <= b.budget && (!b.steps || givesSteps(m));
/** The cheapest model that meets the brief. */
export const cheapestFor = (b: Brief): ModelId | null =>
  (Object.keys(MODELS) as ModelId[]).filter(m => fitsBrief(m, b)).sort((a, b2) => MODELS[a].credits - MODELS[b2].credits)[0] ?? null;
