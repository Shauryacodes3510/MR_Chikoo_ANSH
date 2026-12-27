import { useId, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Check, ChevronDown } from 'lucide-react';
import { MUTED } from '../../../components/profile/ProfileUi';
import { haptic } from '../../../lib/haptics';
import { soundManager } from '../../../lib/sounds';
import { useTranslation } from '../../../lib/translation/TranslationContext';
import { usePlanner, usePlannerBack } from '../lib/PlannerContext';
import type { PlannerRoadmap, RoadmapPart } from '../plannerTypes';
import { Ornament } from '../winter/Winter';
import { PageTop } from './Focus';
import { ChunkyButton } from './PlannerTabs';
import { Bar, FOCUS, PURPLE_TEXT, goalShortName } from './Roadmap';
import { StateDot } from './StepsPath';

export const STICKY_BUTTON = 'w-full !sticky z-10 !min-h-[56px] !text-[18px]';
export const STICKY_PLACE = { bottom: 'calc(env(safe-area-inset-bottom, 0px) + 100px)' };

function PartCard({ part, open, onToggle, pickedId, onPick }: {
  part: RoadmapPart; open: boolean; onToggle: () => void; pickedId: string | null;
  /** Missing while this goal is paused or reached. */
  onPick?: (taskId: string) => void;
}) {
  const { t } = useTranslation();
  const reduced = useReducedMotion();
  const listId = useId();
  const done = part.status === 'done';
  const unplanned = done ? 0 : Math.max(0, part.tasksTotal - part.tasks.length);
  const line = 'border-t border-[#E8ECF3] dark:border-white/15';
  return (
    <li className={`rounded-2xl border bg-white dark:bg-[#242424] overflow-hidden ${open ? 'border-[#8B35E8]/60 dark:border-[#8B35E8]' : 'border-[#E8ECF3] dark:border-white/12'}`}>
      <h2>
        <button type="button" aria-expanded={open} aria-controls={listId} onClick={onToggle} className={`w-full ${open ? 'min-h-[50px]' : 'min-h-[60px]'} px-4 pt-3 ${open ? 'pb-0.5' : 'pb-3'} flex items-center gap-3 text-left rounded-2xl cursor-pointer ${FOCUS} !outline-offset-[-3px]`}>
          {done && <StateDot state="done" />}
          <span className="min-w-0 flex-1 font-display font-extrabold text-[17.5px] leading-snug break-words">{part.title}{done && <span className="sr-only"> ({t('Done')})</span>}</span>
          <ChevronDown size={23} strokeWidth={2.5} aria-hidden className={`shrink-0 transition-transform duration-200 motion-reduce:transition-none ${open ? 'rotate-180' : ''}`} />
        </button>
      </h2>
      <div id={listId}>
        <AnimatePresence initial={false}>
          {open && (
            <motion.div key="tasks" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: reduced ? 0 : 0.2 }} className="overflow-hidden">
              <div className="px-4 pb-3">
                {part.tasksTotal > 0 && (
                  <>
                    <p className="pt-1 text-[14.5px] font-semibold">{t('{done} of {total} tasks', { done: part.tasksDone, total: part.tasksTotal })}</p>
                    <div className="mt-1.5 mb-3 flex items-center gap-3.5" aria-hidden>
                      <Bar value={part.tasksDone / part.tasksTotal} className={done ? 'bg-[#10b981]' : 'bg-[#8B35E8] dark:bg-[#A65BF5]'} />
                      <span className="shrink-0 font-display font-extrabold text-[14.5px] tabular-nums">{part.tasksDone}/{part.tasksTotal}</span>
                    </div>
                  </>
                )}
                <ul>
                  {part.tasks.map((task) => {
                    const ready = task.status === 'done';
                    const picked = task.id === pickedId;
                    const body = (
                      <>
                        <StateDot state={ready ? 'done' : picked ? 'now' : 'later'} />
                        <span className={`min-w-0 flex-1 font-display font-bold text-[16px] leading-snug break-words ${ready ? `line-through ${MUTED}` : ''}`}>{task.title}{ready && <span className="sr-only"> ({t('Done')})</span>}</span>
                        {!ready && <span className={`shrink-0 text-[14px] font-semibold ${picked ? '' : MUTED}`}>{t('{count} min', { count: task.minutes })}</span>}
                      </>
                    );
                    return (
                      <li key={task.id} className={line}>
                        {ready || !onPick
                          ? <div className="min-h-[54px] py-2 flex items-center gap-3">{body}</div>
                          : <button type="button" aria-pressed={picked} onClick={() => onPick(task.id)} className={`w-full min-h-[54px] py-2 flex items-center gap-3 text-left rounded-lg cursor-pointer ${FOCUS} !outline-offset-[-2px]`}>{body}</button>}
                      </li>
                    );
                  })}
                </ul>
                {unplanned > 0 && (
                  <p className={`py-2.5 text-[14px] font-semibold ${line} ${MUTED}`}>
                    {part.tasks.length === 0 ? t('Chikoo adds these tasks when you get here.') : unplanned === 1 ? t('1 more task comes later') : t('{count} more tasks come later', { count: unplanned })}
                  </p>
                )}
                {part.doneWhen && <p className={`pt-2.5 text-[14px] leading-snug break-words ${line} ${MUTED}`}>{t('Done when: {goal}', { goal: part.doneWhen })}</p>}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </li>
  );
}

