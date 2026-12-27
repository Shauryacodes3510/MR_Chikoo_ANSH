export type Permission = 'granted' | 'denied' | 'prompt' | 'unsupported';

const GRANTED_KEY = 'volunteer-location-granted';
const remember = (yes: boolean) => { try { if (yes) localStorage.setItem(GRANTED_KEY, '1'); else localStorage.removeItem(GRANTED_KEY); } catch { /* private mode */ } };

/** Never opens the browser's question. */
export async function locationPermission(): Promise<Permission> {
  if (!('geolocation' in navigator)) return 'unsupported';
  try { return (await navigator.permissions.query({ name: 'geolocation' })).state; } catch {
    // Older iPhones cannot be asked. It worked before = it may still work; otherwise wait for a tap.
    try { return localStorage.getItem(GRANTED_KEY) ? 'granted' : 'prompt'; } catch { return 'prompt'; }
  }
}

export function currentPosition(options: PositionOptions = {}): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) { reject(new Error('unsupported')); return; }
    navigator.geolocation.getCurrentPosition((p) => { remember(true); resolve(p); }, (e) => { if (e.code === 1) remember(false); reject(e); },
      { enableHighAccuracy: true, timeout: 15_000, maximumAge: 10_000, ...options });
  });
}

/** Opens the browser's question. Call only after a tap. */
export async function askForLocation(): Promise<Permission> {
  try { await currentPosition({ maximumAge: 60_000 }); return 'granted'; } catch (err: any) {
    if (err?.code === 1) return 'denied';
    if (err?.message === 'unsupported') return 'unsupported';
    return locationPermission();                    // allowed, but no signal right now
  }
}

export const ageMs = (p: GeolocationPosition) => Math.max(0, Date.now() - p.timestamp);

/** Straight-line metres. Only to decide whether the phone has moved; the server measures distances between people. */
export function metresBetween(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const rad = Math.PI / 180;
  const x = (b.lng - a.lng) * rad * Math.cos(((a.lat + b.lat) / 2) * rad);
  return Math.hypot(x, (b.lat - a.lat) * rad) * 6_371_000;
}

/** "12 seconds ago". `now` is in the server's time. */
export function ago(iso: string, now: number): string {
  const s = Math.max(0, Math.round((now - Date.parse(iso)) / 1000));
  const say = (n: number, unit: string) => `${n} ${unit}${n === 1 ? '' : 's'} ago`;
  return s < 5 ? 'just now' : s < 60 ? say(s, 'second') : s < 3600 ? say(Math.floor(s / 60), 'minute') : s < 86_400 ? say(Math.floor(s / 3600), 'hour') : say(Math.floor(s / 86_400), 'day');
}
/** "2 h 5 min" */
export function howLong(fromIso: string, now: number): string {
  const min = Math.max(0, Math.floor((now - Date.parse(fromIso)) / 60_000));
  return min < 60 ? `${min} min` : `${Math.floor(min / 60)} h ${min % 60} min`;
}

export type Freshness = 'recent' | 'stale' | 'offline';
/** Up to 90 seconds old = recent, up to 5 minutes = stale, then only the last known position. */
export function freshness(iso: string | null, now: number): Freshness {
  const s = iso ? (now - Date.parse(iso)) / 1000 : Infinity;
  return s <= 90 ? 'recent' : s <= 300 ? 'stale' : 'offline';
}
