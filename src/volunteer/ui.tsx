import { useEffect, useRef, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from 'react';
import { AnimatePresence, animate, motion, useReducedMotion } from 'framer-motion';
import { Banknote, ChevronLeft, LoaderCircle, QrCode, type LucideIcon } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import { initials, inr, progress } from './lib/format';
import type { Method } from './backend/types';
import { errorText } from './backend/types';

export const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(' ');

/* ── Buttons and inputs ─────────────────────────────────────────────────── */

const BUTTON = {
  primary: 'bg-brand text-white active:bg-brand-dark',
  outline: 'border-[1.5px] border-brand bg-white/60 text-brand',
  text: 'text-brand',
};
export function Button({ kind = 'primary', busy, icon: Icon, className, children, disabled, ...rest }:
  ButtonHTMLAttributes<HTMLButtonElement> & { kind?: keyof typeof BUTTON; busy?: boolean; icon?: LucideIcon }) {
  return (
    <button type="button" {...rest} disabled={disabled || busy} aria-busy={busy || undefined}
      className={cx('flex min-h-[54px] w-full items-center justify-center gap-3 rounded-2xl px-5 text-[18px] font-bold transition duration-150 active:scale-[0.97] disabled:opacity-55',
        BUTTON[kind], className)}>
      {busy ? <LoaderCircle className="size-6 animate-spin" aria-label="Please wait" /> : <>{Icon && <Icon className="size-[27px]" strokeWidth={2.1} aria-hidden />}{children}</>}
    </button>
  );
}

export function Field({ icon: Icon, label, className, ...rest }: InputHTMLAttributes<HTMLInputElement> & { icon?: LucideIcon; label: string }) {
  return (
    <label className={cx('flex h-[50px] items-center gap-4 rounded-[14px] border-[1.5px] border-[#a99fbd] bg-white/70 px-4 transition-colors focus-within:border-brand', className)}>
      {Icon && <Icon className="size-[25px] shrink-0" strokeWidth={2} aria-hidden />}
      <input aria-label={label} placeholder={label} {...rest} className="h-full min-w-0 flex-1 bg-transparent text-[17px] font-medium outline-none placeholder:text-soft" />
    </label>
  );
}

/** Segmented control. The purple part slides. */
export function Tabs<T extends string>({ value, onChange, options, id, small }:
  { value: T; onChange: (v: T) => void; options: { value: T; label: string; icon?: LucideIcon }[]; id: string; small?: boolean }) {
  return (
    <div role="tablist" className="flex rounded-2xl bg-lav">
      {options.map(({ value: v, label, icon: Icon }) => (
        <button key={v} type="button" role="tab" aria-selected={v === value} onClick={() => onChange(v)}
          className={cx('relative flex flex-1 items-center justify-center gap-2.5 rounded-2xl transition-colors', small ? 'h-11 text-[16px] font-semibold' : 'h-[52px] text-[18px] font-semibold', v === value && 'text-white')}>
          {v === value && <motion.span layoutId={id} transition={{ duration: 0.22 }} className="absolute inset-0 rounded-2xl bg-brand" />}
          <span className="relative flex items-center gap-2.5">{Icon && <Icon className="size-7" strokeWidth={2} aria-hidden />}{label}</span>
        </button>
      ))}
    </div>
  );
}

/** Shown to administrators only. */
export function ViewSwitch({ view }: { view: 'app' | 'admin' }) {
  const navigate = useNavigate();
  return <Tabs<'app' | 'admin'> small id="view" value={view} onChange={(v) => navigate(v === 'admin' ? '/admin' : '/')} options={[{ value: 'app', label: 'Volunteer' }, { value: 'admin', label: 'Admin panel' }]} />;
}

export function Chips({ amounts, value, onPick }: { amounts: number[]; value: number; onPick: (rupees: number) => void }) {
  return (
    <div className="flex gap-2.5">
      {amounts.map((a) => (
        <button key={a} type="button" aria-pressed={a === value} onClick={() => onPick(a)}
          className={cx('h-11 min-w-0 flex-1 rounded-[14px] text-[17px] font-semibold transition duration-150 active:scale-[0.97]', a === value ? 'bg-brand text-white' : 'bg-lav')}>
          {inr(a * 100)}
        </button>
      ))}
    </div>
  );
}

/* ── Numbers and progress ───────────────────────────────────────────────── */

/** Counts from the last shown value to the new one. */
export function Money({ paise, className }: { paise: number; className?: string }) {
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(paise);
  const from = useRef(paise);
  useEffect(() => {
    if (from.current === paise) return;
    if (reduced) { from.current = paise; setShown(paise); return; }
    const run = animate(from.current, paise, {
      duration: 0.8, ease: 'easeOut',
      // Whole rupees while counting; the exact value at the end.
      onUpdate: (v) => { from.current = v; setShown(Math.round(v / 100) * 100); },
      onComplete: () => { from.current = paise; setShown(paise); },
    });
    return () => run.stop();
  }, [paise, reduced]);
  return <span className={className}>{inr(shown)}</span>;
}

export function Bar({ ratio, label }: { ratio: number; label: string }) {
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={Math.round(ratio * 100)} aria-valuemin={0} aria-valuemax={100} className="h-[15px] overflow-hidden rounded-full bg-[#d6bdf8]">
      <motion.div className="h-full rounded-full bg-brand" initial={{ width: 0 }} animate={{ width: `${ratio * 100}%` }} transition={{ duration: 0.8, ease: 'easeOut' }} />
    </div>
  );
}

