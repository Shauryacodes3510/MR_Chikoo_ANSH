import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppError, codeOf } from '../backend/types';
import { useApp } from '../state';
import { buzz } from '../lib/feel';
import { ageMs, askForLocation, currentPosition, locationPermission, type Permission } from './geo';
import { startTracker } from './tracker';
import { sosOpen, type Nearby, type NearPerson, type ShiftInfo, type Sos } from './types';

/** What the person sees about their SOS. 'failed' = the server does not have it. */
export type SosView = { phase: 'none' } | { phase: 'sending' | 'failed'; key: string } | { phase: 'alert'; alert: Sos };

interface SafetyState {
  info: ShiftInfo | null;
  permission: Permission | null;
  /** Sharing is on, allowed, and the last position reached the server less than 90 seconds ago. */
  live: boolean;
  nearby: Nearby | null;
  arrived: Pick<NearPerson, 'id' | 'name' | 'metres'> | null;
  clearArrived: () => void;
  startShift: (choice: { adult: boolean | null; location: boolean; nearby: boolean }) => Promise<void>;
  endShift: () => Promise<void>;
  setSharing: (location: boolean, nearby: boolean) => Promise<void>;
  setAlerts: (on: boolean) => Promise<void>;
  /** After a tap: opens the browser's location question. */
  allowLocation: () => Promise<Permission>;
  sos: SosView;
  sendSos: () => void;
  retrySos: () => void;
  cancelSos: () => Promise<void>;
  sendSosLocation: () => Promise<boolean>;
  closeSos: () => void;
  /** Server time minus phone time. */
  skew: number;
}
const Ctx = createContext<SafetyState | null>(null);
export const useSafety = () => useContext(Ctx)!;

const FRESH_MS = 90_000;
const SOS_TIMEOUT_MS = 10_000;

