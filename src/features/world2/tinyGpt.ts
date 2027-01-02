/** World 2 Unit 2, lesson 2: a real tiny GPT. Training = counting which word comes next. Runs on the phone, no AI call. */

/** word -> next word -> how many times it was read */
export type TinyBrain = Map<string, Map<string, number>>;
export interface Guess { word: string; count: number }

const wordsOf = (line: string) => line.trim().split(/\s+/).filter(Boolean);

export function trainTiny(lines: string[]): TinyBrain {
  const brain: TinyBrain = new Map();
  for (const line of lines) {
    const w = wordsOf(line);
    for (let i = 0; i + 1 < w.length; i++) {
      const key = w[i].toLowerCase();
      const next = brain.get(key) ?? new Map<string, number>();
      // "Pizza" and "pizza" are one word; the first spelling stays.
      const same = [...next.keys()].find(k => k.toLowerCase() === w[i + 1].toLowerCase()) ?? w[i + 1];
      next.set(same, (next.get(same) ?? 0) + 1);
      brain.set(key, next);
    }
  }
  return brain;
}

/** The words read most often after `word`, biggest count first. Empty = it never read anything after this word. */
export const guessNext = (brain: TinyBrain, word: string, max = 3): Guess[] =>
  [...(brain.get(word.toLowerCase()) ?? [])].map(([w, count]) => ({ word: w, count })).sort((a, b) => b.count - a.count).slice(0, max);

/** The one winner, or `null` when two words are equal. */
export function winner(guesses: Guess[]): string | null {
  return guesses.length && guesses[0].count !== guesses[1]?.count ? guesses[0].word : null;
}

/** True when the brain mixed lines into one that nobody typed. */
export const isNewLine = (words: string[], lines: string[]): boolean =>
  !lines.some(l => `${wordsOf(l).join(' ').toLowerCase()} `.startsWith(`${words.join(' ').toLowerCase()} `));

/** Only letters, numbers and single spaces, so a typed word always fits in a line. */
export const cleanTyped = (raw: string): string => raw.replace(/[^\p{L}\p{M}\p{N} ]/gu, '').replace(/ +/g, ' ').trimStart().slice(0, 14);

/** The kid's lines, kept only while the app is open. Never saved or sent. */
let myLines: string[] = ['I love cricket with my friends', 'I eat pizza every day', 'I play chess with my family'];
export const getMyLines = () => myLines;
export const setMyLines = (lines: string[]) => { myLines = lines; };
