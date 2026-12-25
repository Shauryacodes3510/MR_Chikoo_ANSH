import { useEffect, useId, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { BookOpen, Check, ChevronDown, Dumbbell, Flag, PiggyBank, Rocket, Video, type LucideIcon } from 'lucide-react';
import { CARD, MUTED } from '../../../components/profile/ProfileUi';
import { isPerfLite } from '../../../lib/perfMode';
import { haptic } from '../../../lib/haptics';
import { useTranslation } from '../../../lib/translation/TranslationContext';
import { DREAMS } from '../lib/dreams';
import type { GoalType, PlannerRoadmap, RoadmapPart } from '../plannerTypes';

/* ── Shared look for Steps, Me and the Group ─────────────────────────────── */

export type TFn = ReturnType<typeof useTranslation>['t'];

export const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8B35E8]';
/** Chunky main button with a solid bottom edge. */
export const BTN_MAIN = `min-h-[48px] w-full px-5 py-3 rounded-2xl bg-[#8B35E8] text-white font-display font-black text-[15px] shadow-[0_4px_0_#6420ae] active:translate-y-1 active:shadow-none transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed ${FOCUS}`;
export const BTN_SOFT = `min-h-[48px] w-full px-5 py-3 rounded-2xl bg-white dark:bg-[#303030] border border-[#E8ECF3] dark:border-slate-700 text-[#172033] dark:text-white font-display font-black text-[15px] shadow-[0_4px_0_#dfe4ee] dark:shadow-[0_4px_0_#111111] active:translate-y-1 active:shadow-none transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed ${FOCUS}`;
export const PURPLE_TEXT = 'text-[#7A28D3] dark:text-[#C79BFA]';
export const GREEN_TEXT = 'text-[#047857] dark:text-[#34d399]';

export const goalTypeName = (t: TFn, type: GoalType): string => t((DREAMS[type] ?? DREAMS.custom).name);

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

/* ── Roadmap ─────────────────────────────────────────────────────────────── */

