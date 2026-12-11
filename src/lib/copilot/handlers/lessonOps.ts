/**
 * AI Copilot Phase C5: Lesson-level & structural operations:
 *   addScreen, updateLesson, addLesson, reorderScreens, deleteScreen, deleteLesson
 * Pure functions: never mutate inputs; code generates all new IDs.
 */
import type { ActionResult, CopilotAction, CopilotScope, DiffEntry, LessonLike, ModuleLike, ScreenLike } from '../types';
import { isPlainObject, readText, sameValue } from '../shared';
import { checkScope } from '../validate';
import { HANDLERS } from './index';

export const LESSON_OP_ACTIONS = [
  'addScreen',
  'updateLesson',
  'addLesson',
  'reorderScreens',
  'deleteScreen',
  'deleteLesson',
] as const;

export type LessonOpActionName = (typeof LESSON_OP_ACTIONS)[number];

export const isLessonOpAction = (actionName: string): actionName is LessonOpActionName =>
  (LESSON_OP_ACTIONS as readonly string[]).includes(actionName);

const newScreenId = () => `scr_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
const newLessonId = () => `lesson_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

function buildScreenTemplate(type: string): ScreenLike | null {
  const id = newScreenId();
  switch (type) {
    case 'c1_multiple_choice':
      return {
        id,
        type,
        question: 'New question?',
        options: ['Option A', 'Option B', 'Option C', 'Option D'],
        correctAnswer: 'Option A',
        explanation: 'Explanation here.',
        xpValue: 10,
        difficulty: 'easy',
      };
    case 'c9_true_false':
      return {
        id,
        type,
        question: 'True or false statement?',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation: 'Explanation here.',
        xpValue: 10,
        difficulty: 'easy',
      };
    case 'content_screen':
    case 'visual_lesson_screen':
      return {
        id,
        type,
        xpValue: 10,
        question: '',
        difficulty: 'easy',
        continueText: 'Continue',
        contentScreen: {
          heading: 'New Concept',
          contentBody: 'Concept explanation here.',
          sceneType: 'hero',
        },
        visualLessonScreen: {
          heading: 'New Concept',
          contentBody: 'Concept explanation here.',
          sceneType: 'hero',
        },
        explanation: { text: 'Concept explanation here.', audioUrl: '', audioDuration: 0 },
        explanation_concept: 'Concept explanation here.',
        explanation_takeaway: 'Concept explanation here.',
        explanation_speech_script: 'Concept explanation here.',
      };
    case 'c2_fill_in_blank':
    case 'fill_in_blank':
      return {
        id,
        type,
        question: 'AI [BLANK] from data.',
        options: ['learns', 'sleeps', 'jumps', 'flies'],
        correctAnswer: 'learns',
        explanation: 'Explanation here.',
        xpValue: 10,
        difficulty: 'easy',
      };
    case 'c4_concept_matcher':
    case 'match_pairs':
      return {
        id,
        type,
        question: 'Match each concept.',
        pairs: [
          { left: 'Concept A', right: 'Example A' },
          { left: 'Concept B', right: 'Example B' },
        ],
        explanation: 'Explanation here.',
        xpValue: 15,
        difficulty: 'medium',
      };
    case 'c16_eliminate_wrong':
      return {
        id,
        type,
        question: 'Which statement is WRONG?',
        options: ['True A', 'True B', 'False C'],
        correctAnswer: 'False C',
        explanation: 'Explanation here.',
        xpValue: 10,
        difficulty: 'medium',
      };
    case 'c7_sequence_builder':
    case 'c6_timeline_sort':
    case 'sort_sequence':
      return {
        id,
        type,
        question: 'Put the steps in order.',
        steps: ['Step 1', 'Step 2', 'Step 3'],
        correctOrder: type === 'c6_timeline_sort' ? [0, 1, 2] : ['Step 1', 'Step 2', 'Step 3'],
        explanation: 'Explanation here.',
        xpValue: 10,
        difficulty: 'medium',
      };
    case 'c3_sentence_builder':
      return {
        id,
        type,
        question: 'Build the sentence',
        targetSentence: 'AI learns from data',
        chipsCorrect: ['AI', 'learns', 'from', 'data'],
        chipsDistractor: ['pizza'],
        explanation: 'Explanation here.',
        xpValue: 10,
        difficulty: 'easy',
      };
    default:
      return null;
  }
}

