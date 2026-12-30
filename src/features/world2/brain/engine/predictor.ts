/** Tiny word counter: prefix -> ending -> count. It counts words. It is not an LLM. */
export type Rng = () => number;
export type Counts = Record<string, number>;
/** The examples it was trained on travel with the counts, so stale predictions can be refused. */
export interface TrainedModel { prefix: string; counts: Counts; total: number; examples: string[] }

export const PREFIX = 'i love';
export const MAX_EXAMPLES = 30;
export const STARTER_EXAMPLES = ['I love cricket', 'I love cricket', 'I love cricket', 'I love pizza'];

export const normalise = (s: string): string =>
  s.toLowerCase().replace(/[^\p{L}\p{N}\p{M}\s]/gu, ' ').replace(/\s+/g, ' ').trim();

/** The one word after "I love", or why the line can't be used. Blank lines are ignored. */
export function readExample(line: string): { ending: string } | { error: string } | null {
  const t = normalise(line);
  if (!t) return null;
  if (!t.startsWith(`${PREFIX} `)) return { error: 'Start with “I love”.' };
  const words = t.slice(PREFIX.length + 1).split(' ');
  if (words.length !== 1) return { error: 'Use just one word after “I love”.' };
  return { ending: words[0] };
}

/** Turns a typed ending ("Pizza!") into an example, or says what is wrong. */
export function makeExample(ending: string): { line: string } | { error: string } {
  const e = normalise(ending);
  if (!e) return { error: 'Type one word first.' };
  if (e.includes(' ')) return { error: 'Use just one word.' };
  return { line: `I love ${e}` };
}

export const endingsOf = (examples: string[]): string[] =>
  examples.flatMap(l => { const r = readExample(l); return r && 'ending' in r ? [r.ending] : []; });

export function countEndings(examples: string[]): Counts {
  const c: Counts = {};
  for (const e of endingsOf(examples)) c[e] = (Object.hasOwn(c, e) ? c[e] : 0) + 1;
  return c;
}

export function canTrain(examples: string[]): string | null {
  if (examples.length > MAX_EXAMPLES) return `Keep ${MAX_EXAMPLES} examples or fewer.`;
  if (Object.keys(countEndings(examples)).length < 2) return 'Use at least two different endings.';
  return null;
}

export function train(examples: string[]): TrainedModel {
  const counts = countEndings(examples);
  return { prefix: PREFIX, counts, total: Object.values(counts).reduce((a, b) => a + b, 0), examples: [...examples] };
}

/** True when the examples changed after training. Predicting must wait for a retrain. */
export const isStale = (m: TrainedModel | null, examples: string[]): boolean =>
  !m || m.examples.length !== examples.length || m.examples.some((e, i) => e !== examples[i]);

export const chance = (m: TrainedModel, ending: string): number => (m.total ? (m.counts[ending] ?? 0) / m.total : 0);

/** Draws one ending with chance = count / total. `null` = unseen pattern or untrained. */
export function predict(m: TrainedModel | null, prompt: string, rng: Rng = Math.random): string | null {
  if (!m || !m.total || normalise(prompt) !== m.prefix) return null;
  return drawWeighted(m.counts, rng);
}

export function drawWeighted(weights: Counts, rng: Rng = Math.random): string {
  const entries = Object.entries(weights).filter(([, n]) => n > 0);
  let left = rng() * entries.reduce((a, [, n]) => a + n, 0);
  for (const [k, n] of entries) { left -= n; if (left < 0) return k; }
  return entries[entries.length - 1][0];
}

/** Strictly ahead of every other ending. A tie is not a lead. */
export function leads(counts: Counts, ending: string): boolean {
  const mine = counts[ending] ?? 0;
  return mine > 0 && Object.entries(counts).every(([k, n]) => k === ending || n < mine);
}

/** Lesson 2.2 S9: a copy where pizza does not lead yet. The learner's own data is never touched. */
export function pizzaMission(own: string[]): string[] {
  const copy = [...own];
  const c = countEndings(copy);
  if (!leads(c, 'pizza')) return copy;
  const rival = Object.keys(c).filter(k => k !== 'pizza').sort((a, b) => c[b] - c[a])[0] ?? 'cricket';
  const need = c.pizza - (c[rival] ?? 0);
  // At the cap, take pizza cards out to make room.
  for (let i = 0; i < need; i++) {
    if (countEndings(copy).pizza <= (countEndings(copy)[rival] ?? 0)) break;
    if (copy.length >= MAX_EXAMPLES) copy.splice(copy.findIndex(l => endingsOf([l])[0] === 'pizza'), 1);
    if (countEndings(copy).pizza > (countEndings(copy)[rival] ?? 0)) copy.push(`I love ${rival}`);
  }
  return copy;
}
