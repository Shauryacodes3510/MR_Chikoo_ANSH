import { useId, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, ChevronDown, NotebookPen, Pencil, Play, RotateCcw } from 'lucide-react';
import { CARD, MUTED } from '../../../components/profile/ProfileUi';
import { haptic } from '../../../lib/haptics';
import { soundManager } from '../../../lib/sounds';
import { useTranslation } from '../../../lib/translation/TranslationContext';
import GoalPicture from '../board/GoalPicture';
import { ChunkyButton } from '../components/PlannerTabs';
import { formatDay } from '../components/Roadmap';
import { usePlanner } from '../lib/PlannerContext';
import { MAX_TASKS_WITH_EXTRA, type PlannerTask } from '../plannerTypes';
import { TitleGarland } from '../winter/Winter';
import { AllDoneCard, PlanningCard, RING, RestCard } from './Home';

/** One task inside an open dream. A tap picks it for Start now, a finished one can be taken back. */
function TaskRow({ task, picked, onPick }: { task: PlannerTask; picked: boolean; onPick: () => void }) {
  const { t } = useTranslation();
  const { actOnTask, noteTask } = usePlanner();
  const done = task.status === 'done';
  const words = (
    <span className="flex-1 min-w-0">
      <span className={`block font-display font-extrabold text-[15.5px] leading-snug break-words ${done ? `line-through decoration-2 decoration-[#10b981]/60 ${MUTED}` : ''}`}>{task.title}</span>
      {!done && task.countTarget !== null && <span className="block text-[13px] font-bold text-[#8B35E8] dark:text-purple-300">{t('{done} of {total} done', { done: task.countDone, total: task.countTarget })}</span>}
    </span>
  );
  if (done) {
    return (
      <div className="min-h-[52px] pl-3 flex items-center gap-3">
        <span role="img" aria-label={t('Done')} className="w-6 h-6 shrink-0 rounded-full bg-[#10b981] text-white flex items-center justify-center"><Check size={15} strokeWidth={4} aria-hidden /></span>
        {words}
        <button type="button" onClick={() => { soundManager.play('click'); noteTask(task); }} aria-label={`${t('Write a note')}: ${task.title}`} className={`w-11 h-11 -mr-2 shrink-0 rounded-xl flex items-center justify-center cursor-pointer active:scale-90 transition ${MUTED} ${RING}`}>
          <Pencil size={17} aria-hidden />
        </button>
        <button type="button" onClick={() => void actOnTask(task.id, { action: 'undo' })} aria-label={`${t('Undo')}: ${task.title}`} className={`w-11 h-11 shrink-0 rounded-xl flex items-center justify-center cursor-pointer active:scale-90 transition ${MUTED} ${RING}`}>
          <RotateCcw size={17} aria-hidden />
        </button>
      </div>
    );
  }
  return (
    <button
      type="button"
      aria-pressed={picked}
      onClick={onPick}
      className={`w-full min-h-[52px] px-3 py-2.5 rounded-2xl border-2 text-left flex items-center gap-3 cursor-pointer transition-colors ${RING} ${picked ? 'border-[#8B35E8] bg-[#F1E7FE] dark:border-[#A65BF5] dark:bg-[#3A2558]' : 'border-transparent'}`}
    >
      <span aria-hidden className={`w-6 h-6 shrink-0 rounded-full border-2 flex items-center justify-center ${picked ? 'border-[#8B35E8] dark:border-[#B97CFF]' : 'border-slate-400 dark:border-slate-300'}`}>
        {picked && <span className="w-3.5 h-3.5 rounded-full bg-[#8B35E8] dark:bg-[#B97CFF]" />}
      </span>
      {words}
      <span className={`shrink-0 text-[14px] font-semibold ${picked ? '' : MUTED}`}>{t('{count} min', { count: task.minutes })}</span>
    </button>
  );
}

/** One dream with its tasks for today. Closed: picture, name and progress. */
function DreamCard({ goalId, tasks, open, onToggle, pickedId, onPick }: {
  goalId: string; tasks: PlannerTask[]; open: boolean; onToggle: () => void; pickedId: string | null; onPick: (id: string) => void;
}) {
  const { t } = useTranslation();
  const { home } = usePlanner();
  const reduced = useReducedMotion();
  const listId = useId();
  const goal = home.goals.find((g) => g.id === goalId);
  const { goalTitle, goalType } = tasks[0];
  const done = tasks.filter((x) => x.status === 'done').length;
  const all = done === tasks.length;
  return (
    <li className={`${CARD} !rounded-3xl overflow-hidden`}>
      <h2>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={listId}
          onClick={onToggle}
          className={`w-full p-3 flex items-center gap-3.5 text-left cursor-pointer rounded-3xl active:bg-slate-50 dark:active:bg-white/5 focus-visible:ring-inset ${RING}`}
        >
          <span aria-hidden className="shrink-0"><GoalPicture type={goalType} title={goalTitle} level={1} photoUrl={goal?.photoUrl} size={76} still /></span>
          <span className="flex-1 min-w-0 font-display font-black text-[18px] leading-tight line-clamp-3 break-words">{goalTitle}</span>
          <span className={`shrink-0 flex items-center gap-1 font-display font-black text-[16px] tabular-nums ${all ? 'text-emerald-700 dark:text-emerald-400' : MUTED}`}>
            {all && <Check size={17} strokeWidth={4} aria-hidden />}
            <span aria-hidden>{done}/{tasks.length}</span>
            <span className="sr-only">{t('{done} of {total} tasks done', { done, total: tasks.length })}</span>
          </span>
          <ChevronDown size={22} strokeWidth={2.75} aria-hidden className={`shrink-0 transition-transform duration-200 motion-reduce:transition-none ${MUTED} ${open ? 'rotate-180' : ''}`} />
        </button>
      </h2>
      <div id={listId}>
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              key="tasks"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: reduced ? 0 : 0.2 }}
              className="overflow-hidden"
            >
              <ul className="mx-2 mb-2 pt-1.5 border-t border-[#E8ECF3] dark:border-white/10">
                {tasks.map((task, i) => (
                  <li key={task.id} className={i > 0 && pickedId !== task.id && pickedId !== tasks[i - 1].id ? 'border-t border-[#E8ECF3] dark:border-white/10' : 'border-t border-transparent'}>
                    <TaskRow task={task} picked={pickedId === task.id} onPick={() => onPick(task.id)} />
                  </li>
                ))}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </li>
  );
}

