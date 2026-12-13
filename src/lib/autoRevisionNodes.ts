/**
 * Automatic revision nodes for the learning path (Phase 6).
 *
 * - A Challenge Pack after lessons 2, 6, 10, ... : revises the 2 lessons just before it.
 * - A Treasure Chest after lessons 4, 8, 12, ... (instead of a pack at that spot): revises
 *   EVERYTHING studied in the unit so far.
 *   Path: L1 L2 [Pack] L3 L4 [Chest] L5 L6 [Pack] L7 L8 [Chest] ...
 *
 * Packs are built on the client from the question screens of the lessons they cover, so
 * nobody has to author them. Everything here is pure (no React, no network) except
 * `loadAutoRevisionLesson`, which takes the lesson fetcher as an argument.
 *
 * Completion uses the existing id-prefix convention: node ids start with `challenge_` /
 * `treasure_`, so they're stored in `completed_lessons` like the older adventure nodes and are
 * already excluded from the "lessons completed" counts and badges.
 */
import type { Challenge, Lesson, Module } from './curriculumTypes';

export type AutoRevisionType = 'challenge' | 'treasure';

export interface AutoLessonPathItem {
  kind: 'lesson';
  lesson: Lesson;
  /** Index of this lesson among the unit's sorted lessons (revision nodes not counted). */
  lessonIdx: number;
}

export interface AutoRevisionPathItem {
  kind: AutoRevisionType;
  /** Stable node id, e.g. `challenge_auto_<moduleId>_2` / `treasure_auto_<moduleId>_1`. */
  id: string;
  moduleId: string;
  /** 1-based number of this pack / chest inside the unit. */
  n: number;
  /** Lesson ids whose questions feed this node. */
  coveredLessonIds: string[];
  /** Ids that must all be completed before the node unlocks. */
  requiredIds: string[];
  title: string;
}

export type AutoPathItem = AutoLessonPathItem | AutoRevisionPathItem;

export type AutoNodeState = 'locked' | 'unlocked' | 'done';

export const CHALLENGE_PACK_EVERY = 2;
export const TREASURE_CHEST_EVERY = 4;
export const CHALLENGE_PACK_QUESTION_COUNT = 5;
export const TREASURE_QUESTION_COUNT = 8;
export const CHALLENGE_PACK_REWARD = 40;
export const TREASURE_QUIZ_REWARD = 60;
/** Extra cookies found inside the chest once the treasure round is cleared. */
export const TREASURE_CHEST_BONUS_COOKIES = 50;

const AUTO_ID_RE = /^(challenge|treasure)_auto_(.+)_(\d+)$/;

export function makeAutoNodeId(type: AutoRevisionType, moduleId: string, n: number): string {
  return `${type}_auto_${moduleId}_${n}`;
}

export function isAutoRevisionNodeId(id: string | null | undefined): boolean {
  return typeof id === 'string' && AUTO_ID_RE.test(id.trim());
}

export function parseAutoRevisionNodeId(
  id: string | null | undefined
): { type: AutoRevisionType; moduleId: string; n: number } | null {
  if (typeof id !== 'string') return null;
  const m = AUTO_ID_RE.exec(id.trim());
  if (!m) return null;
  return { type: m[1] as AutoRevisionType, moduleId: m[2], n: parseInt(m[3], 10) };
}

/** Same order the home path uses (order_index, then natural id order). */
export function sortModuleLessons(lessons: ReadonlyArray<Lesson> | null | undefined): Lesson[] {
  return [...(lessons || [])].filter(Boolean).sort((a, b) => {
    if (a.order_index !== undefined && b.order_index !== undefined && a.order_index !== b.order_index) {
      return a.order_index - b.order_index;
    }
    return (a.id || '').localeCompare(b.id || '', undefined, { numeric: true });
  });
}

/** A node in `module.lessons` that is an admin-configured adventure node, not a real lesson. */
export function isConfiguredAdventureNode(lesson: Lesson | null | undefined): boolean {
  if (!lesson) return false;
  const id = String(lesson.id || '').toLowerCase();
  return Boolean(
    lesson.isChallenge ||
    lesson.isChest ||
    id.startsWith('challenge_') ||
    id.startsWith('treasure_') ||
    id.startsWith('guardian_')
  );
}

/**
 * True when the unit's path already shows challenge / treasure nodes (built from the Learning
 * Path Builder's blocks or lesson flags). Auto insertion is skipped for those units so nothing
 * is doubled. Only the nodes that are actually on the path (`module.lessons`) count: a builder
 * block that never reaches the path would otherwise leave the unit with no revision at all.
 */
