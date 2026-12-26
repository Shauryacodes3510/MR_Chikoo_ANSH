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

/** The same day n months later, or that month's last day. */
export function addMonths(day: string, n: number): string {
  const [y, m, d] = day.split('-').map(Number);
  const last = new Date(Date.UTC(y, m + n, 0)).getUTCDate();
  return new Date(Date.UTC(y, m - 1 + n, Math.min(d, last))).toISOString().slice(0, 10);
}

/** How many of these weekdays lie between two days, both included. */
export function activeDaysBetween(days: number[], from: string, to: string): number {
  const total = daysBetween(from, to) + 1;
  if (total <= 0) return 0;
  let n = Math.floor(total / 7) * days.length;
  for (let i = 0; i < total % 7; i++) if (days.includes(weekday(addDays(from, i)))) n++;
  return n;
}
