import { CERTIFICATE_SHARE_URL } from '../../lib/certificateShare';

type Translate = (text: string, params?: Record<string, string | number>) => string;
const plain: Translate = (text, params) => text.replace(/{(\w+)}/g, (whole, k: string) => String(params?.[k] ?? whole));

/** The New Year story contest. Everything that may change lives here. Texts are English keys for t(). */
export const CONTEST = {
  /** Last day, India time, included. */
  endDate: '2027-01-05',
  handle: '@shauryahelps',
  title: 'Post your story for a chance at a session with Shaurya',
  rules: 'The best board wins. We look for clear goals, a real plan and creativity, not likes.',
  under18: 'Under 18? Ask a parent before you post. Winners under 18 join the session with a parent.',
  ends: 'Open until 5 January 2027.',
} as const;

/** today: an IST day, 'YYYY-MM-DD' (the server sends it). */
export function contestOpen(today: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(today) && today <= CONTEST.endDate;
}

/** The IST day on this device, for places that have no server date. */
export function istToday(now: Date = new Date()): string {
  return new Date(now.getTime() + 330 * 60_000).toISOString().slice(0, 10);
}

/** Caption to paste on Instagram. No name and no goal titles in it. */
export function buildStoryCaption({ tasksDone }: { tasksDone: number }, t: Translate = plain): string {
  const progress =
    tasksDone > 1 ? t('{count} tasks done so far.', { count: tasksDone }) : tasksDone === 1 ? t('My first task is done.') : t('My plan is ready.');
  return [
    t('This is my 2027 vision board. It gets more colour every time I finish a part of my plan.'),
    progress,
    t('Made with Mr.Chikoo and {handle}', { handle: CONTEST.handle }),
    `${CERTIFICATE_SHARE_URL} #MrChikoo #My2027`,
  ].join('\n');
}
