/**
 * AI Copilot v1 – Wave 3: apply actions to the TWO curriculum lists (learning path + practice arena)
 * and build Undo records. Pure: no React, no saving. The UI saves `nextSpace` / `nextPrac`
 * through saveCurriculumToStorage after the admin clicks Apply / Undo.
 */
import type { ActionResult, CopilotAction, CopilotScope, LessonLike, ModuleLike, RunOptions } from './types';
import { applyActions, validateActions } from './applyActions';
import { isPlainObject } from './shared';

/** What one Apply changed, per lesson. Enough to undo edits, addLesson, and deleteLesson safely. */
export interface LessonChange {
  lessonId: string;
  moduleId?: string;
  listKind?: 'space' | 'prac';
  before: LessonLike | null;
  after: LessonLike | null;
}

export interface ListsRunResult {
  results: ActionResult[];
  nextSpace: ModuleLike[];
  nextPrac: ModuleLike[];
  changes: LessonChange[];
  appliedCount: number;
  rejectedCount: number;
  staleAudioScreens: number;
  atomicAborted: boolean;
}

const hasLesson = (list: ModuleLike[], lessonId: string) =>
  list.some(m => (m.lessons || []).some(l => l.id === lessonId));

const findLessonWithModule = (
  list: ModuleLike[],
  lessonId: string,
): { lesson: LessonLike; moduleId: string } | undefined => {
  for (const m of list) {
    const found = (m.lessons || []).find(l => l.id === lessonId);
    if (found) return { lesson: found, moduleId: m.id };
  }
  return undefined;
};

const run = (
  mode: 'apply' | 'validate',
  space: ModuleLike[],
  prac: ModuleLike[],
  actions: CopilotAction[],
  scope: CopilotScope,
  options: RunOptions,
): ListsRunResult => {
  const fn = mode === 'apply' ? applyActions : validateActions;
  // Route each action to the list that contains its lesson (a lesson id lives in only one list).
  const bySpace: { a: CopilotAction; i: number }[] = [];
  const byPrac: { a: CopilotAction; i: number }[] = [];
  const nowhere: number[] = [];
  actions.forEach((a, i) => {
    if (a.action === 'addLesson') {
      const unitId = isPlainObject(a.fields) && typeof a.fields.unitId === 'string' && a.fields.unitId
        ? a.fields.unitId
        : scope.kind === 'unit'
          ? scope.unitId
          : '';
      if (space.some(m => m.id === unitId)) bySpace.push({ a, i });
      else if (prac.some(m => m.id === unitId)) byPrac.push({ a, i });
      else nowhere.push(i);
      return;
    }
    if (hasLesson(space, a.lessonId)) bySpace.push({ a, i });
    else if (hasLesson(prac, a.lessonId)) byPrac.push({ a, i });
    else nowhere.push(i);
  });

  const results: ActionResult[] = new Array(actions.length);
  nowhere.forEach(i => {
    results[i] = {
      index: i, action: actions[i], status: 'rejected',
      errors: [`Lesson "${actions[i].lessonId}" was not found.`], warnings: [], diff: [], mirrorsWritten: [], staleAudioAliases: [],
    };
  });

  // atomic = all or nothing across BOTH lists
  const dry = options.atomic ? { ...options, atomic: false } : options;
  const part = (list: ModuleLike[], items: { a: CopilotAction; i: number }[]) =>
    items.length ? fn(list, items.map(x => x.a), scope, dry) : null;
  const rs = part(space, bySpace);
  const rp = part(prac, byPrac);
  rs?.results.forEach((r, k) => (results[bySpace[k].i] = { ...r, index: bySpace[k].i }));
  rp?.results.forEach((r, k) => (results[byPrac[k].i] = { ...r, index: byPrac[k].i }));

  const anyRejected = results.some(r => r.status === 'rejected');
  const aborted = !!options.atomic && anyRejected;

  const nextSpace = aborted || !rs ? space : rs.nextModules;
  const nextPrac = aborted || !rp ? prac : rp.nextModules;

  const changedIds = new Set<string>([...(rs?.changedLessonIds || []), ...(rp?.changedLessonIds || [])]);
  const changes: LessonChange[] = [];
  if (!aborted) {
    changedIds.forEach(id => {
      const beforeSpace = findLessonWithModule(space, id);
      const beforePrac = findLessonWithModule(prac, id);
      const afterSpace = findLessonWithModule(nextSpace, id);
      const afterPrac = findLessonWithModule(nextPrac, id);
      const before = beforeSpace?.lesson ?? beforePrac?.lesson ?? null;
      const after = afterSpace?.lesson ?? afterPrac?.lesson ?? null;
      const moduleId = afterSpace?.moduleId ?? afterPrac?.moduleId ?? beforeSpace?.moduleId ?? beforePrac?.moduleId;
      const listKind: 'space' | 'prac' = (afterSpace || beforeSpace) ? 'space' : 'prac';
      if (before || after) {
        changes.push({ lessonId: id, moduleId, listKind, before, after });
      }
    });
  }

  const rejectedCount = results.filter(r => r.status === 'rejected').length;
  return {
    results,
    nextSpace,
    nextPrac,
    changes,
    appliedCount: aborted ? 0 : results.length - rejectedCount,
    rejectedCount,
    staleAudioScreens: aborted ? 0 : (rs?.staleAudioScreens || 0) + (rp?.staleAudioScreens || 0),
    atomicAborted: aborted,
  };
};

