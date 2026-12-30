import { applyCap, checkQuiz, GOOD_CARD, QUIZ_PIECES, type OutputShape, type QuizCard, type QuizProblem, type Wording } from '../engine/settings';

/* ---------- tokens ---------- */

export type PieceKind = 'word' | 'part' | 'mark';
export interface Piece { text: string; kind: PieceKind }
/** Illustrative split. Real models split in their own way. */
export const SPLIT: Piece[] = [
  { text: 'Un', kind: 'part' }, { text: 'happy', kind: 'part' }, { text: 'robots', kind: 'word' },
  { text: 'need', kind: 'word' }, { text: 'naps', kind: 'word' }, { text: '!', kind: 'mark' },
];
export const STRIP_FOUR = ['I', 'like', 'cricket', 'bats'];
export const STRIP_NINE = ['Goal', 'keeper', '’s', 'super', 'fast', 'back', 'fl', 'ip', '!'];

/* ---------- output cap ---------- */

export const CAPS = [4, 12, 24];
export const smallestFit = (caps: number[], pieces: string[] = QUIZ_PIECES): number | null =>
  [...caps].sort((a, b) => a - b).find(c => applyCap(pieces, c).complete) ?? null;

/* ---------- temperature and locked facts ---------- */

export const FACT = { a: 6, b: 7 };
export const factAnswer = (): string => String(FACT.a * FACT.b);
/** The wording may change. The sum and its answer may not. */
export const WORDINGS = ['What is 6 × 7?', 'Six groups of seven make…?', 'Can you work out 6 × 7?'];
export const SETTING_FOR: Record<'labels' | 'names', Wording> = { labels: 'steady', names: 'varied' };

/* ---------- output shapes ---------- */

export const NEEDED = ['question', 'options', 'correctIndex'] as const;
export type Field = (typeof NEEDED)[number];
/** The same card as text. Every shape carries the same facts. */
export function asText(card: QuizCard, shape: OutputShape): string {
  const right = card.options[card.correctIndex];
  if (shape === 'json') return `{\n${Object.entries(card).map(([k, v]) => `  "${k}": ${JSON.stringify(v).replaceAll('","', '", "')}`).join(',\n')}\n}`;
  if (shape === 'list') return [`• ${card.question}`, ...card.options.map(o => `• ${o}`), `• Right answer: ${right}`].join('\n');
  if (shape === 'table') return [`Question | ${card.question}`, `Choices | ${card.options.join(', ')}`, `Right answer | ${right}`].join('\n');
  return `${card.question} You can choose ${card.options[0]}, ${card.options[1]} or ${card.options[2]}. The right answer is ${right}.`;
}
/** What code can find by name in a reply. */
export function readFields(text: string): Field[] {
  try { const o = JSON.parse(text); return NEEDED.filter(f => o !== null && typeof o === 'object' && f in o); } catch { return []; }
}

/* ---------- the damaged card ---------- */

export const ANSWER = factAnswer();
/** What the printer made: the middle choice is gone and the marker points past the last choice. */
export const DAMAGED: QuizCard = { question: GOOD_CARD.question, options: ['36', '', '48'], correctIndex: 3 };
export const withMiddle = (card: QuizCard, value: string): QuizCard => ({ ...card, options: [card.options[0], value, card.options[2]] });
export const withMarker = (card: QuizCard, i: number): QuizCard => ({ ...card, correctIndex: i });
export const checkCard = (card: Partial<QuizCard>): QuizProblem[] => checkQuiz(card, ANSWER);

/** S9 passes with all three fields and three different choices that include the answer. The marker is S10's job. */
export type BuildProblem = 'fields' | 'options' | 'duplicate' | 'noAnswer' | null;
export function buildProblem(card: Partial<QuizCard>): BuildProblem {
  if (NEEDED.some(f => !(f in card))) return 'fields';
  const p = checkCard(card);
  if (p.includes('question')) return 'fields';
  if (p.includes('options')) return 'options';
  if (p.includes('duplicate')) return 'duplicate';
  return card.options!.includes(ANSWER) ? null : 'noAnswer';
}
