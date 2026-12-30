import { useCallback, useSyncExternalStore } from 'react';
import type { BossProject } from './boss';
import { STARTER_DIARY, type DiaryNote } from './diary';
import { FULL_PROTECTION, type Protection } from './limits';
import { ALL_CHUNKS, ALL_DOCS, type ChunkId, type DocId } from './library';
import type { ModelId } from './models';
import { DEFAULT_PERSONA, type Lang, type Persona } from './persona';
import { STARTER_EXAMPLES, train, type TrainedModel } from './predictor';
import { REPLIES } from './api';
import { GOOD_CARD, type OutputSettings, type QuizCard } from './settings';

/**
 * One learner's evolving assistant for World 2 Unit 2, kept on this device.
 * Never put a key (not even the demo one) in here: only the `key` flag.
 */
export interface BrainState {
  v: 1;
  /** 2.1 */ model: ModelId | null;
  /** 2.2 */ predictor: { examples: string[]; trained: TrainedModel | null } | null;
  /** 2.3 */ key: 'none' | 'tray' | 'configured';
  /** 2.3 */ exchange: { question: string; answer: string } | null;
  /** 2.4 */ chat: { wired: true; streaming: boolean } | null;
  /** 2.5 */ persona: Persona | null;
  /** 2.6 */ settings: OutputSettings | null;
  /** 2.6 */ quiz: QuizCard | null;
  /** 2.7: opt-in preferences of the fictional learner. */ memory: { sport: string | null; language: Lang | null };
  /** 2.8 */ docs: DocId[];
  /** 2.8 */ chunks: ChunkId[];
  /** 2.8 */ pinned: ChunkId | null;
  /** 2.9 */ rag: boolean;
  /** 2.9 */ diary: DiaryNote[];
  /** 2.10 */ protection: Protection | null;
  /** 2.11 */ boss: BossProject | null;
  /** 2.11 */ badge: boolean;
  screens: Record<string, ScreenProgress>;
}
export interface ScreenProgress { misses: number; done: boolean; draft?: unknown }
type Project = Omit<BrainState, 'v' | 'screens'>;

export const emptyState = (): BrainState => ({
  v: 1, model: null, predictor: null, key: 'none', exchange: null, chat: null, persona: null, settings: null, quiz: null,
  memory: { sport: null, language: null }, docs: [], chunks: [], pinned: null, rag: false, diary: [], protection: null, boss: null, badge: false, screens: {},
});

/** Which saved things each lesson makes. Used by reset and by seeding. */
const MADE_BY: Record<number, (keyof Project)[]> = {
  1: ['model'], 2: ['predictor'], 3: ['key', 'exchange'], 4: ['chat'], 5: ['persona'], 6: ['settings', 'quiz'], 7: ['memory'],
  8: ['docs', 'chunks', 'pinned'], 9: ['rag', 'diary'], 10: ['protection'], 11: ['boss'],
};
const seedValues = (): Partial<Project> => ({
  model: 'smart', predictor: { examples: [...STARTER_EXAMPLES], trained: train(STARTER_EXAMPLES) }, key: 'configured',
  exchange: { question: 'Explain gravity', answer: REPLIES.gravity }, chat: { wired: true, streaming: true }, persona: DEFAULT_PERSONA,
  settings: { cap: 12, wording: 'steady', shape: 'json' }, quiz: GOOD_CARD, docs: [...ALL_DOCS], chunks: [...ALL_CHUNKS], pinned: 'E', rag: true,
  diary: STARTER_DIARY.map(n => ({ ...n })), protection: FULL_PROTECTION,
});

const isMissing = (s: BrainState, k: keyof Project): boolean => {
  const v = s[k];
  return v === null || v === false || v === 'none' || v === 'tray' || (Array.isArray(v) && v.length === 0);
};
/** Fills only what earlier lessons should have made and is missing. Never overwrites the learner's work. */
export function seedBefore(s: BrainState, lesson: number): BrainState {
  const seeds = seedValues();
  const next = { ...s } as BrainState;
  for (let n = 1; n < lesson; n++) for (const k of MADE_BY[n]) if (k in seeds && isMissing(s, k)) (next as any)[k] = seeds[k];
  return next;
}

export const screenIdOf = (lesson: number, s: number): string => `w2.u2.l${String(lesson).padStart(2, '0')}.s${String(s).padStart(2, '0')}`;
const lessonPrefix = (lesson: number) => screenIdOf(lesson, 0).slice(0, -2);

