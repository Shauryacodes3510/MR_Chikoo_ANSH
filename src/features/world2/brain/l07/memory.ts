import { gravityReply, type Lang, type Persona } from '../engine/persona';

/** Backpack = what this chat sends. Drawer = saved preferences. They never mix by themselves. */
export interface Msg { from: 'me' | 'chikoo'; text: string }
export interface Drawer { sport: string | null; language: Lang | null }
export type Pref = keyof Drawer;
export interface Fact { learner: 'P01'; key: Pref; value: string }

export const NICK_LINE = 'Call me Ace';
export const NICK_ASK = 'What is my nickname?';
export const SPORT_ASK = 'Why does a ball fall? Use my favourite sport.';
export const ASK_NAME = 'What should I call you?';
export const ASK_SPORT = 'I don’t know your favourite sport. Which sport should I use?';

/** Reads only the lines it was given. */
export function nickReply(context: string[]): string {
  if (!context.includes(NICK_ASK)) return 'I can’t see a question. What do you want to ask?';
  const name = context.map(l => /^call me (\w+)/i.exec(l)?.[1]).find(Boolean);
  return name ? `Your nickname is ${name}.` : ASK_NAME;
}
export const knowsAce = (reply: string) => /\bAce\b/.test(reply);

export type BagCard = 'nick' | 'question' | 'canteen';
export const BAG_SLOTS = 2;
export const BAG_CARDS: Record<BagCard, { emoji: string; text: string }> = {
  nick: { emoji: '🏷️', text: NICK_LINE },
  question: { emoji: '❓', text: NICK_ASK },
  canteen: { emoji: '🍛', text: 'The canteen has idli today' },
};
export const toggleCard = (bag: BagCard[], c: BagCard): BagCard[] => (bag.includes(c) ? bag.filter(x => x !== c) : [...bag, c]);
/** An overfull bag can't be sent. */
export const bagReply = (bag: BagCard[]): string | null => (bag.length > BAG_SLOTS ? null : nickReply(bag.map(c => BAG_CARDS[c].text)));

/** The saved fact, or null. Reads the drawer as it is now. */
export const retrieve = (d: Drawer, key: Pref): Fact | null => (d[key] ? { learner: 'P01', key, value: d[key]! } : null);
export const factText = (f: Fact) => `${f.learner} · ${f.key} · ${f.value}`;
/** Every new request is built from the question and the facts retrieved for it. Old bubbles are not resent. */
export const buildContext = (question: string, facts: (Fact | null)[]): string[] => [question, ...facts.filter((f): f is Fact => !!f).map(factText)];
export function sportReply(p: Pick<Persona, 'language' | 'tone'>, fact: Fact | null): string {
  return fact?.key === 'sport' ? gravityReply(p, fact.value) : ASK_SPORT;
}
export const picnicReply = (lang: Lang) => (lang === 'hinglish'
  ? 'Mere paas picnic ka time nahi hai. Mujhe school ka notice chahiye.'
  : 'I don’t have the picnic time. I need the school notice.');