export function moduleHasConfiguredRevisionNodes(module: Module | null | undefined): boolean {
  if (!module) return false;
  return (module.lessons || []).some(isConfiguredAdventureNode);
}

/**
 * Builds the ordered path for one unit: its lessons interleaved with auto Challenge Pack and
 * Treasure Chest nodes. Units that already have configured nodes get their lessons only.
 */
export function buildAutoPathNodes(module: Module): AutoPathItem[] {
  const sorted = sortModuleLessons(module?.lessons);
  const items: AutoPathItem[] = sorted.map((lesson, lessonIdx) => ({ kind: 'lesson', lesson, lessonIdx }));
  if (!module || !module.id || moduleHasConfiguredRevisionNodes(module)) return items;

  const out: AutoPathItem[] = [];
  sorted.forEach((lesson, idx) => {
    out.push(items[idx]);
    const count = idx + 1;
    if (count % TREASURE_CHEST_EVERY === 0) {
      // Chest replaces the pack at this spot and revises the whole unit so far.
      const n = count / TREASURE_CHEST_EVERY;
      const covered = sorted.slice(0, count).map(l => l.id);
      const packBefore = makeAutoNodeId('challenge', module.id, (count - CHALLENGE_PACK_EVERY) / CHALLENGE_PACK_EVERY);
      out.push({
        kind: 'treasure',
        id: makeAutoNodeId('treasure', module.id, n),
        moduleId: module.id,
        n,
        coveredLessonIds: covered,
        requiredIds: [...sorted.slice(count - TREASURE_CHEST_EVERY, count).map(l => l.id), packBefore],
        title: 'Treasure Chest',
      });
    } else if (count % CHALLENGE_PACK_EVERY === 0) {
      // n keeps the old numbering (count / 2) so packs a kid already cleared stay cleared.
      const n = count / CHALLENGE_PACK_EVERY;
      const covered = sorted.slice(count - CHALLENGE_PACK_EVERY, count).map(l => l.id);
      out.push({
        kind: 'challenge',
        id: makeAutoNodeId('challenge', module.id, n),
        moduleId: module.id,
        n,
        coveredLessonIds: covered,
        requiredIds: [...covered],
        title: 'Challenge Pack',
      });
    }
  });
  return out;
}

export function getAutoNodeState(
  node: Pick<AutoRevisionPathItem, 'id' | 'requiredIds'>,
  completedIds: ReadonlyArray<string> | ReadonlySet<string>
): AutoNodeState {
  const done = completedIds instanceof Set ? completedIds : new Set(completedIds as ReadonlyArray<string>);
  if (done.has(node.id)) return 'done';
  return node.requiredIds.every(id => done.has(id)) ? 'unlocked' : 'locked';
}

/** Finds the auto node for an id, using the same generation as the path. */
export function findAutoRevisionNode(
  modules: ReadonlyArray<Module>,
  nodeId: string
): { node: AutoRevisionPathItem; module: Module } | null {
  const parsed = parseAutoRevisionNodeId(nodeId);
  if (!parsed) return null;
  const module = (modules || []).find(m => m && m.id === parsed.moduleId);
  if (!module) return null;
  const node = buildAutoPathNodes(module).find(
    (it): it is AutoRevisionPathItem => it.kind !== 'lesson' && it.id === nodeId.trim()
  );
  return node ? { node, module } : null;
}

// ---------------------------------------------------------------------------
// Question selection
// ---------------------------------------------------------------------------

/** Screen types that are self-contained questions with a right answer. */
export const PACK_QUESTION_TYPES = new Set<string>([
  'mcq',
  'c1_multiple_choice',
  'tap_right_answer',
  'image_quiz',
  'true_false',
  'c9_true_false',
  'fill_blank',
  'fill_in_blank',
  'c2_fill_in_blank',
  'c16_eliminate_wrong',
  'c16_wrong_eliminator',
  'sentence_builder',
  'c3_sentence_builder',
  'c7_sentence_builder',
  'matching',
  'match_pairs',
  'c4_concept_matcher',
]);

/** Types that ask a bit more of the kid; the Treasure round prefers these. */
const HARDER_TYPES = new Set<string>([
  'c2_fill_in_blank',
  'fill_blank',
  'fill_in_blank',
  'c16_eliminate_wrong',
  'c16_wrong_eliminator',
  'sentence_builder',
  'c3_sentence_builder',
  'c7_sentence_builder',
  'matching',
  'match_pairs',
  'c4_concept_matcher',
]);

const TRUE_FALSE_TYPES = new Set<string>(['true_false', 'c9_true_false']);
const MULTI_CHOICE_TYPES = new Set<string>(['mcq', 'c1_multiple_choice', 'tap_right_answer', 'image_quiz', 'c2_fill_in_blank', 'fill_blank', 'fill_in_blank']);

