import type { useTranslation } from '../../../lib/translation/TranslationContext';
import { DREAMS } from '../lib/dreams';
import { examOf } from '../lib/exams';
import type { GoalType } from '../plannerTypes';

/* ── Shared look for Steps, Me and the Group ─────────────────────────────── */

export type TFn = ReturnType<typeof useTranslation>['t'];

export const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8B35E8]';
/** Chunky main button with a solid bottom edge. */
export const BTN_MAIN = `pl-chunky min-h-[48px] w-full px-5 py-3 rounded-2xl bg-[#8B35E8] text-white font-display font-black text-[15px] shadow-[0_4px_0_#6420ae] active:translate-y-1 active:shadow-none transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed ${FOCUS}`;
export const BTN_SOFT = `min-h-[48px] w-full px-5 py-3 rounded-2xl bg-white dark:bg-[#303030] border border-[#E8ECF3] dark:border-slate-700 text-[#172033] dark:text-white font-display font-black text-[15px] shadow-[0_4px_0_#dfe4ee] dark:shadow-[0_4px_0_#111111] active:translate-y-1 active:shadow-none transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed ${FOCUS}`;
export const PURPLE_TEXT = 'text-[#7A28D3] dark:text-[#C79BFA]';
export const GREEN_TEXT = 'text-[#047857] dark:text-[#34d399]';

export const goalTypeName = (t: TFn, type: GoalType): string => t((DREAMS[type] ?? DREAMS.custom).name);
/** One or two words for a small tab: the exam, else the kind of dream. */
export const goalShortName = (t: TFn, goal: { type: GoalType; title: string }): string =>
  (goal.type === 'custom' && !examOf(goal.type, goal.title) ? goal.title : t(examOf(goal.type, goal.title)?.name ?? (DREAMS[goal.type] ?? DREAMS.custom).name));

/** 'YYYY-MM-DD' (an IST day from the server) as short text. Never goes through the phone's own time zone. */
export function formatDay(day: string, language: string, options: Intl.DateTimeFormatOptions): string {
  const date = new Date(`${day.length === 7 ? `${day}-01` : day.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return day;
  try {
    return new Intl.DateTimeFormat(`${language}-IN`, { ...options, timeZone: 'UTC' }).format(date);
  } catch {
    return new Intl.DateTimeFormat('en-IN', { ...options, timeZone: 'UTC' }).format(date);
  }
}

export function Bar({ value, className = 'bg-[#10b981]', label }: { value: number; className?: string; label?: string }) {
  const pct = Math.round(Math.max(0, Math.min(1, value || 0)) * 100);
  return (
    <span
      className="block h-2 w-full rounded-full bg-slate-200 dark:bg-[#3a3a3a] overflow-hidden"
      {...(label ? { role: 'progressbar', 'aria-label': label, 'aria-valuenow': pct, 'aria-valuemin': 0, 'aria-valuemax': 100 } : { 'aria-hidden': true })}
    >
      <span className={`block h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none ${className}`} style={{ width: `${pct}%` }} />
    </span>
  );
}