export function Ring({ raised, target, size = 84 }: { raised: number; target: number; size?: number }) {
  const { ratio, percent } = progress(raised, target);
  const stroke = size * 0.155;
  const r = (size - stroke) / 2;
  const length = 2 * Math.PI * r;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="img" aria-label={`${percent}% of today's target`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#dcc5fb" strokeWidth={stroke} />
        {ratio > 0 && (
          <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#6d18cc" strokeWidth={stroke} strokeLinecap={ratio < 1 ? 'round' : 'butt'} strokeDasharray={length}
            initial={{ strokeDashoffset: length }} animate={{ strokeDashoffset: length * (1 - ratio) }} transition={{ duration: 0.8, ease: 'easeOut' }} />
        )}
      </svg>
      <span className={cx('absolute inset-0 grid place-items-center font-bold', percent > 999 ? 'text-[14px]' : 'text-[19px]')}>{percent}%</span>
    </div>
  );
}

/* ── Small pieces ───────────────────────────────────────────────────────── */

export function Avatar({ name, url, size, peach, className }: { name: string | null; url?: string | null; size: number; peach?: boolean; className?: string }) {
  return (
    <span aria-hidden className={cx('grid shrink-0 place-items-center overflow-hidden rounded-full font-bold', peach ? 'bg-peach-deep' : 'bg-lav-deep', className)}
      style={{ width: size, height: size, fontSize: size * 0.4 }}>
      {url ? <img src={url} alt="" className="size-full object-cover" /> : initials(name)}
    </span>
  );
}

export const MethodIcon = ({ method, className }: { method: Method; className?: string }) =>
  method === 'upi' ? <QrCode className={cx('text-brand', className)} strokeWidth={2.2} aria-hidden /> : <Banknote className={className} strokeWidth={2} aria-hidden />;

export const Art = ({ name, className }: { name: string; className?: string }) =>
  <img src={`/volunteer/${name}.webp`} alt="" draggable={false} className={cx('object-contain', className)} />;

const SPARK = 'M12 0c1 7.2 4.8 11 12 12-7.2 1-11 4.8-12 12-1-7.2-4.8-11-12-12 7.2-1 11-4.8 12-12Z';
/** `at`: left %, top %, size px, colour */
export function Sparkles({ at }: { at: [x: number, y: number, size: number, color?: 'purple'][] }) {
  return <>{at.map(([x, y, size, color], i) => (
    <svg key={i} viewBox="0 0 24 24" aria-hidden className="absolute" style={{ left: `${x}%`, top: `${y}%`, width: size, height: size }}>
      <path d={SPARK} fill={color ? '#6d18cc' : '#ffb452'} />
    </svg>
  ))}</>;
}

