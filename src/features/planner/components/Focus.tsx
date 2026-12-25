import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { CalendarArrowDown, Check, ChevronLeft, ChevronRight, Feather, Minus, Plus, Route, X } from 'lucide-react';
import { ChikooMascot } from '../../../components/ChikooMascot';
import { MUTED } from '../../../components/profile/ProfileUi';
import { useTranslation } from '../../../lib/translation/TranslationContext';
import { isPerfLite } from '../../../lib/perfMode';
import { haptic } from '../../../lib/haptics';
import { soundManager } from '../../../lib/sounds';
import { DREAMS } from '../lib/dreams';
import { playMoment } from '../lib/plannerSounds';
import { usePlanner, usePlannerBack } from '../lib/PlannerContext';
import type { PlannerTask } from '../plannerTypes';
import FocusTimer from './FocusTimer';
import { ChunkyButton } from './PlannerTabs';

/** Wait this long after the last + or - before saving the number. */
const COUNT_SAVE_MS = 600;

/** One task on the whole screen, one small step at a time. */
export default function Focus({ task, onClose }: { task: PlannerTask; onClose: () => void }) {
  const { t } = useTranslation();
  const { actOnTask } = usePlanner();
  const reduced = !!useReducedMotion();
  const titleId = useId();
  const panel = useRef<HTMLDivElement>(null);
  const { colors } = DREAMS[task.goalType] ?? DREAMS.custom;
  usePlannerBack(true, onClose);

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    panel.current?.focus({ preventScroll: true });
    return () => before?.focus?.({ preventScroll: true });
  }, []);

  const steps = task.how.length ? task.how : [task.title];
  const [at, setAt] = useState(0);
  const last = at >= steps.length - 1;
  const go = (to: number) => {
    soundManager.play('pop');
    haptic('tap');
    setAt(to);
  };

  const [saving, setSaving] = useState<string | null>(null);
  const act = async (action: 'done' | 'tomorrow' | 'smaller') => {
    if (saving) return;
    draftRef.current = null;
    setDraft(null);
    setSaving(action);
    try {
      const r = await actOnTask(task.id, { action });
      if (r && action === 'tomorrow') onClose();
      if (r && action === 'smaller') playMoment('task');
    } finally {
      setSaving(null);
    }
  };

  /* Counted tasks: the number moves at once and is saved after a short pause. */
  const [draft, setDraft] = useState<number | null>(null);
  const draftRef = useRef<number | null>(null);
  const actRef = useRef(actOnTask);
  actRef.current = actOnTask;
  const target = task.countTarget ?? 0;
  const count = draft ?? task.countDone;

  const saveCount = useCallback(async () => {
    const value = draftRef.current;
    if (value === null) return;
    await actRef.current(task.id, { action: 'count', count: value });
    if (draftRef.current === value) {
      draftRef.current = null;
      setDraft(null);
    }
  }, [task.id]);
  useEffect(() => {
    if (draft === null) return;
    const id = setTimeout(saveCount, COUNT_SAVE_MS);
    return () => clearTimeout(id);
  }, [draft, saveCount]);
  // Leaving the screen before the pause is over must not lose the number.
  useEffect(() => () => {
    const value = draftRef.current;
    if (value !== null) {
      draftRef.current = null;
      void actRef.current(task.id, { action: 'count', count: value });
    }
  }, [task.id]);
  const add = (by: number) => {
    const next = Math.max(0, Math.min(target, count + by));
    if (next === count) return;
    haptic('tap');
    soundManager.play('pop');
    draftRef.current = next;
    setDraft(next);
  };

  const small = 'min-h-[44px] inline-flex items-center justify-center gap-1.5 px-2 font-display font-extrabold text-[13.5px] cursor-pointer disabled:opacity-50 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B35E8]';

  return (
    <motion.div
      ref={panel}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      tabIndex={-1}
      onKeyDown={(e) => e.key === 'Escape' && onClose()}
      initial={reduced ? { opacity: 0 } : { y: '100%' }}
      animate={reduced ? { opacity: 1 } : { y: 0 }}
      exit={reduced ? { opacity: 0 } : { y: '100%' }}
      transition={reduced ? { duration: 0.12 } : { type: 'spring', damping: 32, stiffness: 320 }}
      className="absolute inset-0 z-[35] overflow-y-auto overscroll-contain focus:outline-none"
      style={{ background: `linear-gradient(160deg, ${colors[0]}, ${colors[1]})` }}
    >
      <div className="min-h-full w-full max-w-md mx-auto flex flex-col" style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 14px)' }}>
        <div className="px-4 flex items-center gap-3">
          <button type="button" onClick={onClose} aria-label={t('Close')} className="w-11 h-11 shrink-0 rounded-2xl bg-white/20 text-white flex items-center justify-center cursor-pointer active:scale-95 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-white">
            <X size={22} strokeWidth={3} aria-hidden />
          </button>
          <div className="flex-1 flex gap-1.5" aria-hidden>
            {steps.map((_, i) => (
              <span key={i} className="h-3 flex-1 rounded-full bg-white/25 overflow-hidden">
                <span className="block h-full rounded-full bg-white transition-[width] duration-300" style={{ width: i <= at ? '100%' : '0%' }} />
              </span>
            ))}
          </div>
        </div>

        <div className="px-5 pt-4 pb-1 flex items-end gap-2 text-white">
          <div className="flex-1 min-w-0 pb-5">
            <p className="text-[13px] font-bold truncate">{task.goalTitle}</p>
            {task.partTitle && <p className="mt-0.5 flex items-start gap-1.5 text-[13px] font-bold leading-snug"><Route size={15} className="shrink-0 mt-px" aria-hidden /> <span className="min-w-0 break-words">{task.partTitle}</span></p>}
            <h2 id={titleId} className="mt-1 font-display font-black text-[23px] leading-[1.15] tracking-tight break-words">{task.title}</h2>
          </div>
          <ChikooMascot pose={last ? 'encouraging' : 'pointing'} size="md" animate={!isPerfLite()} className="shrink-0 -mb-2" />
        </div>

        <div
          className="flex-1 flex flex-col rounded-t-[2rem] bg-white dark:bg-[#1d1d1d] text-[#172033] dark:text-white px-5 pt-6"
          style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 14px)' }}
        >
          <p className={`text-[13px] font-display font-extrabold ${MUTED}`}>{t('Step {n} of {total}', { n: at + 1, total: steps.length })}</p>
          <motion.p
            key={at}
            aria-live="polite"
            initial={reduced ? false : { opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.2 }}
            className="mt-2 min-h-[92px] font-display font-extrabold text-[22px] leading-snug break-words"
          >
            {steps[at]}
          </motion.p>

          {target > 1 && (
            <div className="mt-4 rounded-2xl bg-[#F1F3F8] dark:bg-[#2a2a2a] p-2 flex items-center justify-between gap-2">
              <button type="button" aria-label={t('One less')} disabled={count <= 0} onClick={() => add(-1)} className="w-14 h-14 rounded-xl bg-white dark:bg-[#3a3a3a] shadow-sm flex items-center justify-center cursor-pointer active:scale-95 transition disabled:opacity-40">
                <Minus size={22} aria-hidden />
              </button>
              <p className="flex-1 text-center font-display font-black text-[18px] tabular-nums" aria-live="polite">{t('{done} of {total} done', { done: count, total: target })}</p>
              <button type="button" aria-label={t('One more')} disabled={count >= target} onClick={() => add(1)} className="w-14 h-14 rounded-xl text-white flex items-center justify-center cursor-pointer active:scale-95 transition disabled:opacity-40" style={{ backgroundColor: colors[0] }}>
                <Plus size={24} strokeWidth={3} aria-hidden />
              </button>
            </div>
          )}

          <div className="mt-4"><FocusTimer key={`${task.id}-${task.minutes}`} taskId={task.id} minutes={task.minutes} /></div>

          <div className="mt-auto pt-6">
            <div className="flex gap-3">
              {at > 0 && (
                <button type="button" onClick={() => go(at - 1)} aria-label={t('Step before')} className="w-14 min-h-[58px] shrink-0 rounded-2xl bg-white dark:bg-[#303030] border border-[#E8ECF3] dark:border-slate-700 shadow-[0_4px_0_#d5dbe6] dark:shadow-[0_4px_0_#111] flex items-center justify-center cursor-pointer active:translate-y-1 active:shadow-none transition-all">
                  <ChevronLeft size={24} strokeWidth={3} aria-hidden />
                </button>
              )}
              {last ? (
                <ChunkyButton tone="green" className="flex-1 min-h-[58px] !text-[19px]" busy={saving === 'done'} disabled={!!saving} onClick={() => void act('done')}>
                  {saving !== 'done' && <Check size={24} strokeWidth={4} aria-hidden />} {t('Done')}
                </ChunkyButton>
              ) : (
                <button
                  type="button"
                  onClick={() => go(at + 1)}
                  className="flex-1 min-h-[58px] rounded-2xl text-white font-display font-black text-[19px] flex items-center justify-center gap-1.5 cursor-pointer active:translate-y-1 active:!shadow-none transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#8B35E8]"
                  style={{ backgroundColor: colors[0], boxShadow: `0 4px 0 ${colors[2]}` }}
                >
                  {t('Next step')} <ChevronRight size={22} strokeWidth={3.5} aria-hidden />
                </button>
              )}
            </div>

            <div className={`mt-3 flex flex-wrap items-center justify-center gap-x-3 ${MUTED}`}>
              {!last && (
                <button type="button" className={small} disabled={!!saving} onClick={() => void act('done')}><Check size={16} strokeWidth={3} aria-hidden /> {t('Already done')}</button>
              )}
              {!task.isSmall && task.smallTitle && (
                <button type="button" className={small} disabled={!!saving} onClick={() => void act('smaller')}><Feather size={16} aria-hidden /> {t('Make it smaller')}</button>
              )}
              <button type="button" className={small} disabled={!!saving} onClick={() => void act('tomorrow')}><CalendarArrowDown size={16} aria-hidden /> {t('Do it tomorrow')}</button>
            </div>
            {task.moves >= 2 && !task.isSmall && task.smallTitle && (
              <p className={`mt-1 text-center text-[12.5px] font-semibold leading-snug ${MUTED}`}>{t('About 5 minutes: {task}', { task: task.smallTitle })}</p>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
