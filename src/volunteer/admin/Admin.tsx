import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { Navigate, useSearchParams } from 'react-router';
import { useApp } from '../state';
import { AppError, errorText, type Donation, type Method } from '../backend/types';
import { dateOf, inr, istDay, percent1, progress, timeOf } from '../lib/format';
import { Bar, Money, Problem, Sheet, Skeleton, ViewSwitch, cx } from '../ui';
import { saveFile } from '../lib/share';
import { parsePeople, toCsv, type Person } from './csv';

const TABS = ['Overview', 'Volunteers', 'Donations', 'Cash', 'Issues', 'Activity'] as const;

export default function Admin() {
  const { data, error, refresh, backend, toastText } = useApp();
  const [params, setParams] = useSearchParams();
  const tab = TABS.find((t) => t.toLowerCase() === params.get('tab')) ?? 'Overview';
  if (!data) return <div className="mx-auto max-w-5xl p-6">{error ? <Problem error={error} onRetry={refresh} /> : <Skeleton className="h-96" />}</div>;
  if (data.me.role !== 'admin') return <Navigate to="/" replace />;
  const View = { Overview, Volunteers, Donations, Cash, Issues, Activity }[tab];
  return (
    <div className="min-h-dvh bg-paper pb-16">
      <header className="sticky top-0 z-20 border-b border-line bg-paper pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center px-4 pt-3">
          <h1 className="text-lg font-extrabold tracking-tight whitespace-nowrap">Volunteers admin</h1>
          <div className="ml-auto flex">
            <Small kind="text" className="px-2.5" onClick={() => backend.auth.signOut()}>Sign out</Small>
          </div>
          <div className="my-1 w-full sm:w-72"><ViewSwitch view="admin" /></div>
          <nav aria-label="Admin" className="-mx-4 flex w-[calc(100%+2rem)] overflow-x-auto px-2">
            {TABS.map((t) => (
              <button key={t} type="button" aria-current={t === tab ? 'page' : undefined} onClick={() => setParams({ tab: t.toLowerCase() })}
                className={cx('min-h-11 shrink-0 border-b-[3px] px-3 text-[15px] font-bold', t === tab ? 'border-brand text-brand' : 'border-transparent text-soft')}>{t}</button>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 pt-5"><View /></main>
      {toastText && <p role="status" className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-ink px-5 py-2.5 text-[15px] font-bold whitespace-nowrap text-white">{toastText}</p>}
    </div>
  );
}

/* ── Shared pieces ──────────────────────────────────────────────────────── */

function Small({ kind = 'soft', className, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { kind?: 'soft' | 'solid' | 'text' }) {
  return <button type="button" {...rest} className={cx('min-h-11 rounded-xl px-4 text-[15px] font-bold transition active:scale-[0.97] disabled:opacity-50',
    kind === 'solid' ? 'bg-brand text-white' : kind === 'soft' ? 'bg-lav text-brand-dark' : 'text-brand', className)} />;
}
const Card = ({ title, right, children, className }: { title?: string; right?: ReactNode; children: ReactNode; className?: string }) => (
  <section className={cx('rounded-[20px] border border-line bg-white p-4 sm:p-5', className)}>
    {(title || right) && <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 className="text-[18px] font-extrabold">{title}</h2>{right}</div>}
    {children}
  </section>
);
const Empty = ({ children }: { children: ReactNode }) => <p className="py-8 text-center font-medium text-soft">{children}</p>;
const inputClass = 'h-11 min-w-0 rounded-xl border border-[#a99fbd] bg-white px-3 text-[15px] font-medium';

function Table({ head, rows }: { head: string[]; rows: { key: string; cells: ReactNode[] }[] }) {
  return (
    <div className="-mx-4 overflow-x-auto px-4 sm:-mx-5 sm:px-5">
      <table className="w-full text-left text-[14.5px]">
        <thead><tr>{head.map((h, i) => <th key={i} scope="col" className="border-b border-line py-2 pr-4 font-semibold whitespace-nowrap text-soft">{h}</th>)}</tr></thead>
        <tbody>{rows.map((r) => <tr key={r.key}>{r.cells.map((c, i) => <td key={i} className="border-b border-line/70 py-2.5 pr-4 align-middle font-medium">{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

/** Loads an admin function, and again after each change or live donation. */
function useAdmin<T>(name: string, args: Record<string, unknown> = {}) {
  const { backend, onLive } = useApp();
  const [value, setValue] = useState<T | null>(null);
  const [error, setError] = useState<unknown>(null);
  const key = JSON.stringify(args);
  const load = useCallback(async () => {
    try { setValue(await backend.rpc<T>(name, JSON.parse(key))); setError(null); } catch (err) { setError(err); }
  }, [backend, name, key]);
  useEffect(() => {
    void load();
    let soon = 0;
    const stop = onLive((e) => { if (e.type === 'totals' && !soon) soon = window.setTimeout(() => { soon = 0; void load(); }, 1500); });
    return () => { stop(); window.clearTimeout(soon); };
  }, [load, onLive]);
  return { value, error, load };
}

/** Runs one admin action: busy state, message, no double clicks. */
function useAction() {
  const { toast } = useApp();
  const [busy, setBusy] = useState(false);
  const run = async (work: () => Promise<unknown>, done: string) => {
    if (busy) return false;
    setBusy(true);
    try { await work(); toast(done); return true; } catch (err) { toast(errorText(err)); return false; } finally { setBusy(false); }
  };
  return { busy, run };
}

/* ── Overview ───────────────────────────────────────────────────────────── */

type Point = { at: string; raised_paise: number; count: number };
interface OverviewData {
  campaign: { name: string; status: 'active' | 'paused' | 'ended'; target_paise: number };
  raised_paise: number; donation_count: number; volunteers: number; issues: number; failed_events: number;
  money: { online_gross: number; cash_gross: number; cash_waiting: number; refunded: number; fees: number };
  series: Record<'day' | 'week' | 'month', Point[]>;
}

function Overview() {
  const { backend } = useApp();
  const { value: o, error, load } = useAdmin<OverviewData>('volunteer_admin_overview');
  const [unit, setUnit] = useState<'day' | 'week' | 'month'>('day');
  const [target, setTarget] = useState('');
  const [news, setNews] = useState('');
  const { busy, run } = useAction();
  if (!o) return error ? <Problem error={error} onRetry={load} /> : <Skeleton className="h-96" />;
  const { money, campaign } = o;
  const save = (paise: number, status: string) => run(async () => { await backend.rpc('volunteer_admin_campaign', { p_target_paise: paise, p_status: status }); await load(); }, 'Campaign updated');
  const newTarget = Number(target.replace(/\D/g, ''));
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <p className="font-semibold text-soft">{campaign.name}</p>
        <p className="mt-1 text-[38px] leading-tight font-extrabold tracking-tight"><Money paise={o.raised_paise} /></p>
        <p className="mb-3 font-medium text-soft">of {inr(campaign.target_paise)}, {percent1(o.raised_paise, campaign.target_paise)} raised by {o.volunteers} active volunteers in {o.donation_count} donations</p>
        <Bar ratio={progress(o.raised_paise, campaign.target_paise).ratio} label="Campaign progress" />
      </Card>
      <Card title="Campaign">
        <p className="font-medium">{campaign.status === 'active' ? 'Collecting donations' : 'Paused: volunteers cannot start new collections'}</p>
        <Small className="mt-2 w-full" disabled={busy} onClick={() => save(campaign.target_paise, campaign.status === 'active' ? 'paused' : 'active')}>{campaign.status === 'active' ? 'Pause campaign' : 'Resume campaign'}</Small>
        <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); void save(newTarget * 100, campaign.status).then((ok) => { if (ok) setTarget(''); }); }}>
          <input aria-label="New campaign target in rupees" inputMode="numeric" placeholder="New target, ₹" value={target} onChange={(e) => setTarget(e.target.value)} className={cx(inputClass, 'flex-1')} />
          <Small type="submit" kind="solid" disabled={busy || newTarget < 1}>Save</Small>
        </form>
      </Card>
      <Card title="Where the money is" className="lg:col-span-3">
        <dl className="grid grid-cols-2 gap-x-4 gap-y-4 sm:grid-cols-3 lg:grid-cols-6">
          {([['Online, gross', money.online_gross], ['Cash, verified', money.cash_gross], ['Refunded', money.refunded], ['Gateway fees', money.fees],
            ['Online after fees and refunds', money.online_gross - money.fees - money.refunded], ['Cash awaiting verification', money.cash_waiting]] as const).map(([label, v]) => (
            <div key={label} className="flex flex-col-reverse justify-end"><dt className="text-[14px] font-medium text-soft">{label}</dt><dd className="text-[21px] font-extrabold tracking-tight">{inr(v)}</dd></div>
          ))}
        </dl>
        <p className="mt-4 text-[14px] font-medium text-soft">Fees never reduce the amount raised. The bank settlement itself is in the Razorpay Dashboard.</p>
        {(o.issues > 0 || o.failed_events > 0) && <p className="mt-2 font-semibold text-warn">{o.issues + o.failed_events} {o.issues + o.failed_events === 1 ? 'item needs' : 'items need'} a look in Issues.</p>}
      </Card>
      <Card title="Raised over time" className="lg:col-span-2" right={
        <div className="flex gap-1">{(['day', 'week', 'month'] as const).map((u) => (
          <button key={u} type="button" aria-pressed={u === unit} onClick={() => setUnit(u)} className={cx('min-h-10 rounded-lg px-3 text-[14px] font-bold', u === unit ? 'bg-lav text-brand-dark' : 'text-soft')}>{{ day: 'Daily', week: 'Weekly', month: 'Monthly' }[u]}</button>))}</div>}>
        <Chart points={o.series[unit]} unit={unit} />
      </Card>
      <Card title="Announcement">
        <form onSubmit={(e) => { e.preventDefault(); void run(() => backend.rpc('volunteer_admin_announce', { p_message: news }), 'Announcement sent').then((ok) => { if (ok) setNews(''); }); }}>
          <textarea aria-label="Message to all volunteers" placeholder="Message to all volunteers" maxLength={300} rows={4} value={news} onChange={(e) => setNews(e.target.value)} className="w-full rounded-xl border border-[#a99fbd] p-3 text-[15px] font-medium" />
          <Small type="submit" kind="solid" className="mt-1 w-full" disabled={busy || !news.trim()}>Send to everyone</Small>
        </form>
      </Card>
    </div>
  );
}

const SHORT = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const MONTH = new Intl.DateTimeFormat('en-IN', { month: 'short', year: '2-digit', timeZone: 'UTC' });

function Chart({ points, unit }: { points: Point[]; unit: 'day' | 'week' | 'month' }) {
  const [on, setOn] = useState<number | null>(null);
  const max = Math.max(...points.map((p) => p.raised_paise), 1);
  const name = (p: Point) => (unit === 'month' ? MONTH : SHORT).format(new Date(`${p.at}T00:00:00Z`));
  const shown = on === null ? points.length - 1 : on;
  const p = points[shown];
  return (
    <div>
      <p aria-live="polite" className="font-medium text-soft"><strong className="text-[20px] font-extrabold text-ink">{inr(p.raised_paise)}</strong> {unit === 'week' ? `week of ${name(p)}` : name(p)}, {p.count} {p.count === 1 ? 'donation' : 'donations'}</p>
      <div className="mt-3 flex h-44 items-stretch border-b border-[#cfc4de]" onMouseLeave={() => setOn(null)}>
        {points.map((x, i) => (
          <button key={x.at} type="button" aria-label={`${name(x)}: ${inr(x.raised_paise)}`} onMouseEnter={() => setOn(i)} onFocus={() => setOn(i)} onClick={() => setOn(i)} className="group flex min-w-0 flex-1 items-end justify-center">
            <span className={cx('w-[calc(100%-4px)] max-w-6 rounded-t-[4px] transition-colors', i === shown ? 'bg-brand' : 'bg-[#a878e3]')} style={{ height: x.raised_paise > 0 ? `max(3px, ${(x.raised_paise / max) * 100}%)` : 0 }} />
          </button>
        ))}
      </div>
      <div className="mt-1.5 flex justify-between text-[13px] font-medium text-soft"><span>{name(points[0])}</span><span>{name(points[points.length - 1])}</span></div>
      <details className="mt-2"><summary className="cursor-pointer text-[14px] font-bold text-brand">Show as table</summary>
        <Table head={['From', 'Raised', 'Donations']} rows={[...points].reverse().map((x) => ({ key: x.at, cells: [name(x), inr(x.raised_paise), x.count] }))} /></details>
    </div>
  );
}

/* ── Volunteers ─────────────────────────────────────────────────────────── */

interface PersonRow { id: string; code: string; name: string; email: string; phone: string | null; role: string; is_active: boolean; raised_paise: number; count: number; cash_waiting: number; share_paise?: number }
type Added = { email: string; ok: boolean; code?: string; password?: string | null; error?: string };

/** The number is stored as 10 Indian digits. */
function Contact({ email, phone }: { email: string; phone: string | null }) {
  const link = '-my-1 inline-flex min-h-10 items-center font-bold text-brand';
  return (
    <>
      {phone ? (
        <span className="flex flex-wrap items-center gap-x-4"><span className="w-full">{phone}</span>
          <a className={link} href={`tel:+91${phone}`}>Call</a>
          <a className={link} href={`https://wa.me/91${phone}`} target="_blank" rel="noreferrer">WhatsApp</a></span>
      ) : <span className="block text-soft">No number yet</span>}
      <a className="text-soft underline" href={`mailto:${email}`}>{email}</a>
    </>
  );
}

function Volunteers() {
  const { backend, data } = useApp();
  const [search, setSearch] = useState('');
  const [offset, setOffset] = useState(0);
  const { value, error, load } = useAdmin<{ rows: PersonRow[]; more: boolean }>('volunteer_admin_people', { p_search: search, p_offset: offset });
  const [adding, setAdding] = useState(false);
  const { busy, run } = useAction();
  return (
    <Card title="Volunteers" right={<Small kind="solid" onClick={() => setAdding(true)}>Add volunteers</Small>}>
      <input type="search" aria-label="Search volunteers" placeholder="Search name, ID, email or phone" value={search} onChange={(e) => { setSearch(e.target.value); setOffset(0); }} className={cx(inputClass, 'mb-2 w-full sm:max-w-sm')} />
      {!value ? (error ? <Problem error={error} onRetry={load} /> : <Skeleton className="h-64" />) : value.rows.length === 0 ? <Empty>No volunteers found.</Empty> : (
        <Table head={['ID', 'Name', 'Contact', 'Raised', 'From permanent QR', 'Donations', 'Cash awaiting', '']} rows={value.rows.map((v) => ({ key: v.id, cells: [
          <span className="whitespace-nowrap">{v.code}</span>, <span className={cx('font-bold', !v.is_active && 'text-soft')}>{v.name}{v.role === 'admin' && ' (admin)'}{!v.is_active && ' (deactivated)'}</span>,
          <Contact email={v.email} phone={v.phone} />, <b>{inr(v.raised_paise)}</b>, v.share_paise ? inr(v.share_paise) : '', v.count, v.cash_waiting ? inr(v.cash_waiting) : '',
          v.id !== data?.me.id && <Small kind="text" className="-my-2 px-2" disabled={busy} onClick={() => run(async () => { await backend.rpc('volunteer_admin_set_active', { p_volunteer: v.id, p_active: !v.is_active }); await load(); }, v.is_active ? `${v.name} can no longer sign in` : `${v.name} can sign in again`)}>{v.is_active ? 'Deactivate' : 'Activate'}</Small>,
        ] }))} />
      )}
      <Pager offset={offset} size={50} more={!!value?.more} onMove={setOffset} />
      <AddPeople open={adding} onClose={() => { setAdding(false); void load(); }} />
    </Card>
  );
}

function AddPeople({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { backend } = useApp();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<Added[]>([]);
  const [error, setError] = useState<unknown>(null);
  const people = parsePeople(text);
  const add = async () => {
    setBusy(true); setError(null);
    let left: Person[] = people;
    try {
      while (left.length) {
        const { results } = await backend.api<{ results: Added[] }>('/admin/volunteers', { people: left.slice(0, 25) });
        setDone((d) => [...d, ...results]);
        left = left.slice(25);
      }
    } catch (err) { setError(err); }
    // What was not sent stays in the box, so pressing the button again continues.
    setText(left.map((p) => [p.name, p.email, p.phone].filter(Boolean).join(', ')).join('\n'));
    setBusy(false);
  };
  const close = () => { if (busy) return; setDone([]); setText(''); setError(null); onClose(); };
  return (
    <Sheet open={open} onClose={() => { if (!done.some((d) => d.password)) close(); }} title="Add volunteers">
      {done.length > 0 && (
        <div className="mt-3">
          <p className="mb-2 font-semibold">Copy the passwords now. They are not shown again.</p>
          <ul className="max-h-64 overflow-y-auto rounded-xl border border-line bg-white px-3">{done.map((d, i) => (
            <li key={i} className="border-b border-line py-2 text-[14.5px] last:border-0"><b className="break-all">{d.email}</b><br />
              {d.ok ? <>{d.code}, {d.password ? <>password <code className="rounded bg-lav px-1.5 py-0.5 font-bold select-all">{d.password}</code></> : 'uses their existing Mr Chikoo password'}</> : <span className="font-semibold text-warn">{errorText(new AppError(d.error!))}</span>}</li>
          ))}</ul>
          <div className="mt-3 flex gap-2"><Small className="flex-1" onClick={() => download('volunteer-logins.csv', toCsv([['Email', 'Volunteer ID', 'Password', 'Result'], ...done.map((d) => [d.email, d.code ?? '', d.password ?? '', d.ok ? 'Added' : errorText(new AppError(d.error!))])]))}>Save as CSV</Small>
            <Small kind="solid" className="flex-1" disabled={busy} onClick={close}>Done</Small></div>
        </div>
      )}
      {(done.length === 0 || text) && <>
        <p className="mt-3 text-[15px] font-medium text-soft">One person per line: name, email, phone (optional). You can also paste from a spreadsheet or open a CSV file.</p>
        <textarea aria-label="Volunteers, one per line" rows={7} value={text} onChange={(e) => setText(e.target.value)} placeholder={'Neha Sharma, neha@example.com, 9876543210'} className="mt-3 w-full rounded-xl border border-[#a99fbd] bg-white p-3 text-[15px]" />
        <input type="file" accept=".csv,text/csv,text/plain" aria-label="Open a CSV file" className="mt-1 w-full text-[14px]" onChange={(e) => { void e.target.files?.[0]?.text().then(setText); }} />
        {error ? <p role="alert" className="mt-2 font-semibold text-warn">{errorText(error)}</p> : null}
        <Small kind="solid" className="mt-4 w-full" disabled={busy || !people.length} onClick={add}>{busy ? 'Creating accounts…' : `Create ${people.length || ''} ${people.length === 1 ? 'account' : 'accounts'}`}</Small>
      </>}
    </Sheet>
  );
}

function Pager({ offset, size, more, onMove }: { offset: number; size: number; more: boolean; onMove: (o: number) => void }) {
  if (!offset && !more) return null;
  return <div className="mt-3 flex justify-between"><Small kind="text" disabled={!offset} onClick={() => onMove(Math.max(0, offset - size))}>Previous</Small><Small kind="text" disabled={!more} onClick={() => onMove(offset + size)}>Next</Small></div>;
}

/* ── Donations ──────────────────────────────────────────────────────────── */

interface DonationRow { id: string; no: string; received_at: string; volunteer_code: string; volunteer: string; donor_name: string | null; donor_phone: string | null; method: Method; status: Donation['status']; amount_paise: number; refunded_paise: number; fee_paise: number; reference: string | null; share_qr?: boolean }
const STATUS: Record<Donation['status'], string> = { verified: 'Verified', recorded: 'Awaiting verification', rejected: 'Not accepted', partially_refunded: 'Partly refunded', refunded: 'Refunded' };

function download(name: string, text: string) {
  void saveFile(new File(['\ufeff', text], name, { type: 'text/csv;charset=utf-8' })).catch(() => false)
    .then((ok) => { if (!ok) window.alert('The file could not be saved. Please try again.'); });
}

function Donations() {
  const { backend } = useApp();
  const [f, setF] = useState({ search: '', method: '', status: '', from: '', to: '' });
  const [offset, setOffset] = useState(0);
  const args = { p_search: f.search, p_method: f.method || null, p_status: f.status || null, p_from: f.from || null, p_to: f.to || null };
  const { value, error, load } = useAdmin<{ rows: DonationRow[]; more: boolean }>('volunteer_admin_donations', { ...args, p_offset: offset });
  const { busy, run } = useAction();
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => { setF({ ...f, [k]: e.target.value }); setOffset(0); };
  const save = () => run(async () => {
    const all: DonationRow[] = [];
    for (let more = true; more;) {
      const page = await backend.rpc<{ rows: DonationRow[]; more: boolean }>('volunteer_admin_donations', { ...args, p_offset: all.length, p_limit: 1000 });
      all.push(...page.rows);
      more = page.more;
    }
    await backend.rpc('volunteer_admin_export_log', { p_rows: all.length });
    const rs = (p: number) => (p / 100).toFixed(2);
    download(`donations-${istDay()}.csv`, toCsv([
      ['Donation ID', 'Date', 'Time', 'Volunteer ID', 'Volunteer', 'Donor', 'Donor phone', 'Method', 'Permanent QR', 'Status', 'Amount (INR)', 'Refunded (INR)', 'Gateway fee (INR)', 'Razorpay payment ID'],
      ...all.map((d) => [d.no, istDay(d.received_at), timeOf(d.received_at), d.volunteer_code, d.volunteer, d.donor_name || 'Anonymous', d.donor_phone ?? '', d.method.toUpperCase(), d.share_qr ? 'Yes' : 'No', STATUS[d.status], rs(d.amount_paise), rs(d.refunded_paise), rs(d.fee_paise), d.reference ?? '']),
    ]));
  }, 'CSV saved');
  return (
    <Card title="Donations" right={<Small disabled={busy} onClick={save}>Export CSV</Small>}>
      <div className="mb-2 grid grid-cols-2 gap-2 sm:flex">
        <input type="search" aria-label="Search donations" placeholder="Volunteer, donor, payment ID" value={f.search} onChange={set('search')} className={cx(inputClass, 'col-span-2 sm:flex-1')} />
        <select aria-label="Method" value={f.method} onChange={set('method')} className={inputClass}><option value="">UPI and cash</option><option value="upi">UPI</option><option value="share">Permanent QR</option><option value="cash">Cash</option></select>
        <select aria-label="Status" value={f.status} onChange={set('status')} className={inputClass}><option value="">Any status</option>{(['verified', 'recorded', 'rejected', 'refunded'] as const).map((s) => <option key={s} value={s}>{STATUS[s]}</option>)}</select>
        <input type="date" aria-label="From date" value={f.from} onChange={set('from')} className={inputClass} /><input type="date" aria-label="To date" value={f.to} onChange={set('to')} className={inputClass} />
      </div>
      {!value ? (error ? <Problem error={error} onRetry={load} /> : <Skeleton className="h-64" />) : value.rows.length === 0 ? <Empty>No donations match.</Empty> : (
        <Table head={['Date', 'Volunteer', 'Donor', 'Amount', 'Method', 'Status', 'Reference']} rows={value.rows.map((d) => ({ key: d.id, cells: [
          <span className="whitespace-nowrap">{dateOf(d.received_at)}<br /><span className="text-soft">{timeOf(d.received_at)}</span></span>, <>{d.volunteer}<br /><span className="whitespace-nowrap text-soft">{d.volunteer_code}</span></>,
          <>{d.donor_name || 'Anonymous'}{d.donor_phone && <><br /><span className="text-soft">{d.donor_phone}</span></>}</>,
          <><b>{inr(d.amount_paise)}</b>{d.refunded_paise > 0 && <><br /><span className="whitespace-nowrap text-soft">−{inr(d.refunded_paise)}</span></>}</>, d.share_qr ? <>UPI<br /><span className="whitespace-nowrap text-soft">Permanent QR</span></> : d.method === 'upi' ? 'UPI' : 'Cash', STATUS[d.status],
          <span className="text-soft">{d.no}{d.reference && <><br />{d.reference}</>}</span>,
        ] }))} />
      )}
      <Pager offset={offset} size={50} more={!!value?.more} onMove={setOffset} />
    </Card>
  );
}

/* ── Cash ───────────────────────────────────────────────────────────────── */

interface CashData {
  waiting: { volunteer_id: string; code: string; name: string; own: boolean; total_paise: number; rows: { id: string; no: string; donor_name: string | null; amount_paise: number; received_at: string }[] }[];
  handovers: { id: string; amount_paise: number; verified_at: string; name: string; code: string; verified_by: string }[];
}

function Cash() {
  const { value, error, load } = useAdmin<CashData>('volunteer_admin_cash');
  if (!value) return error ? <Problem error={error} onRetry={load} /> : <Skeleton className="h-64" />;
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="flex flex-col gap-4">
        {value.waiting.length === 0 && <Card title="Awaiting verification"><Empty>No cash is waiting.</Empty></Card>}
        {value.waiting.map((w) => <Handover key={w.volunteer_id} w={w} reload={load} />)}
      </div>
      <Card title="Verified handovers" className="self-start">
        {value.handovers.length === 0 ? <Empty>None yet.</Empty> : <Table head={['Date', 'Volunteer', 'Amount', 'Verified by']} rows={value.handovers.map((h) => ({ key: h.id, cells: [dateOf(h.verified_at), `${h.name} (${h.code})`, <b>{inr(h.amount_paise)}</b>, h.verified_by] }))} />}
      </Card>
    </div>
  );
}

function Handover({ w, reload }: { w: CashData['waiting'][number]; reload: () => Promise<void> }) {
  const { backend } = useApp();
  const { busy, run } = useAction();
  const [skip, setSkip] = useState<Set<string>>(new Set());
  const [reject, setReject] = useState<{ id: string; label: string } | null>(null);
  const [reason, setReason] = useState('');
  const [sure, setSure] = useState(false);
  const picked = w.rows.filter((r) => !skip.has(r.id));
  const sum = picked.reduce((n, r) => n + r.amount_paise, 0);
  return (
    <Card title={`${w.name} (${w.code})`} right={<b className="text-[18px]">{inr(w.total_paise)}</b>}>
      <ul>{w.rows.map((r) => (
        <li key={r.id} className="flex items-center gap-3 border-t border-line/70">
          <label className="flex min-h-12 min-w-0 flex-1 cursor-pointer items-center gap-3 font-medium">
            <input type="checkbox" className="size-5 accent-brand" disabled={w.own} checked={!skip.has(r.id)} onChange={() => { const n = new Set(skip); if (!n.delete(r.id)) n.add(r.id); setSkip(n); }} />
            <span className="min-w-0 flex-1">{r.donor_name || 'Anonymous'} <span className="text-[14px] text-soft">{dateOf(r.received_at)}, {timeOf(r.received_at)}</span></span><b>{inr(r.amount_paise)}</b>
          </label>
          {!w.own && <Small kind="text" className="px-2 text-[14px]" onClick={() => setReject({ id: r.id, label: `${inr(r.amount_paise)}, ${r.no}` })}>Reject</Small>}
        </li>
      ))}</ul>
      {w.own ? <p className="mt-3 font-semibold text-soft">You collected this cash, so another administrator must verify it.</p>
        : <Small kind="solid" className="mt-3 w-full" disabled={busy || !picked.length} onClick={() => setSure(true)}>Verify {inr(sum)} received</Small>}
      <Sheet open={sure} onClose={() => setSure(false)} title={`Did you receive ${inr(sum)} in cash?`}>
        <p className="mt-2 font-medium text-soft">From {w.name}, {picked.length} {picked.length === 1 ? 'donation' : 'donations'}. This adds it to the campaign total and cannot be undone here.</p>
        <Small kind="solid" className="mt-5 w-full" disabled={busy} onClick={async () => { if (await run(() => backend.rpc('volunteer_admin_verify_cash', { p_volunteer: w.volunteer_id, p_donations: picked.map((r) => r.id) }), 'Cash verified')) setSure(false); await reload(); }}>Yes, I counted it</Small>
        <Small kind="text" className="mt-1 w-full" onClick={() => setSure(false)}>Go back</Small>
      </Sheet>
      <Sheet open={!!reject} onClose={() => setReject(null)} title="Reject this cash entry?">
        <p className="mt-2 font-medium text-soft">{reject?.label}. It stays in the history as “Not accepted”.</p>
        <input aria-label="Reason" placeholder="Reason, for example: entered twice" maxLength={200} value={reason} onChange={(e) => setReason(e.target.value)} className={cx(inputClass, 'mt-3 w-full')} />
        <Small kind="solid" className="mt-4 w-full" disabled={busy || !reason.trim()} onClick={async () => { if (await run(() => backend.rpc('volunteer_admin_reject_cash', { p_donation: reject!.id, p_reason: reason }), 'Entry rejected')) { setReject(null); setReason(''); } await reload(); }}>Reject entry</Small>
      </Sheet>
    </Card>
  );
}

/* ── Issues and refunds ─────────────────────────────────────────────────── */

interface IssueData {
  queue: { id: string; kind: string; reference: string; qr: string; amount_paise: number; paid_at: string; counted: boolean; volunteer: string | null; code: string | null }[];
  refunds: { id: string; amount_paise: number; refunded_at: string; no: string; volunteer: string }[];
  failed_events: { event_id: string; event_type: string; attempts: number; error: string; received_at: string }[];
}
const KIND: Record<string, string> = {
  unknown_qr: 'Paid to a volunteer QR this app does not know. Not counted yet: enter the volunteer’s ID.',
  late_payment: 'Paid while the volunteer was not collecting. Counted for them, without a donor name.',
  extra_payment: 'A second payment to a screen that was already paid. Counted as its own anonymous donation.',
  ambiguous_donor: 'The donor could be the current or the previous person. Counted without a donor name.',
  amount_mismatch: 'The amount paid is not the amount asked for. The paid amount is counted.',
};

function Issues() {
  const { backend } = useApp();
  const { value, error, load } = useAdmin<IssueData>('volunteer_admin_issues');
  const { busy, run } = useAction();
  const [codes, setCodes] = useState<Record<string, string>>({});
  const [synced, setSynced] = useState('');
  if (!value) return error ? <Problem error={error} onRetry={load} /> : <Skeleton className="h-64" />;
  const sync = () => run(async () => {
    const r = await backend.api<{ checked: number; credited: number; failed: number }>('/admin/sync');
    setSynced(`Checked ${r.checked} QR codes, found ${r.credited} missing payments${r.failed ? `, ${r.failed} could not be checked` : ''}.`);
    await load();
  }, 'Sync finished');
  return (
    <div className="flex flex-col gap-4">
      <Card title="Payments to check" right={<Small disabled={busy} onClick={sync}>Sync with Razorpay</Small>}>
        {synced && <p role="status" className="mb-2 font-semibold">{synced}</p>}
        {value.queue.length === 0 ? <Empty>Everything is matched.</Empty> : <ul>{value.queue.map((q) => (
          <li key={q.id} className="flex flex-wrap items-center gap-3 border-t border-line/70 py-3">
            <div className="min-w-[230px] flex-1"><b className="text-[17px]">{inr(q.amount_paise)}</b> <span className="font-medium">{q.volunteer && `${q.volunteer} (${q.code})`}</span>
              <p className="text-[14.5px] font-medium">{KIND[q.kind]}</p><p className="text-[13.5px] break-all text-soft">{dateOf(q.paid_at)}, {timeOf(q.paid_at)}, {q.reference}</p></div>
            {!q.counted && <input aria-label="Volunteer ID" placeholder="MCV-004" value={codes[q.id] ?? ''} onChange={(e) => setCodes({ ...codes, [q.id]: e.target.value })} className={cx(inputClass, 'w-28')} />}
            <Small disabled={busy || (!q.counted && !codes[q.id]?.trim())} onClick={() => run(async () => { await backend.rpc('volunteer_admin_resolve', { p_issue: q.id, p_volunteer_code: q.counted ? null : codes[q.id], p_note: null }); await load(); }, 'Resolved')}>{q.counted ? 'Mark as checked' : 'Assign'}</Small>
          </li>
        ))}</ul>}
      </Card>
      {value.failed_events.length > 0 && <Card title="Razorpay messages that failed"><p className="mb-2 font-medium text-soft">Razorpay sends these again by itself. If they stay here, use “Sync with Razorpay”.</p>
        <Table head={['Received', 'Type', 'Tries', 'Problem']} rows={value.failed_events.map((e) => ({ key: e.event_id, cells: [`${dateOf(e.received_at)}, ${timeOf(e.received_at)}`, e.event_type, e.attempts, e.error] }))} /></Card>}
      <Card title="Refunds"><p className="mb-2 font-medium text-soft">Refunds are made in the Razorpay Dashboard. Totals here go down by themselves.</p>
        {value.refunds.length === 0 ? <Empty>No refunds.</Empty> : <Table head={['Date', 'Donation', 'Volunteer', 'Refunded', 'Refund ID']} rows={value.refunds.map((r) => ({ key: r.id, cells: [dateOf(r.refunded_at), r.no, r.volunteer, <b>{inr(r.amount_paise)}</b>, r.id] }))} />}</Card>
    </div>
  );
}

/* ── Audit log ──────────────────────────────────────────────────────────── */

interface Log { id: number; action: string; entity: string | null; detail: Record<string, unknown>; created_at: string; actor: string }
function Activity() {
  const { backend } = useApp();
  const { value, error, load } = useAdmin<Log[]>('volunteer_admin_audit');
  const [older, setOlder] = useState<Log[]>([]);
  const { busy, run } = useAction();
  if (!value) return error ? <Problem error={error} onRetry={load} /> : <Skeleton className="h-64" />;
  const all = [...value, ...older.filter((o) => o.id < (value.at(-1)?.id ?? 0))];
  const show = (d: Record<string, unknown>) => Object.entries(d).filter(([, v]) => v !== null).map(([k, v]) => {
    const one = (x: unknown) => (k.endsWith('_paise') && typeof x === 'number' ? inr(x) : String(x));
    return `${k.replace(/_paise$/, '').replace(/_/g, ' ')}: ${Array.isArray(v) ? v.map(one).join(' → ') : one(v)}`;
  }).join(', ');
  return (
    <Card title="Activity log">
      <Table head={['When', 'Who', 'What', 'Details']} rows={all.map((l) => ({ key: String(l.id), cells: [<span className="whitespace-nowrap">{dateOf(l.created_at)}, {timeOf(l.created_at)}</span>, l.actor, <b>{l.action.replace(/_/g, ' ')}</b>, <span className="break-words text-soft">{[l.entity, show(l.detail)].filter(Boolean).join(', ')}</span>] }))} />
      {all.length >= 50 && <Small kind="text" disabled={busy} className="mt-2" onClick={() => run(async () => {
        const more = await backend.rpc<Log[]>('volunteer_admin_audit', { p_before: all.at(-1)!.id });
        setOlder([...older, ...more]);
      }, 'Loaded')}>Show older</Small>}
    </Card>
  );
}
