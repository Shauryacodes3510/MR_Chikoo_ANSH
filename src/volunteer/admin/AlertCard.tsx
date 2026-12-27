import { lazy, Suspense, useMemo, useState } from 'react';
import { Phone } from 'lucide-react';
import { useApp } from '../state';
import { Skeleton, cx } from '../ui';
import { dateOf, initials, timeOf } from '../lib/format';
import { ago, freshness } from '../safety/geo';
import type { AdminAlert, SosStatus } from '../safety/types';
import { useAction } from './parts';

const MapView = lazy(() => import('../safety/Map'));
export const SOS_STATUS: Record<SosStatus, string> = { sent: 'Not answered', acknowledged: 'Acknowledged', in_progress: 'Assistance in progress', resolved: 'Resolved', cancelled: 'Cancelled by the volunteer' };

function Info({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="flex justify-between gap-4 border-b border-current/20 py-2 last:border-0"><dt className="shrink-0 font-medium opacity-85">{label}</dt><dd className="min-w-0 text-right font-bold break-words">{children}</dd></div>;
}

/** Everything about one open alert. Used by the red overlay and by the Emergency tab. */
export function AlertCard({ a, now, onDark, onChange, onAnswered }: { a: AdminAlert; now: number; onDark?: boolean; onChange: () => Promise<void> | void; onAnswered?: () => void }) {
  const { backend } = useApp();
  const { busy, run } = useAction();
  const [map, setMap] = useState(false);
  const [focus, setFocus] = useState(0);
  const old = freshness(a.location_at, now) !== 'recent';
  const pins = useMemo(() => (a.lat === null || a.lng === null ? [] : [{ id: a.id, lat: a.lat, lng: a.lng, label: a.name, text: initials(a.name), color: 'red' as const, accuracy: a.accuracy }]), [a.id, a.lat, a.lng, a.accuracy, a.name]);
  const set = async (p_status: string, done: string) => {
    const ok = await run(() => backend.rpc('volunteer_admin_sos_set', { p_alert: a.id, p_status }), done);
    await onChange();
    if (ok) onAnswered?.();
  };
  const strong = cx('flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl px-4 text-[17px] font-bold transition active:scale-[0.98] disabled:opacity-60', onDark ? 'bg-white text-warn' : 'bg-warn text-white');
  const soft = cx('min-h-[52px] rounded-2xl border-[1.5px] px-3 text-[16px] font-bold transition active:scale-[0.98] disabled:opacity-60', onDark ? 'border-white/70 text-white' : 'border-warn text-warn');
  return (
    <div>
      <p className="text-[27px] leading-tight font-extrabold tracking-tight">{a.name}</p>
      <dl className="mt-2 text-[16px]">
        <Info label="Volunteer ID">{a.code}</Info>
        <Info label="Number">{a.phone ?? 'Not given'}</Info>
        <Info label="SOS sent"><span aria-live="off">{ago(a.created_at, now)}</span>, {timeOf(a.created_at)}</Info>
        <Info label="Location">{!a.location_at ? 'Not shared' : a.lat === null ? 'Deleted' : old ? 'Last known' : 'Recent'}</Info>
        {a.location_at && <Info label="Location from">{ago(a.location_at, now)}, {timeOf(a.location_at)}</Info>}
        {a.accuracy !== null && a.lat !== null && <Info label="Exact to">about {Math.max(1, Math.round(a.accuracy))} metres</Info>}
        <Info label="Status">{SOS_STATUS[a.status]}{a.admin && `, ${a.admin}`}</Info>
      </dl>
      {map && pins.length > 0 && <Suspense fallback={<Skeleton className="mt-3 h-64" />}><MapView pins={pins} focus={focus} className="mt-3 h-64 rounded-2xl" /></Suspense>}
      <div className="mt-4 flex flex-col gap-2.5">
        {a.status === 'sent' && <button type="button" disabled={busy} className={strong} onClick={() => set('acknowledged', 'Acknowledged')}>Acknowledge</button>}
        {a.phone && <a href={`tel:+91${a.phone}`} className={a.status === 'sent' ? cx(soft, 'flex items-center justify-center gap-2') : strong}><Phone className="size-5" strokeWidth={2.3} aria-hidden />Call Volunteer</a>}
        <div className="grid grid-cols-2 gap-2.5">
          <button type="button" disabled={!pins.length} className={cx(soft, a.status === 'in_progress' && 'col-span-2')} onClick={() => { setMap(!map); setFocus(focus + 1); }}>{!pins.length ? 'No location' : map ? 'Hide Location' : 'View Location'}</button>
          {a.status !== 'in_progress' && <button type="button" disabled={busy} className={soft} onClick={() => set('in_progress', 'Marked in progress')}>Mark In Progress</button>}
          <button type="button" disabled={busy} className={cx(soft, 'col-span-2')} onClick={() => set('resolved', 'Resolved')}>Mark Resolved</button>
        </div>
        {pins.length > 0 && <a href={`https://www.google.com/maps/dir/?api=1&destination=${a.lat},${a.lng}`} target="_blank" rel="noreferrer" className="min-h-11 content-center text-center text-[16px] font-bold underline underline-offset-4">Directions in Google Maps</a>}
      </div>
    </div>
  );
}

const EVENT: Record<string, string> = { created: 'SOS sent', push_first: 'Push sent to the main admins', push_backup: 'Push sent to the backup admins', push_repeat: 'Push sent again to everyone', acknowledged: 'Acknowledged', in_progress: 'Assistance in progress', resolved: 'Resolved', cancelled: 'Cancelled' };
export function EventList({ a }: { a: AdminAlert }) {
  return (
    <ol className="mt-2 text-[14.5px]">{a.events.map((e, i) => (
      <li key={i} className="flex gap-3 py-1"><time className="shrink-0 font-medium text-soft" title={dateOf(e.at)}>{timeOf(e.at)}</time><span className="font-medium">{EVENT[e.type] ?? e.type}{e.by && ` by ${e.by}`}{e.detail && ` (${e.detail === '1 devices' ? '1 device' : e.detail})`}</span></li>
    ))}</ol>
  );
}
