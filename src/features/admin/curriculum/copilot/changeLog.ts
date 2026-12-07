/**
 * Persistent change log for AI Copilot Apply & Undo (backed by Supabase `copilot_change_log`).
 */
import type { ActionResult, CopilotScope, LessonLike, ModuleLike, ScreenLike } from '../../../../lib/copilot/types';
import { undoChanges, type LessonChange } from '../../../../lib/copilot/applyToLists';
import { supabase } from '../../../../lib/supabase';

export interface ScreenChangeEntry {
  kind?: 'screen' | 'lesson';
  lessonId: string;
  screenId: string;
  before?: ScreenLike | null;
  after?: ScreenLike | null;
  moduleId?: string;
  listKind?: 'space' | 'prac';
  beforeLesson?: LessonLike | null;
  afterLesson?: LessonLike | null;
}

export interface ChangeLogRecord {
  id: string;
  created_at: string;
  admin_id: string | null;
  admin_email: string | null;
  instruction: string | null;
  summary: string;
  scope: CopilotScope | null;
  changes: ScreenChangeEntry[];
  status: 'applied' | 'undone';
}

/** Pure summary builder from validated ActionResults (no AI call). */
export function buildSummary(results: ActionResult[]): string {
  const ok = results.filter((r) => r && r.status === 'ok');
  if (ok.length === 0) return 'No changes applied';

  if (ok.length === 1) {
    const r = ok[0];
    const fields = r.diff.map((d) => d.field);
    if (fields.length > 0) {
      return `Changed ${fields.length} field(s) (${fields.join(', ')}) on screen ${r.action.screenId} in lesson ${r.action.lessonId}`;
    }
    return `Updated screen ${r.action.screenId} in lesson ${r.action.lessonId}`;
  }

  const totalFields = ok.reduce((sum, r) => sum + r.diff.length, 0);
  const lessonIds = new Set(ok.map((r) => r.action.lessonId));
  return `Changed ${totalFields} field(s) across ${ok.length} screen(s) in ${lessonIds.size} lesson(s)`;
}

/** Extracts ONLY the changed screens (plus lesson-level add/delete/reorder entries). */
export function extractScreenChanges(
  results: ActionResult[],
  lessonChanges: LessonChange[],
): ScreenChangeEntry[] {
  const byLesson = new Map(lessonChanges.map((lc) => [lc.lessonId, lc]));
  const entries: ScreenChangeEntry[] = [];
  const seen = new Set<string>();

  for (const r of results) {
    if (r.status !== 'ok') continue;
    const lc = byLesson.get(r.action.lessonId);
    if (!lc) continue;

    // Lesson-level addLesson / deleteLesson / updateLesson / reorderScreens / addScreen / deleteScreen
    if (!lc.before || !lc.after || r.action.action === 'addScreen' || r.action.action === 'deleteScreen' || r.action.action === 'updateLesson' || r.action.action === 'reorderScreens') {
      const key = `lesson::${lc.lessonId}`;
      if (seen.has(key)) continue;
      seen.add(key);
      entries.push({
        kind: 'lesson',
        lessonId: lc.lessonId,
        screenId: r.action.screenId,
        moduleId: lc.moduleId,
        listKind: lc.listKind,
        beforeLesson: lc.before,
        afterLesson: lc.after,
      });
      continue;
    }

    const key = `${r.action.lessonId}::${r.action.screenId}`;
    if (seen.has(key)) continue;
    const before = (lc.before.challenges || []).find((s) => s.id === r.action.screenId);
    const after = (lc.after.challenges || []).find((s) => s.id === r.action.screenId);
    if (before && after) {
      seen.add(key);
      entries.push({
        kind: 'screen',
        lessonId: r.action.lessonId,
        screenId: r.action.screenId,
        before,
        after,
      });
    }
  }
  return entries;
}

const replaceLessonInList = (list: ModuleLike[], nextLesson: LessonLike): ModuleLike[] =>
  list.map((m) =>
    (m.lessons || []).some((l) => l.id === nextLesson.id)
      ? { ...m, lessons: (m.lessons || []).map((l) => (l.id === nextLesson.id ? nextLesson : l)) }
      : m,
  );

const findLessonInLists = (space: ModuleLike[], prac: ModuleLike[], lessonId: string): LessonLike | undefined => {
  for (const list of [space, prac]) {
    for (const m of list) {
      for (const l of m.lessons || []) {
        if (l.id === lessonId) return l;
      }
    }
  }
  return undefined;
};

/**
 * Restores changed screens from a saved ChangeLogRecord ONLY if each screen still equals `after`.
 * Preserves audio fields and all other screen properties from `before`.
 */
