import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { freshness, metresBetween } from '../safety/geo';
import { startTracker } from '../safety/tracker';

describe('position tracker', () => {
  let page: EventTarget & { visibilityState: string };
  let at = { lat: 18.52, lng: 73.85 };
  let watching = 0;
  let denied = false;
  const position = () => ({ coords: { latitude: at.lat, longitude: at.lng, accuracy: 10 }, timestamp: Date.now() });

  beforeEach(() => {
    vi.useFakeTimers();
    at = { lat: 18.52, lng: 73.85 }; watching = 0; denied = false;
    page = Object.assign(new EventTarget(), { visibilityState: 'visible' });
    vi.stubGlobal('document', page);
    vi.stubGlobal('window', Object.assign(new EventTarget(), { setInterval, clearInterval }));
    vi.stubGlobal('localStorage', { setItem() {}, removeItem() {}, getItem: () => null });
    vi.stubGlobal('navigator', { onLine: true, geolocation: {
      getCurrentPosition: (ok: any, bad: any) => { if (denied) bad({ code: 1 }); else ok(position()); },
      watchPosition: () => { watching++; return 1; }, clearWatch: () => { watching--; },
    } });
  });
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });
  const show = async (state: string) => { page.visibilityState = state; page.dispatchEvent(new Event('visibilitychange')); await vi.advanceTimersByTimeAsync(0); };

  it('sends at once, about every minute when still and every 30 seconds when moving', async () => {
    const send = vi.fn(async () => {});
    const t = startTracker({ send, denied: () => {} });
    await vi.advanceTimersByTimeAsync(0);
    expect(send).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(300_000);
    const still = send.mock.calls.length - 1;
    expect(still).toBeGreaterThanOrEqual(4); expect(still).toBeLessThanOrEqual(6);
    send.mockClear();
    for (let i = 0; i < 30; i++) { at = { ...at, lat: at.lat + 0.0003 }; await vi.advanceTimersByTimeAsync(10_000); }
    expect(send.mock.calls.length).toBeGreaterThanOrEqual(6); expect(send.mock.calls.length).toBeLessThanOrEqual(11);
    t.stop();
  });

  it('is silent and switches GPS off while hidden, and sends again on return', async () => {
    const send = vi.fn(async () => {});
    const t = startTracker({ send, denied: () => {} });
    await vi.advanceTimersByTimeAsync(0);
    await show('hidden');
    expect(watching).toBe(0);
    await vi.advanceTimersByTimeAsync(600_000);
    expect(send).toHaveBeenCalledTimes(1);
    await show('visible');
    expect([watching, send.mock.calls.length]).toEqual([1, 2]);
    t.stop();
    expect(watching).toBe(0);
    await vi.advanceTimersByTimeAsync(120_000);
    expect(send).toHaveBeenCalledTimes(2);
  });

  it('stops when the permission is taken away', async () => {
    const send = vi.fn(async () => {});
    const gone = vi.fn();
    denied = true;
    startTracker({ send, denied: gone });
    await vi.advanceTimersByTimeAsync(120_000);
    expect([send.mock.calls.length, gone.mock.calls.length, watching]).toEqual([0, 1, 0]);
  });
});

it('labels old positions', () => {
  const now = Date.parse('2027-01-01T10:00:00Z');
  const at = (s: number) => new Date(now - s * 1000).toISOString();
  expect([0, 90, 91, 300, 301].map((s) => freshness(at(s), now))).toEqual(['recent', 'recent', 'stale', 'stale', 'offline']);
  expect(freshness(null, now)).toBe('offline');
  expect(metresBetween({ lat: 18.52, lng: 73.85 }, { lat: 18.521, lng: 73.85 })).toBeCloseTo(111, 0);
});
