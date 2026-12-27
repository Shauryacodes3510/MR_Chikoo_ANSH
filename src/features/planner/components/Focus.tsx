import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { CalendarArrowDown, Check, ChevronLeft, Feather, Minus, Plus } from 'lucide-react';
import { MUTED, PAGE_BG } from '../../../components/profile/ProfileUi';
import { useTranslation } from '../../../lib/translation/TranslationContext';
import { haptic } from '../../../lib/haptics';
import { HOLIDAY_THEME } from '../../../lib/holiday';
import { soundManager } from '../../../lib/sounds';
import { playMoment } from '../lib/plannerSounds';
import { usePlanner, usePlannerBack } from '../lib/PlannerContext';
import type { PlannerTask } from '../plannerTypes';
import FocusTimer from './FocusTimer';
import { Ornament } from '../winter/Winter';
import { ChunkyButton } from './PlannerTabs';

/** Wait this long after the last + or - before saving the number. */
const COUNT_SAVE_MS = 600;

/** One task on the whole screen: the timer, its steps, done. */
export default function Focus({ task, onClose }: { task: PlannerTask; onClose: () => void }) {
  const { t } = useTranslation();
  const { actOnTask } = usePlanner();
  const reduced = !!useReducedMotion();
  const titleId = useId();
  const panel = useRef<HTMLDivElement>(null);
  usePlannerBack(true, onClose);

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    panel.current?.focus({ preventScroll: true });
    return () => before?.focus?.({ preventScroll: true });
  }, []);

  const steps = task.how.length ? task.how : [task.title];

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
      className={`absolute inset-0 z-[35] flex flex-col focus:outline-none ${PAGE_BG} text-[#172033] dark:text-white`}
    >
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
        <div className="w-full max-w-md mx-auto px-4 pb-4" style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 12px)' }}>
          <PageTop label={t('Today')} onBack={onClose} ornament="bells" />

          <div className="mt-1 text-center">
            <p className="text-[15px] font-display font-extrabold text-[#8B35E8] dark:text-[#C08BFF] break-words">{task.goalTitle}</p>
            <h2 id={titleId} className="mt-1 font-display font-black text-[24px] leading-[1.18] tracking-tight break-words">{task.title}</h2>
          </div>

          <div className="mt-4"><FocusTimer key={`${task.id}-${task.minutes}`} taskId={task.id} minutes={task.minutes} /></div>

          {target > 1 && (
            <div className="mt-5 rounded-2xl bg-white dark:bg-[#2a2a2e] border border-[#E8ECF3] dark:border-transparent p-2 flex items-center justify-between gap-2">
              <button type="button" aria-label={t('One less')} disabled={count <= 0} onClick={() => add(-1)} className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-[#3a3a40] flex items-center justify-center cursor-pointer active:scale-95 transition disabled:opacity-40">
                <Minus size={21} aria-hidden />
              </button>
              <p className="flex-1 text-center font-display font-black text-[17px] tabular-nums" aria-live="polite">{t('{done} of {total} done', { done: count, total: target })}</p>
              <button type="button" aria-label={t('One more')} disabled={count >= target} onClick={() => add(1)} className="w-12 h-12 rounded-xl bg-[#8B35E8] text-white flex items-center justify-center cursor-pointer active:scale-95 transition disabled:opacity-40">
                <Plus size={22} strokeWidth={3} aria-hidden />
              </button>
            </div>
          )}

          <h3 className="mt-6 font-display font-black text-[19px]">{t('Steps')}</h3>
          <ol className="mt-3 space-y-3.5">
            {steps.map((step, i) => (
              <li key={i} className="flex items-start gap-3.5 text-[16px] leading-snug">
                <span aria-hidden className="w-8 h-8 shrink-0 rounded-full bg-[#8B35E8]/15 dark:bg-[#5B3A86] text-[#6420AD] dark:text-white flex items-center justify-center font-display font-black text-[15px]">{i + 1}</span>
                <span className="min-w-0 pt-1 break-words">{step}</span>
              </li>
            ))}
          </ol>

          <div className={`mt-5 flex flex-wrap items-center justify-center gap-x-3 ${MUTED}`}>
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
      <div className="shrink-0 w-full max-w-md mx-auto px-4 pt-2" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 18px)' }}>
        <ChunkyButton tone="green" className="w-full !min-h-[58px] !text-[18px]" busy={saving === 'done'} disabled={!!saving} onClick={() => void act('done')}>
          {saving !== 'done' && <Check size={23} strokeWidth={4} aria-hidden />} {t('Mark as done')}
        </ChunkyButton>
      </div>
    </motion.div>
  );
}

/** "< Today" on top of a whole-screen page. */
export function PageTop({ label, onBack, ornament = 'garland' }: { label: string; onBack: () => void; ornament?: 'garland' | 'bells' }) {
  const button = (
    <button type="button" onClick={() => { soundManager.play('click'); onBack(); }} className="-ml-2 min-h-[44px] pr-3 rounded-xl flex items-center gap-1.5 font-display font-black text-[18px] cursor-pointer active:scale-95 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B35E8]">
      <ChevronLeft size={27} strokeWidth={2.75} aria-hidden /> {label}
    </button>
  );
  if (!HOLIDAY_THEME) return button;
  return (
    <span className="flex items-center justify-between gap-2">
      <span className="shrink-0 max-w-full">{button}</span>
      <Ornament name={ornament} width={ornament === 'bells' ? 46 : 92} className="mr-10 -my-2 max-[339px]:hidden" />
    </span>
  );
}
