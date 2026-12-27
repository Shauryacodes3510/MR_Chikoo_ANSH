import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { LocateFixed, Radar, X } from 'lucide-react';
import { codeOf, errorText } from '../backend/types';
import { useApp } from '../state';
import { Avatar, Button, Sheet, Skeleton, cx } from '../ui';
import { initials } from '../lib/format';
import { BLOCKED, StartShift } from './ShiftCard';
import { ago } from './geo';
import { useSafety, useServerNow } from './state';
import type { NearbyMapData, NearPerson } from './types';
import type { Pin } from './Map';

const MapView = lazy(() => import('./Map'));
const metres = (n: number) => `${n} metres away`;

export function NearbySection() {
  const { info, permission, nearby, setSharing, allowLocation } = useSafety();
  const { toast } = useApp();
  const [start, setStart] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [all, setAll] = useState(false);
  const [busy, setBusy] = useState(false);
  const [onMap, setOnMap] = useState<NearPerson | null>(null);
  if (!info) return <Skeleton className="h-[130px]" />;
  const { shift } = info;

  const run = async (work: () => Promise<unknown>) => { setBusy(true); try { await work(); } catch (err) { toast(errorText(err)); } setBusy(false); };
  const enable = () => run(async () => {
    const p = await allowLocation();
    if (p === 'denied' || p === 'unsupported') setBlocked(true);
    await setSharing(true, true);
  });
  // What stands between this person and the list, first things first
  const step: { text: string; button?: string; act?: () => void } | null =
    !shift ? { text: info.may_share || info.adult === null ? 'Start your shift and share your location to see volunteers around you.' : 'An admin has to confirm your guardian’s permission first.', button: info.may_share || info.adult === null ? 'Enable location' : undefined, act: () => setStart(true) }
      : !info.may_share ? { text: 'An admin has to confirm your guardian’s permission first.' }
        : !shift.location || permission !== 'granted' ? { text: permission === 'denied' && shift.location ? BLOCKED : 'Share your location to see volunteers within 400 metres. They can then see you too.', button: 'Enable location', act: enable }
          : !shift.nearby ? { text: 'You are hidden from other volunteers, so you cannot see them either.', button: 'Show me to nearby volunteers', act: () => run(() => setSharing(true, true)) }
            : !info.may_meet ? { text: 'An admin has to approve you before you and other volunteers can see each other.' }
              : !nearby || nearby.state === 'no_position' ? { text: 'Finding your position…' }
                : nearby.state === 'weak_gps' ? { text: 'Your position is not exact enough here. Try near a window or outside.' } : null;
  const people = step ? [] : nearby!.people;
  const row = (p: NearPerson) => <Row key={p.id} p={p} onMap={() => { setAll(false); setOnMap(p); }} />;
  return (
    <section aria-label="Nearby volunteers" className="rounded-[20px] border-[1.5px] border-line bg-white px-[18px] py-3.5">
      <h2 className="flex items-center gap-2.5 text-[19px] font-bold tracking-tight"><Radar className="size-6 text-brand" strokeWidth={2.2} aria-hidden />Nearby Volunteers
        {!step && <span aria-label={`${people.length} nearby`} className="ml-auto min-w-8 rounded-full bg-lav px-2.5 py-0.5 text-center text-[16px] text-brand-dark">{people.length}</span>}</h2>
      {step ? <><p className="mt-1.5 text-[15.5px] leading-snug font-medium text-soft">{step.text}</p>
        {step.button && <Button kind="outline" className="mt-3 min-h-12 text-[17px]" busy={busy} onClick={step.act}>{step.button}</Button>}</>
        : people.length === 0 ? <p className="mt-1.5 text-[16px] font-medium text-soft">No active volunteers nearby.</p>
          : <><ul className="mt-1 divide-y divide-line">{people.slice(0, 3).map(row)}</ul>
            {people.length > 3 && <Button kind="text" className="-mb-2 min-h-12 text-[16px]" onClick={() => setAll(true)}>View All Nearby</Button>}</>}
      <Sheet open={start} onClose={() => setStart(false)} title="Start your shift"><StartShift onDone={() => setStart(false)} /></Sheet>
      <Sheet open={blocked} onClose={() => setBlocked(false)} title="Location is blocked"><p className="mt-2 font-medium text-soft">{BLOCKED}</p><Button className="mt-5" onClick={() => setBlocked(false)}>OK</Button></Sheet>
      <Sheet open={all && people.length > 0} onClose={() => setAll(false)} title={`${people.length} nearby`}><ul className="mt-2 divide-y divide-line">{people.map(row)}</ul></Sheet>
      {onMap && <NearbyMap id={onMap.id} name={onMap.name} onClose={() => setOnMap(null)} />}
    </section>
  );
}

function Row({ p, onMap }: { p: NearPerson; onMap: () => void }) {
  return (
    <li className="flex items-center gap-3 py-2.5">
      <Avatar name={p.name} url={p.avatar_url} size={44} />
      <span className="min-w-0 flex-1"><span className="block truncate text-[17px] font-bold">{p.name}</span><span className="block text-[15px] font-medium text-soft">About {p.metres} m away</span></span>
      <button type="button" aria-label={`View ${p.name} on the map`} onClick={onMap} className="min-h-11 shrink-0 rounded-xl bg-lav px-3.5 text-[15px] font-bold text-brand-dark transition active:scale-[0.97]">View Map</button>
    </li>
  );
}

