import { afterEach, describe, expect, it, vi } from 'vitest';
import { backGuard, isPending, within } from '../lib/exitGuard';

afterEach(() => { vi.useRealTimers(); });

const now = Date.parse('2026-12-27T10:00:00Z');
const later = '2026-12-27T10:05:00Z';

describe('isPending', () => {
  it('warns only while the QR can still be paid', () => {
    expect(isPending({ status: 'active', expires_at: later }, now)).toBe(true);
    expect(isPending({ status: 'active', expires_at: null }, now)).toBe(true);      // donor chooses the amount: no expiry
    expect(isPending({ status: 'creating', expires_at: null }, now)).toBe(true);
    for (const status of ['completed', 'cancelled', 'expired', 'failed'] as const) expect(isPending({ status, expires_at: later }, now)).toBe(false);
    expect(isPending({ status: 'active', expires_at: later }, Date.parse(later))).toBe(false);
    expect(isPending(null, now)).toBe(false);
  });
});

/** Browser history: go() moves later, and capture listeners run first, as in a real browser (Node's EventTarget ignores capture). */
function browser() {
  type Listener = { cb: (e: any) => void; capture: boolean; once: boolean };
  let listeners: Listener[] = [];
  const entries: any[] = [{ idx: 0, page: 'home' }, { idx: 1, page: 'qr' }];
  let at = 1;
  const popstate = () => {
    let stopped = false;
    const event = { stopImmediatePropagation: () => { stopped = true; } };
    for (const l of [...listeners].sort((x, y) => Number(y.capture) - Number(x.capture))) {
      if (stopped) return;
      if (l.once) listeners = listeners.filter((o) => o !== l);
      l.cb(event);
    }
  };
  const go = (n: number) => { setTimeout(() => { if (entries[at + n]) { at += n; popstate(); } }); };
  const history = {
    get state() { return entries[at]; },
    pushState(s: any) { at += 1; entries.splice(at, entries.length, s); },
    go, back: () => go(-1),
  };
  const router = vi.fn();
  const addEventListener = (_: string, cb: any, o?: any) => { listeners.push({ cb, capture: o === true, once: !!o?.once }); };
  const removeEventListener = (_: string, cb: any, o?: any) => { listeners = listeners.filter((l) => l.cb !== cb || l.capture !== (o === true)); };
  addEventListener('popstate', router);
  return { win: { history, location: { href: '/qr/1' }, addEventListener, removeEventListener } as any, history, router, entries, at: () => at };
}
const settle = () => new Promise((r) => setTimeout(r, 20));

describe('back button', () => {
  it('asks every time and stays on the page', async () => {
    const b = browser();
    const onBack = vi.fn();
    backGuard(b.win, onBack).arm();
    for (let i = 1; i <= 3; i++) {
      b.history.back();
      await settle();
      expect(onBack).toHaveBeenCalledTimes(i);
      expect(b.at()).toBe(2);
    }
    expect(b.router).not.toHaveBeenCalled();
  });

  it('comes back from a jump of several pages', async () => {
    const b = browser();
    const onBack = vi.fn();
    backGuard(b.win, onBack).arm();
    b.history.go(-2);
    await settle();
    expect(b.at()).toBe(2);
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it('never asks after release, and Back works normally again', async () => {
    const b = browser();
    const onBack = vi.fn();
    const guard = backGuard(b.win, onBack);
    guard.arm();
    await Promise.all([guard.release(), guard.release()]);
    expect(b.at()).toBe(1);
    b.history.back();
    await settle();
    expect(b.at()).toBe(0);
    expect(onBack).not.toHaveBeenCalled();
  });

  it('does not add a second entry after a reload or a remount', async () => {
    const b = browser();
    const first = backGuard(b.win, vi.fn());
    first.arm(); first.stop(); first.arm(); first.stop();
    const onBack = vi.fn();
    const guard = backGuard(b.win, onBack);
    guard.arm();
    expect(b.entries).toHaveLength(3);
    b.history.back();
    await settle();
    expect(onBack).toHaveBeenCalledTimes(1);
    await guard.release();
    expect(b.at()).toBe(1);
  });
});

it('within gives up on a server that never answers', async () => {
  vi.useFakeTimers();
  const stuck = within(6000, new Promise(() => {}));
  await vi.advanceTimersByTimeAsync(6000);
  expect(await stuck).toBeUndefined();
  expect(await within(6000, Promise.resolve('paid'))).toBe('paid');
});