/** Dry run for the diff preview. Never changes anything. */
export const validateOnLists = (
  space: ModuleLike[], prac: ModuleLike[], actions: CopilotAction[], scope: CopilotScope, options: RunOptions = {},
) => run('validate', space, prac, actions, scope, options);

/** Same run; save `nextSpace` / `nextPrac` after the admin's click. */
export const applyOnLists = (
  space: ModuleLike[], prac: ModuleLike[], actions: CopilotAction[], scope: CopilotScope, options: RunOptions = {},
) => run('apply', space, prac, actions, scope, options);

const replaceLesson = (list: ModuleLike[], lesson: LessonLike): ModuleLike[] =>
  list.map(m =>
    (m.lessons || []).some(l => l.id === lesson.id)
      ? { ...m, lessons: (m.lessons || []).map(l => (l.id === lesson.id ? lesson : l)) }
      : m,
  );

const removeLessonFromList = (list: ModuleLike[], lessonId: string): ModuleLike[] =>
  list.map(m => {
    if (!(m.lessons || []).some(l => l.id === lessonId)) return m;
    const nextMod: ModuleLike = {
      ...m,
      lessons: (m.lessons || []).filter(l => l.id !== lessonId),
    };
    if (Array.isArray(m.metadata?.learningPath)) {
      nextMod.metadata = {
        ...m.metadata,
        learningPath: m.metadata.learningPath.filter((n: any) => n?.id !== lessonId && n?.lessonId !== lessonId),
      };
    }
    return nextMod;
  });

const restoreLessonToList = (list: ModuleLike[], moduleId: string, lesson: LessonLike): { list: ModuleLike[]; restored: boolean } => {
  const idx = list.findIndex(m => m.id === moduleId);
  if (idx < 0) return { list, restored: false };
  const m = list[idx];
  const existing = m.lessons || [];
  if (existing.some(l => l.id === lesson.id)) return { list, restored: false };
  const nextLessons = [...existing, lesson].sort((a, b) => (a.order_index ?? 9999) - (b.order_index ?? 9999));
  const nextMod: ModuleLike = { ...m, lessons: nextLessons };
  if (Array.isArray(m.metadata?.learningPath)) {
    const lp = m.metadata.learningPath;
    if (!lp.some((n: any) => n?.id === lesson.id || n?.lessonId === lesson.id)) {
      const laneIdx = lp.length % 3;
      const lane = laneIdx === 0 ? 'left' : laneIdx === 1 ? 'center' : 'right';
      nextMod.metadata = {
        ...m.metadata,
        learningPath: [...lp, { id: lesson.id, type: 'lesson', lane, sort_order: lp.length }],
      };
    }
  }
  const out = [...list];
  out[idx] = nextMod;
  return { list: out, restored: true };
};

export interface UndoResult {
  nextSpace: ModuleLike[];
  nextPrac: ModuleLike[];
  restoredLessonIds: string[];
  /** Lessons NOT restored because they were edited again after the Apply (undo would erase that edit). */
  conflictLessonIds: string[];
}

/**
 * Restores only the lessons the Apply touched (including addLesson and deleteLesson),
 * and only if they still look like the version the Apply produced.
 */
export const undoChanges = (space: ModuleLike[], prac: ModuleLike[], changes: LessonChange[]): UndoResult => {
  let nextSpace = space;
  let nextPrac = prac;
  const restoredLessonIds: string[] = [];
  const conflictLessonIds: string[] = [];
  for (const c of changes) {
    const currentInfo = findLessonWithModule(nextSpace, c.lessonId) ?? findLessonWithModule(nextPrac, c.lessonId);
    const current = currentInfo?.lesson;

    // 1. Undo addLesson (before === null, after !== null): remove if untouched
    if (!c.before && c.after) {
      if (!current || JSON.stringify(current) !== JSON.stringify(c.after)) {
        conflictLessonIds.push(c.lessonId);
        continue;
      }
      if (hasLesson(nextSpace, c.lessonId)) nextSpace = removeLessonFromList(nextSpace, c.lessonId);
      else nextPrac = removeLessonFromList(nextPrac, c.lessonId);
      restoredLessonIds.push(c.lessonId);
      continue;
    }

    // 2. Undo deleteLesson (before !== null, after === null): re-insert into parent module
    if (c.before && !c.after) {
      if (current) {
        conflictLessonIds.push(c.lessonId);
        continue;
      }
      const targetModuleId = c.moduleId || c.before.module_id;
      if (!targetModuleId) {
        conflictLessonIds.push(c.lessonId);
        continue;
      }
      if (c.listKind === 'prac' || (!c.listKind && prac.some(m => m.id === targetModuleId))) {
        const res = restoreLessonToList(nextPrac, targetModuleId, c.before);
        if (!res.restored) { conflictLessonIds.push(c.lessonId); continue; }
        nextPrac = res.list;
      } else {
        const res = restoreLessonToList(nextSpace, targetModuleId, c.before);
        if (!res.restored) { conflictLessonIds.push(c.lessonId); continue; }
        nextSpace = res.list;
      }
      restoredLessonIds.push(c.lessonId);
      continue;
    }

    // 3. Standard lesson edit undo (before !== null, after !== null)
    if (!current || !c.before || JSON.stringify(current) !== JSON.stringify(c.after)) {
      conflictLessonIds.push(c.lessonId);
      continue;
    }
    if (hasLesson(nextSpace, c.lessonId)) nextSpace = replaceLesson(nextSpace, c.before);
    else nextPrac = replaceLesson(nextPrac, c.before);
    restoredLessonIds.push(c.lessonId);
  }
  return { nextSpace, nextPrac, restoredLessonIds, conflictLessonIds };
};
