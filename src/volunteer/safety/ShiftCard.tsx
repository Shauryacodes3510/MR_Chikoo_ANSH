import { useState } from 'react';
import { MapPin, MapPinOff } from 'lucide-react';
import { errorText } from '../backend/types';
import { useApp } from '../state';
import { Button, ErrorLine, Sheet, Skeleton, cx } from '../ui';
import { timeOf } from '../lib/format';
import { useSafety } from './state';

export const BLOCKED = 'Location is blocked for this site. Open your browser’s site settings, allow Location, and come back.';

export function Switch({ on, onChange, label, hint, disabled }: { on: boolean; onChange: (on: boolean) => void; label: string; hint?: string; disabled?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={on} disabled={disabled} onClick={() => onChange(!on)} className="flex w-full items-start gap-3 py-2.5 text-left disabled:opacity-55">
      <span className="min-w-0 flex-1"><span className="block text-[17px] font-bold">{label}</span>{hint && <span className="mt-0.5 block text-[15px] leading-snug font-medium text-soft">{hint}</span>}</span>
      <span aria-hidden className={cx('mt-0.5 h-[30px] w-[52px] shrink-0 rounded-full p-[3px] transition-colors', on ? 'bg-brand' : 'bg-[#a99fbd]')}>
        <span className={cx('block size-6 rounded-full bg-white transition-transform', on && 'translate-x-[22px]')} /></span>
    </button>
  );
}

const ADMINS = 'So the team can find and help you. Only campaign admins see it.';
const NEARBY = 'Volunteers within 400 metres see your first name, distance and position, and you see theirs. Never your number.';
const RULES = 'Only your latest position is kept. It is sent only while this app is open, and deleted when you stop or your shift ends.';

/** Start, end, and what is shared. */
export function ShiftCard() {
  const { info, permission, live, endShift } = useSafety();
  const { toast } = useApp();
  const [sheet, setSheet] = useState<'start' | 'sharing' | 'end' | null>(null);
  const [busy, setBusy] = useState(false);
  if (!info) return <Skeleton className="h-[86px]" />;
  const { shift } = info;
  const status = !shift ? 'Up to 8 hours. You choose what to share.'
    : !shift.location ? 'Location sharing is off'
      : permission === 'denied' || permission === 'unsupported' ? 'Location is blocked on this phone'
        : permission === 'prompt' ? 'Location is not allowed yet'
          : !live ? 'Finding your position…'
            : shift.nearby && info.may_meet ? 'Sharing location with admins and nearby volunteers' : 'Sharing location with admins';
  return (
    <section aria-label="My shift" className="rounded-[20px] border-[1.5px] border-line bg-white py-3.5 pr-3.5 pl-[18px]">
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <h2 className="text-[19px] leading-tight font-bold tracking-tight">{shift ? `On shift until ${timeOf(shift.expires_at)}` : 'Your shift'}</h2>
          <p role="status" className="mt-1 flex items-center gap-2 text-[15.5px] leading-snug font-medium text-soft">
            {live && <span aria-hidden className="relative grid size-2.5 shrink-0"><span className="absolute inset-0 animate-ping rounded-full bg-brand opacity-60 motion-reduce:hidden" /><span className="size-2.5 rounded-full bg-brand" /></span>}{status}
          </p>
        </div>
        <button type="button" onClick={() => setSheet(shift ? 'end' : 'start')} className={cx('min-h-12 shrink-0 rounded-2xl px-4 text-[16px] font-bold transition active:scale-[0.97]', shift ? 'bg-lav text-brand-dark' : 'bg-brand text-white')}>{shift ? 'End shift' : 'Start shift'}</button>
      </div>
      {shift && <button type="button" onClick={() => setSheet('sharing')} className="-mb-1.5 flex min-h-11 items-center gap-1.5 text-[16px] font-bold text-brand">
        {shift.location ? <MapPin className="size-5" aria-hidden /> : <MapPinOff className="size-5" aria-hidden />}Change sharing</button>}
      <Sheet open={sheet === 'start'} onClose={() => setSheet(null)} title="Start your shift"><StartShift onDone={() => setSheet(null)} /></Sheet>
      <Sheet open={sheet === 'sharing' && !!shift} onClose={() => setSheet(null)} title="What you share"><Sharing onDone={() => setSheet(null)} /></Sheet>
      <Sheet open={sheet === 'end'} onClose={() => setSheet(null)} title="End your shift?">
        <p className="mt-2 font-medium text-soft">Location sharing stops and your last position is deleted.</p>
        <Button className="mt-5" busy={busy} onClick={async () => { setBusy(true); try { await endShift(); setSheet(null); toast('Shift ended'); } catch (err) { toast(errorText(err)); } setBusy(false); }}>End shift</Button>
        <Button kind="text" onClick={() => setSheet(null)}>Keep going</Button>
      </Sheet>
    </section>
  );
}

