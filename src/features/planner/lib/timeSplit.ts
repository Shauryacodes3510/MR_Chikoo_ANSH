import type { GoalType } from '../plannerTypes';
import { examOf } from './exams';

/** Daily time in minutes. The server and the database have the same limits. */
export const MIN_MINUTES = 5;
export const MAX_MINUTES = 600;
const UNIT = 5;

/** How much of the day a dream usually needs next to the others. */
function weight(type: GoalType, title: string): number {
  if (examOf(type, title)) return 5;
  if (type === 'studies') return 3;
  return type === 'startup' || type === 'content' || type === 'career' || type === 'stage' || type === 'custom' ? 2 : 1;
}

/** Shares minutes by weight in blocks of 5. Everyone gets at least one block, and the sum is always the total. */
function share(total: number, weights: number[]): number[] {
  const units = Math.max(weights.length, Math.round(total / UNIT));
  const sum = weights.reduce((a, b) => a + b, 0);
  const exact = weights.map((w) => (units * w) / sum);
  const out = exact.map((x) => Math.max(1, Math.floor(x)));
  let left = units - out.reduce((a, b) => a + b, 0);
  for (; left > 0; left--) {
    const i = exact.reduce((best, x, k) => (x - out[k] > exact[best] - out[best] ? k : best), 0);
    out[i] += 1;
  }
  for (; left < 0; left++) out[out.indexOf(Math.max(...out))] -= 1;
  return out.map((u) => u * UNIT);
}

/** The suggested split of a day between dreams. */
export const splitTime = (total: number, dreams: { type: GoalType; title: string }[]): number[] =>
  (dreams.length ? share(total, dreams.map((d) => weight(d.type, d.title))) : []);

/** The same split for a new total: each dream keeps its part of the day. */
export const scaleTime = (total: number, parts: number[]): number[] => (parts.length ? share(total, parts) : []);

/** The most one dream can get while the total stays and the others keep at least 5 minutes. Fixed ones keep all their time. */
export function mostFor(parts: number[], i: number, fixed: boolean[] = []): number {
  return parts.reduce((left, p, k) => (k === i ? left : left - (fixed[k] ? p : MIN_MINUTES)), parts.reduce((a, b) => a + b, 0));
}

/** One dream gets this much. The others share what is left, so the total never changes. */
export function setPart(parts: number[], i: number, minutes: number, fixed: boolean[] = []): number[] {
  const others = parts.map((_, k) => k).filter((k) => k !== i && !fixed[k]);
  if (!others.length) return parts;
  const mine = Math.min(mostFor(parts, i, fixed), Math.max(MIN_MINUTES, minutes));
  const rest = share(parts[i] - mine + others.reduce((sum, k) => sum + parts[k], 0), others.map((k) => parts[k]));
  return parts.map((p, k) => (k === i ? mine : fixed[k] ? p : rest[others.indexOf(k)]));
}

/** One tap on - or +: always 5 minutes, so every time can be reached. */
export function stepTime(minutes: number, up: boolean): number {
  return Math.min(MAX_MINUTES, Math.max(MIN_MINUTES, minutes + (up ? UNIT : -UNIT)));
}
