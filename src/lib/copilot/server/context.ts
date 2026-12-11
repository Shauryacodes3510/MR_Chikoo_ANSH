/**
 * AI Copilot v1 – builds the SMALL, CLEAN view of the curriculum that the LLM sees.
 *  - Only the selected scope is included.
 *  - Audio urls/hashes, mirror fields (explanation_*, contentScreen duplicates) never go out.
 *  - MCQ answers are shown as correctOptionIndex (what the AI must return), not correctAnswer.
 */
import type { CopilotScope, ModuleLike, ScreenLike } from '../types';
import { findHandlerByAction, HANDLERS } from '../handlers';
import { getExplanationText, isPlainObject } from '../shared';
import { screenKind, screenTypeLabel, type ScreenKind } from '../screenCatalog';

/** Hard cap on the JSON sent to the LLM (characters). */
export const MAX_CONTEXT_CHARS = 120_000;

export const isEditableType = (type: string): boolean => HANDLERS.some(h => h.types.includes(type));
export const handlerForType = (type: string) => HANDLERS.find(h => h.types.includes(type));

export interface AiScreenView {
  id: string;
  type: string;
  /** Human name of the type, e.g. "Meme screen". Every screen type has one. */
  typeLabel: string;
  /** reading = story/concept screen, question = interactive screen, unknown = type not in the catalog yet. */
  kind: ScreenKind;
  /** false = Ask can read it, but Action/Audit cannot change it in v1. */
  editable: boolean;
  [key: string]: unknown;
}

const pick = (src: Record<string, any> | undefined, keys: string[]): Record<string, unknown> => {
  const out: Record<string, unknown> = {};
  if (!src) return out;
  for (const k of keys) if (src[k] !== undefined && src[k] !== null && src[k] !== '') out[k] = src[k];
  return out;
};


export const MAX_TEXT_STRING = 4000;
const MAX_DEPTH = 6;
/** Keys never shown to the LLM: audio, hashes, ids of voices, duplicated/mirror blobs. */
const HIDDEN_KEY = /(^audioNarrations$|audio|hash|voice|ttsModel|^explanation_(?!marathi)|^contentScreen$|^visualLessonScreen$|^updatedAt$|^durationMs$)/i;

/** Placeholder the AI sees instead of an image/video/file link or an embedded data URI. */
export const MEDIA_PLACEHOLDER = '[media link]';
const MAX_ARRAY_ITEMS = 40;
/** A string that is ONLY a link or embedded media (never normal text that happens to contain a link). */
const isMediaLink = (s: string): boolean => /^(data:|blob:)/i.test(s) || /^https?:\/\/\S+$/i.test(s);

/**
 * Copy of a value without hidden keys, long strings cut, depth limited.
 * Media links become a short placeholder: the AI learns that a screen HAS an image/video,
 * but never sees (or copies) a URL. Arrays longer than the cap say how many items were left out.
 */
export const sanitize = (v: unknown, depth = 0): unknown => {
  if (typeof v === 'string') {
    if (isMediaLink(v)) return MEDIA_PLACEHOLDER;
    return v.length > MAX_TEXT_STRING ? v.slice(0, MAX_TEXT_STRING) + '…' : v;
  }
  if (v === null || typeof v !== 'object') return v;
  if (depth >= MAX_DEPTH) return undefined;
  if (Array.isArray(v)) {
    const kept = v.slice(0, MAX_ARRAY_ITEMS).map(x => sanitize(x, depth + 1));
    return v.length > MAX_ARRAY_ITEMS ? [...kept, `…(${v.length - MAX_ARRAY_ITEMS} more items not shown)`] : kept;
  }
  const out: Record<string, unknown> = {};
  for (const [k, val] of Object.entries(v as Record<string, unknown>)) {
    if (HIDDEN_KEY.test(k)) continue;
    const c = sanitize(val, depth + 1);
    if (c !== undefined && c !== '') out[k] = c;
  }
  return out;
};

