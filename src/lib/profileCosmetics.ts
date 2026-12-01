export interface AvatarFrame {
  id: string;
  name: string;
  emoji: string;
  cost: number;
  description: string;
  ringClass: string;
  badgeBg: string;
  previewColors: [string, string];
  free?: boolean;
}

export interface ShopTitle {
  id: string;
  name: string;
  emoji: string;
  cost: number;
  description: string;
}

export interface BadgeProgress {
  current: number;
  target: number;
  ratio: number;
  label: string;
}

export interface BadgeProgressStats {
  completedCount: number;
  accuracy: number;
  earnedBadgesCount: number;
  xp: number;
  streak: number;
  bestStreak?: number;
  chests: number;
  bookmarksCount?: number;
  isEarned: boolean;
}

export const AVATAR_FRAMES: AvatarFrame[] = [
  {
    id: 'frame_default',
    name: 'Starter Ring',
    emoji: '✨',
    cost: 0,
    description: 'Clean, classic profile ring for every AI explorer.',
    ringClass: 'ring-2 ring-slate-200 dark:ring-slate-700',
    badgeBg: 'bg-indigo-500/20 text-indigo-200',
    previewColors: ['#8B5CF6', '#6366F1'],
    free: true,
  },
  {
    id: 'frame_cyber_gold',
    name: 'Cyber Gold',
    emoji: '⚡',
    cost: 150,
    description: 'Electrified golden halo that radiates champion energy.',
    ringClass: 'ring-[3px] ring-amber-400 shadow-[0_0_18px_rgba(251,191,36,0.6)]',
    badgeBg: 'bg-amber-500/20 text-amber-200',
    previewColors: ['#F59E0B', '#FDE047'],
  },
  {
    id: 'frame_emerald_aura',
    name: 'Emerald Hero',
    emoji: '💚',
    cost: 200,
    description: 'Vibrant emerald glow for unstoppable learners.',
    ringClass: 'ring-[3px] ring-emerald-400 shadow-[0_0_18px_rgba(52,211,153,0.6)]',
    badgeBg: 'bg-emerald-500/20 text-emerald-200',
    previewColors: ['#10B981', '#2DD4BF'],
  },
  {
    id: 'frame_neon_flame',
    name: 'Blaze Flame',
    emoji: '🔥',
    cost: 250,
    description: 'Fiery neon aura forged from pure streak power.',
    ringClass: 'ring-[3px] ring-orange-500 shadow-[0_0_20px_rgba(249,115,22,0.65)]',
    badgeBg: 'bg-orange-500/20 text-orange-200',
    previewColors: ['#F97316', '#EF4444'],
  },
  {
    id: 'frame_cosmic_crown',
    name: 'Cosmic Legend',
    emoji: '👑',
    cost: 400,
    description: 'Royal cosmic aura reserved for true AI legends.',
    ringClass: 'ring-[3px] ring-fuchsia-400 shadow-[0_0_22px_rgba(232,121,249,0.7)]',
    badgeBg: 'bg-fuchsia-500/20 text-fuchsia-200',
    previewColors: ['#EC4899', '#8B5CF6'],
  },
];

export const SHOP_TITLES: ShopTitle[] = [
  {
    id: 'title_prompt_wizard',
    name: 'Prompt Wizard',
    emoji: '🪄',
    cost: 120,
    description: 'Craft clever prompts and bend AI to your imagination.',
  },
  {
    id: 'title_ai_sensei',
    name: 'AI Sensei',
    emoji: '🥋',
    cost: 220,
    description: 'Master of patterns, logic, and disciplined thinking.',
  },
  {
    id: 'title_neural_ninja',
    name: 'Neural Ninja',
    emoji: '🥷',
    cost: 320,
    description: 'Swift, sharp, and unstoppable in every challenge.',
  },
  {
    id: 'title_cosmic_champ',
    name: 'Cosmic Legend',
    emoji: '🌌',
    cost: 480,
    description: 'The ultimate title for shining stars of the AI universe.',
  },
];

export const SHOP_AVATAR_FRAMES = AVATAR_FRAMES;
export const SHOP_HONOR_TITLES = SHOP_TITLES;

const ALL_COSMETIC_IDS = new Set<string>([
  ...AVATAR_FRAMES.map((frame) => frame.id),
  ...SHOP_TITLES.map((title) => title.id),
]);

const DEFAULT_FRAME_ID = 'frame_default';
const MAX_PINNED_BADGES = 3;

function normalizeEmail(email: string): string {
  const clean = (email || '').trim().toLowerCase();
  return clean || 'guest';
}

function safeGetItem(key: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

function safeSetItem(key: string, value: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage?.setItem(key, value);
  } catch {
    // Ignore storage quota or privacy mode errors
  }
}

function parseUniqueStringArray(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const result: string[] = [];
    for (const item of parsed) {
      if (typeof item === 'string' && item.trim() && !seen.has(item)) {
        seen.add(item);
        result.push(item);
      }
    }
    return result;
  } catch {
    return [];
  }
}

export function getOwnedCosmetics(email: string, claimedRewards?: string[]): string[] {
  const clean = normalizeEmail(email);
  const localOwned = parseUniqueStringArray(safeGetItem(`chikoo_cosmetics_owned_${clean}`));

  const merged = new Set<string>([DEFAULT_FRAME_ID, ...localOwned]);
  if (Array.isArray(claimedRewards)) {
    for (const rewardId of claimedRewards) {
      if (typeof rewardId === 'string' && ALL_COSMETIC_IDS.has(rewardId)) {
        merged.add(rewardId);
      }
    }
  }

  return Array.from(merged);
}

