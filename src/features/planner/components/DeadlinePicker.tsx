import { CalendarDays } from 'lucide-react';
import { MUTED } from '../../../components/profile/ProfileUi';
import { haptic } from '../../../lib/haptics';
import { useTranslation } from '../../../lib/translation/TranslationContext';
import { addDays, addMonths, daysBetween } from '../lib/dates';
import { DEADLINE_MAX_DAYS } from '../plannerTypes';
import { formatDay } from './Roadmap';

const YEAR_END = '2027-12-31';
const RING = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B35E8] dark:focus-visible:ring-purple-300';

/** "15 Mar 2027 · 78 days left" in the person's language. */
export function useDeadlineText() {
  const { t, language } = useTranslation();
  const left = (deadline: string, today: string) => {
    const n = daysBetween(today, deadline);
    return n < 0 ? t('The date has passed') : n === 0 ? t('Today is the day') : n === 1 ? t('1 day left') : t('{count} days left', { count: n });
  };
  const date = (deadline: string) => formatDay(deadline, language, { day: 'numeric', month: 'short', year: 'numeric' });
  return { left, date, full: (deadline: string, today: string) => `${date(deadline)} · ${left(deadline, today)}` };
}

/** By when? Quick answers, any date, or none. */
export default function DeadlinePicker({ value, today, none = true, big = false, disabled, onChange }: {
  /** null = no date, undefined = nothing picked yet. */
  value: string | null | undefined; today: string;
  /** Offer "No date" too. */
  none?: boolean;
  /** Large buttons, for a page of its own. */
  big?: boolean;
  disabled?: boolean; onChange: (deadline: string | null) => void;
}) {
  const { t } = useTranslation();
  const text = useDeadlineText();
  const quick = [
    { name: t('1 month'), day: addMonths(today, 1) },
    { name: t('3 months'), day: addMonths(today, 3) },
    { name: t('6 months'), day: addMonths(today, 6) },
    ...(YEAR_END > addMonths(today, 7) ? [{ name: t('End of 2027'), day: YEAR_END }] : []),
  ];
  const own = !!value && !quick.some((q) => q.day === value);
  const chip = (on: boolean) => `${big ? 'min-h-[56px] px-3 rounded-2xl justify-center text-center text-[16px]' : 'min-h-[44px] px-3.5 rounded-full text-[14px]'} border-2 inline-flex items-center gap-1.5 font-display font-extrabold cursor-pointer active:scale-95 transition disabled:opacity-50 disabled:cursor-default ${
    on ? 'border-[#8B35E8] dark:border-purple-400 bg-[#EFE4FD] dark:bg-[#2F1D47]' : 'border-[#DFE4EE] dark:border-slate-600 bg-white dark:bg-[#242424]'}`;
  const pick = (day: string | null) => { haptic('tap'); onChange(day); };
  return (
    <div>
      <div className={big ? 'grid grid-cols-2 gap-2.5' : 'flex flex-wrap gap-2'}>
        {quick.map((q) => <button key={q.day} type="button" aria-pressed={value === q.day} disabled={disabled} onClick={() => pick(q.day)} className={`${chip(value === q.day)} ${RING}`}>{q.name}</button>)}
        {/* The real date field lies invisibly on top, so a tap opens the phone's own calendar. */}
        <span className={`relative ${chip(own)} focus-within:ring-2 focus-within:ring-[#8B35E8] ${disabled ? 'opacity-50' : ''}`}>
          <CalendarDays size={16} aria-hidden /> {own ? text.date(value!) : t('Pick a date')}
          <input
            type="date"
            aria-label={t('Pick a date')}
            value={value ?? ''}
            min={addDays(today, 1)}
            max={addDays(today, DEADLINE_MAX_DAYS)}
            disabled={disabled}
            onClick={(e) => { try { e.currentTarget.showPicker?.(); } catch { /* it opens by itself */ } }}
            onChange={(e) => { const day = e.target.value; if (day > today && day <= addDays(today, DEADLINE_MAX_DAYS)) pick(day); }}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
        </span>
        {none && <button type="button" aria-pressed={value === null} disabled={disabled} onClick={() => pick(null)} className={`${chip(value === null)} ${RING}`}>{t('No date')}</button>}
      </div>
      {value && <p className={`mt-2 text-[13.5px] font-semibold ${MUTED}`} aria-live="polite">{text.full(value, today)}</p>}
    </div>
  );
}
