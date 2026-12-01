import { motion } from 'framer-motion';
import { Lock, Pin, CheckCircle2 } from 'lucide-react';
import { ALL_BADGES } from '../../constants';
import { getBadgeProgress } from '../../lib/profileCosmetics';
import { soundManager } from '../../lib/sounds';

export interface ProfileBadgesSectionProps {
  earnedBadges: string[];
  pinnedBadgeIds: string[];
  onTogglePinBadge: (badgeId: string) => void;
  stats: {
    completedCount: number;
    accuracy: number;
    xp: number;
    streak: number;
    bestStreak?: number;
    chests: number;
    bookmarksCount?: number;
  };
  onInspectBadge: (badge: any) => void;
}

const MAX_PINNED = 3;

export default function ProfileBadgesSection({
  earnedBadges,
  pinnedBadgeIds,
  onTogglePinBadge,
  stats,
  onInspectBadge,
}: ProfileBadgesSectionProps) {
  const earnedSet = new Set(earnedBadges);
  const pinnedSet = new Set(pinnedBadgeIds);
  const unlockedCount = ALL_BADGES.filter((b) => earnedSet.has(b.id)).length;
  const maxPinsReached = pinnedBadgeIds.length >= MAX_PINNED;

  // Show unlocked badges first so user's earned achievements stand out cleanly
  const sortedBadges = [
    ...ALL_BADGES.filter((b) => earnedSet.has(b.id)),
    ...ALL_BADGES.filter((b) => !earnedSet.has(b.id)),
  ];

  const handleInspect = (badge: any) => {
    soundManager.play('click');
    onInspectBadge(badge);
  };

  const handleTogglePin = (e: React.MouseEvent, badgeId: string) => {
    e.stopPropagation();
    const isPinned = pinnedSet.has(badgeId);
    if (!isPinned && maxPinsReached) return;
    soundManager.play('click');
    onTogglePinBadge(badgeId);
  };

  return (
    <div className="space-y-3 text-left" id="profile-badges-section">
      {/* Compact Header Bar */}
      <div className="flex items-center justify-between gap-2 px-0.5">
        <div>
          <h3 className="text-sm font-display font-black text-[#172033] dark:text-white">
            Badges · {unlockedCount}/{ALL_BADGES.length}
          </h3>
          <p className="text-xs font-display text-[#718096] dark:text-slate-400">
            {unlockedCount > 0
              ? 'Tap 📌 on unlocked badges to show up to 3 on your card'
              : 'Complete milestones below to unlock badges (+100 🍪 each)'}
          </p>
        </div>
        <span className="shrink-0 px-2.5 py-1 rounded-full text-[11px] font-display font-bold bg-slate-100 dark:bg-slate-800 text-[#172033] dark:text-slate-200 tabular-nums">
          📌 {pinnedBadgeIds.length}/{MAX_PINNED}
        </span>
      </div>

      {/* Clean 2-Column Badges Grid */}
      <div className="grid grid-cols-2 gap-2.5">
        {sortedBadges.map((badge, index) => {
          const isEarned = earnedSet.has(badge.id);
          const isPinned = pinnedSet.has(badge.id);
          const pinDisabled = !isPinned && maxPinsReached;
          const Icon = badge.icon;
          const progress = getBadgeProgress(badge.id, {
            ...stats,
            earnedBadgesCount: earnedBadges.length,
            isEarned,
          });
          const progressPercent = Math.round(progress.ratio * 100);

          if (isEarned) {
            return (
              <motion.div
                key={`badge-card-${badge.id}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.03 }}
                onClick={() => handleInspect(badge)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleInspect(badge);
                  }
                }}
                className={`chikoo-badge-shine relative rounded-2xl p-3 flex flex-col justify-between cursor-pointer transition-all duration-200 active:scale-[0.98] ${
                  isPinned
                    ? 'bg-amber-50/40 dark:bg-amber-950/20 border-2 border-amber-400/90 dark:border-amber-500/70 shadow-xs'
                    : 'bg-white dark:bg-[#13192b] border border-emerald-200 dark:border-emerald-800/60 shadow-xs hover:border-emerald-300'
                }`}
              >
                {/* Top corner pin toggle */}
                <button
                  type="button"
                  disabled={pinDisabled}
                  onClick={(e) => handleTogglePin(e, badge.id)}
                  aria-label={isPinned ? `Unpin ${badge.name}` : `Pin ${badge.name}`}
                  title={
                    pinDisabled
                      ? 'Unpin a badge first (max 3)'
                      : isPinned
                        ? 'Unpin badge'
                        : 'Pin badge to card'
                  }
                  className={`absolute top-2.5 right-2.5 w-7 h-7 rounded-lg flex items-center justify-center transition-all ${
                    isPinned
                      ? 'bg-amber-400 text-slate-950 shadow-2xs cursor-pointer hover:bg-amber-300 active:scale-90'
                      : pinDisabled
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-300 dark:text-slate-600 cursor-not-allowed'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-300 hover:bg-amber-100 hover:text-amber-700 cursor-pointer active:scale-90'
                  }`}
                >
                  <Pin size={13} className={isPinned ? 'fill-current' : ''} />
                </button>

                <div>
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/70 dark:border-emerald-800/50 flex items-center justify-center mb-2">
                    <Icon className={`w-5 h-5 ${badge.color}`} />
                  </div>

                  <h5 className="text-sm font-display font-black text-[#172033] dark:text-white leading-snug pr-6">
                    {badge.name}
                  </h5>
                  <p className="text-xs font-display text-[#718096] dark:text-slate-400 mt-0.5 leading-snug">
                    {badge.requirement}
                  </p>
                </div>

                <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800/70 flex items-center justify-between gap-1.5">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-display font-bold bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 size={11} />
                    Unlocked
                  </span>
                  {isPinned && (
                    <span className="text-[11px] font-display font-bold text-amber-600 dark:text-amber-300">
                      Pinned
                    </span>
                  )}
                </div>
              </motion.div>
            );
          }

          return (
            <motion.div
              key={`badge-card-${badge.id}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.03 }}
              onClick={() => handleInspect(badge)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleInspect(badge);
                }
              }}
              className="relative rounded-2xl p-3 flex flex-col justify-between bg-white dark:bg-[#13192b] border border-[#E8ECF3] dark:border-slate-800 cursor-pointer transition-all duration-200 hover:border-slate-300 dark:hover:border-slate-700 active:scale-[0.98]"
            >
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-display font-semibold bg-slate-100 dark:bg-slate-800 text-[#718096] dark:text-slate-400 self-end mb-1">
                <Lock size={11} />
                Locked
              </span>

              <div>
                <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-2 grayscale opacity-60">
                  <Icon className={`w-5 h-5 ${badge.color}`} />
                </div>

                <h5 className="text-sm font-display font-black text-[#172033] dark:text-slate-200 leading-snug">
                  {badge.name}
                </h5>
                <p className="text-xs font-display text-[#718096] dark:text-slate-400 mt-0.5 leading-snug">
                  {badge.requirement}
                </p>
              </div>

              {/* Real progress bar */}
              <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800/80 space-y-1.5">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[11px] font-display font-bold text-[#718096] dark:text-slate-300 tabular-nums truncate">
                    {progress.label}
                  </span>
                  <span className="text-[11px] font-display font-black text-amber-600 dark:text-amber-300 tabular-nums shrink-0">
                    {progressPercent}%
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
