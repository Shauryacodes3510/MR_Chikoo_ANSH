import type { GoalType, PlannerGoal } from '../plannerTypes';

/**
 * The answers of an unfinished setup, kept on this device, so nobody is asked the same thing twice.
 * One draft per person (shared phones). It goes away once the plans are made.
 */

/** One chosen dream with its own answers. Two exams are two dreams, so the key is the exam, the type or own-1, own-2... */
export interface Pick { key: string; type: GoalType; title: string; /** 0 to 3, see dreamQuestions. */ answer: number | null; minutes: number | null; /** The wish it came from. */ wishId?: string; /** The day it should be reached, null = no date, missing = not asked yet. */ deadline?: string | null }
export interface SetupDraft { stage: string; picks: Pick[]; days: number[] }

const keyFor = (person: string) => `chikoo_planner_setup_${person}`;

export function readDraft(person: string): SetupDraft | null {
  if (!person) return null;
  try {
    const d = JSON.parse(localStorage.getItem(keyFor(person)) ?? 'null');
    const ok = d && typeof d.stage === 'string' && Array.isArray(d.days) && Array.isArray(d.picks)
      && d.picks.every((p: Partial<Pick> | null) => p && typeof p.key === 'string' && typeof p.type === 'string' && typeof p.title === 'string'
        && [null, 0, 1, 2, 3].includes(p.answer as number | null) && (p.minutes === null || typeof p.minutes === 'number'));
    return ok ? d : null;
  } catch {
    return null;
  }
}

export function saveDraft(person: string, draft: SetupDraft): void {
  if (!person) return;
  try {
    if (draft.picks.length) localStorage.setItem(keyFor(person), JSON.stringify(draft));
    else localStorage.removeItem(keyFor(person));
  } catch { /* private mode: just do not remember */ }
}

export function clearDraft(person: string): void {
  try { localStorage.removeItem(keyFor(person)); } catch { /* nothing was kept */ }
}

/** Leaves out dreams that became a goal in the meantime, and never more than there are places for. */
export function openPicks(draft: SetupDraft | null, goals: Known[], free: number): Pick[] {
  if (!draft) return [];
  return draft.picks.filter((p) => !goals.some((g) => g.type === p.type && g.title === p.title.trim())).slice(0, free);
}
type Known = { type: PlannerGoal['type']; title: string };
