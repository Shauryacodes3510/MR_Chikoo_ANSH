import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { codeOf, type Backend, type Dashboard, type LiveEvent } from './backend/types';
import { msToIstMidnight } from './lib/format';
import { celebrate } from './lib/feel';

interface AppState {
  backend: Backend;
  data: Dashboard | null;
  /** First load failed (offline, server problem). */
  error: unknown;
  refresh: () => Promise<void>;
  /** Live events for screens that show more than the dashboard (QR, ranks, history). */
  onLive: (cb: (e: LiveEvent) => void) => () => void;
  toast: (text: string) => void;
  toastText: string | null;
}
const Ctx = createContext<AppState | null>(null);
export const useApp = () => useContext(Ctx)!;

/** Loads the dashboard and keeps it right: realtime first, then a slow check in case realtime is down. */
export function AppProvider({ backend, onRejected, children }: { backend: Backend; onRejected: (code: string) => void; children: ReactNode }) {
  const [data, setData] = useState<Dashboard | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [toastText, setToastText] = useState<string | null>(null);
  const listeners = useRef(new Set<(e: LiveEvent) => void>());
  const last = useRef<Dashboard | null>(null);
  const request = useRef(0);
  const toastTimer = useRef(0);

  const toast = useCallback((text: string) => {
    setToastText(text);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastText(null), 3200);
  }, []);

  const refresh = useCallback(async () => {
    const mine = ++request.current;
    try {
      const next = await backend.rpc<Dashboard>('volunteer_dashboard');
      if (mine !== request.current) return;               // a newer answer is on its way
      const before = last.current;
      const target = next.today.target_paise;
      if (before && target && before.today.date === next.today.date && before.today.raised_paise < target && next.today.raised_paise >= target
        && next.today.raised_paise > before.today.raised_paise) {
        celebrate();
        toast('Daily target achieved!');
      }
      last.current = next;
      setData(next);
      setError(null);
    } catch (err) {
      const code = codeOf(err);
      if (code === 'not_volunteer' || code === 'signed_out') onRejected(code);
      else if (mine === request.current) setError(err);
    }
  }, [backend, onRejected, toast]);

  useEffect(() => {
    void refresh();
    let soon = 0;
    // 200 phones hear about every donation: spread their requests, and answer a burst with one refresh.
    const later = (ms: number) => { if (!soon) soon = window.setTimeout(() => { soon = 0; void refresh(); }, ms); };
    const stop = backend.subscribe((e) => {
      if (e.type === 'totals') {
        const raised = e.raised_paise;
        if (raised !== undefined) setData((d) => d && { ...d, campaign: { ...d.campaign, raised_paise: raised } });
        later(backend.demo ? 50 : 700 + Math.random() * 1800);
      } else if (e.type !== 'session') later(300);
      listeners.current.forEach((l) => l(e));
    });
    const awake = () => { if (document.visibilityState === 'visible') void refresh(); };
    const poll = window.setInterval(awake, 60_000);
    let midnight = 0;
    const nextDay = () => { midnight = window.setTimeout(() => { void refresh(); nextDay(); }, msToIstMidnight() + 1500); };
    nextDay();
    document.addEventListener('visibilitychange', awake);
    window.addEventListener('online', awake);
    return () => {
      stop(); window.clearTimeout(soon); window.clearInterval(poll); window.clearTimeout(midnight);
      document.removeEventListener('visibilitychange', awake); window.removeEventListener('online', awake);
    };
  }, [backend, refresh]);

  const onLive = useCallback((cb: (e: LiveEvent) => void) => { listeners.current.add(cb); return () => { listeners.current.delete(cb); }; }, []);
  const value = useMemo(() => ({ backend, data, error, refresh, onLive, toast, toastText }), [backend, data, error, refresh, onLive, toast, toastText]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
