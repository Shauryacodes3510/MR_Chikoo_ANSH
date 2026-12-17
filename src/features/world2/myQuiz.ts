/**
 * The kid's own quiz question (Lesson 1.6 "Make It Alive"). Written on the JSON screen,
 * then shown inside every later screen's live page and in the final playable Quiz App.
 */
export interface MyQuiz {
  question: string;
  answer: string;
  wrong: string;
}

const KEY = 'w2_my_quiz_v1';

export const DEFAULT_QUIZ: MyQuiz = { question: 'What animal is Chikoo? 🦦', answer: 'Otter', wrong: 'Cat' };

export function saveMyQuiz(q: MyQuiz) {
  try { localStorage.setItem(KEY, JSON.stringify(q)); } catch { /* private mode */ }
}

export function loadMyQuiz(): MyQuiz {
  try {
    const q = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (q && typeof q.question === 'string' && typeof q.answer === 'string' && typeof q.wrong === 'string') return q;
  } catch { /* ignore */ }
  return DEFAULT_QUIZ;
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Fills %MYQ% / %MYA% / %MYW% in a live page with the kid's saved question. */
export function fillMyQuiz(html: string): string {
  if (!html.includes('%MY')) return html;
  const q = loadMyQuiz();
  return html.replace(/%MYQ%/g, esc(q.question)).replace(/%MYA%/g, esc(q.answer)).replace(/%MYW%/g, esc(q.wrong));
}
