import { useEffect, useRef, useState } from 'react';
import { Siren, Volume2, VolumeX } from 'lucide-react';
import { useNavigate } from 'react-router';
import { useApp } from '../state';
import type { AdminSos } from '../safety/types';
import { useServerNow } from '../safety/state';
import { AlertCard } from './AlertCard';
import { alarmReady, alarmWanted, enableAlarm, startAlarm, stopAlarm } from './alarm';

/** Loads the alerts, and again on every change, every push and every 10 seconds. */
export function useAlerts() {
  const { backend, onLive } = useApp();
  const [value, setValue] = useState<AdminSos | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [skew, setSkew] = useState(0);
  const load = useRef(async () => {});
  load.current = async () => {
    try { const v = await backend.rpc<AdminSos>('volunteer_admin_sos'); setSkew(Date.parse(v.now) - Date.now()); setValue(v); setError(null); } catch (err) { setError(err); }
  };
  useEffect(() => {
    const again = () => { void load.current(); };
    again();
    const stop = onLive((e) => { if (e.type === 'sos' || e.type === 'connected') again(); });
    // Also in a hidden tab: this is the alarm.
    const poll = window.setInterval(again, 10_000);
    const push = (e: MessageEvent) => { if (e.data === 'sos') again(); };
    navigator.serviceWorker?.addEventListener('message', push);
    document.addEventListener('visibilitychange', again);
    return () => { stop(); window.clearInterval(poll); navigator.serviceWorker?.removeEventListener('message', push); document.removeEventListener('visibilitychange', again); };
  }, [onLive]);
  return { value, error, skew, load: () => load.current() };
}

/** Covers the screen of every administrator until one of them answers. */
export default function EmergencyWatch() {
  const { value, skew, load } = useAlerts();
  const now = useServerNow(1000, skew);
  const navigate = useNavigate();
  const [muted, setMuted] = useState<string | null>(null);
  const [ready, setReady] = useState(alarmReady);
  const panel = useRef<HTMLDivElement>(null);
  const waiting = (value?.alerts ?? []).filter((a) => a.status === 'sent' && !a.mine);
  const ids = waiting.map((a) => a.id).join();
  const loud = !!ids && muted !== ids;

  // Someone who switched the sound on before: the first tap on any screen unlocks it again.
  useEffect(() => {
    if (!alarmWanted() || alarmReady()) return;
    const unlock = () => { void enableAlarm().then(setReady); window.removeEventListener('pointerdown', unlock); };
    window.addEventListener('pointerdown', unlock);
    return () => window.removeEventListener('pointerdown', unlock);
  }, []);
  useEffect(() => { if (!loud) return; setReady(alarmReady()); startAlarm(); return stopAlarm; }, [loud]);
  useEffect(() => {
    if (!ids) return;
    panel.current?.focus();
    const overflow = document.body.style.overflow;
    const title = document.title;
    document.body.style.overflow = 'hidden';
    document.title = 'SOS! Volunteer needs assistance';
    return () => { document.body.style.overflow = overflow; document.title = title; };
  }, [ids]);

  if (!waiting.length) return null;
  return (
    <div ref={panel} tabIndex={-1} role="alertdialog" aria-modal="true" aria-label={`SOS from ${waiting.map((a) => a.name).join(', ')}`}
      className="sos-flash fixed inset-0 z-[60] overflow-y-auto bg-warn text-white outline-none">
      <div className="mx-auto max-w-[460px] px-5 pt-safe pb-safe">
        <div className="flex items-center gap-3 pb-4">
          <Siren className="size-9 shrink-0" aria-hidden />
          <h2 className="flex-1 text-[21px] leading-tight font-extrabold">{waiting.length === 1 ? 'SOS: volunteer needs assistance' : `${waiting.length} volunteers need assistance`}</h2>
          <button type="button" aria-label={muted === ids ? 'Turn the sound on' : 'Mute the alarm'} onClick={() => { if (muted === ids) { setMuted(null); void enableAlarm().then(setReady); } else setMuted(ids); }} className="grid size-12 shrink-0 place-items-center rounded-full bg-white/15">
            {muted === ids ? <VolumeX className="size-6" /> : <Volume2 className="size-6" />}</button>
        </div>
        {!ready && muted !== ids && <button type="button" onClick={() => void enableAlarm().then((ok) => { setReady(ok); if (ok) { stopAlarm(); startAlarm(); } })} className="mb-4 min-h-12 w-full rounded-2xl bg-white/15 px-4 text-[16px] font-bold">The browser has blocked the sound. Tap to turn it on</button>}
        {waiting.map((a) => <div key={a.id} className="mb-6 rounded-[24px] bg-black/15 p-5"><AlertCard a={a} now={now} onDark onChange={load} onAnswered={() => navigate('/admin?tab=emergency')} /></div>)}
      </div>
    </div>
  );
}