export function StartShift({ onDone }: { onDone: () => void }) {
  const { info, startShift, allowLocation } = useSafety();
  const { toast } = useApp();
  const [adult, setAdult] = useState<boolean | null>(info?.adult ?? null);
  const [location, setLocation] = useState(false);
  const [nearby, setNearby] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (!info) return null;
  const mayShare = info.may_share || (info.adult === null && adult === true);
  const start = async () => {
    setBusy(true); setError(null);
    try {
      // The browser's question comes first: it may only open right after a tap.
      const allowed = location && mayShare ? await allowLocation() : null;
      await startShift({ adult, location: location && mayShare, nearby: nearby && location && mayShare });
      toast(allowed && allowed !== 'granted' ? 'Shift started without location' : 'Shift started');
      onDone();
    } catch (err) { setError(errorText(err)); setBusy(false); }
  };
  return (
    <div className="mt-3">
      <p className="font-medium text-soft">It ends by itself after 8 hours. Sharing is your choice, and you can stop it at any time.</p>
      {info.adult === null && (
        <fieldset className="mt-4"><legend className="text-[17px] font-bold">How old are you?</legend>
          <div className="mt-2 flex gap-2.5">{([[true, '18 or older'], [false, 'Under 18']] as const).map(([v, label]) => (
            <button key={label} type="button" aria-pressed={adult === v} onClick={() => setAdult(v)} className={cx('h-12 flex-1 rounded-[14px] text-[16px] font-bold transition', adult === v ? 'bg-brand text-white' : 'bg-lav')}>{label}</button>))}</div>
        </fieldset>
      )}
      {adult === null ? null : mayShare ? (
        <div className="mt-3 divide-y divide-line border-y border-line">
          <Switch on={location} onChange={(v) => { setLocation(v); if (!v) setNearby(false); }} label="Share my location with admins" hint={ADMINS} />
          <Switch on={nearby} onChange={setNearby} disabled={!location} label="Show me to nearby volunteers" hint={`${NEARBY}${info.may_meet ? '' : ' It starts after an admin approves you.'}`} />
        </div>
      ) : <p className="mt-4 rounded-2xl bg-peach p-4 font-semibold">Because you are under 18, your location stays off until an admin confirms your guardian’s permission. Your shift and SOS work without it.</p>}
      {mayShare && <p className="mt-3 text-[15px] font-medium text-soft">{RULES}</p>}
      {error && <div className="mt-3"><ErrorLine>{error}</ErrorLine></div>}
      <Button className="mt-4" busy={busy} disabled={adult === null} onClick={start}>{location ? 'Start and share location' : 'Start without location'}</Button>
    </div>
  );
}

function Sharing({ onDone }: { onDone: () => void }) {
  const { info, permission, setSharing, setAlerts, allowLocation } = useSafety();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const shift = info?.shift;
  if (!info || !shift) return null;
  const run = async (work: () => Promise<unknown>) => { setBusy(true); setError(null); try { await work(); } catch (err) { setError(errorText(err)); } setBusy(false); };
  const change = (location: boolean, nearby: boolean) => run(async () => {
    if (location && permission !== 'granted') await allowLocation();
    await setSharing(location, nearby);
  });
  return (
    <div className="mt-2">
      {info.may_share ? (
        <div className="divide-y divide-line border-b border-line">
          <Switch disabled={busy} on={shift.location} onChange={(v) => change(v, false)} label="Share my location with admins" hint={ADMINS} />
          <Switch disabled={busy || !shift.location} on={shift.nearby} onChange={(v) => change(true, v)} label="Show me to nearby volunteers" hint={`${NEARBY}${info.may_meet ? '' : ' It starts after an admin approves you.'}`} />
          <Switch disabled={busy || !shift.nearby} on={info.alerts} onChange={(v) => run(() => setAlerts(v))} label="Tell me when someone is near" hint="A short message in the app." />
        </div>
      ) : <p className="mt-2 rounded-2xl bg-peach p-4 font-semibold">Your location stays off until an admin confirms your guardian’s permission.</p>}
      {shift.location && (permission === 'denied' || permission === 'unsupported') && <p className="mt-3 rounded-2xl bg-peach p-4 font-semibold">{BLOCKED}</p>}
      <p className="mt-3 text-[15px] font-medium text-soft">{RULES}</p>
      {error && <div className="mt-3"><ErrorLine>{error}</ErrorLine></div>}
      <Button className="mt-4" onClick={onDone}>Done</Button>
    </div>
  );
}