/** Clears one lesson's screens and what it made. The badge and other lessons stay. */
export function resetLesson(s: BrainState, lesson: number): BrainState {
  const fresh = emptyState();
  const next = { ...s, screens: Object.fromEntries(Object.entries(s.screens).filter(([id]) => !id.startsWith(lessonPrefix(lesson)))) } as BrainState;
  for (const k of MADE_BY[lesson] ?? []) (next as any)[k] = fresh[k];
  return next;
}

/** A fresh play of a lesson: half-done steps go, what was made and which screens were passed stay. */
export function withoutDrafts(s: BrainState, lesson: number): BrainState {
  const screens = Object.entries(s.screens).flatMap(([id, p]) =>
    !id.startsWith(lessonPrefix(lesson)) ? [[id, p] as const] : p.done ? [[id, { misses: 0, done: true }] as const] : []);
  return { ...s, screens: Object.fromEntries(screens) };
}

/** Applies a change and drops results that depended on the old value. */
export function applyPatch(s: BrainState, patch: Partial<Project>): BrainState {
  const next = { ...s, ...patch };
  const changed = (k: keyof Project) => k in patch && JSON.stringify(patch[k]) !== JSON.stringify(s[k]);
  if ((changed('model') || (changed('key') && patch.key === 'none')) && !('exchange' in patch)) next.exchange = null;
  if (changed('docs') && !('chunks' in patch)) next.chunks = s.chunks.filter(c => next.docs.includes(c === 'E' ? 'timetable' : c === 'G' ? 'science' : 'picnic'));
  if (next.pinned && !next.chunks.includes(next.pinned)) next.pinned = null;
  return next;
}

/* ---------- saved per learner on this device ---------- */
let learner = 'practice';
let state: BrainState | null = null;
const subs = new Set<() => void>();
const keyOf = (id: string) => `w2_brain_v1:${id}`;

function load(): BrainState {
  try {
    const raw = JSON.parse(localStorage.getItem(keyOf(learner)) || 'null');
    if (raw?.v === 1) return { ...emptyState(), ...raw, memory: { ...emptyState().memory, ...raw.memory }, screens: raw.screens ?? {} };
  } catch { /* private mode or broken data: start fresh */ }
  return emptyState();
}
export const getBrain = (): BrainState => (state ??= load());
function commit(next: BrainState) {
  state = next;
  try { localStorage.setItem(keyOf(learner), JSON.stringify(next)); } catch { /* keep going in memory */ }
  subs.forEach(f => f());
}
/** Each learner has their own project on a shared phone. */
export function setLearner(id: string) {
  if (id === learner) return;
  learner = id; state = null; subs.forEach(f => f());
}
export const reloadBrain = () => { state = null; subs.forEach(f => f()); };
export const patchBrain = (patch: Partial<Project>) => commit(applyPatch(getBrain(), patch));
export const seedLesson = (lesson: number) => commit(seedBefore(getBrain(), lesson));
export const resetBrainLesson = (lesson: number) => commit(resetLesson(getBrain(), lesson));
export const clearDrafts = (lesson: number) => commit(withoutDrafts(getBrain(), lesson));
export const progressOf = (id: string): ScreenProgress => getBrain().screens[id] ?? { misses: 0, done: false };
export const patchScreen = (id: string, p: Partial<ScreenProgress>) => {
  const s = getBrain();
  commit({ ...s, screens: { ...s.screens, [id]: { ...(s.screens[id] ?? { misses: 0, done: false }), ...p } } });
};

const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const useBrain = (): BrainState => useSyncExternalStore(subscribe, getBrain, getBrain);

/** useState that survives Back and refresh. Never keep a key or typed personal text in it. */
export function useDraft<T>(screenId: string, initial: T): [T, (next: T | ((prev: T) => T)) => void] {
  const s = useBrain();
  const saved = s.screens[screenId]?.draft as T | undefined;
  const value = saved === undefined ? initial : saved;
  const set = useCallback((next: T | ((prev: T) => T)) => {
    const cur = progressOf(screenId).draft as T | undefined;
    patchScreen(screenId, { draft: typeof next === 'function' ? (next as (p: T) => T)(cur === undefined ? initial : cur) : next });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screenId]);
  return [value, set];
}
