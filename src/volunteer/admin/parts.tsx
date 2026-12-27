import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { useApp } from '../state';
import { errorText } from '../backend/types';
import { cx } from '../ui';

export function Small({ kind = 'soft', className, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { kind?: 'soft' | 'solid' | 'text' }) {
  return <button type="button" {...rest} className={cx('min-h-11 rounded-xl px-4 text-[15px] font-bold transition active:scale-[0.97] disabled:opacity-50',
    kind === 'solid' ? 'bg-brand text-white' : kind === 'soft' ? 'bg-lav text-brand-dark' : 'text-brand', className)} />;
}
export const Card = ({ title, right, children, className }: { title?: string; right?: ReactNode; children: ReactNode; className?: string }) => (
  <section className={cx('rounded-[20px] border border-line bg-white p-4 sm:p-5', className)}>
    {(title || right) && <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 className="text-[18px] font-extrabold">{title}</h2>{right}</div>}
    {children}
  </section>
);
export const Empty = ({ children }: { children: ReactNode }) => <p className="py-8 text-center font-medium text-soft">{children}</p>;
export const inputClass = 'h-11 min-w-0 rounded-xl border border-[#a99fbd] bg-white px-3 text-[15px] font-medium';

export function Table({ head, rows }: { head: string[]; rows: { key: string; cells: ReactNode[] }[] }) {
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
export function useAdmin<T>(name: string, args: Record<string, unknown> = {}) {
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
export function useAction() {
  const { toast } = useApp();
  const [busy, setBusy] = useState(false);
  const run = async (work: () => Promise<unknown>, done: string) => {
    if (busy) return false;
    setBusy(true);
    try { await work(); toast(done); return true; } catch (err) { toast(errorText(err)); return false; } finally { setBusy(false); }
  };
  return { busy, run };
}
