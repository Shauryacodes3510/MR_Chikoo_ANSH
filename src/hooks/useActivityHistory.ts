import { useEffect, useMemo, useState } from 'react';
import {
  fetchUserDailyActivityRecords,
  subscribeToUserDailyActivity,
  type UserDailyActivityRecord,
} from '../lib/userDailyActivityService';
import { getISTDateString, getISTWeekStart } from '../lib/questConfig';

/**
 * The student's day-by-day activity from Supabase `user_daily_activity` (one row per IST day),
 * kept live with the table's realtime channel. Everything on the profile that says
 * "this week", "today" or "average" is computed from these rows.
 */
export function useActivityHistory(userId?: string | null, joinedIso?: string | null) {
  const [rows, setRows] = useState<UserDailyActivityRecord[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let alive = true;
    // Whole history: from the join date (plus a margin), at least a year.
    const joined = joinedIso ? new Date(joinedIso).getTime() : NaN;
    const days = Number.isFinite(joined)
      ? Math.max(370, Math.ceil((Date.now() - joined) / 86_400_000) + 7)
      : 3650;

    const load = () =>
      fetchUserDailyActivityRecords(userId ?? undefined, days).then((data) => {
        if (!alive) return;
        setRows(data);
        setLoaded(true);
      });
    void load();

    const unsubscribe = userId
      ? subscribeToUserDailyActivity(userId, (rec) => {
          setRows((prev) => {
            const others = prev.filter((r) => r.activity_date !== rec.activity_date);
            return [rec, ...others];
          });
        })
      : null;

    // Coming back to the app (other device may have played meanwhile).
    const onFocus = () => void load();
    window.addEventListener('focus', onFocus);
    return () => {
      alive = false;
      unsubscribe?.();
      window.removeEventListener('focus', onFocus);
    };
  }, [userId, joinedIso]);

  return { rows, loaded };
}

export interface PeriodTotals {
  xp: number;
  lessons: number;
  cookies: number;
  quests: number;
  challenges: number;
  battlesPlayed: number;
  battlesWon: number;
  activeDays: number;
}

function sum(rows: UserDailyActivityRecord[]): PeriodTotals {
  const t: PeriodTotals = { xp: 0, lessons: 0, cookies: 0, quests: 0, challenges: 0, battlesPlayed: 0, battlesWon: 0, activeDays: 0 };
  for (const r of rows) {
    t.xp += r.xp_earned || 0;
    t.lessons += r.lessons_completed || 0;
    t.cookies += r.cookies_earned || 0;
    t.quests += r.quests_completed || 0;
    t.challenges += r.challenges_completed || 0;
    t.battlesPlayed += r.battles_played || 0;
    t.battlesWon += r.battles_won || 0;
    const active = (r.lessons_completed || 0) + (r.challenges_completed || 0) + (r.battles_played || 0) + (r.quests_completed || 0) + (r.xp_earned || 0) > 0;
    if (active) t.activeDays += 1;
  }
  return t;
}

const DAY_MS = 86_400_000;
export const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/** Monday-first weekday index (0..6) of an IST 'YYYY-MM-DD' key. */
function weekdayIndex(dateKey: string): number {
  return (new Date(`${dateKey}T00:00:00Z`).getUTCDay() + 6) % 7;
}

export function useActivityStats(rows: UserDailyActivityRecord[], joinedIso?: string | null) {
  return useMemo(() => {
    const today = getISTDateString();
    const weekStart = getISTWeekStart();
    const weekKeys = Array.from({ length: 7 }, (_, i) =>
      new Date(new Date(`${weekStart}T00:00:00Z`).getTime() + i * DAY_MS).toISOString().slice(0, 10)
    );
    const byDate = new Map(rows.map((r) => [r.activity_date, r]));

    const weekRows = rows.filter((r) => r.activity_date >= weekStart && r.activity_date <= today);
    const week = sum(weekRows);
    // Same days of last week (Mon..same weekday), for a fair "vs last week".
    const lastWeekStart = new Date(new Date(`${weekStart}T00:00:00Z`).getTime() - 7 * DAY_MS).toISOString().slice(0, 10);
    const lastWeekSameDay = new Date(new Date(`${today}T00:00:00Z`).getTime() - 7 * DAY_MS).toISOString().slice(0, 10);
    const lastWeekSoFar = sum(rows.filter((r) => r.activity_date >= lastWeekStart && r.activity_date <= lastWeekSameDay));
    const all = sum(rows);
    const todayRow = byDate.get(today);

    // This week: XP per day, Mon..Sun (future days are null).
    const weekDailyXp = weekKeys.map((k) => (k > today ? null : byDate.get(k)?.xp_earned ?? 0));
    const todayIndex = weekKeys.indexOf(today);
    const weekActive = weekKeys.map((k) => {
      const r = byDate.get(k);
      return !!r && (r.lessons_completed || 0) + (r.challenges_completed || 0) + (r.battles_played || 0) + (r.quests_completed || 0) + (r.xp_earned || 0) > 0;
    });

    // All time: average XP per weekday, over every such weekday since the first recorded day.
    const firstKey = rows.reduce<string | null>((min, r) => (min === null || r.activity_date < min ? r.activity_date : min), null);
    const joinedKey = joinedIso ? getISTDateString(new Date(joinedIso)) : null;
    const startKey = [firstKey, joinedKey].filter(Boolean).sort()[0] as string | undefined;
    const weekdayXp = Array(7).fill(0);
    const weekdayCount = Array(7).fill(0);
    let totalDays = 0;
    if (startKey) {
      const startMs = new Date(`${startKey}T00:00:00Z`).getTime();
      const endMs = new Date(`${today}T00:00:00Z`).getTime();
      for (let ms = startMs; ms <= endMs; ms += DAY_MS) {
        const key = new Date(ms).toISOString().slice(0, 10);
        weekdayCount[weekdayIndex(key)] += 1;
        totalDays += 1;
      }
      for (const r of rows) weekdayXp[weekdayIndex(r.activity_date)] += r.xp_earned || 0;
    }
    const avgWeekdayXp = weekdayXp.map((x, i) => (weekdayCount[i] ? Math.round(x / weekdayCount[i]) : 0));
    const weeks = Math.max(1, totalDays / 7);

    return {
      today: {
        lessons: todayRow?.lessons_completed ?? 0,
        xp: todayRow?.xp_earned ?? 0,
      },
      week,
      lastWeekSoFar,
      weekDailyXp,
      weekActive,
      todayIndex,
      all,
      avgWeekdayXp,
      avgPerWeek: {
        xp: Math.round(all.xp / weeks),
        lessons: Math.round((all.lessons / weeks) * 10) / 10,
        activeDays: Math.round((all.activeDays / weeks) * 10) / 10,
      },
      trackedDays: totalDays,
    };
  }, [rows, joinedIso]);
}
