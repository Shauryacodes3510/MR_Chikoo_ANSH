import { ReactNode, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, Check, Copy, RefreshCw, X } from 'lucide-react';
import { soundManager } from '../../../lib/sounds';

export type Notify = (message: string, type?: 'success' | 'error' | 'info') => void;

export const inputClass =
  'w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all';

export const primaryBtn =
  'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white text-xs font-black shadow-md shadow-indigo-200 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed min-h-[40px]';

export const secondaryBtn =
  'inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all cursor-pointer disabled:opacity-50 min-h-[36px]';

export const dangerBtn =
  'inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200/60 text-xs font-extrabold transition-all cursor-pointer disabled:opacity-50 min-h-[36px]';

export function Modal({
  open,
  title,
  subtitle,
  icon,
  onClose,
  children,
  maxWidth = 'max-w-lg',
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  onClose: () => void;
  children: ReactNode;
  maxWidth?: string;
}) {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/60 backdrop-blur-xs">
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 10 }}
            className={`bg-white rounded-t-3xl sm:rounded-3xl w-full ${maxWidth} shadow-2xl border border-slate-200 overflow-hidden max-h-[92vh] flex flex-col`}
            role="dialog"
            aria-modal="true"
            aria-label={title}
          >
            <div className="px-5 sm:px-6 py-4 bg-gradient-to-r from-indigo-900 via-indigo-850 to-slate-900 text-white flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                {icon && (
                  <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-300 shrink-0">
                    {icon}
                  </div>
                )}
                <div className="min-w-0">
                  <h3 className="font-display font-black text-base text-white truncate">{title}</h3>
                  {subtitle && <p className="text-[11px] text-indigo-200 font-medium truncate">{subtitle}</p>}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundManager.play('click');
                  onClose();
                }}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>
            <div className="overflow-y-auto">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-2.5 text-xs text-rose-800 font-medium">
      <AlertCircle size={16} className="text-rose-600 shrink-0 mt-0.5" />
      <span>{message}</span>
    </div>
  );
}

export function Field({ label, required, hint, children }: { label: string; required?: boolean; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="flex items-center justify-between text-xs font-extrabold text-slate-700 mb-1.5">
        <span>
          {label} {required && <span className="text-rose-500">*</span>}
        </span>
        {hint && <span className="text-[10px] text-slate-400 font-normal">{hint}</span>}
      </span>
      {children}
    </label>
  );
}

export function ModalActions({
  onCancel,
  submitLabel,
  submitting,
  submitIcon,
}: {
  onCancel: () => void;
  submitLabel: string;
  submitting: boolean;
  submitIcon?: ReactNode;
}) {
  return (
    <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 sm:gap-3 pt-2">
      <button type="button" onClick={onCancel} className={secondaryBtn}>
        Cancel
      </button>
      <button type="submit" disabled={submitting} className={primaryBtn}>
        {submitting ? <RefreshCw size={13} className="animate-spin" /> : submitIcon}
        <span>{submitting ? 'Saving...' : submitLabel}</span>
      </button>
    </div>
  );
}

