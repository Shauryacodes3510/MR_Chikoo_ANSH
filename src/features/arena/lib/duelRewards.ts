// Rewards for a finished friend duel, paid through the app's existing economy:
//   * cookies + XP go through the same Supabase reward RPC the AI race uses
//     (progressService.recordPracticeSession / complete_challenge) with an `arena_` claim key
//     (the server's reward_catalog only pays known prefixes; `arena_` = up to 200 cookies,
//     30 claims a day, and a fixed 20 weekly XP for the first 3 arena claims a day). The key
//     contains the match id, so the server's reward_claims table blocks a second payout;
//   * trophies / wins / losses go into the local battle stats (CHIKOO_BATTLE_STATS) exactly
//     like the AI race does.
// A localStorage ledger of paid match ids guards against double-awarding on re-renders,
// rematches and refreshes (and across tabs of the same account).

import { progressService } from '../../../lib/progressService';
import { rpcCompleteChallenge } from '../../../lib/supabaseRewards';
import { recordUserDailyActivity } from '../../../lib/userDailyActivityService';
import { getBattleStats, saveBattleStats } from '../../../lib/practiceStoreNew';

export type DuelOutcome = 'win' | 'loss' | 'draw';

export interface DuelReward {
  cookies: number;
  xp: number;
  trophies: number;
}

/**
 * Winner 100 cookies + 80 weekly XP, draw 75 + 40, loser 50 + 25. The server caps what it pays:
 * cookies via reward_catalog 'arena_' (max 200, 30 claims a day); weekly XP for arena_duel_ keys
 * via weekly_xp_for_claim (migration 20261213_arena_duel_xp: client value up to 100, first 10
 * duels a day). The result screen shows what the server actually paid.
 */
export const DUEL_REWARDS: Record<DuelOutcome, DuelReward> = {
  win: { cookies: 100, xp: 80, trophies: 20 },
  draw: { cookies: 75, xp: 40, trophies: 5 },
  loss: { cookies: 50, xp: 25, trophies: 0 },
};

const LEDGER_KEY = 'chikoo_duel_rewarded_matches';
const LEDGER_MAX = 60;

function readLedger(): string[] {
  try {
    const raw = localStorage.getItem(LEDGER_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list.filter(x => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function addToLedger(matchId: string) {
  try {
    const list = readLedger().filter(id => id !== matchId);
    list.push(matchId);
    localStorage.setItem(LEDGER_KEY, JSON.stringify(list.slice(-LEDGER_MAX)));
  } catch {
    /* ignore */
  }
}

export function isDuelRewarded(matchId: string): boolean {
  return readLedger().includes(matchId);
}

/**
 * Pays the reward for `matchId` once. Resolves to the reward that was paid, or null when this
 * match was already paid out (or there is no match id).
 */
// In-flight / finished payouts of this page session, so a remounted result screen (React
// StrictMode, theme switch...) gets the same answer instead of "already collected".
const payouts = new Map<string, Promise<DuelReward | null>>();

export function awardDuelRewards(matchId: string, outcome: DuelOutcome): Promise<DuelReward | null> {
  const existing = payouts.get(matchId);
  if (existing) return existing;
  const p = payOnce(matchId, outcome);
  if (matchId) payouts.set(matchId, p);
  return p;
}

async function payOnce(matchId: string, outcome: DuelOutcome): Promise<DuelReward | null> {
  if (!matchId || isDuelRewarded(matchId)) return null;
  // Claim the ledger slot first so a fast double call can't pay twice.
  addToLedger(matchId);
  const reward = DUEL_REWARDS[outcome];

  // Local battle stats (lobby trophies, wins/losses), same store the AI race writes.
  try {
    const stats = getBattleStats();
    saveBattleStats({
      ...stats,
      wins: (stats?.wins || 0) + (outcome === 'win' ? 1 : 0),
      losses: (stats?.losses || 0) + (outcome === 'loss' ? 1 : 0),
      streak: outcome === 'win' ? (stats?.streak || 0) + 1 : outcome === 'loss' ? 0 : stats?.streak || 0,
      trophies: (typeof stats?.trophies === 'number' ? stats.trophies : 0) + reward.trophies,
      coins: (stats?.coins || 0) + reward.cookies,
      xpEarned: (stats?.xpEarned || 0) + reward.xp,
    });
  } catch {
    /* ignore */
  }

  const challengeId = `arena_duel_${matchId}`;
  const snap = progressService.getProfile();
  const before = snap ? { gems: snap.gems, xp: snap.xp } : null;
  const paid: DuelReward = { ...reward };
  try {
    if (outcome === 'win') {
      // Same call the AI race makes for a win (also records the streak day + battle won).
      const profile = await progressService.recordPracticeSession(reward.cookies, challengeId, reward.xp);
      if (profile && before) {
        // Show what the server actually paid (daily caps can trim it).
        if (typeof profile.gems === 'number' && typeof before.gems === 'number') paid.cookies = Math.max(0, profile.gems - before.gems);
        if (typeof profile.xp === 'number' && typeof before.xp === 'number') paid.xp = Math.max(0, profile.xp - before.xp);
      }
      if (profile && typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('chikooProfileUpdated', { detail: profile }));
      }
    } else {
      // Participation reward: the core reward RPC only (no "battle won" stat), but the battle
      // still counts as played for the arena quests.
      void recordUserDailyActivity({ battlesPlayedDelta: 1, cookiesDelta: reward.cookies });
      const res = await rpcCompleteChallenge(challengeId, reward.cookies, reward.xp);
      if (res && !res.granted) {
        paid.cookies = 0;
        paid.xp = 0;
      } else if (res) {
        paid.cookies = typeof res.amount === 'number' ? res.amount : reward.cookies;
        if (typeof res.xp === 'number' && before && typeof before.xp === 'number') paid.xp = Math.max(0, res.xp - before.xp);
      }
      if (res && res.granted) {
        const gems = res.new_balance ?? res.gems ?? res.newBalance;
        const profile = progressService.updateProfileLocally({
          ...(typeof gems === 'number' ? { gems } : {}),
          ...(typeof res.xp === 'number' ? { xp: res.xp } : {}),
          ...(typeof res.weekly_xp === 'number' ? { weekly_xp: res.weekly_xp } : {}),
        });
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('chikooProfileUpdated', { detail: profile }));
        }
      }
    }
  } catch (err) {
    console.warn('[Duel] reward sync failed', err);
  }
  return paid;
}