/** Text of a value that may be a plain string or an explanation object ({ text, audioUrl, ... }). Never returns the object. */
const asText = (v: unknown): string =>
  typeof v === 'string' ? v : isPlainObject(v) && typeof (v as any).text === 'string' ? ((v as any).text as string) : '';

const QUESTION_KEYS = ['question', 'prompt', 'decisionPrompt', 'situation', 'headline', 'title', 'heading', 'instruction'];
const ANSWER_ARRAY_KEYS = ['options', 'items', 'scenarioOptions', 'outputs', 'cards', 'choices'];
const ANSWER_TEXT_KEYS = ['text', 'label', 'name', 'title', 'value', 'content'];

const firstText = (src: Record<string, any>): string => {
  for (const k of QUESTION_KEYS) {
    const val = src[k];
    if (typeof val === 'string' && val.trim() && !isMediaLink(val.trim())) return val.trim().slice(0, MAX_TEXT_STRING);
  }
  return '';
};

/**
 * Best-effort "what is the question" for types that keep it inside a nested object
 * (mythBuster, promptBattle, ...). Looks at the top level, then one level down. Never guesses beyond that.
 */
const deriveQuestion = (screen: Record<string, any>): string => {
  const top = firstText(screen);
  if (top) return top;
  for (const val of Object.values(screen)) {
    if (isPlainObject(val)) {
      const nested = firstText(val as Record<string, any>);
      if (nested) return nested;
    }
  }
  return '';
};

/** Texts of options that are marked `isCorrect: true` (a common shape for object options). */
const deriveCorrectTexts = (screen: Record<string, any>): string[] => {
  const out: string[] = [];
  const scan = (arr: unknown) => {
    if (!Array.isArray(arr)) return;
    for (const el of arr) {
      if (!isPlainObject(el) || (el as any).isCorrect !== true) continue;
      for (const k of ANSWER_TEXT_KEYS) {
        const t = (el as any)[k];
        if (typeof t === 'string' && t.trim() && !isMediaLink(t.trim())) {
          out.push(t.trim());
          break;
        }
      }
    }
  };
  for (const k of ANSWER_ARRAY_KEYS) scan(screen[k]);
  for (const val of Object.values(screen)) {
    if (isPlainObject(val)) for (const k of ANSWER_ARRAY_KEYS) scan((val as any)[k]);
  }
  return out.slice(0, 20);
};

