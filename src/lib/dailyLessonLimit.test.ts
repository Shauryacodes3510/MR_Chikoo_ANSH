import { beforeEach, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({ rows: [] as { claim_key: string }[], error: null as unknown }));
vi.mock('./supabase', () => {
  const q: any = {};
  for (const m of ['select', 'eq', 'like', 'gte']) q[m] = () => q;
  q.abortSignal = async () => ({ data: h.error ? null : h.rows, error: h.error });
  return { supabase: { auth: { getSession: async () => ({ data: { session: { user: { id: 'u1' } } } }) }, from: () => q } };
});
import { countsAsNewLesson, isDailyLessonLimitReached, istDayStart } from './dailyLessonLimit';

const lessons = (n: number) => Array.from({ length: n }, (_, i) => ({ claim_key: `lesson_les_${i}` }));
beforeEach(() => { h.rows = []; h.error = null; });

it('allows the 5th lesson and blocks the 6th', async () => {
  h.rows = lessons(4);
  expect(await isDailyLessonLimitReached()).toBe(false);
  h.rows = lessons(5);
  expect(await isDailyLessonLimitReached()).toBe(true);
});

it('does not count revision stops, and opens the lesson if the check fails', async () => {
  h.rows = [...lessons(4), { claim_key: 'lesson_challenge_auto_1' }, { claim_key: 'lesson_treasure_auto_1' }];
  expect(await isDailyLessonLimitReached()).toBe(false);
  h.error = new Error('offline');
  expect(await isDailyLessonLimitReached()).toBe(false);
});

it('limits only new lessons', () => {
  expect(countsAsNewLesson({ id: 'les_1' }, [])).toBe(true);
  expect(countsAsNewLesson({ id: 'les_1' }, ['LES_1'])).toBe(false);
  expect(countsAsNewLesson({ id: 'challenge_auto_1' }, [])).toBe(false);
  expect(countsAsNewLesson({ id: 'x', isChallenge: true }, [])).toBe(false);
});

it('starts the day at midnight IST', () => {
  expect(istDayStart(Date.parse('2026-12-27T18:29:59Z'))).toBe('2026-12-26T18:30:00.000Z');
  expect(istDayStart(Date.parse('2026-12-27T18:30:00Z'))).toBe('2026-12-27T18:30:00.000Z');
});
