// Random question selection for arena matches (AI race + friend duel).
//
// * Fisher-Yates shuffles (crypto-random when available), no Math.random sort bias.
// * No duplicate question inside a match (deduped by id, then by question text).
// * Questions from the kid's last few matches are avoided when the pool is big enough
//   (a small list of recent ids in localStorage, per mode).
// * Every question's answer options are shuffled; the correct answer is still found by its
//   TEXT (`option === correctAnswer`), never by position. Consecutive questions avoid having
//   the correct answer in the same slot when possible, so it visibly moves around.
//
// In the friend duel only the host calls pickQuestions; the picked list (with the final option
// order) travels to the guest in the 'start' message, so both players see the identical order.

import type { ArenaQuestion } from '../types/arena.types';

const RECENT_PREFIX = 'chikoo_arena_recent_q_';
const RECENT_MAX = 150;

function randInt(maxExclusive: number): number {
  try {
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    return buf[0] % maxExclusive;
  } catch {
    return Math.floor(Math.random() * maxExclusive);
  }
}

export function shuffleList<T>(list: readonly T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = randInt(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const keyOf = (q: ArenaQuestion) => (q.id ? `id:${q.id}` : `q:${q.question.trim().toLowerCase()}`);

function readRecent(mode: string): string[] {
  try {
    const raw = localStorage.getItem(RECENT_PREFIX + mode);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list.filter(x => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

/** Remember these questions as "recently played" for `mode` (both duel players call this). */
export function rememberQuestions(mode: string, questions: ArenaQuestion[]) {
  try {
    const keys = questions.map(keyOf);
    const next = [...readRecent(mode).filter(k => !keys.includes(k)), ...keys].slice(-RECENT_MAX);
    localStorage.setItem(RECENT_PREFIX + mode, JSON.stringify(next));
  } catch {
    /* ignore */
  }
}

/** Valid, de-duplicated questions (unique options that include the correct answer). */
function cleanPool(pool: ArenaQuestion[]): ArenaQuestion[] {
  const seenIds = new Set<string>();
  const seenText = new Set<string>();
  const out: ArenaQuestion[] = [];
  for (const q of pool) {
    if (!q || !q.question || !Array.isArray(q.options)) continue;
    const text = q.question.trim().toLowerCase();
    if ((q.id && seenIds.has(q.id)) || seenText.has(text)) continue;
    const options = Array.from(new Set(q.options.filter(o => typeof o === 'string' && o.trim())));
    if (!options.includes(q.correctAnswer) || options.length < 2) continue;
    if (q.id) seenIds.add(q.id);
    seenText.add(text);
    out.push({ ...q, options });
  }
  return out;
}

/**
 * Picks `count` different questions at random (fewer if the pool is smaller), preferring ones
 * not played recently in `mode`, and shuffles each question's options.
 */
export function pickQuestions(pool: ArenaQuestion[], count: number, mode: string): ArenaQuestion[] {
  const clean = cleanPool(pool);
  const recent = readRecent(mode);
  const recency = new Map(recent.map((k, i) => [k, i + 1])); // higher = more recent
  // Fresh questions first (random order), then the least recently played ones.
  const ordered = shuffleList(clean).sort((a, b) => (recency.get(keyOf(a)) || 0) - (recency.get(keyOf(b)) || 0));
  const chosen = shuffleList(ordered.slice(0, Math.max(0, Math.min(count, ordered.length))));

  let lastCorrectSlot = -1;
  const result = chosen.map(q => {
    let options = shuffleList(q.options);
    // Try a few times so the correct answer doesn't sit in the same slot twice in a row.
    for (let tries = 0; tries < 4 && options.indexOf(q.correctAnswer) === lastCorrectSlot; tries++) {
      options = shuffleList(q.options);
    }
    lastCorrectSlot = options.indexOf(q.correctAnswer);
    return { ...q, options };
  });
  rememberQuestions(mode, result);
  return result;
}