/** One person, asked again every 10 seconds. They disappear from the map as soon as the server says no. */
export function NearbyMap({ id, name, onClose }: { id: string; name: string; onClose: () => void }) {
  const { backend } = useApp();
  const [d, setD] = useState<NearbyMapData | null>(null);
  const [skew, setSkew] = useState(0);
  const [gone, setGone] = useState(false);
  const [offline, setOffline] = useState(false);
  const [focus, setFocus] = useState(0);
  const now = useServerNow(1000, skew);
  const close = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let on = true;
    const look = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const next = await backend.rpc<NearbyMapData>('volunteer_nearby_map', { p_volunteer: id });
        if (on) { setSkew(Date.parse(next.now) - Date.now()); setD(next); setGone(false); setOffline(false); }
      } catch (err) { if (on) { if (codeOf(err) === 'not_nearby') { setD(null); setGone(true); } else setOffline(true); } }
    };
    void look();
    const t = window.setInterval(look, 10_000);
    document.addEventListener('visibilitychange', look);
    return () => { on = false; window.clearInterval(t); document.removeEventListener('visibilitychange', look); };
  }, [backend, id]);
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    close.current?.focus();
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', key);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', key); document.body.style.overflow = overflow; opener?.focus?.(); };
  }, []);

  // Without internet the last answer may be shown for 90 seconds, not longer.
  const old = !!d && now - Date.parse(d.person.at) > 90_000;
  const pins = useMemo<Pin[]>(() => (!d || old ? [] : [
    { id: 'me', lat: d.me.lat, lng: d.me.lng, label: 'You', text: '', color: 'me', accuracy: d.me.accuracy },
    { id: d.person.id, lat: d.person.lat, lng: d.person.lng, label: d.person.name, text: initials(d.person.name), color: 'brand', accuracy: d.person.accuracy },
  ]), [d, old]);
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={`${name} on the map`} className="fixed inset-0 z-40 mx-auto flex max-w-[430px] flex-col bg-paper">
      <header className="flex items-center gap-3 px-[18px] pt-safe pb-3">
        <h2 className="min-w-0 flex-1 truncate text-[22px] font-extrabold tracking-tight">{name}</h2>
        <button ref={close} type="button" aria-label="Close map" onClick={onClose} className="-mr-2 grid size-12 place-items-center rounded-full bg-lav"><X className="size-6" strokeWidth={2.4} /></button>
      </header>
      <div className="relative min-h-0 flex-1">
        <Suspense fallback={<Skeleton className="size-full rounded-none" />}><MapView pins={pins} focus={focus} className="size-full" /></Suspense>
        {pins.length > 0 && <button type="button" aria-label="Recenter the map" onClick={() => setFocus(focus + 1)} className="absolute right-3 bottom-8 grid size-12 place-items-center rounded-full bg-white text-brand shadow-lg active:scale-95"><LocateFixed className="size-6" /></button>}
      </div>
      <div aria-live="polite" className="px-[18px] pt-4 pb-safe">
        {gone || old ? <p className="py-3 text-[17px] font-semibold">{gone ? `${name} is no longer nearby or has stopped sharing.` : 'The last position is too old to show. Waiting for a new one.'}</p>
          : !d ? (offline ? <p className="py-3 text-[17px] font-semibold">No internet connection. Trying again.</p> : <Skeleton className="h-16" />)
            : <><p className="text-[20px] font-extrabold">About {metres(d.metres)}</p>
              <p className="mt-1 font-medium text-soft">Updated {ago(d.person.at, now)}, exact to about {Math.max(1, Math.round(d.person.accuracy))} metres</p>
              {offline && <p className="mt-1 font-semibold text-warn">No internet connection. Trying again.</p>}</>}
      </div>
    </div>, document.body);
}
/** "Rahul is nearby." A tap opens the map, which asks the server again first. */
export function NearbyNotice() {
  const { arrived, clearArrived } = useSafety();
  const { toastText } = useApp();
  const [onMap, setOnMap] = useState<{ id: string; name: string } | null>(null);
  return (
    <>
      <AnimatePresence>
        {arrived && (
          <motion.div role="status" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.25 }}
            className={cx('fixed inset-x-0 z-30 mx-auto flex w-[calc(100%-1.5rem)] max-w-[406px] items-center rounded-[20px] border-[1.5px] border-line bg-white shadow-[0_8px_28px_rgb(25_11_61/0.18)] top-[max(0.75rem,env(safe-area-inset-top))]', toastText && 'mt-14')}>
            <button type="button" onClick={() => { setOnMap(arrived); clearArrived(); }} className="flex min-w-0 flex-1 items-center gap-3 py-3 pl-3.5 text-left">
              <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-lav text-brand"><Radar className="size-6" strokeWidth={2.2} aria-hidden /></span>
              <span className="min-w-0"><span className="block truncate text-[17px] font-bold">{arrived.name} is nearby.</span><span className="block text-[15px] font-medium text-soft">Approximately {metres(arrived.metres)}.</span></span>
            </button>
            <button type="button" aria-label="Close" onClick={clearArrived} className="grid size-12 shrink-0 place-items-center"><X className="size-5" /></button>
          </motion.div>
        )}
      </AnimatePresence>
      {onMap && <NearbyMap {...onMap} onClose={() => setOnMap(null)} />}
    </>
  );
}
