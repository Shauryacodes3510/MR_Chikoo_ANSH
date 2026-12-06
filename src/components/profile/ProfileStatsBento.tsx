import React from 'react';
import {
  Zap,
  TrendingUp,
  Medal,
  BookOpen,
  Target,
  Flame,
  Trophy,
  Sparkles,
  Award,
} from 'lucide-react';
import { useCountUp } from '../../hooks/useCountUp';
import { getLevelInfo } from '../../lib/level';
import { getBadgeProgress } from '../../lib/profileCosmetics';

export interface ProfileStatsBentoProps {
  effectiveXp: number;
  weeklyXp: number;
  userRank: number;
  gems: number;
  lessonsCount: number;
  totalLessonsCount: number;
  accuracyPercent: number;
  bestStreak: number;
  chestsOpened: number;
  trophies: number;
  lessonsThisWeek: number;
  isSundayInIST: boolean;
  nextMilestoneBadge: { id: string; name: string; requirement: string; color?: string } | null;
  earnedBadgesCount: number;
  streak: number;
  bookmarksCount?: number;
}

function clampNonNegativeInt(value: number): number {
  return Number.isFinite(value) ? Math.max(0, Math.round(value)) : 0;
}

/**
 * Kid-friendly stats section combining the Weekly Recap card, dual-target Next Goal card,
 * and an animated 2x4 bento stats grid.
 */
