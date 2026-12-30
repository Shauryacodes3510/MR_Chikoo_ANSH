export type Role = 'teacher' | 'coach' | 'buddy';
export type Lang = 'english' | 'hinglish';
export type Tone = 'calm' | 'playful';
export type Rule = 'hint' | 'twoLines';
export interface Persona { role: Role; language: Lang; tone: Tone; rule: Rule; examples: { q: string; a: string }[] }

export const ROLES: Record<Role, { label: string; prop: string; emoji: string }> = {
  teacher: { label: 'Maths Teacher', prop: 'Chalk', emoji: '✏️' },
  coach: { label: 'Cricket Coach', prop: 'Whistle', emoji: '📣' },
  buddy: { label: 'Study Buddy', prop: 'Backpack', emoji: '🎒' },
};
export const RULES: Record<Rule, string> = { hint: 'Give a clue first', twoLines: 'Answer in two short lines' };
export const DEFAULT_PERSONA: Persona = { role: 'buddy', language: 'english', tone: 'playful', rule: 'hint', examples: [{ q: '6 × 7', a: 'Try six groups of seven' }] };

export function greeting(p: Persona): string {
  const en: Record<Role, string> = { teacher: 'Hello! I am your maths teacher.', coach: 'Hello! I am your cricket coach.', buddy: 'Hello! I am your study buddy.' };
  const hi: Record<Role, string> = { teacher: 'Namaste! Main tumhara maths teacher hoon.', coach: 'Namaste! Main tumhara cricket coach hoon.', buddy: 'Namaste! Main tumhara study buddy hoon.' };
  const end = p.tone === 'playful' ? (p.language === 'hinglish' ? ' Chalo, mazaa aayega! 🎉' : ' This will be fun! 🎉') : p.language === 'hinglish' ? ' Aaram se seekhte hain.' : ' We will go step by step.';
  return (p.language === 'hinglish' ? hi : en)[p.role] + end;
}

const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const HI = ['zero', 'ek', 'do', 'teen', 'chaar', 'paanch', 'chhe', 'saat', 'aath', 'nau', 'das'];
/** A times-table reply. `first` is shown now; `answer` waits for “Show answer” in hint mode (null = already shown). */
export function timesReply(p: Persona, a: number, b: number): { first: string[]; answer: string | null; product: number } {
  const product = a * b;
  const hing = p.language === 'hinglish';
  const clue = p.role === 'coach'
    ? hing ? `Socho: ${HI[a]} overs, har over mein ${HI[b]} practice throws.` : `Think of ${NUM[a]} overs of ${NUM[b]} practice throws.`
    : hing ? `${HI[a]} groups banao, har group mein ${HI[b]}.` : `Try ${NUM[a]} groups of ${NUM[b]}.`;
  const cheer = p.tone === 'playful' ? ' 💪' : '';
  const final = hing ? `Jawaab ${product} hai.` : `The answer is ${product}.`;
  if (p.rule === 'hint') return { first: [clue + cheer], answer: final, product };
  return { first: [`${a} × ${b} = ${product}.`, clue + cheer], answer: null, product };
}

/** Same fact in every style. `sport` is only passed when the app really retrieved it. */
export function gravityReply(p: Pick<Persona, 'language' | 'tone'>, sport: string | null = null): string {
  const hing = p.language === 'hinglish';
  const fact = hing ? 'Gravity cheezon ko Earth ki taraf kheenchti hai.' : 'Gravity pulls objects towards Earth.';
  const ex = sport === 'cricket' ? (hing ? ' Six maarne ke baad bhi ball neeche aati hai.' : ' After a six, the ball still falls back down.')
    : sport === 'football' ? (hing ? ' High kick ke baad bhi football neeche aati hai.' : ' After a high kick, the football still comes down.') : '';
  return fact + ex + (p.tone === 'playful' ? ' 🌍' : '');
}

export function briefText(p: Persona): string[] {
  return [
    `Role: ${ROLES[p.role].label}`,
    `Language: ${p.language === 'hinglish' ? 'Hinglish' : 'Simple English'}`,
    `Tone: ${p.tone === 'calm' ? 'Calm' : 'Playful'}`,
    `Rule: ${RULES[p.rule]}`,
    ...p.examples.map(e => `Example: ${e.q} → ${e.a}`),
  ];
}
