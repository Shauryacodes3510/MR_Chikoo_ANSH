import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Flame, Image as ImageIcon, Plus } from 'lucide-react';
import ConfettiEffect from '../../../components/ConfettiEffect';
import { MUTED } from '../../../components/profile/ProfileUi';
import { useTranslation } from '../../../lib/translation/TranslationContext';
import { playMoment } from '../lib/plannerSounds';
import { haptic } from '../../../lib/haptics';
import GoalPicture from '../board/GoalPicture';
import type { GoalType } from '../plannerTypes';
import { usePlannerBack } from '../lib/PlannerContext';
import ChikooArt from './ChikooArt';
import { ChunkyButton } from './PlannerTabs';

export interface CelebrationInfo {
  /** part: a sub part is finished. all: everything for today is done. One task alone has its own page, TaskComplete. */
  kind: 'part' | 'all';
  streak: number;
  partTitle?: string;
  goal?: { type: GoalType; title: string; level: number; from: number; photoUrl?: string };
  /** The once a day "Post your story" question. */
  askStory: boolean;
  allDone: boolean;
  /** The next open task of today. */
  next: { id: string; title: string } | null;
  /** Still room for "One more?" today. */
  canMore: boolean;
}

/** Savage about excuses only, never about the person. */
export const DONE_LINES = [
  'One excuse just packed its bags.',
  'Your excuses are crying in a corner.',
  '"I will do it later" lost today.',
  'The bed called. You did not pick up. Respect.',
  'Excuses: 0. You: 1.',
];

const ALL_LINES = [
  'Excuses had no chance today.',
  'Tomorrow is already a bit scared of you.',
  'Chikoo checked twice. Nothing left to do.',
];

export default function Celebration({
  info,
  onClose,
  onStory,
  onMore,
  onNext,
  onSeeBoard,
  onBoard,
}: {
  info: CelebrationInfo;
  onClose: () => void;
  onStory: () => void;
  onMore: () => void;
  onNext: (taskId: string) => void;
  onSeeBoard: () => void;
  /** Shows the board, where the colour rises. */
  onBoard: () => void;
}) {
  const { t } = useTranslation();
  const reduced = !!useReducedMotion();
  const titleId = useId();
  const panel = useRef<HTMLDivElement>(null);
  const [burst, setBurst] = useState(true);
  const endBurst = useCallback(() => setBurst(false), []);
  const [line] = useState(() => {
    const list = info.allDone ? ALL_LINES : DONE_LINES;
    return list[Math.floor(Math.random() * list.length)];
  });
  usePlannerBack(true, onClose);
  // The picture starts as it was and fills up in front of the person.
  const [level, setLevel] = useState(info.goal?.from ?? 0);
  useEffect(() => {
    const id = setTimeout(() => setLevel(info.goal?.level ?? 0), 550);
    return () => clearTimeout(id);
  }, [info.goal?.level]);

  useEffect(() => {
    playMoment(info.kind);
    haptic('complete');
    const before = document.activeElement as HTMLElement | null;
    panel.current?.focus({ preventScroll: true });
    return () => before?.focus?.({ preventScroll: true });
  }, [info.kind]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const title = info.kind === 'part' ? t('Step finished!') : t('All done for today!');

  return (
    <motion.div
      className="absolute inset-0 z-40 flex items-end justify-center bg-[#172033]/50"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      onClick={onClose}
    >
      <motion.div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        initial={reduced ? { opacity: 0 } : { y: '100%' }}
        animate={reduced ? { opacity: 1 } : { y: 0 }}
        exit={reduced ? { opacity: 0 } : { y: '100%' }}
        transition={reduced ? { duration: 0.15 } : { type: 'spring', damping: 30, stiffness: 320 }}
        className="relative w-full max-w-md max-h-[92%] overflow-y-auto rounded-t-[2rem] bg-white dark:bg-[#242424] text-[#172033] dark:text-white px-5 pt-6 text-center focus:outline-none"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 20px)' }}
      >
        <ConfettiEffect active={burst} onComplete={endBurst} />
        <div className="flex items-end justify-center gap-1">
          <ChikooArt pose="hype" width={128} />
          {info.goal && (
            <div className="mb-1 rounded-3xl overflow-hidden ring-4 ring-[#8B35E8]/15">
              <GoalPicture type={info.goal.type} title={info.goal.title} level={level} photoUrl={info.goal.photoUrl} size={136} />
            </div>
          )}
        </div>
        {info.goal && (
          <div className="mt-3 flex items-center gap-2.5" role="img" aria-label={t('{count}% of this dream is done', { count: Math.round(info.goal.level * 100) })}>
            <span className="h-3.5 flex-1 rounded-full bg-slate-200 dark:bg-[#3a3a3a] overflow-hidden">
              <span className="block h-full rounded-full bg-[#10b981] transition-[width] duration-1000" style={{ width: `${Math.max(level * 100, 2)}%` }} />
            </span>
            <span className="font-display font-black text-[15px] tabular-nums">{Math.round(info.goal.level * 100)}%</span>
          </div>
        )}

        <h2 id={titleId} className="mt-2 text-[26px] font-display font-black tracking-tight">{title}</h2>
        {info.kind === 'part' && info.partTitle && (
          <p className="mt-1 text-[15px] font-display font-extrabold text-[#8B35E8] dark:text-purple-300 break-words">{info.partTitle}</p>
        )}
        <p className={`mt-1.5 text-[14px] font-semibold ${MUTED}`}>
          {info.kind === 'part' ? t('Your dream just got more colour.') : t(line)}
        </p>

        {info.streak > 0 && (
          <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-amber-100 dark:bg-amber-500/15 px-3 py-1.5 text-[13px] font-display font-black text-amber-700 dark:text-amber-300">
            <Flame size={16} className="fill-current" aria-hidden />
            {info.streak === 1 ? t('1 day streak') : t('{count} day streak', { count: info.streak })}
          </p>
        )}

        <div className="mt-5 space-y-3">
          {info.askStory && (
            <>
              <p className="text-[14px] font-semibold">{t('Show it off? Chikoo made a picture for your story.')}</p>
              <ChunkyButton className="w-full" onClick={onStory}>
                <ImageIcon size={18} aria-hidden /> {t('Post your story')}
              </ChunkyButton>
            </>
          )}
          {info.allDone && info.canMore && (
            <ChunkyButton tone={info.askStory ? 'white' : 'green'} className="w-full" onClick={onMore}>
              <Plus size={18} aria-hidden /> {t('Give me one more task')}
            </ChunkyButton>
          )}
          {info.allDone && !info.askStory && !info.canMore && (
            <ChunkyButton className="w-full" onClick={onSeeBoard}>{t('See my board')}</ChunkyButton>
          )}
          {info.next && !info.allDone && (
            <ChunkyButton tone={info.askStory ? 'white' : 'purple'} className="w-full !py-3 min-h-[60px] flex-col !gap-0.5" onClick={() => onNext(info.next!.id)}>
              <span className="text-[17px]">{t('Next task')}</span>
              <span className="max-w-full truncate text-[12.5px] font-bold">{info.next.title}</span>
            </ChunkyButton>
          )}
          {info.askStory || info.allDone ? (
            <button type="button" onClick={onClose} className={`w-full min-h-[44px] font-display font-extrabold text-[14px] cursor-pointer ${MUTED}`}>
              {info.askStory ? t('Skip for today') : t('I am done for today')}
            </button>
          ) : (
            <button type="button" onClick={onBoard} className={`w-full min-h-[44px] font-display font-extrabold text-[14px] cursor-pointer ${MUTED}`}>{t('Later')}</button>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