function typeOf(c: Challenge | null | undefined): string {
  return String(c?.type || '').toLowerCase().trim();
}

function hasText(v: unknown): boolean {
  return typeof v === 'string' && v.trim().length > 0;
}

/** True for a question screen that can be reused in a revision pack (story/video/content skipped). */
export function isPackQuestion(c: Challenge | null | undefined): boolean {
  if (!c || typeof c !== 'object') return false;
  const t = typeOf(c);
  if (!PACK_QUESTION_TYPES.has(t)) return false;
  if ((c as any).contentScreen || (c as any).visualLessonScreen || (c as any).storyData || (c as any).storyVideo) return false;
  if (!hasText(c.question)) return false;
  if (TRUE_FALSE_TYPES.has(t)) {
    return c.correctAnswer !== undefined && c.correctAnswer !== null && String(c.correctAnswer).trim() !== '';
  }
  if (t === 'c4_concept_matcher' || t === 'matching' || t === 'match_pairs') {
    return Array.isArray(c.pairs) && c.pairs.length >= 2;
  }
  if (t.includes('sentence_builder')) {
    return Array.isArray(c.chipsCorrect) && c.chipsCorrect.length > 0;
  }
  if (!Array.isArray(c.options) || c.options.length < 2) return false;
  if (t === 'c16_eliminate_wrong' || t === 'c16_wrong_eliminator') return true;
  return c.correctAnswer !== undefined && c.correctAnswer !== null;
}