const rejectOp = (index: number, action: CopilotAction, errors: string[]): { result: ActionResult; nextModules: ModuleLike[]; changedLessonId?: string } => ({
  result: {
    index,
    action,
    status: 'rejected',
    errors,
    warnings: [],
    diff: [],
    mirrorsWritten: [],
    staleAudioAliases: [],
  },
  nextModules: [],
});

export function applyLessonOp(
  modules: ModuleLike[],
  action: CopilotAction,
  index: number,
  scope: CopilotScope,
): { result: ActionResult; nextModules: ModuleLike[]; changedLessonId?: string } {
  const fields = isPlainObject(action.fields) ? action.fields : {};

  // ---- addLesson (unit-level)
  if (action.action === 'addLesson') {
    const targetUnitId = typeof fields.unitId === 'string' && fields.unitId ? fields.unitId : scope.kind === 'unit' ? scope.unitId : '';
    if (!targetUnitId) {
      return rejectOp(index, action, ['"unitId" is required for addLesson.']);
    }
    if (scope.kind !== 'unit' || scope.unitId !== targetUnitId) {
      return rejectOp(index, action, ['addLesson requires unit scope matching the target unit.']);
    }
    const mIdx = modules.findIndex(m => m.id === targetUnitId);
    if (mIdx < 0) {
      return rejectOp(index, action, [`Unit "${targetUnitId}" was not found.`]);
    }
    const titleRes = readText('title', fields.title, 120);
    if (titleRes.error) {
      return rejectOp(index, action, [titleRes.error]);
    }
    const descRes = 'description' in fields ? readText('description', fields.description, 400, { allowEmpty: true }) : { value: '' };
    if (descRes.error) {
      return rejectOp(index, action, [descRes.error]);
    }
    const xp = typeof fields.xpReward === 'number' && Number.isInteger(fields.xpReward) && fields.xpReward >= 0 && fields.xpReward <= 2000
      ? fields.xpReward
      : 100;
    const diffLevel = typeof fields.difficulty === 'string' && ['Easy', 'Medium', 'Hard'].includes(fields.difficulty)
      ? fields.difficulty
      : 'Easy';

    const mod = modules[mIdx];
    const existingLessons = mod.lessons || [];
    const createdId = newLessonId();
    const newLesson: LessonLike = {
      id: createdId,
      module_id: mod.id,
      title: titleRes.value as string,
      description: descRes.value || '',
      difficulty: diffLevel,
      xpReward: xp,
      xp_reward: xp,
      order_index: existingLessons.length,
      challenges: [],
    };

    const nextMod: ModuleLike = {
      ...mod,
      lessons: [...existingLessons, newLesson],
    };

    // Keep metadata.learningPath in sync if it exists so the lesson is immediately visible on home path
    if (Array.isArray(mod.metadata?.learningPath)) {
      const lp = mod.metadata.learningPath;
      const laneIdx = lp.length % 3;
      const lane = laneIdx === 0 ? 'left' : laneIdx === 1 ? 'center' : 'right';
      nextMod.metadata = {
        ...mod.metadata,
        learningPath: [...lp, { id: createdId, type: 'lesson', lane, sort_order: lp.length }],
      };
    }

    const nextModules = [...modules];
    nextModules[mIdx] = nextMod;
    return {
      nextModules,
      changedLessonId: createdId,
      result: {
        index,
        action: { ...action, lessonId: createdId },
        status: 'ok',
        errors: [],
        warnings: [],
        diff: [{ field: 'lesson (add)', before: null, after: `${newLesson.title} (${createdId})`, sensitive: true }],
        mirrorsWritten: Array.isArray(mod.metadata?.learningPath) ? ['metadata.learningPath'] : [],
        staleAudioAliases: [],
      },
    };
  }

  // ---- Locate lesson for all other ops
  let mIdx = -1;
  let lIdx = -1;
  for (let m = 0; m < modules.length; m++) {
    const lessons = modules[m].lessons || [];
    const found = lessons.findIndex(l => l.id === action.lessonId);
    if (found >= 0) {
      mIdx = m;
      lIdx = found;
      break;
    }
  }
  if (mIdx < 0 || lIdx < 0) {
    return rejectOp(index, action, [`Lesson "${action.lessonId}" was not found.`]);
  }

  const mod = modules[mIdx];
  const lesson = (mod.lessons as LessonLike[])[lIdx];

  // Scope check
  const scopeErr =
    action.action === 'deleteScreen'
      ? checkScope(scope, action, mod)
      : checkScope(
          scope.kind === 'screen' ? { kind: 'lesson', lessonId: scope.lessonId } : scope,
          { lessonId: action.lessonId, screenId: action.screenId },
          mod,
        );
  if (scopeErr) {
    return rejectOp(index, action, [scopeErr]);
  }

  // ---- updateLesson
  if (action.action === 'updateLesson') {
    const allowed = ['title', 'description', 'xpReward', 'difficulty'];
    const unknown = Object.keys(fields).filter(k => !allowed.includes(k));
    if (unknown.length) return rejectOp(index, action, [`Unknown field(s) for updateLesson: ${unknown.join(', ')}`]);
    if (Object.keys(fields).length === 0) return rejectOp(index, action, ['No fields to change.']);

    const diff: DiffEntry[] = [];
    const nextLesson: LessonLike = { ...lesson };

    if ('title' in fields) {
      const r = readText('title', fields.title, 120);
      if (r.error) return rejectOp(index, action, [r.error]);
      if (r.value !== lesson.title) {
        diff.push({ field: 'title', before: lesson.title, after: r.value, sensitive: false });
        nextLesson.title = r.value;
      }
    }
    if ('description' in fields) {
      const r = readText('description', fields.description, 400, { allowEmpty: true });
      if (r.error) return rejectOp(index, action, [r.error]);
      if (r.value !== (lesson.description ?? '')) {
        diff.push({ field: 'description', before: lesson.description, after: r.value, sensitive: false });
        nextLesson.description = r.value;
      }
    }
    if ('xpReward' in fields) {
      const xp = fields.xpReward;
      if (typeof xp !== 'number' || !Number.isInteger(xp) || xp < 0 || xp > 2000) {
        return rejectOp(index, action, ['"xpReward" must be an integer between 0 and 2000.']);
      }
      if (xp !== lesson.xpReward) {
        diff.push({ field: 'xpReward', before: lesson.xpReward, after: xp, sensitive: true });
        nextLesson.xpReward = xp;
        nextLesson.xp_reward = xp;
      }
    }
    if ('difficulty' in fields) {
      const d = fields.difficulty;
      if (typeof d !== 'string' || !['Easy', 'Medium', 'Hard'].includes(d)) {
        return rejectOp(index, action, ['"difficulty" must be Easy, Medium or Hard.']);
      }
      if (d !== lesson.difficulty) {
        diff.push({ field: 'difficulty', before: lesson.difficulty, after: d, sensitive: true });
        nextLesson.difficulty = d;
      }
    }

    const nextLessons = [...(mod.lessons as LessonLike[])];
    nextLessons[lIdx] = nextLesson;
    const nextModules = [...modules];
    nextModules[mIdx] = { ...mod, lessons: nextLessons };
    return {
      nextModules,
      changedLessonId: lesson.id,
      result: {
        index,
        action,
        status: 'ok',
        errors: [],
        warnings: [],
        diff,
        mirrorsWritten: [],
        staleAudioAliases: [],
      },
    };
  }

  // ---- addScreen
  if (action.action === 'addScreen') {
    const screenType = typeof fields.type === 'string' ? fields.type : '';
    const template = buildScreenTemplate(screenType);
    if (!template) {
      return rejectOp(index, action, [`Unsupported screen type "${screenType}" for addScreen.`]);
    }

    const { type: _t, insertIndex, ...restFields } = fields;
    let finalScreen = template;
    if (Object.keys(restFields).length > 0) {
      const handler = HANDLERS.find(h => h.types.includes(screenType));
      if (!handler) {
        return rejectOp(index, action, [`No handler found for type "${screenType}".`]);
      }
      const outcome = handler.plan(template, restFields);
      if (outcome.errors.length || !outcome.next) {
        return rejectOp(index, action, outcome.errors.length ? outcome.errors : ['Invalid fields for new screen.']);
      }
      finalScreen = outcome.next;
    }

    const challenges = [...(lesson.challenges || [])];
    const idx =
      typeof insertIndex === 'number' && Number.isInteger(insertIndex) && insertIndex >= 0 && insertIndex <= challenges.length
        ? insertIndex
        : challenges.length;
    challenges.splice(idx, 0, finalScreen);

    const nextLessons = [...(mod.lessons as LessonLike[])];
    nextLessons[lIdx] = { ...lesson, challenges };
    const nextModules = [...modules];
    nextModules[mIdx] = { ...mod, lessons: nextLessons };
    return {
      nextModules,
      changedLessonId: lesson.id,
      result: {
        index,
        action: { ...action, screenId: finalScreen.id },
        status: 'ok',
        errors: [],
        warnings: [],
        diff: [{ field: 'screen (add)', before: null, after: `${finalScreen.type} (${finalScreen.id})`, sensitive: false }],
        mirrorsWritten: [],
        staleAudioAliases: [],
      },
    };
  }

  // ---- reorderScreens
  if (action.action === 'reorderScreens') {
    const rawIds = fields.screenIds;
    const challenges = lesson.challenges || [];
    const currentIds = challenges.map(c => c.id);
    if (!Array.isArray(rawIds) || rawIds.length !== currentIds.length || !sameValue([...rawIds].sort(), [...currentIds].sort())) {
      return rejectOp(index, action, ['"screenIds" must be an exact permutation of the lesson screen ids.']);
    }
    const byId = new Map(challenges.map(c => [c.id, c]));
    const reordered = (rawIds as string[]).map(id => byId.get(id)!);
    const nextLessons = [...(mod.lessons as LessonLike[])];
    nextLessons[lIdx] = { ...lesson, challenges: reordered };
    const nextModules = [...modules];
    nextModules[mIdx] = { ...mod, lessons: nextLessons };
    return {
      nextModules,
      changedLessonId: lesson.id,
      result: {
        index,
        action,
        status: 'ok',
        errors: [],
        warnings: [],
        diff: [{ field: 'screenOrder', before: currentIds, after: rawIds, sensitive: true }],
        mirrorsWritten: [],
        staleAudioAliases: [],
      },
    };
  }

  // ---- deleteScreen
  if (action.action === 'deleteScreen') {
    const challenges = lesson.challenges || [];
    const sIdx = challenges.findIndex(c => c.id === action.screenId);
    if (sIdx < 0) {
      return rejectOp(index, action, [`Screen "${action.screenId}" was not found in lesson "${action.lessonId}".`]);
    }
    const removed = challenges[sIdx];
    const nextChallenges = challenges.filter((_, i) => i !== sIdx);
    const nextLessons = [...(mod.lessons as LessonLike[])];
    nextLessons[lIdx] = { ...lesson, challenges: nextChallenges };
    const nextModules = [...modules];
    nextModules[mIdx] = { ...mod, lessons: nextLessons };
    return {
      nextModules,
      changedLessonId: lesson.id,
      result: {
        index,
        action,
        status: 'ok',
        errors: [],
        warnings: nextChallenges.length === 0 ? ['This lesson will have 0 screens left.'] : [],
        diff: [{ field: 'screen (delete)', before: `${removed.type} (${removed.id})`, after: null, sensitive: true }],
        mirrorsWritten: [],
        staleAudioAliases: [],
        requiresConfirmation: true,
      },
    };
  }

  // ---- deleteLesson
  if (action.action === 'deleteLesson') {
    const nextLessons = (mod.lessons as LessonLike[]).filter((_, i) => i !== lIdx);
    const nextMod: ModuleLike = { ...mod, lessons: nextLessons };
    if (Array.isArray(mod.metadata?.learningPath)) {
      nextMod.metadata = {
        ...mod.metadata,
        learningPath: mod.metadata.learningPath.filter((n: any) => n?.id !== lesson.id && n?.lessonId !== lesson.id),
      };
    }
    const nextModules = [...modules];
    nextModules[mIdx] = nextMod;
    return {
      nextModules,
      changedLessonId: lesson.id,
      result: {
        index,
        action,
        status: 'ok',
        errors: [],
        warnings: [],
        diff: [{ field: 'lesson (delete)', before: `${lesson.title} (${lesson.id})`, after: null, sensitive: true }],
        mirrorsWritten: Array.isArray(mod.metadata?.learningPath) ? ['metadata.learningPath'] : [],
        staleAudioAliases: [],
        requiresConfirmation: true,
      },
    };
  }

  return rejectOp(index, action, [`Unknown lesson operation "${action.action}".`]);
}
