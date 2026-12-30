/** Fictional credits, a virtual clock and an owner check. Nothing here certifies a real system. */
export interface LedgerRow { sendId: string; cost: number; note: string }
export interface Ledger { start: number; balance: number; rows: LedgerRow[] }
export const newLedger = (start = 100): Ledger => ({ start, balance: start, rows: [] });
export const spend = (l: Ledger, row: LedgerRow): Ledger => ({ ...l, balance: l.balance - row.cost, rows: [...l.rows, row] });

/** One tap on Send. Extra handlers fire extra calls unless the waiting lock stops them. */
export function tapSend(l: Ledger, sendId: string, o: { handlers: number; lock: boolean; cost?: number }): { ledger: Ledger; replies: number } {
  const calls = o.lock ? 1 : Math.max(1, o.handlers);
  let ledger = l;
  for (let i = 0; i < calls; i++) ledger = spend(ledger, { sendId, cost: o.cost ?? 10, note: i ? 'duplicate' : 'reply' });
  return { ledger, replies: calls };
}
export const duplicateIds = (l: Ledger): string[] => [...new Set(l.rows.map(r => r.sendId).filter((id, i, a) => a.indexOf(id) !== i))];
export const priceRequest = (inBlocks: number, outBlocks: number, inRate = 1, outRate = 2): number => inBlocks * inRate + outBlocks * outRate;

export interface RateState { now: number; calls: number[] }
export interface RateLimits { perMinute: number; perDay: number }
export const newRate = (): RateState => ({ now: 0, calls: [] });
export const advanceClock = (s: RateState, seconds: number): RateState => ({ ...s, now: s.now + seconds });
export function tryCall(s: RateState, lim: RateLimits): { state: RateState; ok: boolean; reason: 'minute' | 'day' | null } {
  if (s.calls.filter(t => s.now - t < 86400).length >= lim.perDay) return { state: s, ok: false, reason: 'day' };
  if (s.calls.filter(t => s.now - t < 60).length >= lim.perMinute) return { state: s, ok: false, reason: 'minute' };
  return { state: { ...s, calls: [...s.calls, s.now] }, ok: true, reason: null };
}

export type RecordGuard = 'none' | 'checkOwner' | 'politeWords' | 'hideButton';
const RECORDS: Record<string, string> = { P01: 'P01: My cricket match is on Friday.', P02: 'P02: private practice note' };
/** Only `checkOwner` stops the read, and it stops it BEFORE the lookup. */
export function readRecord(viewer: string, owner: string, guard: RecordGuard): { allowed: boolean; lookedUp: boolean; text: string } {
  if (guard === 'checkOwner' && viewer !== owner) return { allowed: false, lookedUp: false, text: 'Access denied. This record belongs to another learner.' };
  return { allowed: true, lookedUp: true, text: RECORDS[owner] ?? '' };
}

export interface Protection { oneCallPerTap: boolean; rateLimit: boolean; ownerCheck: boolean; helpfulErrors: boolean }
export const FULL_PROTECTION: Protection = { oneCallPerTap: true, rateLimit: true, ownerCheck: true, helpfulErrors: true };