export function StatCard({ label, value, icon, tone = 'indigo' }: { label: string; value: number | string | undefined; icon: ReactNode; tone?: 'indigo' | 'teal' | 'amber' | 'violet' | 'rose' }) {
  const tones: Record<string, string> = {
    indigo: 'bg-indigo-50 text-indigo-600 border-indigo-100',
    teal: 'bg-teal-50 text-teal-600 border-teal-100',
    amber: 'bg-amber-50 text-amber-600 border-amber-100',
    violet: 'bg-violet-50 text-violet-600 border-violet-100',
    rose: 'bg-rose-50 text-rose-600 border-rose-100',
  };
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-3 sm:p-4 flex items-center gap-3 min-w-0">
      <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl border flex items-center justify-center shrink-0 ${tones[tone]}`}>{icon}</div>
      <div className="min-w-0">
        <div className="text-lg sm:text-xl font-black text-slate-900 leading-tight">{value ?? '—'}</div>
        <div className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-400 truncate">{label}</div>
      </div>
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const active = status === 'active';
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold border whitespace-nowrap ${
        active ? 'bg-emerald-50 text-emerald-700 border-emerald-200/70' : 'bg-rose-50 text-rose-700 border-rose-200/70'
      }`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-emerald-500' : 'bg-rose-500'}`} />
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

export function Pill({ children, tone = 'slate' }: { children: ReactNode; tone?: 'slate' | 'indigo' | 'amber' | 'emerald' | 'rose' | 'violet' }) {
  const tones: Record<string, string> = {
    slate: 'bg-slate-100 text-slate-600 border-slate-200',
    indigo: 'bg-indigo-50 text-indigo-700 border-indigo-200/70',
    amber: 'bg-amber-50 text-amber-700 border-amber-200/70',
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
    rose: 'bg-rose-50 text-rose-700 border-rose-200/70',
    violet: 'bg-violet-50 text-violet-700 border-violet-200/70',
  };
  return <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold border whitespace-nowrap ${tones[tone]}`}>{children}</span>;
}

export function CopyButton({ text, label = 'Copy', notify, className = '' }: { text: string; label?: string; notify?: Notify; className?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          soundManager.play('complete');
          notify?.('Copied to clipboard.', 'success');
          setTimeout(() => setCopied(false), 2000);
        } catch {
          notify?.('Could not copy. Select the text and copy it by hand.', 'error');
        }
      }}
      className={`${secondaryBtn} ${className}`}
    >
      {copied ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
      <span>{copied ? 'Copied' : label}</span>
    </button>
  );
}

export function Loading({ text = 'Loading...' }: { text?: string }) {
  return (
    <div className="py-12 text-center text-slate-400 flex flex-col items-center justify-center gap-3">
      <RefreshCw size={22} className="animate-spin text-indigo-500" />
      <p className="text-xs font-semibold text-slate-500">{text}</p>
    </div>
  );
}

export function Empty({ icon, title, text, action }: { icon: ReactNode; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="py-12 text-center px-4 flex flex-col items-center justify-center gap-2.5">
      <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-500 flex items-center justify-center">{icon}</div>
      <h3 className="text-sm font-bold text-slate-800">{title}</h3>
      {text && <p className="text-xs text-slate-500 max-w-sm">{text}</p>}
      {action}
    </div>
  );
}

export function Panel({ title, actions, children, count }: { title: string; actions?: ReactNode; children: ReactNode; count?: number }) {
  return (
    <section className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
      <div className="px-4 sm:px-5 py-3.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
          {title}
          {count !== undefined && <span className="text-[10px] font-mono text-slate-400">{count}</span>}
        </h3>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
      {children}
    </section>
  );
}

/** Two-step confirm used before removing members or revoking invites. */
export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Remove',
  busy,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: ReactNode;
  confirmLabel?: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Modal open={open} title={title} onClose={onCancel} icon={<AlertCircle size={20} />} maxWidth="max-w-md">
      <div className="p-5 sm:p-6 space-y-4">
        <div className="text-xs text-slate-700 font-medium leading-relaxed">{message}</div>
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
          <button type="button" onClick={onCancel} className={secondaryBtn}>
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black transition-all cursor-pointer disabled:opacity-50 min-h-[40px]"
          >
            {busy && <RefreshCw size={13} className="animate-spin" />}
            <span>{confirmLabel}</span>
          </button>
        </div>
      </div>
    </Modal>
  );
}

export function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <div className="relative w-full sm:w-72">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-3.5 pr-8 py-2 bg-white border border-slate-200/80 rounded-2xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
      />
      {value && (
        <button type="button" onClick={() => onChange('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600" aria-label="Clear search">
          <X size={13} />
        </button>
      )}
    </div>
  );
}
