import { useCallback, useEffect, useRef, useState } from 'react';
import { ListFilter } from 'lucide-react';
import { useApp } from '../state';
import type { Donation, Method } from '../backend/types';
import { dateOf, dayLabel, inr, istDay, timeOf } from '../lib/format';
import { Art, Avatar, Button, MethodIcon, Money, Page, Problem, Receipt, Sheet, Skeleton, Sparkles, Tabs, cx } from '../ui';

const STATUS: Record<Donation['status'], string> = {
  verified: 'Verified', recorded: 'Awaiting verification', rejected: 'Not accepted', partially_refunded: 'Partly refunded', refunded: 'Refunded',
};
type Range = { from: string; to: string };

export default function History() {
  const { backend, data, onLive } = useApp();
  const [method, setMethod] = useState<'all' | Method>('all');
  const [range, setRange] = useState<Range>({ from: '', to: '' });
  const [rows, setRows] = useState<Donation[] | null>(null);
  const [more, setMore] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [filter, setFilter] = useState(false);
  const [receipt, setReceipt] = useState<Donation | null>(null);
  const [showReceipt, setShowReceipt] = useState(false);
  const run = useRef(0);
  const loading = useRef(false);

  const load = useCallback(async (after?: Donation) => {
    const mine = after ? run.current : ++run.current;
    if (after && loading.current) return;
    loading.current = true;
    try {
      const page = await backend.rpc<{ rows: Donation[]; more: boolean }>('volunteer_history', {
        p_method: method === 'all' ? null : method, p_from: range.from || null, p_to: range.to || null,
        p_before: after?.received_at ?? null, p_before_id: after?.id ?? null, p_limit: 20,
      });
      if (mine !== run.current) return;
      setRows((old) => (after ? [...(old ?? []), ...page.rows] : page.rows));
      setMore(page.more);
      setError(null);
    } catch (err) { if (mine === run.current) setError(err); } finally { loading.current = false; }
  }, [backend, method, range]);
  useEffect(() => { setRows(null); void load(); }, [load]);
  useEffect(() => onLive((e) => { if (e.type === 'notification') void load(); }), [onLive, load]);

  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!more || !end.current || !rows?.length) return;
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) void load(rows[rows.length - 1]); }, { rootMargin: '300px' });
    seen.observe(end.current);
    return () => seen.disconnect();
  }, [more, rows, load]);

  const days: [string, Donation[]][] = [];
  for (const d of rows ?? []) {
    const label = dayLabel(d.received_at);
    if (days.at(-1)?.[0] === label) days.at(-1)![1].push(d); else days.push([label, [d]]);
  }
  const filtered = !!(range.from || range.to);

  return (
    <Page nav>
      <header className="flex items-center justify-between">
        <h1 className="text-[31px] font-extrabold tracking-tight">History</h1>
        <button type="button" aria-label={filtered ? 'Filter by date, on' : 'Filter by date'} onClick={() => setFilter(true)} className="relative -mr-2 grid size-12 place-items-center rounded-full active:bg-lav">
          <Funnel />{filtered && <span className="absolute top-2 right-2 size-3 rounded-full border-2 border-paper bg-brand" />}
        </button>
      </header>
      <section className="mt-3 flex items-center gap-4 rounded-[20px] bg-lav px-4 py-[18px]">
        <div className="relative w-[126px] shrink-0 px-2"><Art name="coins" className="w-full" /><Sparkles at={[[84, -9, 17], [-3, 25, 14, 'purple']]} /></div>
        <div className="self-stretch border-l-2 border-[#d3b8f5]" />
        <div className="min-w-0"><p className="text-[17px] font-medium">Total raised</p>
          <p className="text-[clamp(27px,8.6vw,34px)] leading-tight font-extrabold tracking-tight"><Money paise={data?.totals.raised_paise ?? 0} /></p>
          <p className="mt-0.5 text-[18px] font-medium">{data?.totals.count ?? 0} {data?.totals.count === 1 ? 'donation' : 'donations'}</p></div>
      </section>
      <div className="mt-4"><Tabs<'all' | Method> small id="history" value={method} onChange={setMethod} options={[{ value: 'all', label: 'All' }, { value: 'upi', label: 'UPI' }, { value: 'cash', label: 'Cash' }]} /></div>

      {error && !rows ? <Problem error={error} onRetry={() => load()} /> : !rows ? <Skeleton className="mt-5 h-72" /> : rows.length === 0 ? (
        <p className="py-14 text-center text-[17px] font-medium text-soft">{filtered || method !== 'all' ? 'No donations match this filter.' : 'Your donations will appear here.'}</p>
      ) : days.map(([label, list]) => (
        <section key={label} aria-label={label}>
          <h2 className="mt-4 mb-1.5 ml-0.5 w-fit rounded-full bg-peach-deep/80 px-3.5 py-1 text-[17px] font-semibold">{label}</h2>
          <ul className="rounded-[18px] border-[1.5px] border-line bg-white px-2">
            {list.map((d, i) => (
              <li key={d.id} className="border-b border-[#d9cfe6] last:border-0">
                <button type="button" onClick={() => { setReceipt(d); setShowReceipt(true); }} className="flex w-full items-center gap-4 rounded-xl px-1.5 py-2.5 text-left active:bg-lav/50">
                  <Avatar name={d.donor_name} size={46} peach={i % 2 === 1} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[18px] leading-tight font-bold">{d.donor_name || 'Anonymous'}</span>
                    <span className="mt-1 flex items-center gap-2 text-[15.5px] font-medium text-[#4a3d66]"><MethodIcon method={d.method} className="size-5" />{d.share_qr ? 'My QR code' : d.method === 'upi' ? 'UPI' : 'Cash'} • {timeOf(d.received_at)}</span>
                    {d.status !== 'verified' && <span className="mt-0.5 block text-[14px] font-semibold text-soft">{STATUS[d.status]}</span>}
                  </span>
                  <span className={cx('text-[19px] font-extrabold', (d.status === 'rejected' || d.status === 'refunded') && 'text-soft line-through')}>{inr(d.amount_paise)}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {more && <div ref={end} className="pt-4"><Button kind="text" onClick={() => rows && load(rows[rows.length - 1])}>Show more</Button></div>}

      <Sheet open={showReceipt} onClose={() => setShowReceipt(false)} title="Donation receipt">
        {receipt && <>
          <p className="my-3 text-center text-[42px] leading-tight font-extrabold tracking-tight">{inr(receipt.amount_paise)}</p>
          <Receipt rows={[
            ['Donor', receipt.donor_name || 'Anonymous'], ['Donation ID', receipt.no], ['Date', `${dateOf(receipt.received_at)}, ${timeOf(receipt.received_at)}`],
            ['Method', receipt.share_qr ? 'UPI, my QR code' : receipt.method === 'upi' ? 'UPI' : 'Cash'], ['Status', STATUS[receipt.status]],
            ...(receipt.refunded_paise ? [['Refunded', inr(receipt.refunded_paise)] as [string, string]] : []),
            ...(receipt.reference ? [['Razorpay ID', <span className="text-[14.5px] break-all">{receipt.reference}</span>] as [string, any]] : []),
            ['Volunteer ID', receipt.volunteer_code], ['Campaign', receipt.campaign],
          ]} />
          <Button className="mt-4" onClick={() => setShowReceipt(false)}>Close</Button>
        </>}
      </Sheet>
      <DateFilter open={filter} range={range} onClose={() => setFilter(false)} onApply={(r) => { setRange(r); setFilter(false); }} />
    </Page>
  );
}

const Funnel = () => <svg viewBox="0 0 24 24" className="size-[29px]" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" aria-hidden><path d="M3.5 4h17a1 1 0 0 1 .8 1.6L15 13.5v4.5l-5.5 3v-7.5L2.7 5.6A1 1 0 0 1 3.5 4Z" /></svg>;

function DateFilter({ open, range, onClose, onApply }: { open: boolean; range: Range; onClose: () => void; onApply: (r: Range) => void }) {
  const [draft, setDraft] = useState(range);
  useEffect(() => { if (open) setDraft(range); }, [open, range]);
  const today = istDay();
  const back = (n: number) => istDay(Date.now() - n * 86_400_000);
  const quick: [string, Range][] = [['Today', { from: today, to: today }], ['Last 7 days', { from: back(6), to: today }], ['Last 30 days', { from: back(29), to: today }]];
  const bad = !!draft.from && !!draft.to && draft.from > draft.to;
  return (
    <Sheet open={open} onClose={onClose} title="Filter by date">
      <div className="mt-4 flex gap-2">{quick.map(([label, r]) => {
        const on = draft.from === r.from && draft.to === r.to;
        return <button key={label} type="button" aria-pressed={on} onClick={() => setDraft(r)} className={cx('h-11 flex-1 rounded-[14px] text-[15px] font-semibold', on ? 'bg-brand text-white' : 'bg-lav')}>{label}</button>;
      })}</div>
      <div className="mt-4 grid grid-cols-2 gap-3">{(['from', 'to'] as const).map((k) => (
        <label key={k} className="min-w-0 text-[15px] font-semibold text-soft">{k === 'from' ? 'From' : 'To'}
          <input type="date" max={today} value={draft[k]} onChange={(e) => setDraft({ ...draft, [k]: e.target.value })} className="mt-1 h-12 w-full min-w-0 rounded-[14px] border-[1.5px] border-line bg-white px-3 text-ink" /></label>
      ))}</div>
      {bad && <p role="alert" className="mt-3 font-semibold text-warn">“From” must be before “To”.</p>}
      <div className="mt-5 flex flex-col gap-1"><Button icon={ListFilter} disabled={bad} onClick={() => onApply(draft)}>Show donations</Button>
        <Button kind="text" onClick={() => onApply({ from: '', to: '' })}>Clear filter</Button></div>
    </Sheet>
  );
}