export const toAiScreenView = (screen: ScreenLike): AiScreenView => {
  const editable = isEditableType(screen.type);
  const base = {
    id: screen.id,
    type: screen.type,
    typeLabel: screenTypeLabel(screen.type),
    kind: screenKind(screen.type),
    editable,
  };
  if (screen.type === 'c1_multiple_choice' || screen.type === 'c9_true_false') {
    const options: unknown = screen.options;
    const idx = Array.isArray(options) && typeof screen.correctAnswer === 'string' ? options.indexOf(screen.correctAnswer) : -1;
    return {
      ...base,
      ...pick(screen, ['question', 'options', 'mascotMessage', 'xpValue', 'difficulty']),
      correctOptionIndex: idx >= 0 ? idx : null,
      // Only when the answer could not be matched to an option, so the AI can still see it.
      ...(idx < 0 && screen.correctAnswer !== undefined ? { rawCorrectAnswer: sanitize(screen.correctAnswer) } : {}),
      explanation: getExplanationText(screen),
    };
  }
  if (screen.type === 'content_screen' || screen.type === 'visual_lesson_screen') {
    const cs = isPlainObject(screen.contentScreen) ? screen.contentScreen : {};
    const vs = isPlainObject(screen.visualLessonScreen) ? screen.visualLessonScreen : {};
    const merged: Record<string, any> = { ...screen, ...vs, ...cs };
    const heading = merged.heading || screen.question || screen.title || '';
    const contentBody = merged.contentBody || asText(merged.explanation) || getExplanationText(screen);
    const subheading = merged.subheading || '';
    const badge = merged.badge || '';
    const quote = merged.quote || '';
    const bottomMessage = merged.bottomMessage || '';
    const mascotMessage = merged.mascotMessage || screen.mascotMessage || '';
    return {
      ...base,
      heading,
      contentBody,
      ...(subheading ? { subheading } : {}),
      ...(badge ? { badge } : {}),
      ...(quote ? { quote } : {}),
      ...(bottomMessage ? { bottomMessage } : {}),
      ...(mascotMessage ? { mascotMessage } : {}),
    };
  }
  if (screen.type === 'comic_story') {
    const story = (isPlainObject(screen.comicStory) ? screen.comicStory : screen) as Record<string, any>;
    return {
      ...base,
      title: story.title || screen.question || '',
      panels: (sanitize(story.panels) as any[]) || [],
      takeaway: story.takeaway || getExplanationText(screen),
    };
  }
  if (screen.type === 'visual_analogy') {
    const va = (isPlainObject(screen.visualAnalogy) ? screen.visualAnalogy : screen) as Record<string, any>;
    return {
      ...base,
      title: va.analogyTitle || screen.question || '',
      conceptLeft: va.conceptLeft || '',
      conceptRight: va.conceptRight || '',
      explanationLeft: va.explanationLeft || '',
      explanationRight: va.explanationRight || '',
      mainExplanation: va.mainExplanation || getExplanationText(screen),
    };
  }
  if (screen.type === 'student_story') {
    const ss = (isPlainObject(screen.studentStory) ? screen.studentStory : screen) as Record<string, any>;
    return {
      ...base,
      studentName: ss.studentName || '',
      scenario: ss.scenario || screen.question || '',
      outcome: ss.outcome || '',
      quote: ss.quote || getExplanationText(screen),
    };
  }
  if (screen.type === 'image_explainer') {
    const ie = (isPlainObject(screen.imageExplainer) ? screen.imageExplainer : screen) as Record<string, any>;
    return {
      ...base,
      title: ie.title || screen.question || '',
      text: ie.text || getExplanationText(screen),
      caption: ie.caption || '',
    };
  }
  if (screen.type === 'fun_fact') {
    const ff = (isPlainObject(screen.funFact) ? screen.funFact : screen) as Record<string, any>;
    return {
      ...base,
      headline: ff.headline || screen.question || '',
      text: ff.text || getExplanationText(screen),
      triviaSource: ff.triviaSource || '',
    };
  }
  if (screen.type === 'meme_screen') {
    const ms = (isPlainObject(screen.memeScreen) ? screen.memeScreen : screen) as Record<string, any>;
    return {
      ...base,
      title: ms.title || screen.question || '',
      explanation: asText(ms.explanation) || getExplanationText(screen),
    };
  }
  if (screen.type === 'before_after_story') {
    const bas = (isPlainObject(screen.beforeAfterStory) ? screen.beforeAfterStory : screen) as Record<string, any>;
    return {
      ...base,
      situation: bas.situation || screen.question || '',
      beforeTitle: bas.beforeTitle || '',
      beforeText: bas.beforeText || '',
      afterTitle: bas.afterTitle || '',
      afterText: bas.afterText || '',
      takeaway: bas.takeaway || getExplanationText(screen),
    };
  }
  if (screen.type === 'ai_around_you') {
    const aay = (isPlainObject(screen.aiAroundYou) ? screen.aiAroundYou : screen) as Record<string, any>;
    return {
      ...base,
      title: aay.title || screen.question || '',
      examples: (sanitize(aay.examples) as any[]) || [],
    };
  }
  if (screen.type === 'fill_in_blank' || screen.type === 'tap_right_answer' || screen.type === 'c2_fill_in_blank' || screen.type === 'c16_eliminate_wrong') {
    const options: unknown = screen.options;
    const isObjOpts = Array.isArray(options) && options.some(o => isPlainObject(o) && typeof o.text === 'string');
    const optionTexts = isObjOpts
      ? (options as any[]).map(o => String(o?.text ?? ''))
      : Array.isArray(options) ? options : [];
    const idx = isObjOpts
      ? (options as any[]).findIndex(o => o?.isCorrect === true)
      : (Array.isArray(options) && typeof screen.correctAnswer === 'string' ? options.indexOf(screen.correctAnswer) : -1);
    return {
      ...base,
      question: screen.question || (screen as any).sentence || '',
      options: optionTexts,
      correctOptionIndex: idx >= 0 ? idx : null,
      ...(idx < 0 && screen.correctAnswer !== undefined ? { correctAnswer: screen.correctAnswer } : {}),
      explanation: getExplanationText(screen),
    };
  }
  if (screen.type === 'c3_sentence_builder') {
    return {
      ...base,
      question: screen.question || '',
      targetSentence: screen.targetSentence || '',
      chipsCorrect: (sanitize(screen.chipsCorrect) as any[]) || [],
      chipsDistractor: (sanitize(screen.chipsDistractor) as any[]) || [],
      explanation: getExplanationText(screen),
    };
  }
  if (screen.type === 'match_pairs' || screen.type === 'c4_concept_matcher') {
    const rawPairs = screen.pairs || (screen as any).matchingPairs || (screen as any).conceptPairs || (screen as any).options || (screen as any).items;
    return {
      ...base,
      question: screen.question || '',
      pairs: (sanitize(rawPairs) as any[]) || [],
      explanation: getExplanationText(screen),
    };
  }
  if (screen.type === 'sort_sequence' || screen.type === 'c6_timeline_sort' || screen.type === 'c7_sequence_builder') {
    return {
      ...base,
      question: screen.question || '',
      steps: (sanitize(screen.steps || screen.items) as any[]) || [],
      correctOrder: screen.correctOrder || [],
      explanation: getExplanationText(screen),
    };
  }
  // All other challenge types:
  // AI gets the real data (dialogues, scenes, panels, options, answers, pairs...),
  // minus audio/hash/mirror fields.
  const { id: _id, type: _type, ...rest } = screen;
  const clean = sanitize(rest) as Record<string, unknown>;
  const extras: Record<string, unknown> = {};
  if (typeof clean.question !== 'string' || !clean.question) {
    const q = deriveQuestion(rest);
    if (q) extras.question = q;
  }
  const correct = deriveCorrectTexts(rest);
  if (correct.length) extras.correctOptionTexts = correct;
  return { ...base, ...clean, ...extras };
};