/** Small deterministic PRNG (mulberry32) seeded from a string hash. */
export function seededRandom(seed: string): () => number {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seededShuffle<T>(arr: ReadonlyArray<T>, rand: () => number): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const POSITIONAL_OPTION_RE = /\b(all|none|both)\s+of\s+(the\s+)?(above|these)\b|^\s*(both|all of them|none)\s*$/i;

function optionText(o: any): string {
  if (typeof o === 'string') return o;
  if (o && typeof o === 'object') return String(o.text ?? o.label ?? o.value ?? '');
  return String(o ?? '');
}

/**
 * Returns a copy of the question with its answer options shuffled, keeping the right answer
 * right. True/false, matching and sentence-builder screens are left as they are (their
 * components arrange their own pieces). Options like "All of the above" are not shuffled.
 */
export function shuffleQuestionOptions(c: Challenge, rand: () => number): Challenge {
  const t = typeOf(c);
  if (!MULTI_CHOICE_TYPES.has(t) && t !== 'c16_eliminate_wrong' && t !== 'c16_wrong_eliminator') return { ...c };
  if (!Array.isArray(c.options) || c.options.length < 2) return { ...c };
  if (c.options.some((o: any) => POSITIONAL_OPTION_RE.test(optionText(o)))) return { ...c };

  const indexed = c.options.map((o: any, i: number) => ({ o, i }));
  const shuffled = seededShuffle(indexed, rand);
  const next: Challenge = { ...c, options: shuffled.map(x => x.o) };

  const ca = c.correctAnswer;
  const isIndexAnswer = typeof ca === 'number' && Number.isInteger(ca) && ca >= 0 && ca < c.options.length;
  if (isIndexAnswer) {
    next.correctAnswer = shuffled.findIndex(x => x.i === ca);
  } else if (typeof ca === 'string' && /^\d+$/.test(ca.trim())) {
    // A numeric-string answer that isn't itself one of the options is an index too.
    const idx = parseInt(ca.trim(), 10);
    const isAnOption = c.options.some((o: any) => optionText(o).trim() === ca.trim());
    if (!isAnOption && idx >= 0 && idx < c.options.length) {
      next.correctAnswer = String(shuffled.findIndex(x => x.i === idx));
    }
  }
  return next;
}

function difficultyScore(c: Challenge): number {
  const t = typeOf(c);
  let s = 0;
  if (HARDER_TYPES.has(t)) s += 2;
  if (TRUE_FALSE_TYPES.has(t)) s -= 2;
  const d = String(c.difficulty || '').toLowerCase();
  if (d === 'hard') s += 2;
  else if (d === 'medium') s += 1;
  return s;
}

export interface BuildPackOptions {
  /** Seed for the deterministic pick and shuffle (use the node id). */
  seed: string;
  /** Prefer harder question types (Treasure round). */
  harder?: boolean;
  /** Prefix for the copied screen ids so they never clash with the lesson's own ids. */
  idPrefix?: string;
}

/**
 * Picks `count` question screens from the given lessons, spread evenly across them,
 * then shuffles the questions and their options. Deterministic for a given seed.
 */
export function buildPackQuestions(
  lessons: ReadonlyArray<Pick<Lesson, 'id' | 'challenges'>>,
  count: number,
  opts: BuildPackOptions
): Challenge[] {
  const rand = seededRandom(opts.seed);
  const seenText = new Set<string>();

  const pools = (lessons || []).map(lesson => {
    const eligible = (lesson?.challenges || []).filter(c => {
      if (!isPackQuestion(c)) return false;
      const key = `${typeOf(c)}::${String(c.question).trim().toLowerCase()}`;
      if (seenText.has(key)) return false;
      seenText.add(key);
      return true;
    });
    let pool = seededShuffle(eligible, rand);
    if (opts.harder) {
      // Stable sort keeps the shuffled order inside each difficulty tier.
      pool = pool
        .map((c, i) => ({ c, i, s: difficultyScore(c) }))
        .sort((a, b) => (b.s - a.s) || (a.i - b.i))
        .map(x => x.c);
    }
    return { lessonId: lesson?.id || '', pool };
  }).filter(p => p.pool.length > 0);

  const picked: Challenge[] = [];
  const order = seededShuffle(pools, rand);
  let round = 0;
  while (picked.length < count) {
    let tookAny = false;
    for (const p of order) {
      if (picked.length >= count) break;
      const c = p.pool[round];
      if (c) {
        picked.push(c);
        tookAny = true;
      }
    }
    if (!tookAny) break;
    round++;
  }

  const prefix = opts.idPrefix || opts.seed;
  return seededShuffle(picked, rand).map((c, i) => {
    const copy = shuffleQuestionOptions(c, rand);
    copy.id = `${prefix}__q${i + 1}__${c.id || 'screen'}`;
    return copy;
  });
}

/** Builds the playable synthetic lesson for an auto node from the covered lessons' content. */
export function buildAutoRevisionLesson(
  node: AutoRevisionPathItem,
  lessonsWithContent: ReadonlyArray<Pick<Lesson, 'id' | 'challenges'>>,
  opts: { salt?: string; unitTitle?: string } = {}
): Lesson {
  const isTreasure = node.kind === 'treasure';
  const seed = opts.salt ? `${node.id}::${opts.salt}` : node.id;
  const challenges = buildPackQuestions(
    lessonsWithContent,
    isTreasure ? TREASURE_QUESTION_COUNT : CHALLENGE_PACK_QUESTION_COUNT,
    { seed, harder: isTreasure, idPrefix: node.id }
  );
  const unit = opts.unitTitle ? ` from ${opts.unitTitle}` : '';
  return {
    id: node.id,
    moduleId: node.moduleId,
    title: isTreasure ? 'Treasure Chest Round' : 'Challenge Pack',
    description: isTreasure
      ? `Everything you've learned${unit} so far, in one round. Clear it to crack open the chest!`
      : `Quick revision of your last ${node.coveredLessonIds.length} lessons${unit}. Get 60% right to clear it!`,
    difficulty: isTreasure ? 'Hard' : 'Medium',
    xpReward: isTreasure ? TREASURE_QUIZ_REWARD : CHALLENGE_PACK_REWARD,
    isChallenge: true,
    isLight: false,
    category: 'auto_revision',
    challenges,
  };
}

/**
 * Loads the covered lessons' content with `fetchLesson` (lessons on the path are usually
 * "light" and have no screens yet) and returns the synthetic lesson, or null when the id
 * isn't an auto node or no question screens could be found.
 */
export async function loadAutoRevisionLesson(
  modules: ReadonlyArray<Module>,
  nodeId: string,
  fetchLesson: (lessonId: string) => Promise<Lesson | null | undefined>,
  opts: { salt?: string } = {}
): Promise<Lesson | null> {
  const found = findAutoRevisionNode(modules, nodeId);
  if (!found) return null;
  const { node, module } = found;
  const byId = new Map((module.lessons || []).map(l => [l.id, l] as const));
  const lessons = await Promise.all(node.coveredLessonIds.map(async id => {
    const inMemory = byId.get(id);
    if (inMemory && !inMemory.isLight && Array.isArray(inMemory.challenges) && inMemory.challenges.length > 0) {
      return inMemory;
    }
    try {
      return (await fetchLesson(id)) || inMemory || null;
    } catch {
      return inMemory || null;
    }
  }));
  const lesson = buildAutoRevisionLesson(
    node,
    lessons.filter((l): l is Lesson => Boolean(l)),
    { salt: opts.salt, unitTitle: module.title }
  );
  return lesson.challenges.length > 0 ? lesson : null;
}
