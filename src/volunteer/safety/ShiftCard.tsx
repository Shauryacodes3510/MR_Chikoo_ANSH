import { useState } from 'react';
import { MapPin, MapPinOff } from 'lucide-react';
import { errorText } from '../backend/types';
import { dayLabel, timeOf } from '../lib/format';
import { useApp } from '../state';
import { Button, ErrorLine, Sheet, Skeleton, cx } from '../ui';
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

const NEARBY = 'Volunteers within 400 metres see your first name, distance and position, and you see theirs. Never your number.';
const RULES = 'While your shift is on, admins see where you are when the app is open, and your last location after you close it. It goes on by itself when you open the app again. End shift switches it off and deletes your location.';

/** On Home and Profile: start or end the shift. */
export function ShiftCard() {
  const { info, permission, live, allowLocation, setSharing } = useSafety();
  const { toast } = useApp();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  if (!info) return <Skeleton className="h-[150px]" />;
  const waiting = info.adult !== null && !info.may_share;
  const ask = info.on && permission === 'prompt';
  const status = waiting ? 'You can start after an admin confirms your guardian’s permission.'
    : !info.on ? 'Start your shift to share your location with the admins.'
      : info.paused ? 'Nothing is sent while the campaign is paused.'
        : permission === 'denied' || permission === 'unsupported' ? BLOCKED
          : ask ? 'Allow location, so the admins can see you.'
            : !live ? 'Finding your position…'
              : info.nearby && info.may_meet ? 'Admins and nearby volunteers can see you.' : 'Admins can see you.';
  const run = async (work: () => Promise<unknown>) => { setBusy(true); try { await work(); } catch (err) { toast(errorText(err)); } setBusy(false); };
  const Icon = info.on ? MapPin : MapPinOff;
  return (
    <section aria-label="My shift" className="rounded-[20px] border-[1.5px] border-line bg-white px-[18px] py-3.5">
      <h2 className="flex items-center gap-2.5 text-[19px] font-bold tracking-tight"><Icon className={cx('size-6 shrink-0', info.on ? 'text-brand' : 'text-soft')} aria-hidden />
        {info.on ? 'Shift is on' : 'My shift'}
        {info.on && info.since && <span className="ml-auto text-[15px] font-medium tracking-normal text-soft">since {since(info.since)}</span>}</h2>
      <p role="status" className="mt-1.5 flex items-center gap-2 text-[15.5px] leading-snug font-medium text-soft">
        {live && <span aria-hidden className="relative grid size-2.5 shrink-0"><span className="absolute inset-0 animate-ping rounded-full bg-brand opacity-60 motion-reduce:hidden" /><span className="size-2.5 rounded-full bg-brand" /></span>}{status}
      </p>
      {!waiting && !info.on && <Button className="mt-3 min-h-[52px]" onClick={() => setOpen(true)}>Start shift</Button>}
      {ask && <Button className="mt-3 min-h-[52px]" busy={busy} onClick={() => run(allowLocation)}>Allow location</Button>}
      {info.on && (
        <div className="mt-3 flex gap-2.5">
          <button type="button" onClick={() => setOpen(true)} className="min-h-12 flex-1 rounded-2xl bg-lav text-[16px] font-bold text-brand-dark transition active:scale-[0.97]">Options</button>
          <button type="button" disabled={busy} onClick={() => run(async () => { await setSharing(false, false); toast('Shift ended. Location is off'); })}
            className="min-h-12 flex-1 rounded-2xl border-[1.5px] border-warn bg-white text-[16px] font-bold text-warn transition active:scale-[0.97] disabled:opacity-60">End shift</button>
        </div>
      )}
      <ShiftSheet open={open} onClose={() => setOpen(false)} />
    </section>
  );
}

const since = (iso: string) => { const day = dayLabel(iso); return day === 'Today' ? timeOf(iso) : `${day}, ${timeOf(iso)}`; };

export function ShiftSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { info } = useSafety();
  return <Sheet open={open} onClose={onClose} title={info?.on ? 'Shift options' : 'Start shift'}>{info?.on ? <Options onDone={onClose} /> : <Start onDone={onClose} />}</Sheet>;
}

function Start({ onDone }: { onDone: () => void }) {
  const { info, setSharing, allowLocation } = useSafety();
  const { toast } = useApp();
  const [adult, setAdult] = useState<boolean | null>(info?.adult ?? null);
  const [nearby, setNearby] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (!info) return null;
  const minor = adult === false && !info.may_share;
  const start = async () => {
    setBusy(true); setError(null);
    try {
      if (minor) { await setSharing(false, false, false); onDone(); return; }
      // The browser's question comes first: it may only open right after a tap.
      const allowed = await allowLocation();
      if (allowed === 'denied' || allowed === 'unsupported') { setError(BLOCKED); setBusy(false); return; }
      await setSharing(true, nearby, adult);
      toast('Shift started');
      onDone();
    } catch (err) { setError(errorText(err)); setBusy(false); }
  };
  return (
    <div className="mt-3">
      <p className="font-medium text-soft">{RULES}</p>
      {info.adult === null && (
        <fieldset className="mt-4"><legend className="text-[17px] font-bold">How old are you?</legend>
          <div className="mt-2 flex gap-2.5">{([[true, '18 or older'], [false, 'Under 18']] as const).map(([v, label]) => (
            <button key={label} type="button" aria-pressed={adult === v} onClick={() => setAdult(v)} className={cx('h-12 flex-1 rounded-[14px] text-[16px] font-bold transition', adult === v ? 'bg-brand text-white' : 'bg-lav')}>{label}</button>))}</div>
        </fieldset>
      )}
      {minor ? <p className="mt-4 rounded-2xl bg-peach p-4 font-semibold">Because you are under 18, you can start a shift after an admin confirms your guardian’s permission.</p>
        : adult !== null && <div className="mt-3 border-y border-line"><Switch on={nearby} onChange={setNearby} label="Show me to nearby volunteers" hint={`${NEARBY}${info.may_meet ? '' : ' It works after an admin approves you.'}`} /></div>}
      {error && <div className="mt-3"><ErrorLine>{error}</ErrorLine></div>}
      <Button className="mt-4" busy={busy} disabled={adult === null} onClick={start}>{minor ? 'Ask an admin to confirm' : 'Start shift'}</Button>
    </div>
  );
}

function Options({ onDone }: { onDone: () => void }) {
  const { info, setSharing, setAlerts } = useSafety();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (!info) return null;
  const run = async (work: () => Promise<unknown>) => { setBusy(true); setError(null); try { await work(); } catch (err) { setError(errorText(err)); } setBusy(false); };
  return (
    <div className="mt-2">
      <div className="divide-y divide-line border-b border-line">
        <Switch disabled={busy} on={info.nearby} onChange={(v) => run(() => setSharing(true, v))} label="Show me to nearby volunteers" hint={`${NEARBY}${info.may_meet ? '' : ' It works after an admin approves you.'}`} />
        <Switch disabled={busy || !info.nearby} on={info.alerts} onChange={(v) => run(() => setAlerts(v))} label="Tell me when someone is near" hint="A short message in the app." />
      </div>
      <p className="mt-3 text-[15px] font-medium text-soft">{RULES}</p>
      {error && <div className="mt-3"><ErrorLine>{error}</ErrorLine></div>}
      <Button className="mt-4" onClick={onDone}>Done</Button>
    </div>
  );
}
