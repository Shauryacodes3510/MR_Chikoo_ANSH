import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { BookOpen, Check, Flame, Pencil } from 'lucide-react';
import ConfettiEffect from '../../../components/ConfettiEffect';
import { MUTED, PAGE_BG } from '../../../components/profile/ProfileUi';
import { haptic } from '../../../lib/haptics';
import { soundManager } from '../../../lib/sounds';
import { useTranslation } from '../../../lib/translation/TranslationContext';
import { playMoment } from '../lib/plannerSounds';
import { usePlanner, usePlannerBack } from '../lib/PlannerContext';
import type { NoteKind, PlannerTask } from '../plannerTypes';
import { HOLIDAY_THEME } from '../../../lib/holiday';
import { Ornament, winterArt } from '../winter/Winter';
import { PageTop } from './Focus';
import { ChunkyButton } from './PlannerTabs';

/** Right after a task: what is done, and a place to write down what the person found out. */
export default function TaskComplete({ task, streak, onWrite, onSkip }: { task: PlannerTask; streak: number; onWrite: (kind: NoteKind) => void; onSkip: () => void }) {
  const { t } = useTranslation();
  const { home } = usePlanner();
  const reduced = !!useReducedMotion();
  const titleId = useId();
  const panel = useRef<HTMLDivElement>(null);
  const [burst, setBurst] = useState(true);
  const endBurst = useCallback(() => setBurst(false), []);
  usePlannerBack(true, onSkip);
  useEffect(() => {
    playMoment('task');
    haptic('complete');
    panel.current?.focus({ preventScroll: true });
  }, []);

  const total = home.tasks.length;
  const done = home.tasks.filter((x) => x.status === 'done').length;
  // One tap opens the page to write on.
  const write = (id: NoteKind, Icon: typeof Pencil, label: string, main = false) => (
    <ChunkyButton tone={main ? 'purple' : 'white'} className="w-full !min-h-[56px] !text-[17px]" onClick={() => { soundManager.play('click'); haptic('tap'); onWrite(id); }}>
      <Icon size={20} aria-hidden /> {label}
    </ChunkyButton>
  );

  return (
    <motion.div
      ref={panel}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      tabIndex={-1}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className={`absolute inset-0 z-[38] flex flex-col focus:outline-none ${PAGE_BG} text-[#172033] dark:text-white`}
    >
      <ConfettiEffect active={burst} onComplete={endBurst} />
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
        <div className="w-full max-w-md mx-auto px-4 pb-3" style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 12px)' }}>
          <PageTop label={t('Today')} onBack={onSkip} />
          <div className="relative text-center">
            <Ornament name="firework" width={84} className="absolute left-0 -top-1" />
            <Ornament name="firework" width={84} className="absolute right-0 -top-1" />
            <motion.span
              aria-hidden
              initial={reduced ? false : { scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', damping: 12, stiffness: 260, delay: 0.1 }}
              className="mx-auto w-16 h-16 rounded-full bg-[#7CF2B4] text-[#0E1A14] flex items-center justify-center"
            >
              <Check size={36} strokeWidth={4} />
            </motion.span>
            <h2 id={titleId} className="mt-2.5 font-display font-black text-[28px] leading-tight tracking-tight">{t('Task complete!')}</h2>
            <p className={`mt-0.5 text-[15.5px] font-semibold leading-snug break-words ${MUTED}`}>{task.title}</p>
          </div>

          {total > 0 && (
            <div className="mt-4">
              <div className="flex items-center justify-between gap-3 font-display font-extrabold text-[15px]">
                <span>{t('{done} of {total} tasks done', { done, total })}</span>
                {streak > 0 && <span className="flex items-center gap-1 text-amber-700 dark:text-amber-300"><Flame size={17} className="fill-current" aria-hidden /> {streak === 1 ? t('1 day streak') : t('{count} day streak', { count: streak })}</span>}
              </div>
              <span aria-hidden className="mt-2 block h-2.5 rounded-full bg-slate-200 dark:bg-[#3d3d42] overflow-hidden">
                <motion.span className="block h-full rounded-full bg-[#8B35E8] dark:bg-[#B97CFF]" initial={{ width: `${reduced ? (done / total) * 100 : (Math.max(0, done - 1) / total) * 100}%` }} animate={{ width: `${(done / total) * 100}%` }} transition={{ duration: 0.7, delay: 0.35 }} />
              </span>
            </div>
          )}

          <div aria-hidden className="mt-4 relative mx-auto w-[220px]">
            <img src={HOLIDAY_THEME ? winterArt('chikoo-journal') : '/mascot/talk/write.webp'} alt="" draggable={false} width={HOLIDAY_THEME ? 430 : 720} height={HOLIDAY_THEME ? 480 : 655} className="relative z-[1] w-full h-auto select-none" />
            {/* His desk. */}
            <span className="absolute inset-x-[-28px] top-[88%] h-6 rounded-[50%] bg-[#8A5A33]/35 dark:bg-[#8A5A33]/45 blur-[6px]" />
          </div>
          <h3 className="mt-3 text-center font-display font-black text-[22px] tracking-tight">{t('What did you find out?')}</h3>
        </div>
      </div>
      <div className="shrink-0 w-full max-w-md mx-auto px-4 pt-2" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 8px)' }}>
        <div className="space-y-3">
          {write('task', Pencil, t('Write a task note'), true)}
          {write('diary', BookOpen, t('Write in my diary'))}
        </div>
        <button type="button" onClick={onSkip} className={`mt-1.5 w-full min-h-[44px] font-display font-extrabold text-[15px] cursor-pointer ${MUTED}`}>{t('Skip for now')}</button>
      </div>
    </motion.div>
  );
}