export const Skeleton = ({ className }: { className?: string }) => <div aria-hidden className={cx('shimmer rounded-2xl', className)} />;

export function Problem({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  return (
    <div role="alert" className="mt-10 rounded-3xl border border-line bg-white p-6 text-center">
      <p className="font-semibold">{errorText(error)}</p>
      <Button kind="outline" className="mt-4" onClick={onRetry}>Try again</Button>
    </div>
  );
}
export const ErrorLine = ({ children }: { children: ReactNode }) => <p role="alert" className="text-center text-[15px] font-semibold text-warn">{children}</p>;

/* ── Layout ─────────────────────────────────────────────────────────────── */

export function Page({ children, nav, className }: { children: ReactNode; nav?: boolean; className?: string }) {
  return (
    <motion.main initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22, ease: 'easeOut' }}
      className={cx('flex min-h-dvh flex-col px-[18px] pt-safe', nav ? 'pb-[calc(92px+env(safe-area-inset-bottom))]' : 'pb-safe', className)}>
      {children}
    </motion.main>
  );
}

export function TopBar({ title, back }: { title: string; back: string | (() => void) }) {
  const navigate = useNavigate();
  return (
    <header className="flex items-center gap-3">
      <button type="button" aria-label="Back" onClick={() => (typeof back === 'string' ? navigate(back) : back())}
        className="-ml-3 grid size-12 place-items-center rounded-full active:bg-lav"><ChevronLeft className="size-8" strokeWidth={2.3} /></button>
      <h1 className="text-[23px] font-extrabold tracking-tight">{title}</h1>
    </header>
  );
}

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const panel = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    panel.current?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close.current();
      if (e.key !== 'Tab' || !panel.current) return;
      const items = [...panel.current.querySelectorAll<HTMLElement>('button:not(:disabled), input, select, textarea, a[href]')];
      const edge = e.shiftKey ? items[0] : items[items.length - 1];
      if (document.activeElement === edge || document.activeElement === panel.current && e.shiftKey) { e.preventDefault(); (e.shiftKey ? items[items.length - 1] : items[0])?.focus(); }
    };
    document.addEventListener('keydown', key);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', key); document.body.style.overflow = overflow; opener?.focus?.(); };
  }, [open]);
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-40 flex items-end justify-center">
          <motion.div className="absolute inset-0 bg-ink/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} onClick={onClose} />
          <motion.div ref={panel} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title} initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative max-h-[88dvh] w-full max-w-[430px] overflow-y-auto rounded-t-[26px] bg-paper px-5 pt-3 pb-safe outline-none">
            <div aria-hidden className="mx-auto mb-4 h-1.5 w-11 rounded-full bg-line" />
            <h2 className="text-[21px] font-extrabold">{title}</h2>
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

/** Label / value lines of a receipt. */
export function Receipt({ rows }: { rows: [label: string, value: ReactNode][] }) {
  return (
    <dl className="rounded-[20px] border-[1.5px] border-line bg-white px-5">
      {rows.map(([label, value]) => (
        <div key={label} className="flex items-center justify-between gap-4 border-b border-[#d9cfe6] py-[11px] last:border-0">
          <dt className="shrink-0 text-[17px] font-medium text-soft">{label}</dt>
          <dd className="min-w-0 text-right text-[17px] font-bold break-words">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function EditTarget() {
  return (
    <Link to="/target" className="-m-2 flex items-center gap-1.5 rounded-xl p-2 text-[17px] font-bold text-brand">
      <PencilIcon /> Edit
    </Link>
  );
}
const PencilIcon = () => (
  <svg viewBox="0 0 24 24" className="size-[21px]" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M17 3.2a2.7 2.7 0 0 1 3.8 3.8L7.5 20.3 2.5 21.5l1.200-5ZM14.5 5.7l3.800 3.800" />
  </svg>
);
