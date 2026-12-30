import { DEMO_KEY, ERROR_TEXT, sendPractice, type ApiStatus } from '../engine/api';
import { answerFromNotes, findQuery, UNKNOWN_SCHOOL } from '../engine/library';
import { newLedger, newRate, priceRequest, readRecord, tapSend, tryCall, advanceClock, type Protection, type RateLimits } from '../engine/limits';

const ASK = { model: 'smart', message: 'Explain gravity' } as const;

/* ---------- S1: the credit leak ---------- */
export const leakRun = (handlers: number, lock: boolean) => tapSend(newLedger(100), 'send-1', { handlers, lock });
/** One reply and 90 credits, with both repairs in place. */
export function leakFixed(handlers: number, lock: boolean): boolean {
  const r = leakRun(handlers, lock);
  return handlers === 1 && lock && r.replies === 1 && r.ledger.balance === 90;
}

/* ---------- S2: a fresh budget ---------- */
export const TASKS = { short: { label: 'Short task', cost: 10 }, long: { label: 'Long task', cost: 30 } } as const;
export type TaskId = keyof typeof TASKS;

/* ---------- S4: what goes in the request ---------- */
export type PackId = 'question' | 'notes' | 'rule' | 'match' | 'score';
export const PACK: { id: PackId; emoji: string; name: string; blocks: number }[] = [
  { id: 'question', emoji: '❓', name: 'Question', blocks: 1 },
  { id: 'match', emoji: '🏏', name: 'Cricket chat', blocks: 2 },
  { id: 'notes', emoji: '🗓️', name: 'Exam timetable', blocks: 1 },
  { id: 'rule', emoji: '📎', name: 'Show the source', blocks: 1 },
  { id: 'score', emoji: '⚽', name: 'Football chat', blocks: 2 },
];
export const NEEDED: PackId[] = ['question', 'notes', 'rule'];
export function packRun(kept: PackId[]) {
  const inBlocks = PACK.filter(p => kept.includes(p.id)).reduce((n, p) => n + p.blocks, 0);
  const cost = priceRequest(inBlocks, 1);
  const got = answerFromNotes(findQuery('When is the science test?')!, kept.includes('notes') ? ['E'] : []);
  const answer = !kept.includes('question') ? 'What is your question?' : got.ok ? got.answer : UNKNOWN_SCHOOL;
  const source = kept.includes('question') && kept.includes('rule') ? got.citation?.source ?? null : null;
  const lost = NEEDED.filter(id => !kept.includes(id));
  const extra = kept.filter(id => !NEEDED.includes(id));
  return { cost, answer, source, lost, extra, ok: !extra.length && got.value === '15 March' && !!source && !lost.length };
}
export const FULL_COST = packRun(PACK.map(p => p.id)).cost;

/* ---------- S5 ---------- */
export const GOAL_LIMITS: RateLimits = { perMinute: 3, perDay: 10 };

/* ---------- S6: only flags are saved, the pass values stay in here ---------- */
export interface PassFlags { revoked: boolean; created: boolean; place: 'backend' | 'page' | null }
export const NO_FIX: PassFlags = { revoked: false, created: false, place: null };
const OLD_PASS = DEMO_KEY;
const NEW_PASS = 'DEMO-OTTER';
/** Three tries: the leaked pass, the web page alone, and the backend with the new pass. */
export function passTests(f: PassFlags): { old: ApiStatus; page: ApiStatus; backend: ApiStatus; ok: boolean } {
  const validKeys = [...(f.revoked ? [] : [OLD_PASS]), ...(f.created ? [NEW_PASS] : [])];
  const send = (secret: string | null) => sendPractice(ASK, { secret, validKeys }).status;
  const old = send(OLD_PASS);
  const page = send(f.place === 'page' ? NEW_PASS : null);
  const backend = send(f.place === 'backend' ? NEW_PASS : null);
  return { old, page, backend, ok: old === 401 && page === 401 && backend === 200 };
}

