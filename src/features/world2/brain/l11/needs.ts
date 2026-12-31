import type { BossRole, BossRule, BossShape, OutputId, SourceId, Track, TrackId } from '../engine/boss';
import type { TileItem } from '../kit';

/** What each product needs, in a few words. States the need, never the option to tap. */
export interface Needs { short: string; job: [string, string]; output: string; role: string; rule: string; wording: string; shape: string; source: string }
export const NEEDS: Record<TrackId, Needs> = {
  study: { short: 'Homework help', job: ['👣', 'Shows steps'], output: 'It should feel like chatting', role: 'It teaches homework', rule: 'Kids should think first', wording: 'The same clear words', shape: 'A clue, then the reason', source: 'It explains gravity' },
  interview: { short: 'Practise answers', job: ['✅', 'Checks its answer'], output: 'Students practise on a card', role: 'It trains you to answer', rule: 'Ask, then give feedback', wording: 'Fresh words each time', shape: 'It asks, then gives feedback', source: 'It asks about the bus time' },
  quiz: { short: 'Exam practice', job: ['👣', 'Shows steps'], output: 'Tap one of 3 answers', role: 'It runs a class quiz', rule: 'No peeking at the answer', wording: 'The same words for all', shape: 'A computer must read it', source: 'It knows the exam date' },
  document: { short: 'Quick facts', job: ['⚡', 'Short answer'], output: 'Parents want one fact', role: 'It finds facts in papers', rule: 'Parents are in a hurry', wording: 'The same words each time', shape: 'Very short, with proof', source: 'It knows about packed lunch' },
  diary: { short: 'My own plans', job: ['⚡', 'Short answer'], output: 'You want one fact', role: 'It finds facts in notes', rule: 'You are in a hurry', wording: 'The same words each time', shape: 'Very short, with proof', source: 'It knows your plans' },
};
export const budgetText = (t: Track) => (t.budget === 1 ? 'Only 1 coin' : `${t.budget} coins or less`);

type Names<T extends string> = Record<T, { emoji: string; label: string; sub?: string }>;
export const ROLES: Names<BossRole> = { quizHost: { emoji: '🎙️', label: 'Quiz host' }, tutor: { emoji: '✏️', label: 'Tutor' }, librarian: { emoji: '📚', label: 'Librarian' }, coach: { emoji: '📣', label: 'Coach' } };
export const RULES: Names<BossRule> = { oneLine: { emoji: '📏', label: 'One line only' }, hintFirst: { emoji: '💡', label: 'Hint first' }, afterPick: { emoji: '🤫', label: 'Explain after a tap' }, oneQuestion: { emoji: '❓', label: 'One question at a time' } };
export const OUTPUTS: Names<OutputId> = { quizCard: { emoji: '🧩', label: 'Quiz card' }, bubble: { emoji: '💬', label: 'Chat bubble' }, factLine: { emoji: '📌', label: 'One fact' }, practiceCard: { emoji: '🎤', label: 'Practice card' } };
export const SHAPES: Names<BossShape> = { qa: { emoji: '❓', label: 'Question, feedback' }, json: { emoji: '🤖', label: 'JSON data' }, line: { emoji: '📏', label: 'One line' }, steps: { emoji: '👣', label: 'Hint, then steps' } };
export const SOURCES: Names<SourceId> = { timetable: { emoji: '🗓️', label: 'Exam timetable' }, science: { emoji: '🔭', label: 'Science notes' }, diary: { emoji: '📔', label: 'My diary' }, picnic: { emoji: '🧺', label: 'Picnic paper' } };
export const LANGS = { english: { emoji: '👋', label: 'English', sub: '“Hello!”' }, hinglish: { emoji: '🙏', label: 'Hinglish', sub: '“Namaste!”' } };
export const tilesOf = <T extends string>(names: Names<T>): TileItem[] => (Object.keys(names) as T[]).map(id => ({ id, ...names[id] }));
