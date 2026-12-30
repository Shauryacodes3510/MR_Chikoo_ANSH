import {
  chance, countEndings, endingsOf, isStale, leads, makeExample, MAX_EXAMPLES, predict, PREFIX, train,
  type Counts, type Rng, type TrainedModel,
} from '../engine/predictor';

/* ---------- editing the dataset ---------- */

export type Edit = { examples: string[] } | { error: string };
export function addEnding(examples: string[], word: string): Edit {
  const made = makeExample(word);
  if ('error' in made) return made;
  if (examples.length >= MAX_EXAMPLES) return { error: `${MAX_EXAMPLES} cards is the most. Take one out first.` };
  return { examples: [...examples, made.line] };
}
export const removeAt = (examples: string[], i: number): string[] => examples.filter((_, k) => k !== i);
export const endingOf = (line: string): string => endingsOf([line])[0] ?? '';

/** The ending with the most cards, leaving one out. Used to suggest which card to take out at the cap. */
export const biggest = (counts: Counts, except?: string): string | null =>
  Object.entries(counts).filter(([k]) => k !== except).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

/* ---------- training card by card ---------- */

export interface TrainStep { counts: Counts; total: number; chances: Counts }
/** What the drum holds after the first `n` cards were dropped in. */
export function trainStep(examples: string[], n: number): TrainStep {
  const m = train(examples.slice(0, n));
  return { counts: m.counts, total: m.total, chances: Object.fromEntries(Object.keys(m.counts).map(k => [k, chance(m, k) * 100])) };
}

/* ---------- drawing a ticket ---------- */

/** `source` is the example card this ticket came from. */
export interface Ticket { word: string; source: number }
export const sourceCards = (examples: string[], word: string): number[] =>
  examples.flatMap((l, i) => (endingOf(l) === word ? [i] : []));

/** Draws one ticket with chance = count / total. `null` when the examples changed since training. */
export function drawTicket(m: TrainedModel | null, examples: string[], rng: Rng = Math.random): Ticket | null {
  if (!m || isStale(m, examples)) return null;
  const r = Math.min(Math.max(rng(), 0), 0.999999);
  const word = predict(m, PREFIX, () => r);
  if (word === null) return null;
  let left = Math.floor(r * m.total);
  for (const [k, n] of Object.entries(m.counts)) { if (k === word) break; left -= n; }
  const cards = sourceCards(m.examples, word);
  return { word, source: cards[Math.min(Math.max(left, 0), cards.length - 1)] };
}

/* ---------- Pizza Takeover ---------- */

export type PizzaResult = 'win' | 'tie' | 'behind' | 'same' | 'stale';
/** Only a retrained strict lead on a changed copy wins. A drawn word is never part of this check. */
export function checkPizza(start: string[], now: string[], m: TrainedModel | null): PizzaResult {
  if (!m || isStale(m, now)) return 'stale';
  if (!isStale(train(start), now)) return 'same';
  if (leads(m.counts, 'pizza')) return 'win';
  const pizza = m.counts.pizza ?? 0;
  const rival = biggest(m.counts, 'pizza');
  return pizza > 0 && rival !== null && m.counts[rival] === pizza ? 'tie' : 'behind';
}

export interface Mission { own: string[]; start: string[]; now: string[]; trained: TrainedModel | null; won: boolean }
export const signature = (examples: string[]): string => examples.join('\n');
/** How many rival cards were added so the mission does not start already won. */
export const rivalsAdded = (own: string[], start: string[]): number => {
  const a = countEndings(own), b = countEndings(start);
  return Object.keys(b).filter(k => k !== 'pizza').reduce((s, k) => s + Math.max(0, b[k] - (a[k] ?? 0)), 0);
};

/** The biggest `max` chances, largest first. `always` keeps its place even when it is small. */
export function topChances(chances: Counts, always?: string, max = 4): Counts {
  const all = Object.entries(chances).sort((a, b) => b[1] - a[1]);
  const top = all.slice(0, max);
  const kept = all.find(([k]) => k === always);
  if (kept && !top.includes(kept)) top[max - 1] = kept;
  return Object.fromEntries(top);
}