export function unlockCosmeticLocal(email: string, itemId: string): string[] {
  const clean = normalizeEmail(email);
  const key = `chikoo_cosmetics_owned_${clean}`;
  const existing = parseUniqueStringArray(safeGetItem(key));
  const merged = new Set<string>([DEFAULT_FRAME_ID, ...existing]);

  if (typeof itemId === 'string' && itemId.trim()) {
    merged.add(itemId.trim());
  }

  const next = Array.from(merged);
  safeSetItem(key, JSON.stringify(next));
  return next;
}

export function getEquippedFrameId(email: string): string {
  const clean = normalizeEmail(email);
  const saved = safeGetItem(`chikoo_equipped_frame_${clean}`);
  if (saved && AVATAR_FRAMES.some((frame) => frame.id === saved)) {
    return saved;
  }
  return DEFAULT_FRAME_ID;
}

export function setEquippedFrameId(email: string, frameId: string): void {
  const clean = normalizeEmail(email);
  const validId = AVATAR_FRAMES.some((frame) => frame.id === frameId)
    ? frameId
    : DEFAULT_FRAME_ID;
  safeSetItem(`chikoo_equipped_frame_${clean}`, validId);
}

export function getFrameById(frameId: string): AvatarFrame {
  return AVATAR_FRAMES.find((frame) => frame.id === frameId) ?? AVATAR_FRAMES[0];
}

export function getPinnedBadges(email: string): string[] {
  const clean = normalizeEmail(email);
  const parsed = parseUniqueStringArray(safeGetItem(`chikoo_pinned_badges_${clean}`));
  return parsed.slice(0, MAX_PINNED_BADGES);
}

export function setPinnedBadges(email: string, ids: string[]): string[] {
  const clean = normalizeEmail(email);
  const seen = new Set<string>();
  const unique: string[] = [];

  for (const id of ids) {
    if (typeof id === 'string' && id.trim() && !seen.has(id)) {
      seen.add(id);
      unique.push(id);
      if (unique.length >= MAX_PINNED_BADGES) break;
    }
  }

  safeSetItem(`chikoo_pinned_badges_${clean}`, JSON.stringify(unique));
  return unique;
}

export function getSavedMotto(email: string, fallback?: string): string {
  const clean = normalizeEmail(email);
  const saved = safeGetItem(`chikoo_saved_motto_${clean}`);
  if (saved !== null && saved.trim().length > 0) {
    return saved;
  }
  return fallback ?? '';
}

export function setSavedMotto(email: string, motto: string): void {
  const clean = normalizeEmail(email);
  safeSetItem(`chikoo_saved_motto_${clean}`, (motto ?? '').trim());
}

export function getBadgeProgress(badgeId: string, stats: BadgeProgressStats): BadgeProgress {
  const completedCount = Math.max(0, Math.floor(stats.completedCount || 0));
  const xp = Math.max(0, Math.round(stats.xp || 0));
  const streak = Math.max(0, Math.floor(stats.streak || 0));
  const bestStreak = Math.max(streak, Math.floor(stats.bestStreak || 0));
  const chests = Math.max(0, Math.floor(stats.chests || 0));
  const bookmarksCount = Math.max(0, Math.floor(stats.bookmarksCount || 0));
  const rawAccuracy = Number.isFinite(stats.accuracy) ? stats.accuracy : 0;
  const accuracyPct = rawAccuracy <= 1 ? Math.round(rawAccuracy * 100) : Math.round(rawAccuracy);

  let target = 1;
  let current = 0;
  let label = '';
  let customRatio: number | null = null;

  switch (badgeId) {
    case 'b1': {
      target = 3;
      current = Math.min(target, completedCount);
      label = `${current}/${target} lessons`;
      break;
    }
    case 'b2': {
      target = 5;
      current = Math.min(target, bestStreak);
      label = `${current}/${target} day streak`;
      break;
    }
    case 'b3': {
      target = 10;
      current = Math.min(target, completedCount);
      label = `${current}/${target} lessons`;
      break;
    }
    case 'b4': {
      target = 5;
      current = Math.min(target, completedCount);
      if (completedCount >= target && accuracyPct < 80) {
        label = `${target}/${target} lessons · Need 80%+ avg`;
        customRatio = 0.85;
      } else {
        label = `${current}/${target} lessons`;
      }
      break;
    }
    case 'b5': {
      target = 1000;
      current = Math.min(target, xp);
      label = `${current.toLocaleString()}/${target.toLocaleString()} XP`;
      break;
    }
    case 'b6': {
      target = 3;
      current = Math.min(target, chests);
      label = `${current}/${target} chests`;
      break;
    }
    case 'b7': {
      target = 1;
      current = stats.isEarned ? 1 : 0;
      label = stats.isEarned ? '1/1 perfect' : 'Score 100% once';
      break;
    }
    case 'b8': {
      target = 5;
      current = Math.min(target, bookmarksCount);
      label = `${current}/${target} bookmarked`;
      break;
    }
    default: {
      target = 3;
      current = Math.min(target, completedCount);
      label = `${current}/${target} lessons`;
      break;
    }
  }

  if (stats.isEarned) {
    return {
      current: target,
      target,
      ratio: 1,
      label: 'Unlocked!',
    };
  }

  const computedRatio =
    customRatio !== null
      ? customRatio
      : target > 0
        ? Math.min(1, Math.max(0, current / target))
        : 0;

  return {
    current,
    target,
    // Keep locked badges strictly below 1.0 unless unlocked so UI never shows "100% + Locked"
    ratio: computedRatio >= 1 ? 0.99 : computedRatio,
    label,
  };
}
