import { ageMs, currentPosition, metresBetween } from './geo';

/** How often a moving phone sends its position. A phone that stays in place sends every 60 seconds, so it never looks stale (90 s). */
const SEND_MS = Math.max(15, Math.min(60, Number(import.meta.env.VITE_VOLUNTEER_LOCATION_SECONDS) || 30)) * 1000;
const STILL_MS = 60_000;
const MOVED_METRES = 15;

export interface TrackerHooks {
  send: (p: GeolocationPosition) => Promise<void>;
  denied: () => void;
}

/** Follows the phone while the page is visible. GPS is off while it is hidden: a web page may not run in the background. */
export function startTracker({ send, denied }: TrackerHooks): { stop: () => void; now: () => void } {
  let watch: number | null = null;
  let last: GeolocationPosition | null = null;
  let sent: { lat: number; lng: number; at: number } | null = null;
  let busy = false;
  let stopped = false;

  const failed = (e: any) => { if (e?.code === 1 && !stopped) { stop(); denied(); } };
  const got = (p: GeolocationPosition) => { if (!stopped && (!last || p.timestamp >= last.timestamp)) { last = p; void maybeSend(); } };

  async function maybeSend(force = false) {
    if (!last || busy || stopped || document.visibilityState !== 'visible' || !navigator.onLine || ageMs(last) > 60_000) return;
    const here = { lat: last.coords.latitude, lng: last.coords.longitude };
    const waited = sent ? Date.now() - sent.at : Infinity;
    if (!force && waited < STILL_MS - 5000 && (waited < SEND_MS || metresBetween(sent!, here) < MOVED_METRES)) return;
    busy = true;
    // Counted as sent even when it fails, so a problem never turns into a flood of requests.
    sent = { ...here, at: Date.now() };
    try { await send(last); } finally { busy = false; }
  }
  /** Phones that lie still stop reporting, so ask. */
  const look = (maximumAge: number) => currentPosition({ maximumAge }).then(got, failed);
  const tick = () => {
    if (document.visibilityState !== 'visible') return;
    if (!last || ageMs(last) > 40_000) void look(20_000); else void maybeSend();
  };
  const listen = () => { if (watch === null) watch = navigator.geolocation.watchPosition(got, failed, { enableHighAccuracy: true, maximumAge: 10_000 }); };
  const rest = () => { if (watch !== null) navigator.geolocation.clearWatch(watch); watch = null; };
  const wake = () => {
    if (stopped) return;
    if (document.visibilityState !== 'visible') { rest(); return; }
    listen();
    void look(5000).then(() => maybeSend(!sent || Date.now() - sent.at > 10_000));
  };
  const timer = window.setInterval(tick, 10_000);
  document.addEventListener('visibilitychange', wake);
  window.addEventListener('online', wake);
  window.addEventListener('pageshow', wake);
  function stop() {
    stopped = true;
    rest();
    window.clearInterval(timer);
    document.removeEventListener('visibilitychange', wake);
    window.removeEventListener('online', wake);
    window.removeEventListener('pageshow', wake);
  }
  wake();
  return { stop, now: wake };
}
