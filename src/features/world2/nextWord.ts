/** World 2 Unit 2, lesson 1: word chances and the practice token cutter. Everything runs on the phone, no AI call. */

export interface WordChance { word: string; emoji?: string; chance: number }

/** Draws one word; a word with chance 60 comes up about 60 times in 100. */
export function drawWord(words: WordChance[], rng: () => number = Math.random): WordChance {
  const total = words.reduce((a, w) => a + w.chance, 0);
  let left = rng() * total;
  for (const w of words) { left -= w.chance; if (left < 0) return w; }
  return words[words.length - 1];
}

export const likeliest = (words: WordChance[]): WordChance => words.reduce((a, w) => (w.chance > a.chance ? w : a));

/** The creativity knob (temperature): low = the top word almost always, high = every word gets a real chance. Adds up to 100. */
export function heated(words: WordChance[], temperature: number): WordChance[] {
  const p = words.map(w => Math.pow(w.chance, 1 / temperature));
  const total = p.reduce((a, b) => a + b, 0);
  const out = words.map((w, i) => ({ ...w, chance: Math.round((p[i] / total) * 100) }));
  likeliest(out).chance += 100 - out.reduce((a, w) => a + w.chance, 0);
  return out;
}

/** The same question was asked enough: two different answers after 3 asks, or 6 asks in all. */
export const askedEnough = (answers: string[]): boolean => answers.length >= 6 || (answers.length >= 3 && new Set(answers).size > 1);

/** Small words inside big ones: watermelon = water + melon. */
const STARTS = ['water', 'foot', 'basket', 'cricket', 'super', 'sun', 'rain', 'play', 'choco', 'birth', 'butter', 'straw', 'home', 'class', 'tele', 'un', 're'];
const ENDINGS = ['ing', 'able', 'ness', 'ful', 'esh', 'ika', 'endra', 'deep', 'raj', 'pur', 'er', 'ed', 'ly', 'es'];

/** Practice cutter for a typed word: known starts and endings come off, a long rest is cut every 4 letters. Real AIs use a learned list. */
export function cutWord(raw: string): string[] {
  const word = raw.trim();
  if (word.length <= 4) return word ? [word] : [];
  const start = STARTS.find(s => word.toLowerCase().startsWith(s) && word.length - s.length >= 3);
  if (start) return [word.slice(0, start.length), ...cutRest(word.slice(start.length))];
  return cutRest(word);
}

function cutRest(word: string): string[] {
  if (word.length <= 5) return [word];
  const end = ENDINGS.find(e => word.toLowerCase().endsWith(e) && word.length - e.length >= 2);
  const head = end ? word.slice(0, -end.length) : word;
  const out: string[] = [];
  const size = head.length <= 6 ? 6 : 4;
  for (let i = 0; i < head.length; i += size) out.push(head.slice(i, i + size));
  // No lonely last letter: "Chikoos" is Chik + oos, not Chik + oo + s.
  if (out.length > 1 && out[out.length - 1].length === 1) { const last = out.pop()!; out[out.length - 1] += last; }
  return end ? [...out, word.slice(-end.length)] : out;
}
