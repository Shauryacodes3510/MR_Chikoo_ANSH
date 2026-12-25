import { useState } from 'react';
import { Check, Clock, Play, RotateCcw, Route } from 'lucide-react';
import { CARD, MUTED } from '../../../components/profile/ProfileUi';
import { useTranslation } from '../../../lib/translation/TranslationContext';
import GoalPicture from '../board/GoalPicture';
import { DREAMS } from '../lib/dreams';
import { usePlanner } from '../lib/PlannerContext';
import { MAX_TASKS_PER_DAY, type PlannerTask } from '../plannerTypes';
import { AllDoneCard, PlanningCard, RING, RestCard } from './Home';

const LOCALES: Record<string, string> = { en: 'en-IN', hi: 'hi-IN', mr: 'mr-IN' };

function longDay(day: string, language: string): string {
  try {
    return new Date(`${day}T00:00:00Z`).toLocaleDateString(LOCALES[language] ?? 'en-IN', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
  } catch {
    return day;
  }
}

/** One task with everything about it: which part it belongs to, how to do it, and Start. */
function TaskDetail({ task }: { task: PlannerTask }) {
  const { t } = useTranslation();
  const { actOnTask, openTask, boardGoals } = usePlanner();
  const [busy, setBusy] = useState(false);
  const { colors } = DREAMS[task.goalType] ?? DREAMS.custom;
  const goal = boardGoals.find((g) => g.id === task.goalId);
  const finish = async () => {
    if (busy) return;
    setBusy(true);
    try { await actOnTask(task.id, { action: 'done' }); } finally { setBusy(false); }
  };
  return (
    <li className={`${CARD} overflow-hidden`}>
      <div className="px-4 py-3 flex items-center gap-3 text-white" style={{ background: `linear-gradient(150deg, ${colors[0]}, ${colors[1]})` }}>
        <span aria-hidden className="shrink-0 rounded-xl ring-2 ring-white/70 overflow-hidden"><GoalPicture type={task.goalType} level={1} photoUrl={goal?.photoUrl} size={44} still /></span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-display font-extrabold text-[15px]">{task.goalTitle}</span>
          {task.partTitle && <span className="flex items-center gap-1.5 text-[13px] font-semibold"><Route size={14} className="shrink-0" aria-hidden /> <span className="truncate">{task.partTitle}</span></span>}
        </span>
        <span className="shrink-0 inline-flex items-center gap-1 text-[14px] font-bold"><Clock size={15} aria-hidden /> {t('{count} min', { count: task.minutes })}</span>
      </div>
      <div className="p-4">
        <h2 className="font-display font-black text-[19px] leading-snug break-words">{task.title}</h2>
        {task.countTarget !== null && <p className="mt-1 text-[14px] font-bold text-[#8B35E8] dark:text-purple-300">{t('{done} of {total} done', { done: task.countDone, total: task.countTarget })}</p>}
        <ol className="mt-3 space-y-2">
          {task.how.map((h, i) => (
            <li key={i} className="flex items-start gap-2.5 text-[15px] leading-snug">
              <span aria-hidden className="w-6 h-6 shrink-0 rounded-full bg-[#8B35E8]/10 dark:bg-purple-400/20 text-[#8B35E8] dark:text-purple-300 flex items-center justify-center text-[13px] font-black">{i + 1}</span>
              <span className="min-w-0 pt-0.5 break-words">{h}</span>
            </li>
          ))}
        </ol>
        <div className="mt-4 flex gap-2.5">
          <button
            type="button"
            onClick={() => openTask(task.id)}
            className={`flex-1 min-h-[52px] rounded-2xl text-white font-display font-black text-[17px] flex items-center justify-center gap-2 cursor-pointer active:translate-y-1 active:!shadow-none transition-all ${RING}`}
            style={{ backgroundColor: colors[0], boxShadow: `0 4px 0 ${colors[2]}` }}
          >
            <Play size={18} className="fill-current" aria-hidden /> {t('Start now')}
          </button>
          <button
            type="button"
            disabled={busy}
            aria-label={`${t('Done')}: ${task.title}`}
            onClick={() => void finish()}
            className={`w-14 min-h-[52px] shrink-0 rounded-2xl border-2 border-[#10b981] text-emerald-700 dark:text-emerald-400 flex items-center justify-center cursor-pointer active:scale-95 transition disabled:opacity-50 ${RING}`}
          >
            <Check size={24} strokeWidth={3.5} aria-hidden />
          </button>
        </div>
      </div>
    </li>
  );
}

function DoneRow({ task }: { task: PlannerTask }) {
  const { t } = useTranslation();
  const { actOnTask } = usePlanner();
  return (
    <li className={`${CARD} min-h-[60px] pl-3.5 pr-1.5 py-1.5 flex items-center gap-3`}>
      <span aria-hidden className="w-8 h-8 shrink-0 rounded-full bg-[#10b981] text-white flex items-center justify-center"><Check size={19} strokeWidth={4} /></span>
      <span className="flex-1 min-w-0">
        <span className={`block font-display font-extrabold text-[15px] leading-snug line-clamp-2 break-words line-through decoration-2 decoration-[#10b981]/60 ${MUTED}`}>{task.title}</span>
        <span className={`block truncate text-[13px] font-semibold ${MUTED}`}>{task.goalTitle}</span>
      </span>
      <button type="button" onClick={() => void actOnTask(task.id, { action: 'undo' })} aria-label={`${t('Undo')}: ${task.title}`} className={`w-11 h-11 shrink-0 rounded-xl flex items-center justify-center cursor-pointer active:scale-90 transition ${MUTED} ${RING}`}>
        <RotateCcw size={18} aria-hidden />
      </button>
    </li>
  );
}

/** Today: every task of the day in full detail. */
export default function Today() {
  const { t, language } = useTranslation();
  const { home, planning, planFailed } = usePlanner();
  const open = home.tasks.filter((x) => x.status === 'todo');
  const done = home.tasks.filter((x) => x.status === 'done');
  const total = home.tasks.length;
  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-[26px] font-display font-black tracking-tight leading-tight">{t('Today')}</h1>
        <p className={`text-[14.5px] font-semibold ${MUTED}`}>{longDay(home.today, language)}</p>
        {total > 0 && (
          <div className="mt-3 flex items-center gap-3">
            <span aria-hidden className="flex-1 h-3 rounded-full bg-slate-200 dark:bg-[#333] overflow-hidden"><span className="block h-full rounded-full bg-[#10b981] transition-[width] duration-500" style={{ width: `${(done.length / total) * 100}%` }} /></span>
            <span className="font-display font-black text-[15px] tabular-nums" aria-label={t('{done} of {total} tasks done', { done: done.length, total })}>{done.length}/{total}</span>
          </div>
        )}
      </header>

      {(planning || planFailed) && <PlanningCard />}
      {total > 0 && !open.length && <AllDoneCard canMore={done.length < MAX_TASKS_PER_DAY} />}
      {total === 0 && !planning && !planFailed && <RestCard />}

      {open.length > 0 && <ul className="space-y-4">{open.map((task) => <TaskDetail key={task.id} task={task} />)}</ul>}
      {done.length > 0 && (
        <section>
          <h2 className="mb-2.5 px-1 text-[18px] font-display font-black">{t('Done today')}</h2>
          <ul className="space-y-2.5">{done.map((task) => <DoneRow key={task.id} task={task} />)}</ul>
        </section>
      )}
    </div>
  );
}
