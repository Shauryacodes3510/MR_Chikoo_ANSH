import { QUESTION_BANK, SECTION_EMOJI } from '../data/questionBank';
import type { Question } from '../typesLandingTest';

const SEEN_KEY = 'chikoo_test_seen_ids_v2';
const SECTION_COUNT = 15;

const PRAISE = [
  'You are thinking like an AI explorer!',
  'Smart move, that is exactly right!',
  'Sharp brain! You got it.',
  'Yes! You really understand this.',
  'Great thinking, keep going!',
  'Boom! That is the right idea.',
  'You are on fire today!',
  'Nailed it, explorer!',
];

function shuffle<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pickRandom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function readSeenIds(): Set<number> {
  try {
    const raw = window.localStorage.getItem(SEEN_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed.filter((n) => typeof n === 'number') : []);
  } catch {
    return new Set();
  }
}

/**
 * Builds one test: exactly 1 random question from each of the 15 sections
 * (sections stay in order, so the test flows from AI basics to responsible AI).
 * Options are shuffled every time. Questions seen in earlier attempts on this
 * device are skipped until a section has shown all of its questions.
 */
export function buildTest(): Question[] {
  const seen = readSeenIds();
  const test: Question[] = [];

  for (let section = 1; section <= SECTION_COUNT; section++) {
    const pool = QUESTION_BANK.filter((q) => q.section === section);
    const fresh = pool.filter((q) => !seen.has(q.id));
    const chosen = pickRandom(fresh.length > 0 ? fresh : pool);

    const options = shuffle([chosen.correct, ...chosen.distractors]);
    test.push({
      id: chosen.id,
      category: chosen.category,
      categoryEmoji: SECTION_EMOJI[section - 1],
      question: chosen.question,
      options,
      correctIndex: options.indexOf(chosen.correct),
      explanation: chosen.explanation,
      chikuRemark: pickRandom(PRAISE),
      hint: chosen.hint,
      difficulty: chosen.difficulty,
    });
  }
  return test;
}

/** Remember the questions shown, so the next attempt picks different ones. */
export function rememberTest(test: Question[]): void {
  try {
    const seen = readSeenIds();
    const shownIds = new Set(test.map((q) => q.id));
    // Once every question of a section has been shown, start that section fresh.
    for (let section = 1; section <= SECTION_COUNT; section++) {
      const ids = QUESTION_BANK.filter((q) => q.section === section).map((q) => q.id);
      const all = ids.every((id) => seen.has(id) || shownIds.has(id));
      if (all) ids.forEach((id) => seen.delete(id));
    }
    test.forEach((q) => seen.add(q.id));
    window.localStorage.setItem(SEEN_KEY, JSON.stringify([...seen]));
  } catch {
    /* storage unavailable (private mode) — repeats are fine then */
  }
}