/** Today: one card per dream. Open one, pick a task, start. */
export default function Today() {
  const { t, language } = useTranslation();
  const { home, planning, planFailed, openTask, openJournal } = usePlanner();
  const minutesText = (m: number) => (m < 60 ? t('{count} min', { count: m })
    : m % 60 ? t('{hours} h {minutes} min', { hours: Math.floor(m / 60), minutes: m % 60 })
      : m === 60 ? t('1 hour') : t('{count} hours', { count: m / 60 }));
  const [openId, setOpenId] = useState<string | null>(null);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const todo = home.tasks.filter((x) => x.status === 'todo');
  const total = home.tasks.length;
  const done = total - todo.length;
  const left = todo.reduce((sum, x) => sum + x.minutes, 0);
  const picked = todo.find((x) => x.id === pickedId && x.goalId === openId) ?? null;
  // Same order as on the board, so the cards never swap places.
  const goalIds = [...new Set([...home.goals.map((g) => g.id), ...home.tasks.map((x) => x.goalId)])].filter((id) => home.tasks.some((x) => x.goalId === id));

  const tap = () => { soundManager.play('click'); haptic('tap'); };
  const toggle = (id: string) => {
    tap();
    setPickedId(null);
    setOpenId(openId === id ? null : id);
  };

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-[28px] font-display font-black tracking-tight leading-tight">{t('Today')}<TitleGarland /></h1>
        <p className={`text-[14.5px] font-semibold ${MUTED}`}>{formatDay(home.today, language, { weekday: 'short', day: 'numeric', month: 'short' })}</p>
        {total > 0 && (
          <>
            <div className="mt-3 flex items-baseline justify-between gap-3 font-display font-extrabold text-[16px]">
              <span>{t('{done} of {total} done', { done, total })}</span>
              {left > 0 && <span>{done > 0 ? t('{time} left', { time: minutesText(left) }) : minutesText(left)}</span>}
            </div>
            <span aria-hidden className="mt-2 block h-2 rounded-full bg-slate-200 dark:bg-[#3d3d42] overflow-hidden"><span className="block h-full rounded-full bg-[#10b981] transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${(done / total) * 100}%` }} /></span>
          </>
        )}
      </header>

      {(planning || planFailed) && <PlanningCard />}
      {total > 0 && !todo.length && <AllDoneCard canMore={done < MAX_TASKS_WITH_EXTRA} />}
      {total === 0 && !planning && !planFailed && <RestCard />}

      {total > 0 && (
        <ul className="space-y-3 winter-cap">
          {goalIds.map((id) => (
            <DreamCard
              key={id}
              goalId={id}
              tasks={home.tasks.filter((x) => x.goalId === id)}
              open={openId === id}
              onToggle={() => toggle(id)}
              pickedId={picked?.id ?? null}
              onPick={(taskId) => { tap(); setPickedId(taskId); }}
            />
          ))}
        </ul>
      )}

      <button type="button" onClick={() => { tap(); openJournal(); }} className={`mx-auto min-h-[44px] px-4 flex items-center gap-2 rounded-xl font-display font-extrabold text-[15.5px] text-[#7A28D3] dark:text-[#C79BFA] cursor-pointer active:scale-95 transition ${RING}`}>
        <NotebookPen size={19} aria-hidden /> {t('Open journal')}
      </button>

      {todo.length > 0 && (
        // With a task picked it stays above the tab bar while a long list scrolls.
        <ChunkyButton
          disabled={!picked}
          onClick={() => picked && openTask(picked.id)}
          className={`w-full z-10 !min-h-[56px] !text-[18px] ${picked ? '!sticky' : ''} disabled:!opacity-100 disabled:!bg-slate-200 disabled:!text-slate-500 disabled:!shadow-none dark:disabled:!bg-[#333338] dark:disabled:!text-slate-400`}
          style={{ bottom: 'calc(env(safe-area-inset-bottom, 0px) + 100px)' }}
        >
          <Play size={19} className="fill-current" aria-hidden /> {t('Start now')}
        </ChunkyButton>
      )}
    </div>
  );
}
