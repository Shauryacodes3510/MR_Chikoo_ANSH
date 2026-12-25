/** India-time (IST) day helpers. A day is always a 'YYYY-MM-DD' string; the server decides what today is. */
import { istDayKey } from '../../../../server/chikoo/dailyCap';

const DAY_MS = 86_400_000;
const toMs = (day: string) => Date.parse(`${day}T00:00:00Z`);

export const istToday = (nowMs: number = Date.now()): string => istDayKey(nowMs);

export const addDays = (day: string, n: number): string => new Date(toMs(day) + n * DAY_MS).toISOString().slice(0, 10);

/** Whole days from a to b (negative when b is earlier). */
export const daysBetween = (a: string, b: string): number => Math.round((toMs(b) - toMs(a)) / DAY_MS);

/** ISO weekday: 1 = Monday ... 7 = Sunday. */
export const weekday = (day: string): number => new Date(toMs(day)).getUTCDay() || 7;

export const mondayOf = (day: string): string => addDays(day, 1 - weekday(day));

export const monthStart = (day: string): string => `${day.slice(0, 7)}-01`;