export interface AiScopeView {
  units: { id: string; title?: string; lessons: { id: string; title?: string; screens: AiScreenView[] }[] }[];
}

/** Returns only the modules/lessons/screens inside the scope, or an error. */
export const resolveScope = (
  modules: ModuleLike[],
  scope: CopilotScope,
): { modules: ModuleLike[]; error?: undefined } | { modules?: undefined; error: string } => {
  const out: ModuleLike[] = [];
  for (const m of modules) {
    if (scope.kind === 'unit' && m.id !== scope.unitId) continue;
    const lessons = (m.lessons || []).filter(l => {
      if (scope.kind === 'unit') return true;
      return l.id === scope.lessonId;
    });
    if (!lessons.length) continue;
    const scoped = lessons.map(l =>
      scope.kind === 'screen'
        ? { ...l, challenges: (l.challenges || []).filter(c => c.id === scope.screenId) }
        : l,
    );
    const nonEmpty = scoped.filter(l => (l.challenges || []).length > 0 || scope.kind !== 'screen');
    if (nonEmpty.length) out.push({ ...m, lessons: nonEmpty });
  }
  if (!out.length) return { error: 'Selected scope was not found in the data sent.' };
  return { modules: out };
};

export const buildScopeView = (scoped: ModuleLike[]): AiScopeView => ({
  units: scoped.map(m => ({
    id: m.id,
    title: m.title ?? m.name,
    lessons: (m.lessons || []).map(l => ({
      id: l.id,
      title: l.title,
      screens: (l.challenges || []).map(toAiScreenView),
    })),
  })),
});

