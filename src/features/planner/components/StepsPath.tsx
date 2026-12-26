import { CalendarDays, Check, ChevronRight, List } from 'lucide-react';
import { MUTED } from '../../../components/profile/ProfileUi';
import { useTranslation } from '../../../lib/translation/TranslationContext';
import type { PlannerRoadmap, RoadmapPart } from '../plannerTypes';
import { FOCUS, GREEN_TEXT, PURPLE_TEXT, formatDay } from './Roadmap';

type Step = PlannerRoadmap['steps'][number];
/** Opens the page of one main step, with this sub part unfolded. */
export type OpenStep = (stepId: string, partId?: string) => void;

const LINE = 'border-[#E8ECF3] dark:border-white/15';

export function StateDot({ state }: { state: 'done' | 'now' | 'later' }) {
  return (
    <span
      aria-hidden
      className={`w-[26px] h-[26px] shrink-0 rounded-full border-[2.5px] flex items-center justify-center ${
        state === 'done' ? 'bg-[#10b981] border-[#10b981] text-white' : state === 'now' ? 'border-[#8B35E8] dark:border-[#A65BF5]' : 'border-slate-400 dark:border-slate-400'
      }`}
    >
      {state === 'done' && <Check size={15} strokeWidth={4} />}
    </span>
  );
}

function Head({ icon: Icon, title, text }: { icon: typeof List; title: string; text?: string }) {
  return (
    <div className={`pb-3 border-b ${LINE} flex items-center gap-3.5`}>
      <span aria-hidden className="w-12 h-12 shrink-0 rounded-2xl bg-[#EFE4FD] dark:bg-[#3A2558] flex items-center justify-center"><Icon size={24} className={PURPLE_TEXT} /></span>
      <div className="min-w-0">
        <h2 className="font-display font-black text-[20px] leading-tight">{title}</h2>
        {text && <p className={`text-[15px] font-semibold ${PURPLE_TEXT}`}>{text}</p>}
      </div>
    </div>
  );
}

/** The sub parts to finish this month. Unfinished ones from earlier months stay on the list. */
export function monthParts(roadmap: PlannerRoadmap): { step: Step; parts: RoadmapPart[] }[] {
  const month = roadmap.today.slice(0, 7);
  return roadmap.steps
    .map((step) => ({ step, parts: step.parts.filter((p) => { const m = p.month.slice(0, 7); return m === month || (m < month && p.status === 'todo'); }) }))
    .filter((x) => x.parts.length > 0);
}

export function ThisMonth({ roadmap, onOpen }: { roadmap: PlannerRoadmap; onOpen: OpenStep }) {
  const { t, language } = useTranslation();
  const groups = monthParts(roadmap);
  const all = groups.flatMap((g) => g.parts);
  const done = all.filter((p) => p.status === 'done').length;
  const next = roadmap.steps.flatMap((s) => s.parts.map((part) => ({ part, step: s }))).find((x) => x.part.status === 'todo');
  const row = (step: Step, part: RoadmapPart) => {
    const isDone = part.status === 'done';
    const now = part.id === next?.part.id;
    return (
      <li key={part.id}>
        <button
          type="button"
          onClick={() => onOpen(step.id, part.id)}
          className={`w-full min-h-[54px] px-3.5 py-2.5 rounded-2xl border flex items-center gap-3.5 text-left cursor-pointer active:scale-[0.99] transition ${FOCUS} ${
            now ? 'bg-[#F1E7FE] border-[#8B35E8]/50 dark:bg-[#2F1D47] dark:border-[#8B35E8]/70' : 'bg-white border-[#E8ECF3] dark:bg-[#242424] dark:border-white/12'}`}
        >
          <StateDot state={isDone ? 'done' : now ? 'now' : 'later'} />
          <span className="min-w-0 flex-1">
            <span className={`block font-display font-extrabold text-[16px] leading-snug break-words ${isDone ? MUTED : ''}`}>{part.title}{isDone && <span className="sr-only"> ({t('Done')})</span>}</span>
            {!isDone && (now || part.tasksDone > 0) && part.tasksTotal > 0 && (
              <span className={`block text-[13.5px] font-semibold ${now ? 'text-[#5b3a86] dark:text-purple-200' : MUTED}`}>{t('{done} of {total} tasks', { done: part.tasksDone, total: part.tasksTotal })}</span>
            )}
          </span>
          <ChevronRight size={21} strokeWidth={2.5} aria-hidden className={`shrink-0 ${now ? '' : MUTED}`} />
        </button>
      </li>
    );
  };
  return (
    <section aria-label={t('This month')}>
      <Head icon={CalendarDays} title={formatDay(roadmap.today.slice(0, 7), language, { month: 'long', year: 'numeric' })} text={all.length ? t('{done} of {total} done', { done, total: all.length }) : t('Nothing to finish this month')} />
      {groups.map(({ step, parts }) => (
        <div key={step.id} className="mt-3.5">
          <h3 className="mb-2 font-display font-extrabold text-[15.5px] leading-snug break-words text-slate-600 dark:text-slate-300">{step.title}</h3>
          <ul className="space-y-1.5">{parts.map((part) => row(step, part))}</ul>
        </div>
      ))}
      {next && !all.some((p) => p.status === 'todo') && (
        <div className="mt-3.5">
          <h3 className="mb-2 font-display font-extrabold text-[15.5px] text-slate-600 dark:text-slate-300">{t('Coming up next')}</h3>
          <ul>{row(next.step, next.part)}</ul>
        </div>
      )}
    </section>
  );
}

export function FullPath({ roadmap, onOpen }: { roadmap: PlannerRoadmap; onOpen: OpenStep }) {
  const { t } = useTranslation();
  const { steps } = roadmap;
  return (
    <section aria-label={t('Full path')}>
      <Head icon={List} title={steps.length === 1 ? t('1 step') : t('{count} steps', { count: steps.length })} />
      <ol className="mt-2">
        {steps.map((step, i) => {
          const done = step.state === 'done';
          const now = step.state === 'current';
          return (
            <li key={step.id} className="relative" aria-current={now ? 'step' : undefined}>
              {i < steps.length - 1 && <span aria-hidden className={`absolute left-[20px] top-1/2 h-full w-1 ${done ? 'bg-[#10b981]' : 'bg-slate-300 dark:bg-[#55555c]'}`} />}
              <button type="button" onClick={() => onOpen(step.id)} className={`relative w-full min-h-[56px] py-1.5 pr-1 flex items-center gap-4 text-left rounded-2xl cursor-pointer active:scale-[0.99] transition ${FOCUS}`}>
                <span aria-hidden className={`w-[44px] h-[44px] shrink-0 rounded-full flex items-center justify-center font-display font-black text-[17px] ${
                  done ? 'bg-[#10b981] text-white' : now ? 'bg-[#8B35E8] text-white' : 'bg-white dark:bg-[#242424] border-[2.5px] border-slate-300 dark:border-[#66666e]'}`}
                >
                  {done ? <Check size={21} strokeWidth={4} /> : i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display font-extrabold text-[16.5px] leading-snug break-words">{step.title}</span>
                  {now && <span className={`block text-[13.5px] font-semibold ${PURPLE_TEXT}`}>{t('In progress')} · {t('{done} of {total} parts', { done: step.parts.filter((p) => p.status === 'done').length, total: step.parts.length })}</span>}
                  {done && <span className={`block text-[13.5px] font-semibold ${GREEN_TEXT}`}>{t('Finished')}</span>}
                </span>
                <ChevronRight size={21} strokeWidth={2.5} aria-hidden className={`shrink-0 ${now ? '' : MUTED}`} />
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
