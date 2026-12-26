import type { GoalType } from '../plannerTypes';

export interface BoardGoal {
  id: string;
  type: GoalType;
  title: string;
  /** How much of the picture is in colour, 0..1 (finished sub parts / all sub parts). */
  level: number;
  photoUrl?: string | null;
}

/** Words drawn inside the canvas. The screens pass translated ones. */
export interface BoardLabels {
  /** Small line above the big word. */
  heading: string;
  /** The person's own big word. Missing = "2027". */
  word?: string;
  /** Chikoo's look: the big line, and the small one above it. */
  title: string;
  kicker: string;
  footer: string;
  /** On every picture, with {percent}. */
  overall: string;
  /** Today's sticker, or another short line about progress. */
  progress?: string;
  /** The sticker turns green and gets a tick. */
  allDone?: boolean;
}

/** Only the first look is free, it is also the default. */
export const BOARD_STYLES: { id: string; name: string; free: boolean }[] = [
  { id: 'chikoo', name: 'Chikoo', free: true },
  { id: 'poster', name: 'Poster', free: false },
  { id: 'mela', name: 'Mela', free: false },
  { id: 'monsoon', name: 'Monsoon', free: false },
  { id: 'galaxy', name: 'Galaxy', free: false },
  { id: 'candy', name: 'Candy', free: false },
  { id: 'scrap', name: 'Scrapbook', free: false },
];

export const clamp01 = (n: number): number => (Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0);

/** The board never shows more than a first name, whatever it is given. */
export function safeFirstName(name: string): string {
  const first = (name || '').trim().split(/\s+/)[0] ?? '';
  if (/[@\d]/.test(first)) return '';
  return Array.from(first).slice(0, 16).join('');
}

export function defaultLabels(firstName: string): BoardLabels {
  const name = safeFirstName(firstName);
  return {
    heading: name ? `${name}'s dreams` : 'My dreams',
    title: name ? `${name}'s dream board` : 'My dream board',
    kicker: 'My 2027',
    footer: 'Made with Mr.Chikoo',
    overall: '{percent}% overall',
  };
}
