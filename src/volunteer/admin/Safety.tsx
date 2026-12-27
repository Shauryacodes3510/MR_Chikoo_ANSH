import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, LocateFixed } from 'lucide-react';
import { useApp } from '../state';
import { AppError, errorText } from '../backend/types';
import { Avatar, Problem, Sheet, Skeleton, cx } from '../ui';
import { dateOf, initials, inr, timeOf } from '../lib/format';
import { ago, freshness, howLong } from '../safety/geo';
import { pushSubscription } from '../safety/device';
import { Switch } from '../safety/ShiftCard';
import { useServerNow } from '../safety/state';
import type { AdminMapData, MapPerson, SupportContact } from '../safety/types';
import type { Pin, PinColor } from '../safety/Map';
import { AlertCard, EventList, SOS_STATUS } from './AlertCard';
import { useAlerts } from './EmergencyWatch';
import { alarmReady, enableAlarm, testAlarm } from './alarm';
import { Card, Empty, Small, inputClass, useAction, useAdmin } from './parts';

const MapView = lazy(() => import('../safety/Map'));

/* ── Emergency ──────────────────────────────────────────────────────────── */

export function Emergency() {
  const { value, error, skew, load } = useAlerts();
  const now = useServerNow(1000, skew);
  if (!value) return error ? <Problem error={error} onRetry={load} /> : <Skeleton className="h-96" />;
  const open = value.alerts.filter((a) => a.open);
  const closed = value.alerts.filter((a) => !a.open);
  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <div className="flex flex-col gap-4">
        {error ? <p role="alert" className="font-semibold text-warn">This list may be old: {errorText(error)}</p> : null}
        {open.length === 0 && <Card title="Active alerts"><Empty>No active SOS alerts.</Empty></Card>}
        {open.map((a) => <Card key={a.id} className="border-2 border-warn"><AlertCard a={a} now={now} onChange={load} /><details className="mt-3"><summary className="min-h-11 cursor-pointer content-center font-bold text-brand">What happened so far</summary><EventList a={a} /></details></Card>)}
        <Card title="Past alerts">
          {closed.length === 0 ? <Empty>None yet.</Empty> : <ul>{closed.map((a) => (
            <li key={a.id} className="border-t border-line/70 first:border-0"><details><summary className="min-h-12 cursor-pointer content-center py-1.5 font-medium"><b>{a.name}</b>, {dateOf(a.created_at)}, {timeOf(a.created_at)}: {SOS_STATUS[a.status].toLowerCase()}</summary><EventList a={a} /></details></li>
          ))}</ul>}
        </Card>
      </div>
      <ThisDevice devices={value.devices} reload={load} />
    </div>
  );
}

