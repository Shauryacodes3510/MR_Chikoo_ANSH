import type { Lesson } from './curriculumTypes';
import { fetchLessonContentById } from './curriculumLoader';
import { preloadLessonAssets } from './lessonPreloader';
import { prefetchScreenAudio } from '../hooks/useScreenAudio';
import { getStoryVideo } from './lessonVideo';

/**
 * Warms everything a lesson needs to open instantly:
 *  - its full content (fetchLessonContentById keeps the promise, so App / LessonTransition get
 *    the same one back when the lesson is opened),
 *  - the images of its first screens (lessonPreloader caches decoded URLs),
 *  - the narration audio of its first screens,
 *  - the LessonSession JS chunk.
 * Safe to call repeatedly: every step is de-duplicated. Never throws.
 */

const assetsWarmed = new Set<string>();
let sessionChunkRequested = false;
/** Last narration language a caller told us about (pointerdown handlers may not know it). */
let lastLanguage: string | null = null;

const isFullLesson = (l?: Partial<Lesson> | null): l is Lesson =>
  !!l && !l.isLight && Array.isArray(l.challenges) && l.challenges.length > 0;

/** Synthetic / special nodes are built on tap (revision stops, chests, guardians): nothing to fetch. */
const isPrefetchable = (l?: Partial<Lesson> | null): boolean => {
  if (!l || !l.id) return false;
  if (l.isChest || l.isChallenge || l.isPuzzle) return false;
  const id = String(l.id).toLowerCase();
  return !(id.startsWith('treasure_') || id.startsWith('challenge_') || id.startsWith('guardian_') || id.startsWith('auto_'));
};

function warmSessionChunk() {
  if (sessionChunkRequested) return;
  sessionChunkRequested = true;
  import('../components/LessonSession').catch(() => {
    sessionChunkRequested = false;
  });
}

function warmAssets(full: Lesson, language?: string | null) {
  const key = `${full.id}|${language || ''}`;
  if (assetsWarmed.has(key)) return;
  assetsWarmed.add(key);
  preloadLessonAssets(full, undefined, 4000).catch(() => {});
  // First two screens' narration (story-video screens carry their own audio).
  (full.challenges || []).slice(0, 2).forEach((c: any) => {
    if (!c?.id || getStoryVideo(c)) return;
    prefetchScreenAudio({ lessonId: full.id, screenId: c.id, language: language || undefined, narrations: c.audioNarrations });
  });
}

export interface PrefetchLessonOptions {
  /** Narration language (TranslationContext.narrationLanguage) for the audio prefetch. */
  language?: string | null;
  /** Also warm images + audio (default true). */
  assets?: boolean;
}

/** Prefetch a lesson's content + first-screen assets. Fire-and-forget. */
export function prefetchLesson(lesson: Partial<Lesson> | null | undefined, opts: PrefetchLessonOptions = {}): void {
  if (!isPrefetchable(lesson)) return;
  if (opts.language) lastLanguage = opts.language;
  opts = { ...opts, language: opts.language || lastLanguage };
  warmSessionChunk();
  const withAssets = opts.assets !== false;
  if (isFullLesson(lesson)) {
    if (withAssets) warmAssets(lesson, opts.language);
    return;
  }
  fetchLessonContentById(String(lesson!.id))
    .then((full) => {
      if (withAssets && isFullLesson(full)) warmAssets(full, opts.language);
    })
    .catch(() => {
      /* the lesson-open path retries and shows its own error UI */
    });
}

/** Runs `cb` in browser idle time (falls back to a timeout). Returns a cancel function. */
export function whenIdle(cb: () => void, timeoutMs = 2000): () => void {
  if (typeof window === 'undefined') return () => {};
  const w = window as any;
  if (typeof w.requestIdleCallback === 'function') {
    const id = w.requestIdleCallback(cb, { timeout: timeoutMs });
    return () => w.cancelIdleCallback?.(id);
  }
  const t = setTimeout(cb, Math.min(timeoutMs, 800));
  return () => clearTimeout(t);
}