function PartRow({ part, quiet, compact }: { part: RoadmapPart; quiet: boolean; compact: boolean }) {
  const { t, language } = useTranslation();
  const [open, setOpen] = useState(false);
  const id = useId();
  const done = part.status === 'done';
  const canOpen = !compact && part.tasks.length > 0;

  const body = (
    <>
      <span
        aria-hidden
        className={`mt-0.5 w-5 h-5 shrink-0 rounded-full flex items-center justify-center border-2 ${
          done ? 'bg-[#10b981] border-[#10b981] text-white' : quiet ? 'border-slate-300 dark:border-slate-600' : 'border-[#8B35E8]'
        }`}
      >
        {done && <Check size={12} strokeWidth={4} />}
      </span>
      <span className="min-w-0 flex-1 text-left">
        <span className="block text-[14px] font-bold leading-snug break-words">
          {part.title}
          {done && <span className="sr-only"> ({t('Done')})</span>}
        </span>
        <span className={`block mt-0.5 text-[12px] leading-snug break-words ${MUTED}`}>
          {t('Done when: {goal}', { goal: part.doneWhen })}
        </span>
        {!compact && !done && part.tasksDone > 0 && part.tasksTotal > 0 && (
          <span className="mt-1.5 flex items-center gap-2">
            <Bar value={part.tasksDone / part.tasksTotal} className="bg-[#8B35E8]" />
            <span className={`shrink-0 text-[12px] font-bold tabular-nums ${MUTED}`}>
              {t('{done} of {total} tasks', { done: part.tasksDone, total: part.tasksTotal })}
            </span>
          </span>
        )}
      </span>
      {canOpen && (
        <ChevronDown size={16} aria-hidden className={`mt-1 shrink-0 transition-transform motion-reduce:transition-none ${open ? 'rotate-180' : ''} ${MUTED}`} />
      )}
    </>
  );

  return (
    <li>
      {canOpen ? (
        <button
          type="button"
          aria-expanded={open}
          onClick={() => { haptic('tap'); setOpen(!open); }}
          className={`w-full min-h-[44px] py-2 flex items-start gap-2.5 rounded-xl cursor-pointer ${FOCUS}`}
        >
          {body}
        </button>
      ) : (
        <div className="min-h-[44px] py-2 flex items-start gap-2.5">{body}</div>
      )}
      {canOpen && open && (
        <ul id={id} className="ml-[9px] mb-2 pl-4 border-l-2 border-[#E8ECF3] dark:border-slate-700 space-y-2">
          {part.tasks.map((task) => (
            <li key={task.id} className="flex items-start gap-2 text-[13px] leading-snug">
              <Check
                size={14}
                strokeWidth={3.5}
                aria-hidden
                className={`mt-0.5 shrink-0 ${task.status === 'done' ? 'text-[#10b981]' : 'text-slate-300 dark:text-slate-600'}`}
              />
              <span className="min-w-0 flex-1 break-words">
                {task.title}
                {task.status === 'done' && <span className="sr-only"> ({t('Done')})</span>}
              </span>
              <span className={`shrink-0 text-[12px] font-semibold ${MUTED}`}>
                {formatDay(task.day, language, { day: 'numeric', month: 'short' })}
              </span>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

/** Goal → main steps → sub parts → tasks. `compact` is the short version for the setup reveal. */
export default function Roadmap({ roadmap, compact = false }: { roadmap: PlannerRoadmap; compact?: boolean }) {
  const { t } = useTranslation();
  const reduced = !!useReducedMotion();
  const calm = reduced || isPerfLite();
  const currentId = roadmap.steps.find((s) => s.state === 'current')?.id ?? null;
  const [openId, setOpenId] = useState<string | null>(compact ? null : currentId);

  // Another goal, or the next main step began: open the one that matters now.
  useEffect(() => { setOpenId(compact ? null : currentId); }, [roadmap.goal.id, currentId, compact]);

  const allDone = roadmap.steps.length > 0 && roadmap.steps.every((s) => s.state === 'done');

  return (
    <div className="font-sans text-[#172033] dark:text-white">
      <ol>
        {roadmap.steps.map((step, i) => {
          const done = step.state === 'done';
          const current = step.state === 'current';
          const open = openId === step.id;
          const partsDone = step.parts.filter((p) => p.status === 'done').length;
          return (
            <motion.li
              key={step.id}
              initial={reduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: compact ? i * 0.12 : Math.min(i, 5) * 0.04 }}
              className="relative flex gap-3 pb-3"
              aria-current={current ? 'step' : undefined}
            >
              {/* the path to the next stop */}
              <span
                aria-hidden
                className={`absolute left-[20px] top-[44px] bottom-0 w-1 rounded-full ${done ? 'bg-[#10b981]' : 'bg-slate-200 dark:bg-[#3a3a3a]'}`}
              />
              <span aria-hidden className="relative shrink-0 w-[44px] h-[44px]">
                {current && !calm && (
                  <motion.span
                    className="absolute inset-0 rounded-full bg-[#8B35E8]"
                    animate={{ scale: [1, 1.35], opacity: [0.35, 0] }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
                  />
                )}
                <span
                  className={`absolute inset-0 rounded-full flex items-center justify-center font-display font-black text-[16px] ${
                    done
                      ? 'bg-[#10b981] text-white shadow-[0_3px_0_#047857]'
                      : current
                        ? 'bg-[#8B35E8] text-white shadow-[0_3px_0_#6420ae] ring-4 ring-[#8B35E8]/20'
                        : 'bg-white dark:bg-[#242424] border-2 border-slate-200 dark:border-slate-700 text-[#718096] dark:text-slate-400'
                  }`}
                >
                  {done ? <Check size={20} strokeWidth={3.5} /> : i + 1}
                </span>
              </span>

              <div
                className={`min-w-0 flex-1 rounded-2xl border ${
                  current
                    ? 'bg-white dark:bg-[#242424] border-[#8B35E8]/60 ring-1 ring-[#8B35E8]/40'
                    : done
                      ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30'
                      : 'border-transparent'
                }`}
              >
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => { haptic('tap'); setOpenId(open ? null : step.id); }}
                  className={`w-full min-h-[44px] px-3 py-2 flex items-center gap-2 text-left rounded-2xl cursor-pointer ${FOCUS}`}
                >
                  <span className="min-w-0 flex-1">
                    <span className={`block font-display font-extrabold text-[15px] leading-snug break-words ${!done && !current ? 'text-[#5b677a] dark:text-slate-300' : ''}`}>
                      {step.title}
                    </span>
                    <span className={`block mt-0.5 text-[12px] font-semibold ${done ? GREEN_TEXT : current ? PURPLE_TEXT : MUTED}`}>
                      {done
                        ? t('Finished')
                        : current
                          ? t('You are here: {done} of {total} done', { done: partsDone, total: step.parts.length })
                          : step.parts.length === 1 ? t('1 sub part') : t('{count} sub parts', { count: step.parts.length })}
                    </span>
                  </span>
                  <ChevronDown size={18} aria-hidden className={`shrink-0 transition-transform motion-reduce:transition-none ${open ? 'rotate-180' : ''} ${MUTED}`} />
                </button>
                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div
                      key="parts"
                      initial={calm ? false : { height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={calm ? { opacity: 0, transition: { duration: 0 } } : { height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <ul className="px-3 pb-2 divide-y divide-[#E8ECF3] dark:divide-slate-700/60">
                        {step.parts.map((part) => (
                          <PartRow key={part.id} part={part} quiet={!current} compact={compact} />
                        ))}
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.li>
          );
        })}
      </ol>
      {/* the dream at the end of the path */}
      <div className="flex items-center gap-3">
        <span
          aria-hidden
          className={`shrink-0 w-[44px] h-[44px] rounded-full flex items-center justify-center ${
            allDone ? 'bg-amber-400 text-amber-950 shadow-[0_3px_0_#b45309]' : 'bg-amber-100 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400'
          }`}
        >
          <Flag size={20} strokeWidth={2.6} />
        </span>
        <p className="min-w-0 flex-1 px-3 font-display font-extrabold text-[15px] leading-snug break-words">
          {allDone ? t('You did it: {goal}', { goal: roadmap.goal.title }) : roadmap.goal.title}
        </p>
      </div>
    </div>
  );
}
