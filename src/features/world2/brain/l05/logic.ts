import { DEFAULT_PERSONA, gravityReply, greeting, timesReply, type Lang, type Persona, type Role, type Rule, type Tone } from '../engine/persona';

/** What the learner has chosen so far. `null` = not chosen yet. */
export interface Style { role: Role | null; language: Lang | null; tone: Tone | null; rule: Rule | null }
export const NO_STYLE: Style = { role: null, language: null, tone: null, rule: null };

/** Example questions sent with the brief. The answers always follow the chosen rule and style. */
export function assemble(s: Style): Persona {
  const p: Persona = { role: s.role ?? DEFAULT_PERSONA.role, language: s.language ?? 'english', tone: s.tone ?? 'calm', rule: s.rule ?? DEFAULT_PERSONA.rule, examples: [] };
  return { ...p, examples: [[6, 7], [4, 5]].map(([a, b]) => ({ q: `${a} × ${b}`, a: timesReply(p, a, b).first.join(' ') })) };
}

/** What Chikoo shows for 8 × 7. The answer stays out until `revealed`. */
export function showTimes(p: Persona, a: number, b: number, revealed: boolean): { lines: string[]; waiting: boolean } {
  const r = timesReply(p, a, b);
  return { lines: revealed && r.answer ? [...r.first, r.answer] : r.first, waiting: !!r.answer && !revealed };
}

/** Every language and tone keeps this fact. */
export const keepsFact = (p: Pick<Persona, 'language' | 'tone'>): boolean => /gravity/i.test(gravityReply(p)) && gravityReply(p).includes('Earth');

/** The greeting in two parts: who he is (changes with the job) and his mood (changes with the tone). */
export function greetingParts(p: Persona): { hello: string; mood: string } {
  const all = greeting(p);
  const hello = all.match(/^[^.]*\./)?.[0] ?? all;
  return { hello, mood: all.slice(hello.length).trim() };
}

/* ---------- S8 ---------- */
export type BriefLine = 'role' | 'language' | 'tone' | 'rule';
/** Same brief with only the role line changed, so the learner can find it. */
export const rival = (p: Persona): Persona => { const role: Role = p.role === 'coach' ? 'teacher' : 'coach'; return assemble({ ...p, role }); };
export const changedLines = (a: Persona, b: Persona): BriefLine[] => (['role', 'language', 'tone', 'rule'] as BriefLine[]).filter(k => a[k] !== b[k]);

/* ---------- S9: a sandbox brief. It never reads or writes the learner's style. ---------- */
export type MixedRule = 'clue' | 'reveal' | 'short';
export const ALL_RULES: MixedRule[] = ['clue', 'reveal', 'short'];
export function mixedReply(rules: MixedRule[]): { text: string; blurted: boolean } {
  const r = timesReply({ ...DEFAULT_PERSONA, tone: 'calm', rule: 'hint' }, 8, 7);
  const blurted = rules.includes('reveal') || !rules.includes('clue');
  return { text: blurted ? r.answer! : r.first[0], blurted };
}
