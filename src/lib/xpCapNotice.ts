export type XpCap = 'daily' | 'weekly';
export const XP_CAP_EVENT = 'CHIKOO_XP_CAP_REACHED';

export const XP_GRANTED_EVENT = 'CHIKOO_XP_GRANTED';

export interface XpGranted { claimId: string; xp: number }

/** Broadcast the XP the server really gave for a claim, so screens never show a guessed amount. */
export function reportGrantedXp(claimId: string, xp: unknown): void {
  if (typeof xp !== 'number' || !Number.isFinite(xp)) return;
  window.dispatchEvent(new CustomEvent<XpGranted>(XP_GRANTED_EVENT, { detail: { claimId, xp } }));
}

/** True when the claim is this level: first time (lesson_<id>) or a replay (practice_<id>_<date>). */
export function isClaimForLesson(claimId: string, lessonId: string): boolean {
  return claimId === `lesson_${lessonId}` ||
    (claimId.startsWith(`practice_${lessonId}_`) && claimId.length === `practice_${lessonId}_`.length + 10);
}

const SEEN_KEY = 'CHIKOO_XP_CAP_SEEN';
let lastShown = '';

/** Tell the app the server cut a reward's XP because of a cap. Shown at most once a day per cap. */
export function notifyXpCap(cap: unknown): void {
  if (cap !== 'daily' && cap !== 'weekly') return;
  const istDay = new Date(Date.now() + 5.5 * 3600_000).toISOString().slice(0, 10);
  const mark = `${cap}_${istDay}`;
  if (lastShown === mark) return;
  try {
    if (localStorage.getItem(SEEN_KEY) === mark) return;
    localStorage.setItem(SEEN_KEY, mark);
  } catch (_) {}
  lastShown = mark;
  window.dispatchEvent(new CustomEvent<XpCap>(XP_CAP_EVENT, { detail: cap }));
}