export function SafetyProvider({ children }: { children: ReactNode }) {
  const { backend, onLive, data } = useApp();
  // The first answer of the server also creates the profile of a new volunteer, so nothing is asked before it.
  const me = data?.me.id;
  const [info, setInfo] = useState<ShiftInfo | null>(null);
  const [permission, setPermission] = useState<Permission | null>(null);
  const [nearby, setNearby] = useState<Nearby | null>(null);
  const [live, setLive] = useState(false);
  const [arrived, setArrived] = useState<SafetyState['arrived']>(null);
  const [sos, setSos] = useState<SosView>({ phase: 'none' });
  const [skew, setSkew] = useState(0);
  const freshTimer = useRef(0);
  const sosNow = useRef(sos);
  sosNow.current = sos;

  /* ── Shift and position ─────────────────────────────────────────────── */

  const take = useCallback((next: ShiftInfo) => { setInfo(next); setSkew(Date.parse(next.now) - Date.now()); }, []);
  const load = useCallback(async () => {
    try {
      const [next, allowed] = await Promise.all([backend.rpc<ShiftInfo>('volunteer_shift'), locationPermission()]);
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

  const shift = info?.shift ?? null;
  // The shift ends on this screen at the same moment as on the server.
  useEffect(() => {
    if (!shift) return;
    const t = window.setTimeout(() => void load(), Math.max(1000, Date.parse(shift.expires_at) - Date.now() - skew + 1000));
    return () => window.clearTimeout(t);
  }, [shift?.id, shift?.expires_at, skew, load]);

  const track = !!shift?.location && permission === 'granted';
  useEffect(() => {
    const forget = () => { window.clearTimeout(freshTimer.current); setLive(false); setNearby(null); };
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
        } catch (err) { if (on && codeOf(err) === 'no_shift') { forget(); void load(); } }
      },
    });
    return () => { on = false; tracker.stop(); forget(); };
  }, [track, shift?.id, shift?.nearby, info?.may_meet, backend, load]);

  useEffect(() => {
    if (!arrived) return;
    const t = window.setTimeout(() => setArrived(null), 9000);
    return () => window.clearTimeout(t);
  }, [arrived]);
  const clearArrived = useCallback(() => setArrived(null), []);

  const allowLocation = useCallback(async () => { const p = await askForLocation(); setPermission(p); return p; }, []);
  const startShift = useCallback(async ({ adult, location, nearby: near }: { adult: boolean | null; location: boolean; nearby: boolean }) => {
    take(await backend.rpc<ShiftInfo>('volunteer_shift_start', { p_adult: adult, p_location: location, p_nearby: near }));
  }, [backend, take]);
  const endShift = useCallback(async () => { take(await backend.rpc<ShiftInfo>('volunteer_shift_end')); }, [backend, take]);
  const setSharing = useCallback(async (location: boolean, near: boolean) => { take(await backend.rpc<ShiftInfo>('volunteer_shift_sharing', { p_location: location, p_nearby: near })); }, [backend, take]);
  const setAlerts = useCallback(async (on: boolean) => { take(await backend.rpc<ShiftInfo>('volunteer_nearby_alerts', { p_on: on })); }, [backend, take]);

  /* ── SOS ────────────────────────────────────────────────────────────── */

  const wakeAdmins = useCallback(() => { void backend.api('/sos/dispatch').catch(() => {}); }, [backend]);

  const locate = useCallback(async (id: string) => {
    try {
      const p = await currentPosition({ maximumAge: 5000 });
      const alert = await backend.rpc<Sos>('volunteer_sos_location', { p_alert: id, p_lat: p.coords.latitude, p_lng: p.coords.longitude, p_accuracy: p.coords.accuracy, p_age_ms: ageMs(p) });
      setSos((s) => (s.phase === 'alert' && s.alert.id === id ? { phase: 'alert', alert } : s));
      setPermission('granted');
      return true;
    } catch (err: any) { if (err?.code === 1) setPermission('denied'); return false; }
  }, [backend]);

  const attempt = useCallback((key: string) => {
    setSos({ phase: 'sending', key });
    // A slow answer still counts when it comes. Nothing is ever sent again without a tap.
    const fail = () => setSos((s) => (s.phase === 'sending' && s.key === key ? { phase: 'failed', key } : s));
    if (!navigator.onLine) { fail(); return; }
    const timer = window.setTimeout(fail, SOS_TIMEOUT_MS);
    backend.rpc<Sos>('volunteer_sos_start', { p_client_key: key }).then((alert) => {
      setSos({ phase: 'alert', alert });
      buzz([60, 60, 60]);
      wakeAdmins();
      void locate(alert.id);
    }, fail).finally(() => window.clearTimeout(timer));
  }, [backend, locate, wakeAdmins]);

  const sendSos = useCallback(() => {
    const s = sosNow.current;
    if (s.phase === 'sending' || (s.phase === 'alert' && sosOpen(s.alert.status))) return;
    attempt(crypto.randomUUID());
  }, [attempt]);
  const retrySos = useCallback(() => { if (sosNow.current.phase === 'failed') attempt((sosNow.current as { key: string }).key); }, [attempt]);
  const closeSos = useCallback(() => setSos((s) => (s.phase === 'failed' || (s.phase === 'alert' && !sosOpen(s.alert.status)) ? { phase: 'none' } : s)), []);

  const openId = sos.phase === 'alert' && sosOpen(sos.alert.status) ? sos.alert.id : null;
  const check = useCallback(async () => {
    const s = sosNow.current;
    if (s.phase === 'sending') return;
    try {
      const alert = await backend.rpc<Sos | null>('volunteer_sos', { p_alert: s.phase === 'alert' ? s.alert.id : null });
      if (alert) setSos((now) => (now.phase === 'none' || now.phase === 'failed' || (now.phase === 'alert' && now.alert.id === alert.id) ? { phase: 'alert', alert } : now));
    } catch { /* the screen says when it was last updated */ }
  }, [backend]);

  // Finds an open alert after a reload, and hears about an admin's answer.
  useEffect(() => { if (!me) return; void check(); return onLive((e) => { if (e.type === 'sos' || e.type === 'connected') void check(); }); }, [check, onLive, me]);
  const waiting = sos.phase === 'alert' && sos.alert.status === 'sent';
  useEffect(() => {
    if (!openId) return;
    let n = 0;
    const t = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      void check();
      if (waiting && ++n % 2 === 0) wakeAdmins();      // moves the alert to the backup admins even if the scheduler is down
    }, 5000);
    const wake = () => { if (document.visibilityState === 'visible') { void check(); if (waiting) wakeAdmins(); } };
    document.addEventListener('visibilitychange', wake);
    window.addEventListener('online', wake);
    return () => { window.clearInterval(t); document.removeEventListener('visibilitychange', wake); window.removeEventListener('online', wake); };
  }, [openId, waiting, check, wakeAdmins]);
  useEffect(() => {
    if (!openId || permission !== 'granted') return;
    const t = window.setInterval(() => { if (document.visibilityState === 'visible') void locate(openId); }, 30_000);
    return () => window.clearInterval(t);
  }, [openId, permission, locate]);

  const cancelSos = useCallback(async () => {
    const s = sosNow.current;
    if (s.phase !== 'alert') throw new AppError('unknown');
    setSos({ phase: 'alert', alert: await backend.rpc<Sos>('volunteer_sos_cancel', { p_alert: s.alert.id }) });
  }, [backend]);
  const sendSosLocation = useCallback(async () => { const s = sosNow.current; return s.phase === 'alert' ? locate(s.alert.id) : false; }, [locate]);

  const value = useMemo(() => ({ info, permission, live, nearby, arrived, clearArrived, startShift, endShift, setSharing, setAlerts, allowLocation, sos, sendSos, retrySos, cancelSos, sendSosLocation, closeSos, skew }),
    [info, permission, live, nearby, arrived, clearArrived, startShift, endShift, setSharing, setAlerts, allowLocation, sos, sendSos, retrySos, cancelSos, sendSosLocation, closeSos, skew]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** Re-renders every few seconds. Returns the server's time. */
export function useServerNow(everyMs = 1000, skew = 0): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = window.setInterval(() => setNow(Date.now()), everyMs); return () => window.clearInterval(t); }, [everyMs]);
  return now + skew;
}
