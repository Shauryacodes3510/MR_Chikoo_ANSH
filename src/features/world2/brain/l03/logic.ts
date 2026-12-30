import { DEMO_KEY, sendPractice, type PracticeResponse } from '../engine/api';

export type KeyFlag = 'none' | 'tray' | 'configured';

/* ---------- 2.3 S2: the dosa order ---------- */
export type Place = 'customer' | 'waiter' | 'kitchen';
/** Where the tray must go next, starting at the customer. */
export const DOSA_ROUTE: Place[] = ['waiter', 'kitchen', 'waiter', 'customer'];
export const dosaAt = (step: number): Place => (step === 0 ? 'customer' : DOSA_ROUTE[step - 1]);

/* ---------- S5, S6: the key trap. Only a flag ever leaves these functions. ---------- */
/** Picking up twice still leaves one chip. */
export const pickUpKey = (): KeyFlag => 'tray';
/** Locking the drawer works only when the chip is in the tray (or already locked). */
export const lockKey = (flag: KeyFlag): KeyFlag => (flag === 'none' ? 'none' : 'configured');

/** What the pretend chat shows. `draft` is a yes/no, never the key text. */
export interface Trap { choice: 'none' | 'risky' | 'safe'; draft: boolean; stopped: boolean; sent: 0 }
export const TRAP_START: Trap = { choice: 'none', draft: false, stopped: false, sent: 0 };
export function trapStep(t: Trap, a: 'risky' | 'safe' | 'stop'): Trap {
  if (a === 'stop') return t.draft ? { ...t, draft: false, stopped: true } : t;
  if (t.choice !== 'none') return t;
  return a === 'risky' ? { ...t, choice: 'risky', draft: true } : { ...t, choice: 'safe' };
}

/* ---------- S7: the request form ---------- */
export type CardId = 'smart' | 'question';
export type FieldId = 'model' | 'message';
export type Form = Record<FieldId, CardId | null>;
export const CARD_TEXT: Record<CardId, string> = { smart: 'Smart', question: 'Explain gravity' };
export const EMPTY_FORM: Form = { model: null, message: null };
export const RIGHT_FORM: Form = { model: 'smart', message: 'question' };
/** Moves a card into a field. If the card was in the other field, the two swap. */
export function placeCard(f: Form, field: FieldId, card: CardId): Form {
  const other: FieldId = field === 'model' ? 'message' : 'model';
  return { ...f, [field]: card, [other]: f[other] === card ? f[field] : f[other] } as Form;
}
export const formOk = (f: Form): boolean => f.model === 'smart' && f.message === 'question';
export const formJson = (f: Form): string =>
  JSON.stringify({ model: f.model ? CARD_TEXT[f.model] : '', message: f.message ? CARD_TEXT[f.message] : '' }, null, 2);

/* ---------- S8: one request, there and back ---------- */
export interface Trace { response: PracticeResponse; /** Stop where it got stuck: 0 app, 1 backend, 2 model. */ stuck: number | null }
export function runRequest(f: Form, flag: KeyFlag): Trace {
  const response = sendPractice(
    { model: f.model === 'smart' ? 'smart' : '', message: f.message ? CARD_TEXT[f.message] : '' },
    { secret: flag === 'configured' ? DEMO_KEY : null },
  );
  // An unfinished form never leaves the app, so that comes before the missing key.
  if (!formOk(f)) return { response: { status: 400, answer: null, error: 'The request form has a wrong or empty field.' }, stuck: 0 };
  return { response, stuck: response.status === 200 ? null : response.status === 401 ? 1 : 2 };
}

/* ---------- S9: a sandbox copy with a broken pass ---------- */
export interface Sandbox { keyFixed: boolean; question: 'Explain gravity' | 'Explain cricket'; green: boolean }
export const BROKEN: Sandbox = { keyFixed: false, question: 'Explain gravity', green: false };
export const retrySandbox = (s: Sandbox): PracticeResponse =>
  sendPractice({ model: 'smart', message: s.question }, { secret: s.keyFixed ? DEMO_KEY : 'WRONG-PASS' });

/* ---------- S10 ---------- */
export const BLANKS = ['backend', 'returned reply'] as const;
