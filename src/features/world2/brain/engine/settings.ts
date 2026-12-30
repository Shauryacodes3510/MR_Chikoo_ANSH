import { drawWeighted, type Counts, type Rng } from './predictor';

export type OutputShape = 'paragraph' | 'list' | 'table' | 'json';
export type Wording = 'steady' | 'varied';
export interface OutputSettings { cap: number; wording: Wording; shape: OutputShape }

/** Sample odds for the demo. Real services differ. */
export const NAME_ODDS: Record<Wording, Counts> = {
  steady: { 'Star Coders': 80, 'Code Tigers': 15, 'Robo Rockets': 5 },
  varied: { 'Star Coders': 40, 'Code Tigers': 35, 'Robo Rockets': 25 },
};
export const drawName = (w: Wording, rng: Rng = Math.random): string => drawWeighted(NAME_ODDS[w], rng);

/** A 10-piece prepared reply. Joining all pieces gives the whole quiz. */
export const QUIZ_PIECES = ['What ', 'is ', '6 × 7', '?', ' A) ', '36 ', 'B) ', '42 ', 'C) ', '48'];
/** A cap is a ceiling: it cuts long replies and never makes short ones longer. */
export const applyCap = (p: string[], cap: number): { text: string; complete: boolean; used: number } =>
  ({ text: p.slice(0, cap).join(''), complete: p.length <= cap, used: Math.min(p.length, cap) });

export interface QuizCard { question: string; options: string[]; correctIndex: number }
export const GOOD_CARD: QuizCard = { question: 'What is 6 × 7?', options: ['36', '42', '48'], correctIndex: 1 };
export type QuizProblem = 'question' | 'options' | 'duplicate' | 'index' | 'wrongKey';
/** Checks the shape first, then the known answer. Empty list = ready to play. */
export function checkQuiz(card: Partial<QuizCard>, knownAnswer?: string): QuizProblem[] {
  const out: QuizProblem[] = [];
  if (!card.question?.trim()) out.push('question');
  const o = (card.options ?? []).map(x => x.trim());
  if (o.length !== 3 || o.some(x => !x)) out.push('options');
  else if (new Set(o).size !== 3) out.push('duplicate');
  const i = card.correctIndex;
  if (typeof i !== 'number' || !Number.isInteger(i) || i < 0 || i >= 3) out.push('index');
  else if (!out.length && knownAnswer !== undefined && o[i] !== knownAnswer) out.push('wrongKey');
  return out;
}