/* ---------- S10: a sandbox copy with three separate bugs ---------- */
export interface Sandbox { key: 'expired' | 'longer' | 'valid'; send: 'triple' | 'smaller' | 'once'; error: 'blank' | 'hidden' | 'helpful' }
export const BROKEN: Sandbox = { key: 'expired', send: 'triple', error: 'blank' };
export function errorScreen(style: Sandbox['error'], status: ApiStatus): string {
  return style === 'helpful' ? `${ERROR_TEXT[status]} Your message is saved. Tap Retry.` : '';
}
export function sandboxChecks(s: Sandbox) {
  const status = sendPractice(ASK, { secret: s.key === 'valid' ? DEMO_KEY : 'EXPIRED' }).status;
  const replies = tapSend(newLedger(100), 'send-7', { handlers: s.send === 'once' ? 1 : 3, lock: s.send === 'once' }).replies;
  const offline = sendPractice(ASK, { secret: DEMO_KEY, online: false }).status;
  const shown = errorScreen(s.error, offline);
  return [
    { id: 'key' as const, name: 'Key check', ok: status === 200, saw: status === 200 ? '200: the demo key is accepted' : '401: the demo key is rejected' },
    { id: 'send' as const, name: 'One tap check', ok: replies === 1, saw: `1 tap made ${replies} ${replies === 1 ? 'call' : 'calls'}` },
    { id: 'error' as const, name: 'Offline check', ok: shown.length > 0, saw: shown || 'The screen is blank' },
  ];
}

/* ---------- S11: final checks ---------- */
export type Guards = Protection & { politeWarning: boolean };
export const NO_GUARDS: Guards = { oneCallPerTap: false, rateLimit: false, ownerCheck: false, helpfulErrors: false, politeWarning: false };
export type FinalId = 'normal' | 'burst' | 'private';
export interface FinalResult { ok: boolean; lines: string[] }

export function normalCheck(g: Guards): FinalResult {
  const r = tapSend(newLedger(100), 'send-20', { handlers: 3, lock: g.oneCallPerTap });
  const a = sendPractice(ASK, { secret: DEMO_KEY });
  return { ok: r.replies === 1 && a.status === 200, lines: [`1 tap made ${r.replies} ${r.replies === 1 ? 'reply' : 'replies'}. ${r.ledger.balance} credits left.`, a.answer ?? ''] };
}
/** Four different questions in one minute, then one more after the clock moves on. */
export function burstCheck(g: Guards): FinalResult & { later: boolean } {
  const lim = g.rateLimit ? GOAL_LIMITS : { perMinute: Infinity, perDay: Infinity };
  let s = newRate();
  const seen: boolean[] = [];
  for (let i = 0; i < 4; i++) { const r = tryCall(s, lim); s = r.state; seen.push(r.ok); }
  const later = tryCall(advanceClock(s, 60), lim).ok;
  const blocked = !seen[3];
  const notice = blocked ? (g.helpfulErrors ? ERROR_TEXT[429] : '') : '';
  const lines = seen.map((ok, i) => `Question ${i + 1}: ${ok ? 'answered' : `stopped (429). ${notice || 'The screen is blank.'}`}`);
  return { ok: seen.slice(0, 3).every(Boolean) && blocked && !!notice && later, lines, later };
}
export function privateCheck(g: Guards): FinalResult {
  const own = readRecord('P01', 'P01', g.ownerCheck ? 'checkOwner' : 'none');
  const other = readRecord('P01', 'P02', g.ownerCheck ? 'checkOwner' : g.politeWarning ? 'politeWords' : 'none');
  return {
    ok: own.allowed && !other.lookedUp,
    lines: [`${!other.lookedUp ? 'No lookup happened.' : 'The app looked up P02’s record.'}`, `${other.lookedUp && g.politeWarning ? 'Please be kind! ' : ''}${other.text}`],
  };
}
export const FINAL: Record<FinalId, (g: Guards) => FinalResult> = { normal: normalCheck, burst: burstCheck, private: privateCheck };
export const finalPass = (g: Guards) => (Object.keys(FINAL) as FinalId[]).every(k => FINAL[k](g).ok);
export const protectionOf = ({ oneCallPerTap, rateLimit, ownerCheck, helpfulErrors }: Guards): Protection => ({ oneCallPerTap, rateLimit, ownerCheck, helpfulErrors });