export const ProfileStatsBento: React.FC<ProfileStatsBentoProps> = ({
  effectiveXp,
  weeklyXp,
  userRank,
  gems,
  lessonsCount,
  totalLessonsCount,
  accuracyPercent,
  bestStreak,
  chestsOpened,
  trophies,
  lessonsThisWeek,
  isSundayInIST,
  nextMilestoneBadge,
  earnedBadgesCount,
  streak,
  bookmarksCount = 0,
}) => {
  const safeEffectiveXp = clampNonNegativeInt(effectiveXp);
  const safeWeeklyXp = clampNonNegativeInt(weeklyXp);
  const safeRank = clampNonNegativeInt(userRank);
  const hasActiveRank = safeWeeklyXp > 0 && safeRank > 0;
  const safeGems = clampNonNegativeInt(gems);
  const safeLessonsCount = clampNonNegativeInt(lessonsCount);
  const safeTotalLessonsCount = clampNonNegativeInt(totalLessonsCount);
  const safeAccuracyPercent = Math.min(100, clampNonNegativeInt(accuracyPercent));
  const safeBestStreak = clampNonNegativeInt(bestStreak);
  const safeChestsOpened = clampNonNegativeInt(chestsOpened);
  const safeTrophies = clampNonNegativeInt(trophies);
  const safeLessonsThisWeek = clampNonNegativeInt(lessonsThisWeek);
  const safeEarnedBadgesCount = clampNonNegativeInt(earnedBadgesCount);
  const safeStreak = clampNonNegativeInt(streak);
  const safeBookmarksCount = clampNonNegativeInt(bookmarksCount);

  const levelInfo = getLevelInfo(safeEffectiveXp);
  const levelProgressPercent = Math.min(100, Math.max(0, Math.round(levelInfo.progressRatio * 100)));

  const badgeProgress = nextMilestoneBadge
    ? getBadgeProgress(nextMilestoneBadge.id, {
        completedCount: safeLessonsCount,
        accuracy: safeAccuracyPercent,
        earnedBadgesCount: safeEarnedBadgesCount,
        xp: safeEffectiveXp,
        streak: safeStreak,
        bestStreak: safeBestStreak,
        chests: safeChestsOpened,
        bookmarksCount: safeBookmarksCount,
        isEarned: false,
      })
    : null;
  const badgeProgressPercent = badgeProgress
    ? Math.min(100, Math.max(0, Math.round(badgeProgress.ratio * 100)))
    : 0;

  const coursePercent =
    safeTotalLessonsCount > 0
      ? Math.min(100, Math.round((safeLessonsCount / safeTotalLessonsCount) * 100))
      : 0;

  const animatedXp = useCountUp(safeEffectiveXp);
  const animatedWeeklyXp = useCountUp(safeWeeklyXp);
  const animatedGems = useCountUp(safeGems);
  const animatedLessons = useCountUp(safeLessonsCount);
  const animatedAccuracy = useCountUp(safeAccuracyPercent);
  const animatedBestStreak = useCountUp(safeBestStreak);
  const animatedChests = useCountUp(safeChestsOpened);
  const animatedTrophies = useCountUp(safeTrophies);

  return (
    <div className="space-y-3" id="profile-stats-bento">
      {/* 1. Compact Weekly Recap */}
      <div
        className={
          isSundayInIST
            ? 'rounded-2xl border border-amber-300 dark:border-amber-600/60 bg-amber-50/90 dark:bg-amber-950/35 p-3.5 shadow-xs'
            : 'rounded-2xl border border-[#E8ECF3] dark:border-slate-800 bg-white dark:bg-[#13192b] p-3.5 shadow-xs'
        }
        id="weekly-recap-card"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div
              className={
                isSundayInIST
                  ? 'w-7 h-7 rounded-xl bg-amber-400/25 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0'
                  : 'w-7 h-7 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-300 flex items-center justify-center shrink-0'
              }
            >
              <Sparkles size={15} />
            </div>
            <h3 className="text-sm font-display font-black text-[#172033] dark:text-white truncate">
              {isSundayInIST ? 'Sunday Weekly Recap' : 'This Week'}
            </h3>
          </div>

          <span className="text-xs font-display font-bold text-[#718096] dark:text-slate-400 tabular-nums shrink-0">
            {hasActiveRank ? `Rank #${safeRank}` : 'Unranked'}
          </span>
        </div>

        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-display font-bold bg-amber-50 dark:bg-amber-900/40 text-amber-800 dark:text-amber-200 border border-amber-200/80 dark:border-amber-700/50 tabular-nums">
            <Zap size={12} className="shrink-0" />
            {safeWeeklyXp.toLocaleString()} XP
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-display font-bold bg-emerald-50 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-200 border border-emerald-200/80 dark:border-emerald-700/50 tabular-nums">
            <BookOpen size={12} className="shrink-0" />
            {safeLessonsThisWeek} {safeLessonsThisWeek === 1 ? 'lesson' : 'lessons'}
          </span>
          {hasActiveRank && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-display font-bold bg-sky-50 dark:bg-sky-900/40 text-sky-800 dark:text-sky-200 border border-sky-200/80 dark:border-sky-700/50 tabular-nums">
              <Medal size={12} className="shrink-0" />
              #{safeRank}
            </span>
          )}
        </div>
      </div>

      {/* 2. Next Goal Card */}
      <div
        className="bg-white dark:bg-[#13192b] border border-[#E8ECF3] dark:border-slate-800 rounded-2xl p-3.5 shadow-xs space-y-3"
        id="next-goal-card"
      >
        {/* Target 1: Level Up */}
        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-6 h-6 rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-300 flex items-center justify-center shrink-0">
                <Zap size={13} />
              </span>
              <span className="text-xs font-display font-extrabold text-[#172033] dark:text-white truncate">
                {`${levelInfo.xpToNext} XP to Level ${levelInfo.level + 1}`}
              </span>
            </div>
            <span className="shrink-0 text-[11px] font-display font-black text-amber-600 dark:text-amber-300 tabular-nums">
              {levelProgressPercent}%
            </span>
          </div>

          <div
            className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden"
            role="progressbar"
            aria-valuenow={levelProgressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Level ${levelInfo.level + 1} progress`}
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-700 ease-out motion-reduce:transition-none"
              style={{ width: `${levelProgressPercent}%` }}
            />
          </div>
        </div>

        {/* Target 2: Next Badge */}
        {nextMilestoneBadge && badgeProgress && (
          <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800/80">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-6 h-6 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-300 flex items-center justify-center shrink-0">
                  <Award size={13} />
                </span>
                <span className="text-xs font-display font-extrabold text-[#172033] dark:text-white truncate">
                  {`Next: ${nextMilestoneBadge.name}`}
                </span>
              </div>
              <span className="shrink-0 text-[11px] font-display font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
                {badgeProgress.label}
              </span>
            </div>

            <div
              className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden"
              role="progressbar"
              aria-valuenow={badgeProgressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`${nextMilestoneBadge.name} badge progress`}
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-500 transition-all duration-700 ease-out motion-reduce:transition-none"
                style={{ width: `${badgeProgressPercent}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* 3. Clean 2x4 Stats Grid */}
      <div className="grid grid-cols-2 gap-2.5" id="stats-bento-grid">
        {/* 1. Cookies */}
        <div className="rounded-2xl border border-[#E8ECF3] dark:border-slate-800 bg-white dark:bg-[#13192b] p-3 shadow-xs flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/50 flex items-center justify-center shrink-0">
            <img src="/cookies.webp" alt="Cookies" className="w-5 h-5 object-contain" />
          </div>
          <div className="min-w-0">
            <div className="text-base font-display font-black text-[#172033] dark:text-white tabular-nums leading-tight">
              {animatedGems.toLocaleString()}
            </div>
            <div className="text-xs font-display font-semibold text-[#718096] dark:text-slate-400">
              Cookies
            </div>
          </div>
        </div>

        {/* 2. Total XP */}
        <div className="rounded-2xl border border-[#E8ECF3] dark:border-slate-800 bg-white dark:bg-[#13192b] p-3 shadow-xs flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-violet-50 dark:bg-violet-950/50 text-violet-600 dark:text-violet-300 flex items-center justify-center shrink-0">
            <Zap size={17} />
          </div>
          <div className="min-w-0">
            <div className="text-base font-display font-black text-[#172033] dark:text-white tabular-nums leading-tight">
              {animatedXp.toLocaleString()}
            </div>
            <div className="text-xs font-display font-semibold text-[#718096] dark:text-slate-400">
              Total XP · Lv.{levelInfo.level}
            </div>
          </div>
        </div>

        {/* 3. Weekly XP & Rank */}
        <div className="rounded-2xl border border-[#E8ECF3] dark:border-slate-800 bg-white dark:bg-[#13192b] p-3 shadow-xs flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-sky-50 dark:bg-sky-950/50 text-sky-600 dark:text-sky-300 flex items-center justify-center shrink-0">
            <TrendingUp size={17} />
          </div>
          <div className="min-w-0">
            <div className="text-base font-display font-black text-[#172033] dark:text-white tabular-nums leading-tight">
              {animatedWeeklyXp.toLocaleString()}
            </div>
            <div className="text-xs font-display font-semibold text-[#718096] dark:text-slate-400">
              Weekly XP{hasActiveRank ? ` · #${safeRank}` : ''}
            </div>
          </div>
        </div>

        {/* 4. Lessons */}
        <div className="rounded-2xl border border-[#E8ECF3] dark:border-slate-800 bg-white dark:bg-[#13192b] p-3 shadow-xs flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-300 flex items-center justify-center shrink-0">
            <BookOpen size={17} />
          </div>
          <div className="min-w-0">
            <div className="text-base font-display font-black text-[#172033] dark:text-white tabular-nums leading-tight">
              {animatedLessons}
              {safeTotalLessonsCount > 0 ? (
                <span className="text-xs font-bold text-[#718096] dark:text-slate-400">
                  /{safeTotalLessonsCount}
                </span>
              ) : null}
            </div>
            <div className="text-xs font-display font-semibold text-[#718096] dark:text-slate-400">
              Lessons{safeTotalLessonsCount > 0 ? ` (${coursePercent}%)` : ''}
            </div>
          </div>
        </div>

        {/* 5. Accuracy */}
        <div className="rounded-2xl border border-[#E8ECF3] dark:border-slate-800 bg-white dark:bg-[#13192b] p-3 shadow-xs flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-300 flex items-center justify-center shrink-0">
            <Target size={17} />
          </div>
          <div className="min-w-0">
            <div className="text-base font-display font-black text-[#172033] dark:text-white tabular-nums leading-tight">
              {animatedAccuracy}%
            </div>
            <div className="text-xs font-display font-semibold text-[#718096] dark:text-slate-400">
              Accuracy
            </div>
          </div>
        </div>

        {/* 6. Best Streak */}
        <div className="rounded-2xl border border-[#E8ECF3] dark:border-slate-800 bg-white dark:bg-[#13192b] p-3 shadow-xs flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-orange-50 dark:bg-orange-950/50 text-orange-500 dark:text-orange-300 flex items-center justify-center shrink-0">
            <Flame size={17} />
          </div>
          <div className="min-w-0">
            <div className="text-base font-display font-black text-[#172033] dark:text-white tabular-nums leading-tight">
              {animatedBestStreak}d
            </div>
            <div className="text-xs font-display font-semibold text-[#718096] dark:text-slate-400">
              Best Streak
            </div>
          </div>
        </div>

        {/* 7. Chests Opened */}
        <div className="rounded-2xl border border-[#E8ECF3] dark:border-slate-800 bg-white dark:bg-[#13192b] p-3 shadow-xs flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-cyan-50 dark:bg-cyan-950/50 flex items-center justify-center shrink-0">
            <img src="/chest1.webp" alt="Chests Opened" className="w-5 h-5 object-contain" />
          </div>
          <div className="min-w-0">
            <div className="text-base font-display font-black text-[#172033] dark:text-white tabular-nums leading-tight">
              {animatedChests.toLocaleString()}
            </div>
            <div className="text-xs font-display font-semibold text-[#718096] dark:text-slate-400">
              Chests Opened
            </div>
          </div>
        </div>

        {/* 8. Trophies */}
        <div className="rounded-2xl border border-[#E8ECF3] dark:border-slate-800 bg-white dark:bg-[#13192b] p-3 shadow-xs flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-yellow-50 dark:bg-yellow-950/50 text-yellow-600 dark:text-yellow-300 flex items-center justify-center shrink-0">
            <Trophy size={17} />
          </div>
          <div className="min-w-0">
            <div className="text-base font-display font-black text-[#172033] dark:text-white tabular-nums leading-tight">
              {animatedTrophies.toLocaleString()}
            </div>
            <div className="text-xs font-display font-semibold text-[#718096] dark:text-slate-400">
              Trophies
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileStatsBento;
