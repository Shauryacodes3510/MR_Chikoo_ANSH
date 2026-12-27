import { supabase } from './supabase';

/** New lessons a student can finish per day (resets at midnight IST). Replays are not limited. */
export const DAILY_NEW_LESSON_LIMIT = 5;

// Not lessons: revision stops, chests, guardians, tests, practice packs.
const NOT_A_LESSON = /^(challenge|treasure|guardian|assess|practice|recharge)_/;

interface LessonLike { id: string; isChallenge?: boolean; isBonus?: boolean; isChest?: boolean }

export function countsAsNewLesson(lesson: LessonLike, completed: string[]): boolean {
  const id = String(lesson.id || '').trim().toLowerCase();
  if (!id || lesson.isChallenge || lesson.isBonus || lesson.isChest || NOT_A_LESSON.test(id)) return false;
  return !completed.some((c) => String(c).toLowerCase() === id);
}

/** Lessons in a list of reward claim keys (a finished lesson is saved as `lesson_<id>`). */
export function countLessonClaims(keys: string[]): number {
  return keys.filter((k) => k.startsWith('lesson_') && !NOT_A_LESSON.test(k.slice(7).toLowerCase())).length;
}

/** Midnight IST at the start of the current day, as a UTC timestamp. */
export function istDayStart(now = Date.now()): string {
  const IST = 5.5 * 3600_000;
  const DAY = 24 * 3600_000;
  return new Date(Math.floor((now + IST) / DAY) * DAY - IST).toISOString();
}

/** True when the student already finished today's lessons. If the check fails, the lesson opens. */
export async function isDailyLessonLimitReached(): Promise<boolean> {
  if (!supabase) return false;
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user?.id) return false;
    const { data, error } = await supabase
      .from('reward_claims')
      .select('claim_key')
      .eq('user_id', session.user.id)
      .like('claim_key', 'lesson\\_%')
      .gte('created_at', istDayStart())
      .abortSignal(AbortSignal.timeout(4000));
    if (error || !data) return false;
    return countLessonClaims(data.map((r) => String(r.claim_key))) >= DAILY_NEW_LESSON_LIMIT;
  } catch (_) {
    return false;
  }
}
