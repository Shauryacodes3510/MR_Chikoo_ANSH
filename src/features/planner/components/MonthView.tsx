import { CalendarDays, Check } from 'lucide-react';
import { CARD, MUTED } from '../../../components/profile/ProfileUi';
import { useTranslation } from '../../../lib/translation/TranslationContext';
import type { PlannerRoadmap } from '../plannerTypes';
import { Bar, GREEN_TEXT, PURPLE_TEXT, formatDay } from './Roadmap';

/** What to finish this month, for one goal. Unfinished sub parts from earlier months stay on the list. */
export default function MonthView({ roadmap }: { roadmap: PlannerRoadmap }) {
  const { t, language } = useTranslation();
  const month = roadmap.today.slice(0, 7);
  const all = roadmap.steps.flatMap((s) =>
    s.parts.map((part) => ({ part, stepTitle: s.title, late: part.month.slice(0, 7) < month })));
  const items = all.filter(({ part, late }) => part.month.slice(0, 7) === month || (late && part.status === 'todo'));
  const upcoming = all.find(({ part }) => part.status === 'todo');
  const done = items.filter((x) => x.part.status === 'done').length;
  const firstOpen = upcoming?.part.id;

  return (
    <section className={`${CARD} p-4 font-sans text-[#172033] dark:text-white`} aria-label={t('This month')}>
      <div className="flex items-center gap-3">
        <span aria-hidden className="w-[44px] h-[44px] shrink-0 rounded-2xl bg-[#8B35E8]/10 dark:bg-[#8B35E8]/25 flex items-center justify-center">
          <CalendarDays size={21} className={PURPLE_TEXT} />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-display font-black text-[17px] leading-tight">
            {formatDay(month, language, { month: 'long', year: 'numeric' })}
          </h2>
          <p className={`mt-0.5 text-[12.5px] font-semibold ${MUTED}`}>
            {items.length === 0
              ? t('Nothing to finish this month')
              : done === items.length
                ? t('All done for this month. Well done!')
                : t('{done} of {total} sub parts done', { done, total: items.length })}
          </p>
        </div>
      </div>

      {items.length > 0 ? (
        <>
          <div className="mt-3"><Bar value={done / items.length} label={t('Progress this month')} /></div>
          <ul className="mt-3 space-y-2">
            {items.map(({ part, stepTitle, late }) => {
              const isDone = part.status === 'done';
              const now = part.id === firstOpen;
              return (
                <li
                  key={part.id}
                  className={`flex items-start gap-2.5 rounded-xl px-3 py-2.5 ${
                    isDone ? 'bg-emerald-50 dark:bg-emerald-500/10' : now ? 'bg-[#8B35E8]/8 dark:bg-[#8B35E8]/20' : 'bg-[#F7F8FA] dark:bg-[#2e2e2e]'
                  }`}
                >
                  <span
                    aria-hidden
                    className={`mt-0.5 w-5 h-5 shrink-0 rounded-full border-2 flex items-center justify-center ${
                      isDone ? 'bg-[#10b981] border-[#10b981] text-white' : now ? 'border-[#8B35E8]' : 'border-slate-300 dark:border-slate-600'
                    }`}
                  >
                    {isDone && <Check size={12} strokeWidth={4} />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14px] font-bold leading-snug break-words">{part.title}</span>
                    <span className={`block mt-0.5 text-[12px] font-semibold break-words ${isDone ? GREEN_TEXT : now ? PURPLE_TEXT : MUTED}`}>
                      {isDone ? t('Done') : now ? t('Working on this now') : late ? t('Still open from before') : stepTitle}
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
        </>
      ) : upcoming ? (
        <p className="mt-3 rounded-xl bg-[#F7F8FA] dark:bg-[#2e2e2e] px-3 py-2.5 text-[13.5px] leading-snug">
          {t('Coming up next: {part}', { part: upcoming.part.title })}
        </p>
      ) : null}
    </section>
  );
}