const urlKey = (key: string) => Uint8Array.from(atob(key.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

function ThisDevice({ devices, reload }: { devices: { primary: number; backup: number; mine: { endpoint: string; backup: boolean }[] }; reload: () => Promise<void> }) {
  const { backend, toast } = useApp();
  const { busy, run } = useAction();
  const [sound, setSound] = useState(alarmReady);
  const [endpoint, setEndpoint] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  useEffect(() => { void pushSubscription().then((s) => setEndpoint(s?.endpoint ?? null)); }, []);
  const mine = devices.mine.find((d) => d.endpoint === endpoint);

  const turnOn = (p_backup: boolean) => run(async () => {
    setProblem(null);
    const stop = (text: string) => { setProblem(text); throw new AppError('unknown'); };
    const reg = await navigator.serviceWorker?.getRegistration('/volunteers');
    if (!reg || !('PushManager' in window)) return stop('This browser cannot receive alerts here. On an iPhone, first add the app to the Home Screen (Share, then Add to Home Screen) and open it from there.');
    if (await Notification.requestPermission() !== 'granted') return stop('Notifications are blocked for this site. Allow them in the browser’s site settings and try again.');
    const { key } = await backend.api<{ key: string }>('/push/key');
    let sub = await reg.pushManager.getSubscription();
    const used = sub?.options.applicationServerKey;
    // Made with an old server key: such a subscription no longer works.
    if (sub && used && btoa(String.fromCharCode(...new Uint8Array(used))) !== btoa(String.fromCharCode(...urlKey(key)))) { await sub.unsubscribe(); sub = null; }
    sub ??= await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlKey(key) });
    await backend.rpc('volunteer_admin_push_save', { p_endpoint: sub.endpoint, p_keys: sub.toJSON().keys ?? {}, p_backup });
    setEndpoint(sub.endpoint);
    await reload();
  }, 'This device gets emergency alerts');
  const turnOff = () => run(async () => {
    const sub = await pushSubscription();
    if (sub) { await backend.rpc('volunteer_admin_push_remove', { p_endpoint: sub.endpoint }); await sub.unsubscribe(); }
    setEndpoint(null);
    await reload();
  }, 'Alerts are off on this device');
  const test = async () => {
    setSound(await testAlarm());
    if (!mine || !endpoint) { toast('Sound tested. Closed-app alerts are off'); return; }
    await run(async () => {
      await (await caches.open('volunteer-alarm')).put('/test', new Response(String(Date.now())));
      if (!(await backend.api<{ sent: number }>('/admin/push-test', { endpoint })).sent) throw new AppError('unknown');
    }, 'Test sent. A notification should appear');
  };
  return (
    <Card title="Alerts on this device">
      <p className="font-bold">When the app is open</p>
      <p className="mt-0.5 mb-2 font-medium text-soft">A red screen, a loud repeating alarm and vibration. The browser needs one tap for the sound each time you open the app.</p>
      <Small kind={sound ? 'soft' : 'solid'} className="w-full" onClick={async () => setSound(await enableAlarm())}>{sound ? 'Emergency sound is on' : 'Enable Emergency Sound'}</Small>
      <p className="mt-5 font-bold">When the app is closed</p>
      <p className="mt-0.5 mb-2 font-medium text-soft">{mine ? `On. This is a ${mine.backup ? 'backup device: it is alerted when nobody answers within 30 seconds' : 'main device: it is alerted at once'}.` : 'A notification on this phone or computer. Choose when it comes.'}</p>
      <div className="grid grid-cols-2 gap-2">
        <Small kind={mine && !mine.backup ? 'solid' : 'soft'} aria-pressed={!!mine && !mine.backup} disabled={busy} onClick={() => turnOn(false)}>At once</Small>
        <Small kind={mine?.backup ? 'solid' : 'soft'} aria-pressed={!!mine?.backup} disabled={busy} onClick={() => turnOn(true)}>After 30 seconds</Small>
      </div>
      {mine && <Small kind="text" className="mt-1 w-full" disabled={busy} onClick={turnOff}>Turn off on this device</Small>}
      {problem && <p role="alert" className="mt-2 font-semibold text-warn">{problem}</p>}
      <Small className="mt-4 w-full" disabled={busy} onClick={test}>Test Alarm</Small>
      <p className="mt-4 font-semibold">{devices.primary} main and {devices.backup} backup {devices.primary + devices.backup === 1 ? 'device is' : 'devices are'} set up.{devices.primary === 0 && <span className="text-warn"> Set up at least one main device.</span>}</p>
      <p className="mt-2 text-[14.5px] font-medium text-soft">Silent mode, Do Not Disturb, low battery or no internet can hold back an alert. Always keep one admin with the app open, and let volunteers call.</p>
    </Card>
  );
}

/* ── Live map ───────────────────────────────────────────────────────────── */

const FILTERS = ['All', 'Active', 'Stale', 'Emergency'] as const;
const KIND = {
  sos: { color: 'red', label: 'Emergency', dot: 'bg-warn' }, recent: { color: 'brand', label: 'Recent', dot: 'bg-brand' },
  stale: { color: 'orange', label: 'Stale', dot: 'bg-[#b45309]' }, offline: { color: 'grey', label: 'Offline, last known location', dot: 'bg-[#6b7280]' },
} as const satisfies Record<string, { color: PinColor; label: string; dot: string }>;
const kindOf = (p: MapPerson, now: number): keyof typeof KIND => (p.sos ? 'sos' : freshness(p.at, now));
const labelOf = (p: MapPerson, now: number) => (p.lat !== null ? KIND[kindOf(p, now)].label : p.sos ? 'Emergency, no location' : p.sharing ? 'Waiting for a position' : 'Not sharing location');