/** One main step: its sub parts, and the tasks of the open one. */
export default function StepDetail({ roadmap, stepId, partId, onBack }: { roadmap: PlannerRoadmap; stepId: string; partId?: string; onBack: () => void }) {
  const { t } = useTranslation();
  const { startTask, addingMore } = usePlanner();
  usePlannerBack(true, onBack);
  const index = Math.max(0, roadmap.steps.findIndex((s) => s.id === stepId));
  const step = roadmap.steps[index];
  const { goal } = roadmap;
  const [openId, setOpenId] = useState<string | null>(partId ?? step.parts.find((p) => p.status === 'todo')?.id ?? step.parts[0]?.id ?? null);
  const [pickedId, setPickedId] = useState<string | null>(null);

  const live = goal.status === 'active';
  const todo = step.parts.flatMap((p) => p.tasks).filter((x) => x.status === 'todo').sort((a, b) => a.day.localeCompare(b.day));
  const next = todo[0] ?? null;
  const picked = todo.find((x) => x.id === pickedId) ?? next;
  // The current step can still have tasks that are not planned yet: the server hands out the next one.
  const canStart = live && step.state !== 'done' && (!!next || step.state === 'current');
  const before = roadmap.steps.find((s) => s.state === 'current');
  const partsDone = step.parts.filter((p) => p.status === 'done').length;
  const tap = () => { soundManager.play('click'); haptic('tap'); };

  return (
    // As tall as the screen, so the button stands above the tab bar on a short list too.
    <div className="flex flex-col gap-5 font-sans" style={{ minHeight: 'calc(100dvh - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px) - 120px)' }}>
      <header>
        <PageTop label={t('Steps')} onBack={onBack} />
        <p className="mt-3 inline-block max-w-full rounded-full bg-[#E3CCFD] dark:bg-[#C79BFA] text-[#2A1145] px-3.5 py-1 font-display font-extrabold text-[14px] leading-snug break-words">
          {goalShortName(t, goal)} · {t('Step {n} of {total}', { n: index + 1, total: roadmap.steps.length })}
        </p>
        <h1 className="mt-2 font-display font-black text-[28px] leading-[1.15] tracking-tight break-words">{step.title}</h1>
        <p className={`mt-1 text-[16px] font-semibold ${PURPLE_TEXT}`}>
          {step.state === 'done' && <Check size={17} strokeWidth={4} aria-hidden className="inline mr-1 -mt-0.5" />}
          {t('{done} of {total} parts complete', { done: partsDone, total: step.parts.length })}
        </p>
      </header>

      <ul className="space-y-3">
        {step.parts.map((part) => (
          <PartCard
            key={part.id}
            part={part}
            open={openId === part.id}
            onToggle={() => { tap(); setOpenId(openId === part.id ? null : part.id); }}
            pickedId={live ? picked?.id ?? null : null}
            onPick={live ? (id) => { tap(); setPickedId(id); } : undefined}
          />
        ))}
      </ul>
      <Ornament name="present" width={62} className="self-end mr-3" />

      {canStart ? (
        <ChunkyButton busy={addingMore} className={`mt-auto ${STICKY_BUTTON}`} style={STICKY_PLACE} onClick={() => void startTask(goal.id, picked?.id)}>
          {picked && next && picked.id !== next.id ? t('Start this task') : t('Start next task')} <ArrowRight size={21} strokeWidth={3} aria-hidden />
        </ChunkyButton>
      ) : live && step.state === 'later' && before ? (
        <p className={`text-center text-[14.5px] font-semibold leading-snug ${MUTED}`}>{t('This step starts after "{step}".', { step: before.title })}</p>
      ) : null}
    </div>
  );
}
