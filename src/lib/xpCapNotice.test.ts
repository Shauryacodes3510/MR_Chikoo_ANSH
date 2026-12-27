import { afterEach, beforeEach, expect, it, vi } from 'vitest';

let events: string[];
beforeEach(() => {
  events = [];
  const store = new Map<string, string>();
  vi.resetModules();
  vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v) });
  vi.stubGlobal('window', { dispatchEvent: (e: CustomEvent) => events.push(e.detail) });
});
afterEach(() => vi.unstubAllGlobals());

it('shows the cap message once a day and ignores uncapped rewards', async () => {
  const { notifyXpCap } = await import('./xpCapNotice');
  notifyXpCap(null);
  notifyXpCap(undefined);
  expect(events).toEqual([]);
  notifyXpCap('daily');
  notifyXpCap('daily');
  expect(events).toEqual(['daily']);
});

it('matches a claim to its own level only', async () => {
  const { isClaimForLesson } = await import('./xpCapNotice');
  expect(isClaimForLesson('lesson_les_1', 'les_1')).toBe(true);
  expect(isClaimForLesson('practice_les_1_2026-12-27', 'les_1')).toBe(true);
  expect(isClaimForLesson('lesson_les_12', 'les_1')).toBe(false);
  expect(isClaimForLesson('practice_les_1_2_2026-12-27', 'les_1')).toBe(false);
});

it('reports a zero grant but not a missing one', async () => {
  const { reportGrantedXp } = await import('./xpCapNotice');
  reportGrantedXp('lesson_a', 0);
  reportGrantedXp('lesson_a', undefined);
  expect(events).toEqual([{ claimId: 'lesson_a', xp: 0 }]);
});
