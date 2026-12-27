import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { codeOf } from '../backend/types';
import { useApp } from '../state';
import { buzz } from '../lib/feel';
import { ageMs, askForLocation, locationPermission, type Permission } from './geo';
import { startTracker } from './tracker';
import type { Nearby, NearPerson, ShiftInfo } from './types';

interface SafetyState {
  info: ShiftInfo | null;
  permission: Permission | null;
  /** The shift is on, location is allowed, and the last position reached the server less than 90 seconds ago. */
  live: boolean;
  nearby: Nearby | null;
  arrived: Pick<NearPerson, 'id' | 'name' | 'metres'> | null;
  clearArrived: () => void;
  /** Starts (true) or ends (false) the shift. `adult` is needed the first time only. */
  setSharing: (location: boolean, nearby: boolean, adult?: boolean | null) => Promise<void>;
  setAlerts: (on: boolean) => Promise<void>;
  /** After a tap: opens the browser's location question. */
  allowLocation: () => Promise<Permission>;
  /** Server time minus phone time. */
  skew: number;
}
const Ctx = createContext<SafetyState | null>(null);
export const useSafety = () => useContext(Ctx)!;

const FRESH_MS = 90_000;

export function SafetyProvider({ children }: { children: ReactNode }) {
  const { backend, data } = useApp();
  // The first answer of the server also creates the profile of a new volunteer, so nothing is asked before it.
  const me = data?.me.id;
  const [info, setInfo] = useState<ShiftInfo | null>(null);
  const [permission, setPermission] = useState<Permission | null>(null);
  const [nearby, setNearby] = useState<Nearby | null>(null);
  const [live, setLive] = useState(false);
  const [arrived, setArrived] = useState<SafetyState['arrived']>(null);
  const [skew, setSkew] = useState(0);
  const freshTimer = useRef(0);

  /* ── Shift and position ─────────────────────────────────────────────── */

  const take = useCallback((next: ShiftInfo) => { setInfo(next); setSkew(Date.parse(next.now) - Date.now()); }, []);
  const load = useCallback(async () => {
    try {
      const [next, allowed] = await Promise.all([backend.rpc<ShiftInfo>('volunteer_sharing'), locationPermission()]);
      take(next); setPermission(allowed);
    } catch { /* offline: keep what is shown, try again when the app wakes up */ }
  }, [backend, take]);

  useEffect(() => {
    if (!me) return;
    void load();
    const wake = () => { if (document.visibilityState === 'visible') void load(); };
    const poll = window.setInterval(wake, 5 * 60_000);
    document.addEventListener('visibilitychange', wake);
    window.addEventListener('online', wake);
    return () => { window.clearInterval(poll); document.removeEventListener('visibilitychange', wake); window.removeEventListener('online', wake); };
  }, [load, me]);

  const allowLocation = useCallback(async () => { const p = await askForLocation(); setPermission(p); return p; }, []);
  const on = !!info?.on;
  // The shift goes on after the app was closed. If this browser asks again (iPhones do), open the question by itself, once per visit.
  const asked = useRef(false);
  useEffect(() => { if (on && permission === 'prompt' && !asked.current) { asked.current = true; void allowLocation(); } }, [on, permission, allowLocation]);

  const track = on && !info?.paused && permission === 'granted';
  useEffect(() => {
    const forget = () => { window.clearTimeout(freshTimer.current); setLive(false); setNearby(null); setArrived(null); };
    if (!track) { forget(); return; }
    let on = true;
    const tracker = startTracker({
      denied: () => { if (on) { setPermission('denied'); forget(); } },
      send: async (p) => {
        try {
          const out = await backend.rpc<{ nearby: Nearby; arrived: NearPerson[] }>('volunteer_location_save',
            { p_lat: p.coords.latitude, p_lng: p.coords.longitude, p_accuracy: p.coords.accuracy, p_age_ms: ageMs(p) });
          if (!on) return;
          setNearby(out.nearby); setLive(true);
          // Old answers must not stay on the screen when the phone goes quiet.
          window.clearTimeout(freshTimer.current);
          freshTimer.current = window.setTimeout(forget, FRESH_MS);
          if (out.arrived[0]) { setArrived(out.arrived[0]); buzz(20); }
        } catch (err) { if (on && codeOf(err) === 'sharing_off') { forget(); void load(); } }
      },
    });
    return () => { on = false; tracker.stop(); forget(); };
  }, [track, info?.nearby, info?.may_meet, backend, load]);

  useEffect(() => {
    if (!arrived) return;
    const t = window.setTimeout(() => setArrived(null), 9000);
    return () => window.clearTimeout(t);
  }, [arrived]);
  const clearArrived = useCallback(() => setArrived(null), []);

  const setSharing = useCallback(async (location: boolean, near: boolean, adult: boolean | null = null) => {
    take(await backend.rpc<ShiftInfo>('volunteer_sharing_set', { p_adult: adult, p_location: location, p_nearby: near }));
  }, [backend, take]);
  const setAlerts = useCallback(async (on: boolean) => { take(await backend.rpc<ShiftInfo>('volunteer_nearby_alerts', { p_on: on })); }, [backend, take]);

  const value = useMemo(() => ({ info, permission, live, nearby, arrived, clearArrived, setSharing, setAlerts, allowLocation, skew }),
    [info, permission, live, nearby, arrived, clearArrived, setSharing, setAlerts, allowLocation, skew]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** Re-renders every few seconds. Returns the server's time. */
export function useServerNow(everyMs = 1000, skew = 0): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = window.setInterval(() => setNow(Date.now()), everyMs); return () => window.clearInterval(t); }, [everyMs]);
  return now + skew;
}