export const serializeView = (view: AiScopeView): { json: string } | { error: string } => {
  const json = JSON.stringify(view);
  if (json.length > MAX_CONTEXT_CHARS) {
    return { error: 'Selection is too large for the AI. Select a single lesson or screen.' };
  }
  return { json };
};

/**
 * Splits a scoped module list into chunks of whole lessons (or screens if a single lesson exceeds maxChars)
 * so each serialized AiScopeView fits within maxChars.
 */
export const chunkScopeView = (scoped: ModuleLike[], maxChars = MAX_CONTEXT_CHARS): AiScopeView[] => {
  const chunks: AiScopeView[] = [];
  let currentUnits: AiScopeView['units'] = [];

  const pushCurrent = () => {
    if (currentUnits.length > 0) {
      chunks.push({ units: currentUnits });
      currentUnits = [];
    }
  };

  const appendLesson = (unitId: string, unitTitle: string | undefined, lessonView: AiScopeView['units'][0]['lessons'][0]) => {
    const candidateUnits = [...currentUnits];
    const existingUnitIdx = candidateUnits.findIndex(u => u.id === unitId);
    if (existingUnitIdx >= 0) {
      candidateUnits[existingUnitIdx] = {
        ...candidateUnits[existingUnitIdx],
        lessons: [...candidateUnits[existingUnitIdx].lessons, lessonView],
      };
    } else {
      candidateUnits.push({ id: unitId, title: unitTitle, lessons: [lessonView] });
    }
    const serialized = JSON.stringify({ units: candidateUnits });
    if (serialized.length <= maxChars) {
      currentUnits = candidateUnits;
      return true;
    }
    return false;
  };

  for (const m of scoped) {
    const unitTitle = m.title ?? m.name;
    for (const l of m.lessons || []) {
      const lessonView = {
        id: l.id,
        title: l.title,
        screens: (l.challenges || []).map(toAiScreenView),
      };

      if (appendLesson(m.id, unitTitle, lessonView)) continue;

      // Current chunk is full; flush it and try putting this whole lesson in a fresh chunk
      pushCurrent();
      if (appendLesson(m.id, unitTitle, lessonView)) continue;

      // Single lesson alone exceeds maxChars: split by screens
      let screenSlice: AiScreenView[] = [];
      for (const s of lessonView.screens) {
        const nextSlice = [...screenSlice, s];
        const candidate: AiScopeView = {
          units: [{ id: m.id, title: unitTitle, lessons: [{ id: l.id, title: l.title, screens: nextSlice }] }],
        };
        if (JSON.stringify(candidate).length <= maxChars) {
          screenSlice = nextSlice;
        } else {
          if (screenSlice.length > 0) {
            chunks.push({
              units: [{ id: m.id, title: unitTitle, lessons: [{ id: l.id, title: l.title, screens: screenSlice }] }],
            });
          }
          screenSlice = [s];
        }
      }
      if (screenSlice.length > 0) {
        chunks.push({
          units: [{ id: m.id, title: unitTitle, lessons: [{ id: l.id, title: l.title, screens: screenSlice }] }],
        });
      }
    }
  }

  pushCurrent();
  return chunks;
};

/** All screens in scope for the audit batches. Audits all content, story, visual, and challenge screens. */
export const listAuditableScreens = (scoped: ModuleLike[]) => {
  const items: { lessonId: string; screen: ScreenLike }[] = [];
  let skipped = 0;
  for (const m of scoped)
    for (const l of m.lessons || [])
      for (const c of l.challenges || []) {
        if (c && c.id && c.type) items.push({ lessonId: l.id, screen: c });
        else skipped++;
      }
  return { items, skipped };
};
export const listEditableScreens = listAuditableScreens;

export { findHandlerByAction };