export function LiveMap() {
  const { backend, onLive } = useApp();
  const { value, error, load } = useAdmin<AdminMapData>('volunteer_admin_map');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');
  const [picked, setPicked] = useState<string | null>(null);
  const [focus, setFocus] = useState(0);
  const [skew, setSkew] = useState(0);
  const now = useServerNow(5000, skew);
  useEffect(() => { if (value) setSkew(Date.parse(value.now) - Date.now()); }, [value]);
  useEffect(() => {
    let soon = 0;
    const later = () => { if (!soon) soon = window.setTimeout(() => { soon = 0; void load(); }, 3000); };
    const stop = backend.subscribeLocations(later);
    const stopSos = onLive((e) => { if (e.type === 'sos') void load(); });
    const poll = window.setInterval(() => { if (document.visibilityState === 'visible') void load(); }, 20_000);
    return () => { stop(); stopSos(); window.clearTimeout(soon); window.clearInterval(poll); };
  }, [backend, onLive, load]);

  const shown = useMemo(() => (value?.people ?? []).filter((p) => {
    const kind = kindOf(p, now);
    const q = search.trim().toLowerCase();
    return (!q || p.name.toLowerCase().includes(q) || p.code.toLowerCase().includes(q))
      && (filter === 'All' || (filter === 'Active' ? kind === 'recent' || kind === 'sos' : filter === 'Stale' ? !!p.at && (kind === 'stale' || kind === 'offline') : kind === 'sos'));
  }), [value, search, filter, now]);
  const pins = useMemo<Pin[]>(() => shown.filter((p) => p.lat !== null).map((p) => ({
    id: p.id, lat: p.lat!, lng: p.lng!, label: `${p.name}, ${KIND[kindOf(p, now)].label}`, text: initials(p.name), color: KIND[kindOf(p, now)].color, accuracy: p.id === picked ? p.accuracy : null,
  })), [shown, now, picked]);
  if (!value) return error ? <Problem error={error} onRetry={load} /> : <Skeleton className="h-96" />;
  const person = value.people.find((p) => p.id === picked);
  return (
    <div className="flex flex-col gap-4">
      <dl className="grid grid-cols-3 gap-2.5 text-center">
        {([['Volunteers', value.volunteers, 'bg-peach'], ['On shift', value.people.filter((p) => p.on_shift).length, 'bg-lav'], ['Active SOS', value.people.filter((p) => p.sos).length, value.people.some((p) => p.sos) ? 'bg-warn text-white' : 'bg-white border border-line']] as const).map(([label, n, tone]) => (
          <div key={label} className={cx('flex flex-col-reverse rounded-[18px] py-2.5', tone)}><dt className="text-[14.5px] font-medium">{label}</dt><dd className="text-[26px] leading-tight font-extrabold">{n}</dd></div>
        ))}
      </dl>
      {error ? <p role="alert" className="font-semibold text-warn">These positions may be old: {errorText(error)}</p> : null}
      <div className="flex flex-wrap gap-2">
        <input type="search" aria-label="Search volunteers on shift" placeholder="Search name or ID" value={search} onChange={(e) => setSearch(e.target.value)} className={cx(inputClass, 'w-full sm:w-64')} />
        {FILTERS.map((f) => <button key={f} type="button" aria-pressed={f === filter} onClick={() => setFilter(f)} className={cx('min-h-11 rounded-xl px-3.5 text-[15px] font-bold', f === filter ? 'bg-brand text-white' : 'bg-lav')}>{f}</button>)}
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="relative overflow-hidden rounded-[20px] border border-line">
            <Suspense fallback={<Skeleton className="h-[420px] rounded-none" />}><MapView cluster pins={pins} focus={`${focus}-${filter}`} onPick={setPicked} className="h-[420px] lg:h-[560px]" /></Suspense>
            {pins.length === 0 && <p className="absolute inset-x-4 top-1/2 mx-auto w-fit -translate-y-1/2 rounded-2xl bg-white px-5 py-3 text-center font-semibold shadow">Nobody to show on the map right now.</p>}
            <button type="button" aria-label="Recenter the map" onClick={() => setFocus(focus + 1)} className="absolute right-3 bottom-8 grid size-12 place-items-center rounded-full bg-white text-brand shadow-lg active:scale-95"><LocateFixed className="size-6" /></button>
          </div>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[14.5px] font-medium text-soft">{Object.values(KIND).map((k) => <li key={k.label} className="flex items-center gap-1.5"><span aria-hidden className={cx('size-3 rounded-full', k.dot)} />{k.label}</li>)}</ul>
        </div>
        <Card title={`On shift (${shown.length})`}>
          {shown.length === 0 ? <Empty>Nobody matches.</Empty> : <ul className="max-h-[500px] overflow-y-auto">{shown.map((p) => (
            <li key={p.id} className="border-t border-line/70 first:border-0"><button type="button" onClick={() => setPicked(p.id)} className="flex min-h-14 w-full items-center gap-3 py-2 text-left">
              <span aria-hidden className={cx('size-3 shrink-0 rounded-full', KIND[kindOf(p, now)].dot)} />
              <span className="min-w-0 flex-1"><span className="block truncate font-bold">{p.name}</span><span className="block text-[14px] font-medium text-soft">{labelOf(p, now)}{p.at && `, ${ago(p.at, now)}`}</span></span></button></li>
          ))}</ul>}
        </Card>
      </div>
      <Approvals list={value.approvals} reload={load} />
      <Sheet open={!!person} onClose={() => setPicked(null)} title={person?.name ?? ''}>
        {person && <>
          <dl className="mt-2 text-[16px]">
            {([['Volunteer ID', person.code], ['Status', labelOf(person, now)],
              ['Last position', person.at ? `${ago(person.at, now)}, ${timeOf(person.at)}` : 'None'], ['Exact to', person.accuracy !== null && person.at ? `about ${Math.max(1, Math.round(person.accuracy))} metres` : 'Not known'],
              ['Shift started', person.started_at ? `${timeOf(person.started_at)}, ${howLong(person.started_at, now)} ago` : 'Not on shift'], ['Verified collection today', inr(person.today_paise)]] as const).map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 border-b border-line py-2.5"><dt className="font-medium text-soft">{k}</dt><dd className="text-right font-bold">{v}</dd></div>))}
          </dl>
          <div className="mt-4 flex gap-2">
            {person.phone && <a href={`tel:+91${person.phone}`} className="flex min-h-12 flex-1 items-center justify-center rounded-2xl bg-brand font-bold text-white">Call</a>}
            {person.lat !== null && <a href={`https://www.google.com/maps/dir/?api=1&destination=${person.lat},${person.lng}`} target="_blank" rel="noreferrer" className="flex min-h-12 flex-1 items-center justify-center rounded-2xl bg-lav font-bold text-brand-dark">Directions</a>}
          </div>
        </>}
      </Sheet>
    </div>
  );
}

type Approval = AdminMapData['approvals'][number];
function Approvals({ list, reload }: { list: Approval[]; reload: () => Promise<void> }) {
  const { backend } = useApp();
  const { busy, run } = useAction();
  const [asking, setAsking] = useState<Approval | null>(null);
  const set = (p: Approval, p_on: boolean) => run(async () => { await backend.rpc('volunteer_admin_location_approve', { p_volunteer: p.id, p_on }); setAsking(null); await reload(); }, p_on ? `${p.name} is approved` : `${p.name} is no longer approved`);
  return (
    <Card title="Who may see each other nearby">
      <p className="mb-2 font-medium text-soft">Anyone can join this app, so volunteers see each other only after you approve them. Approve only people you know. Everyone who has started a shift is listed here.</p>
      {list.length === 0 ? <Empty>Nobody has started a shift yet.</Empty> : <ul>{list.map((p) => (
        <li key={p.id} className="flex items-center gap-3 border-t border-line/70 py-2">
          <span className="min-w-0 flex-1"><b className="block truncate">{p.name}</b><span className="text-[14px] font-medium text-soft">{p.code}{p.phone && `, ${p.phone}`}{!p.adult && <span className="font-bold text-warn">, under 18</span>}</span></span>
          <Small kind={p.approved ? 'text' : 'solid'} disabled={busy} onClick={() => (p.approved ? set(p, false) : setAsking(p))}>{p.approved ? 'Remove' : 'Approve'}</Small>
        </li>
      ))}</ul>}
      <Sheet open={!!asking} onClose={() => setAsking(null)} title={`Approve ${asking?.name ?? ''}?`}>
        <p className="mt-2 font-medium text-soft">{asking?.adult ? 'They and other approved volunteers within 400 metres can see each other’s first name and position while both share it.'
          : 'This person is under 18. Approve only if you have their guardian’s permission to share their location with admins and with approved volunteers nearby.'}</p>
        <Small kind="solid" className="mt-5 w-full" disabled={busy} onClick={() => asking && set(asking, true)}>{asking?.adult ? 'I know them, approve' : 'I have the guardian’s permission, approve'}</Small>
        <Small kind="text" className="mt-1 w-full" onClick={() => setAsking(null)}>Go back</Small>
      </Sheet>
    </Card>
  );
}

/* ── Support contacts ───────────────────────────────────────────────────── */

const BLANK = { id: null as string | null, name: '', designation: '', phone: '', avatar_url: '', availability: '', role: '', active: true };

export function Contacts() {
  const { backend } = useApp();
  const { value, error, load } = useAdmin<SupportContact[]>('volunteer_admin_contacts');
  const { busy, run } = useAction();
  const [edit, setEdit] = useState<typeof BLANK | null>(null);
  const [removing, setRemoving] = useState(false);
  if (!value) return error ? <Problem error={error} onRetry={load} /> : <Skeleton className="h-64" />;
  const move = (i: number, by: number) => {
    const ids = value.map((c) => c.id);
    [ids[i], ids[i + by]] = [ids[i + by], ids[i]];
    void run(async () => { await backend.rpc('volunteer_admin_contacts_order', { p_ids: ids }); await load(); }, 'Order saved');
  };
  const close = () => { setEdit(null); setRemoving(false); };
  const set = (k: keyof typeof BLANK) => (e: { target: { value: string } }) => setEdit((v) => v && { ...v, [k]: e.target.value });
  const field = (k: 'name' | 'designation' | 'phone' | 'availability' | 'avatar_url', label: string, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="block text-[15px] font-bold">{label}<input {...extra} value={edit?.[k] ?? ''} onChange={set(k)} className={cx(inputClass, 'mt-1 w-full')} /></label>
  );
  return (
    <Card title="Support contacts" right={<Small kind="solid" onClick={() => setEdit(BLANK)}>Add contact</Small>}>
      <p className="mb-2 font-medium text-soft">Everyone who signs in can see and call the active contacts. Emergency contacts are also shown on the SOS screen, main ones first.</p>
      {value.length === 0 ? <Empty>No contacts yet.</Empty> : <ul>{value.map((c, i) => (
        <li key={c.id} className="flex items-center gap-2 border-t border-line/70 py-2.5">
          <span className="flex flex-col"><button type="button" aria-label={`Move ${c.name} up`} disabled={busy || i === 0} onClick={() => move(i, -1)} className="grid h-8 w-10 place-items-center disabled:opacity-25"><ArrowUp className="size-5" /></button>
            <button type="button" aria-label={`Move ${c.name} down`} disabled={busy || i === value.length - 1} onClick={() => move(i, 1)} className="grid h-8 w-10 place-items-center disabled:opacity-25"><ArrowDown className="size-5" /></button></span>
          <Avatar name={c.name} url={c.avatar_url} size={42} className="max-[380px]:hidden" />
          <span className={cx('min-w-0 flex-1', !c.active && 'opacity-60')}><b className="block truncate">{c.name}{!c.active && ' (off)'}</b><span className="block text-[14px] font-medium text-soft">{c.designation}, {c.phone}</span>
            {c.role && <span className="text-[14px] font-bold text-warn">{c.role === 'primary' ? 'Main emergency contact' : 'Backup emergency contact'}</span>}</span>
          <Small kind="text" className="px-2" onClick={() => setEdit({ id: c.id, name: c.name, designation: c.designation, phone: c.phone, avatar_url: c.avatar_url ?? '', availability: c.availability ?? '', role: c.role ?? '', active: c.active !== false })}>Edit</Small>
        </li>
      ))}</ul>}
      <Sheet open={!!edit} onClose={close} title={edit?.id ? 'Edit contact' : 'Add contact'}>
        {edit && <form className="mt-3 flex flex-col gap-3" onSubmit={async (e) => {
          e.preventDefault();
          if (await run(async () => {
            await backend.rpc('volunteer_admin_contact_save', { p_id: edit.id, p_name: edit.name, p_designation: edit.designation, p_phone: edit.phone, p_avatar_url: edit.avatar_url || null, p_availability: edit.availability || null, p_role: edit.role || null, p_active: edit.active });
            await load();
          }, 'Contact saved')) close();
        }}>
          {field('name', 'Name', { required: true, maxLength: 60 })}
          {field('designation', 'Designation', { required: true, maxLength: 60, placeholder: 'Co-ordinator' })}
          {field('phone', '10-digit mobile number', { required: true, type: 'tel', maxLength: 20 })}
          {field('availability', 'Available (optional)', { maxLength: 60, placeholder: '9 am to 9 pm' })}
          {field('avatar_url', 'Picture link (optional)', { type: 'url', pattern: 'https://.*', maxLength: 500, placeholder: 'https://' })}
          <label className="block text-[15px] font-bold">Emergency contact<select value={edit.role} onChange={set('role')} className={cx(inputClass, 'mt-1 w-full')}><option value="">No</option><option value="primary">Yes, main</option><option value="backup">Yes, backup</option></select></label>
          <Switch on={edit.active} onChange={(active) => setEdit({ ...edit, active })} label="Show to volunteers" />
          <Small type="submit" kind="solid" disabled={busy}>Save</Small>
          {edit.id && (removing
            ? <Small className="bg-warn text-white" disabled={busy} onClick={async () => { if (await run(async () => { await backend.rpc('volunteer_admin_contact_remove', { p_id: edit.id }); await load(); }, 'Contact removed')) close(); }}>Yes, remove {edit.name}</Small>
            : <Small kind="text" onClick={() => setRemoving(true)}>Remove contact</Small>)}
        </form>}
      </Sheet>
    </Card>
  );
}
