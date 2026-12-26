const whole = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });
const exact = new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** 14650000 -> ₹1,46,500. Paise are shown only when there are some. */
export const inr = (paise: number) => `₹${paise % 100 ? exact.format(paise / 100) : whole.format(paise / 100)}`;
export const rupees = (n: number) => `₹${whole.format(n)}`;

/** "Neha S." -> NS, "Akshat" -> AK, no name -> AN (Anonymous) */
export function initials(name: string | null | undefined): string {
  const words = (name || 'Anonymous').replace(/[^\p{L}\p{M}\s]/gu, '').trim().split(/\s+/).filter(Boolean);
  if (!words.length) return 'AN';
  const two = words.length > 1 ? [...words[0]][0] + [...words[words.length - 1]][0] : [...words[0]].slice(0, 2).join('');
  return two.toUpperCase();
}

const IST = 'Asia/Kolkata';
const timeFmt = new Intl.DateTimeFormat('en-IN', { timeZone: IST, hour: 'numeric', minute: '2-digit', hour12: true });
const dayFmt = new Intl.DateTimeFormat('en-CA', { timeZone: IST, year: 'numeric', month: '2-digit', day: '2-digit' });
const dateFmt = new Intl.DateTimeFormat('en-IN', { timeZone: IST, day: 'numeric', month: 'short', year: 'numeric' });

export const timeOf = (iso: string) => timeFmt.format(new Date(iso)).toLowerCase();
export const dateOf = (iso: string) => dateFmt.format(new Date(iso));
/** Calendar day in India, YYYY-MM-DD */
export const istDay = (at: Date | string | number = Date.now()) => dayFmt.format(new Date(at));

export function dayLabel(iso: string, now = Date.now()): string {
  const day = istDay(iso);
  if (day === istDay(now)) return 'Today';
  if (day === istDay(now - 86_400_000)) return 'Yesterday';
  return dateOf(iso);
}

/** Milliseconds until the next midnight in India (UTC+5:30, no summer time). */
export function msToIstMidnight(now = Date.now()): number {
  const day = 86_400_000;
  return day - ((now + 5.5 * 3_600_000) % day);
}

/** What fraction is done. The label may pass 100%, a bar or ring never does. */
export function progress(raised: number, target: number | null) {
  const ratio = target && target > 0 ? Math.max(0, raised) / target : 0;
  return { ratio: Math.min(1, ratio), percent: Math.floor(ratio * 100), done: ratio >= 1 };
}

/** One decimal, rounded down, so 100% appears only when it is really reached. */
export const percent1 = (raised: number, target: number) => `${(Math.floor((Math.max(0, raised) / target) * 1000) / 10).toLocaleString('en-IN')}%`;
