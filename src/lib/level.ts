export const XP_PER_LEVEL = 1000;

/**
 * Computes effective XP, ensuring completed lessons grant at least 100 XP each.
 */
export function getEffectiveXp(xp: number, completedLessonsCount: number): number {
  const safeXp = Number.isFinite(Number(xp)) ? Number(xp) : 0;
  const safeLessons = Number.isFinite(Number(completedLessonsCount)) ? Number(completedLessonsCount) : 0;
  return Math.max(0, safeXp, safeLessons * 100);
}

export interface LevelInfo {
  level: number;
  xpIntoLevel: number;
  nextLevelThreshold: number;
  xpToNext: number;
  progressRatio: number;
}

/**
 * Derives level and current-level progress metrics from effective XP.
 */
export function getLevelInfo(effectiveXp: number): LevelInfo {
  const safeEffectiveXp = Number.isFinite(effectiveXp) ? Math.max(0, effectiveXp) : 0;
  const level = Math.max(1, Math.floor(safeEffectiveXp / XP_PER_LEVEL) + 1);
  const xpIntoLevel = safeEffectiveXp % XP_PER_LEVEL;
  const nextLevelThreshold = XP_PER_LEVEL;
  const xpToNext = XP_PER_LEVEL - xpIntoLevel;
  const progressRatio = Math.min(1, Math.max(0, xpIntoLevel / XP_PER_LEVEL));

  return {
    level,
    xpIntoLevel,
    nextLevelThreshold,
    xpToNext,
    progressRatio,
  };
}

export interface LeagueVisualStyle {
  id: string;
  name: string;
  emoji: string;
  ringColor: string;
  ringEndColor: string;
  pillBg: string;
  pillText: string;
  badgeBorder: string;
  glowShadow: string;
}

const LEAGUE_STYLES: Record<string, LeagueVisualStyle> = {
  bronze: {
    id: 'bronze',
    name: 'Bronze League',
    emoji: '🥉',
    ringColor: '#D97706',
    ringEndColor: '#F59E0B',
    pillBg: 'bg-amber-100',
    pillText: 'text-amber-800',
    badgeBorder: 'border-amber-300',
    glowShadow: 'shadow-[0_0_12px_rgba(245,158,11,0.35)]',
  },
  silver: {
    id: 'silver',
    name: 'Silver League',
    emoji: '🥈',
    ringColor: '#64748B',
    ringEndColor: '#94A3B8',
    pillBg: 'bg-slate-100',
    pillText: 'text-slate-700',
    badgeBorder: 'border-slate-300',
    glowShadow: 'shadow-[0_0_12px_rgba(148,163,184,0.35)]',
  },
  gold: {
    id: 'gold',
    name: 'Gold League',
    emoji: '🥇',
    ringColor: '#EAB308',
    ringEndColor: '#FDE047',
    pillBg: 'bg-yellow-100',
    pillText: 'text-yellow-800',
    badgeBorder: 'border-yellow-300',
    glowShadow: 'shadow-[0_0_14px_rgba(234,179,8,0.4)]',
  },
  platinum: {
    id: 'platinum',
    name: 'Platinum League',
    emoji: '💠',
    ringColor: '#0891B2',
    ringEndColor: '#22D3EE',
    pillBg: 'bg-cyan-100',
    pillText: 'text-cyan-800',
    badgeBorder: 'border-cyan-300',
    glowShadow: 'shadow-[0_0_14px_rgba(6,182,212,0.4)]',
  },
  diamond: {
    id: 'diamond',
    name: 'Diamond League',
    emoji: '💎',
    ringColor: '#06B6D4',
    ringEndColor: '#38BDF8',
    pillBg: 'bg-sky-100',
    pillText: 'text-sky-700',
    badgeBorder: 'border-sky-300',
    glowShadow: 'shadow-[0_0_16px_rgba(56,189,248,0.45)]',
  },
  master: {
    id: 'master',
    name: 'Master League',
    emoji: '👑',
    ringColor: '#4F46E5',
    ringEndColor: '#A855F7',
    pillBg: 'bg-indigo-100',
    pillText: 'text-indigo-800',
    badgeBorder: 'border-indigo-300',
    glowShadow: 'shadow-[0_0_16px_rgba(99,102,241,0.45)]',
  },
};

/**
 * Returns kid-friendly SVG gradient colors and Tailwind pill styles for a league ID.
 */
export function getLeagueStyle(leagueId?: string | null): LeagueVisualStyle {
  const key = (leagueId ?? '').trim().toLowerCase();
  return LEAGUE_STYLES[key] ?? LEAGUE_STYLES.bronze;
}