export function restoreScreenChanges(
  space: ModuleLike[],
  prac: ModuleLike[],
  entries: ScreenChangeEntry[],
): {
  nextSpace: ModuleLike[];
  nextPrac: ModuleLike[];
  restoredLessonIds: string[];
  conflictLessonIds: string[];
} {
  let nextSpace = space;
  let nextPrac = prac;
  const restoredLessonIds: string[] = [];
  const conflictLessonIds: string[] = [];

  const lessonLevelChanges: LessonChange[] = [];
  const byLesson = new Map<string, ScreenChangeEntry[]>();
  for (const e of entries) {
    if (e.kind === 'lesson' || e.beforeLesson !== undefined || e.afterLesson !== undefined) {
      lessonLevelChanges.push({
        lessonId: e.lessonId,
        moduleId: e.moduleId,
        listKind: e.listKind,
        before: e.beforeLesson ?? null,
        after: e.afterLesson ?? null,
      });
      continue;
    }
    const arr = byLesson.get(e.lessonId) || [];
    arr.push(e);
    byLesson.set(e.lessonId, arr);
  }

  if (lessonLevelChanges.length > 0) {
    const u = undoChanges(nextSpace, nextPrac, lessonLevelChanges);
    nextSpace = u.nextSpace;
    nextPrac = u.nextPrac;
    restoredLessonIds.push(...u.restoredLessonIds);
    conflictLessonIds.push(...u.conflictLessonIds);
  }

  for (const [lessonId, lessonEntries] of byLesson.entries()) {
    const currentLesson = findLessonInLists(nextSpace, nextPrac, lessonId);
    if (!currentLesson) {
      conflictLessonIds.push(lessonId);
      continue;
    }

    const challenges = currentLesson.challenges || [];
    let hasConflict = false;
    const screenMap = new Map<string, ScreenLike>();

    for (const entry of lessonEntries) {
      const currentScreen = challenges.find((s) => s.id === entry.screenId);
      if (!currentScreen || !entry.before || JSON.stringify(currentScreen) !== JSON.stringify(entry.after)) {
        hasConflict = true;
        break;
      }
      screenMap.set(entry.screenId, entry.before);
    }

    if (hasConflict) {
      conflictLessonIds.push(lessonId);
      continue;
    }

    const updatedLesson: LessonLike = {
      ...currentLesson,
      challenges: challenges.map((s) => screenMap.get(s.id) ?? s),
    };

    if (space.some((m) => (m.lessons || []).some((l) => l.id === lessonId))) {
      nextSpace = replaceLessonInList(nextSpace, updatedLesson);
    } else {
      nextPrac = replaceLessonInList(nextPrac, updatedLesson);
    }
    restoredLessonIds.push(lessonId);
  }

  return { nextSpace, nextPrac, restoredLessonIds, conflictLessonIds };
}

export async function saveChangeRecord(params: {
  instruction: string;
  summary: string;
  scope: CopilotScope | null;
  changes: ScreenChangeEntry[];
}): Promise<{ id?: string; error?: string }> {
  if (!supabase || params.changes.length === 0) return {};
  try {
    const { data: userData } = await supabase.auth.getUser();
    const user = userData?.user;
    const { data, error } = await supabase
      .from('copilot_change_log')
      .insert({
        admin_id: user?.id ?? null,
        admin_email: user?.email ?? null,
        instruction: params.instruction,
        summary: params.summary,
        scope: params.scope,
        changes: params.changes,
        status: 'applied',
      })
      .select('id')
      .single();

    if (error) {
      console.warn('[Copilot changeLog] saveChangeRecord failed:', error.message);
      return { error: error.message };
    }
    return { id: data?.id };
  } catch (err: any) {
    console.warn('[Copilot changeLog] saveChangeRecord exception:', err);
    return { error: err?.message || 'Failed to save change log' };
  }
}

export async function listChangeRecords(limit = 50): Promise<{ records: ChangeLogRecord[]; error?: string }> {
  if (!supabase) return { records: [], error: 'Supabase not configured' };
  try {
    const { data, error } = await supabase
      .from('copilot_change_log')
      .select('id, created_at, admin_id, admin_email, instruction, summary, scope, changes, status')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      return { records: [], error: error.message };
    }
    return { records: (data || []) as ChangeLogRecord[] };
  } catch (err: any) {
    return { records: [], error: err?.message || 'Failed to load change history' };
  }
}

export async function markUndone(id: string): Promise<{ error?: string }> {
  if (!supabase) return { error: 'Supabase not configured' };
  try {
    const { error } = await supabase
      .from('copilot_change_log')
      .update({ status: 'undone' })
      .eq('id', id);

    if (error) return { error: error.message };
    return {};
  } catch (err: any) {
    return { error: err?.message || 'Failed to mark change as undone' };
  }
}
