import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Award, Check, Lock, Pin } from 'lucide-react';
import { ALL_BADGES } from '../../constants';
import { getBadgeProgress } from '../../lib/profileCosmetics';
import { soundManager } from '../../lib/sounds';
import { BadgeMedal, CARD, MUTED } from './ProfileUi';

const MAX_PINNED = 3;

export default function ProfileAchievementsPage({
  identity,
  levelCard,
  earnedBadges,
  pinnedBadgeIds,
  onTogglePin,
  onInspect,
  progressStats,
}: {
  identity: ReactNode;
  levelCard: ReactNode;
  earnedBadges: string[];
  pinnedBadgeIds: string[];
  onTogglePin: (id: string) => void;
  onInspect: (badge: (typeof ALL_BADGES)[number]) => void;
  progressStats: Parameters<typeof getBadgeProgress>[1];
}) {
  const earned = new Set(earnedBadges);
  const pinned = new Set(pinnedBadgeIds);
  const unlocked = ALL_BADGES.filter((b) => earned.has(b.id));
  const locked = ALL_BADGES.filter((b) => !earned.has(b.id));
  const full = pinnedBadgeIds.length >= MAX_PINNED;

  return (
    <div className="space-y-3">
      {identity}
      {levelCard}

      <section className={`${CARD} px-3.5 py-2.5 flex items-center`}>
        <Award size={22} className="text-violet-500 shrink-0" />
        <span className="ml-2.5 flex-1 text-[14px] font-extrabold whitespace-nowrap">
          {unlocked.length} {unlocked.length === 1 ? 'badge' : 'badges'} unlocked
        </span>
        <span className="h-6 w-px bg-slate-200 dark:bg-[#333333] mx-3" />
        <Lock size={15} className={MUTED} />
        <span className={`ml-1.5 text-[13px] font-bold whitespace-nowrap ${MUTED}`}>{locked.length} locked</span>
      </section>

      {unlocked.length > 0 && (
        <p className={`px-1 text-xs font-bold ${MUTED}`}>
          Tap <Pin size={11} className="inline -mt-0.5" /> to show a badge on your profile card ({pinnedBadgeIds.length}/{MAX_PINNED})
        </p>
      )}

      <div className="grid grid-cols-2 gap-2">
        {[...unlocked, ...locked].map((badge, i) => {
          const isEarned = earned.has(badge.id);
          const isPinned = pinned.has(badge.id);
          const progress = isEarned ? null : getBadgeProgress(badge.id, { ...progressStats, isEarned: false });
          return (
            <motion.div
              key={badge.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              role="button"
              tabIndex={0}
              onClick={() => {
                soundManager.play('click');
                onInspect(badge);
              }}
              className={`relative p-2.5 flex items-center gap-2 cursor-pointer active:scale-[0.98] transition ${CARD} ${
                isPinned ? '!border-amber-400 dark:!border-amber-400/80' : ''
              }`}
            >
              <BadgeMedal badge={badge} earned={isEarned} size={44} />
              <div className="flex-1 min-w-0">
                <h3 className={`text-[12.5px] font-extrabold leading-tight ${isEarned ? 'pr-5' : 'text-slate-500 dark:text-slate-300'}`}>
                  {badge.name}
                </h3>
                {isEarned ? (
                  <span className="mt-1 inline-flex items-center gap-1 px-1.5 py-px rounded-full border border-emerald-500/60 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">
                    Unlocked <Check size={11} strokeWidth={3} />
                  </span>
                ) : (
                  <>
                    <span className="mt-1 inline-flex items-center gap-1 px-1.5 py-px rounded-full border border-slate-300 dark:border-slate-600 text-slate-500 dark:text-slate-400 text-[10px] font-bold">
                      <Lock size={10} /> Locked
                    </span>
                    {progress && (
                      <div className="mt-1.5">
                        <div className="h-1.5 rounded-full bg-slate-200 dark:bg-[#333333] overflow-hidden">
                          <div className="h-full rounded-full bg-amber-400" style={{ width: `${Math.round(progress.ratio * 100)}%` }} />
                        </div>
                        <span className={`block mt-0.5 text-[10px] font-bold truncate ${MUTED}`}>{progress.label}</span>
                      </div>
                    )}
                  </>
                )}
              </div>
              {isEarned && (
                <button
                  type="button"
                  disabled={!isPinned && full}
                  onClick={(e) => {
                    e.stopPropagation();
                    soundManager.play('click');
                    onTogglePin(badge.id);
                  }}
                  aria-label={isPinned ? `Unpin ${badge.name}` : `Pin ${badge.name} to profile card`}
                  title={!isPinned && full ? 'Unpin a badge first (max 3)' : isPinned ? 'Unpin' : 'Pin to profile card'}
                  className={`absolute top-2 right-2 w-6 h-6 rounded-lg flex items-center justify-center cursor-pointer disabled:cursor-not-allowed disabled:opacity-30 ${
                    isPinned ? 'bg-amber-400 text-slate-900' : 'bg-slate-100 dark:bg-[#2e2e2e] text-slate-500 dark:text-slate-300'
                  }`}
                >
                  <Pin size={12} className={isPinned ? 'fill-current' : ''} />
                </button>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
