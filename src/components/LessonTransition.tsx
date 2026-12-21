import React, { useState, useEffect, useRef, startTransition } from 'react';
import { createPortal } from 'react-dom';
import { useReducedMotion } from 'framer-motion';
import { Lesson } from '../lib/curriculumTypes';
import { preloadLessonAssets } from '../lib/lessonPreloader';
import { fetchLessonContentById } from '../lib/curriculumLoader';
import { soundManager } from '../lib/sounds';
import { haptic } from '../lib/haptics';
import { CHIKOO_CLOUD_MASCOT_URL } from './CloudTransition';
import { AI_CURRICULUM } from '../lib/content';
import { getLessonConcept } from '../data/unitQuickNotes';
import { getTransitionThemeForUnit, setActiveTransitionTheme, setActiveLessonUnit, IN_LESSON_THEMED_TRANSITIONS } from './transitions/transitionThemes';
import { preloadLessonBackground } from '../lib/lessonBackgrounds';
import ThemedTransition from './transitions/ThemedTransition';
import { onLessonMounted } from './transitions/lessonMountSignal';
import {
  LessonWarpLoader,
  WarpPhase,
  WARP_TIPS,
  WARP_MIN_DWELL_MS,
  WARP_LAUNCH_MS,
  WARP_REVEAL_MS,
} from './ui/LessonWarpLoader';

export const CHIKOO_LESSON_MASCOT_URL = CHIKOO_CLOUD_MASCOT_URL;

const isSpecialNode = (l: Partial<Lesson>) =>
  !!(l.isChest || l.isChallenge || l.isBonus || l.isPuzzle || l.isCheckpoint);

/** Works out "Unit N · Lesson M" (best effort) from the loaded curriculum. */
const getLessonKicker = (lesson?: Lesson | null): { kicker: string | null; unitNumber: number | null } => {
  if (!lesson) return { kicker: null, unitNumber: null };
  // Exact numbers for lessons that have unit notes (AI_CURRICULUM's order can include extra modules).
  if (!isSpecialNode(lesson)) {
    const concept = getLessonConcept(lesson);
    if (concept) return { kicker: `Unit ${concept.unitNumber} · Lesson ${concept.lessonNumber}`, unitNumber: concept.unitNumber };
  }
  try {
    const id = String(lesson.id || '');
    const moduleId = lesson.moduleId || lesson.module_id;
    let unitIdx = AI_CURRICULUM.findIndex(
      (m) => (moduleId && m.id === moduleId) || (m.lessons || []).some((l) => l.id === id)
    );
    if (unitIdx < 0 && id.startsWith('guardian_')) {
      unitIdx = AI_CURRICULUM.findIndex((m) => id.includes(m.id));
    }
    const unitNumber = unitIdx >= 0 ? unitIdx + 1 : null;
    const unitPart = unitNumber ? `Unit ${unitNumber}` : null;

    let kind: string | null = null;
    if (id.startsWith('guardian_')) kind = 'Boss Battle';
    else if (lesson.isPuzzle) kind = 'Puzzle';
    else if (lesson.isChallenge || lesson.isBonus) kind = 'Challenge';
    else if (unitIdx >= 0) {
      const real = (AI_CURRICULUM[unitIdx].lessons || []).filter((l) => !isSpecialNode(l));
      const pos = real.findIndex((l) => l.id === id);
      if (pos >= 0) kind = `Lesson ${pos + 1}`;
    }
    const kicker = [unitPart, kind].filter(Boolean).join(' · ') || 'Next Mission';
    return { kicker, unitNumber };
  } catch {
    return { kicker: 'Next Mission', unitNumber: null };
  }
};

interface LessonTransitionProps {
  lessonId: string;
  lesson?: Lesson | null;
  onReady?: (fullLesson: Lesson) => void;
  onFinished?: () => void;
  onCancel?: () => void;
  maxTimeoutMs?: number;
}

type CloudPhase = 'idle' | 'entering' | 'covered' | 'exiting';

export const LessonTransition: React.FC<LessonTransitionProps> = ({
  lessonId,
  lesson: initialLesson,
  onReady,
  onFinished,
  onCancel,
  maxTimeoutMs = 10000
}) => {
  const [phase, setPhase] = useState<CloudPhase>('entering');
  const [warpPhase, setWarpPhase] = useState<WarpPhase>('loading');
  const prefersReducedMotion = !!useReducedMotion();
  const reducedRef = useRef(prefersReducedMotion);
  reducedRef.current = prefersReducedMotion;
  const mountedAtRef = useRef(typeof performance !== 'undefined' ? performance.now() : Date.now());
  const loadCompleteRef = useRef(false);
  const kickerInfo = React.useMemo(() => getLessonKicker(initialLesson), [initialLesson]);
  // Title-card text for the lesson-open intro: the idea the lesson teaches (e.g. "What is AI?").
  const introTitle = React.useMemo(() => {
    if (!initialLesson) return null;
    const concept = !isSpecialNode(initialLesson) ? getLessonConcept(initialLesson) : null;
    const raw = concept?.term || initialLesson.title || '';
    return String(raw).replace(/^(module|lesson|unit)\s+\d+(\.\d+)*\s*[:.\-–]\s*/i, '').trim() || null;
  }, [initialLesson]);
  // Every lesson opens through here, so record its unit's world theme for the
  // in-lesson screen transitions (CloudTransition reads it). Unknown unit -> classic clouds.
  useEffect(() => {
    setActiveTransitionTheme(kickerInfo.unitNumber ? getTransitionThemeForUnit(kickerInfo.unitNumber) : null);
    setActiveLessonUnit(kickerInfo.unitNumber || null);
    preloadLessonBackground(kickerInfo.unitNumber);
  }, [kickerInfo.unitNumber]);
  const [mounted, setMounted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [displayProgress, setDisplayProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  // Lesson-open handoff: once loaded, the unit's world wipe (snow / bushes / rocks / space / clouds)
  // covers the warp loader, the lesson mounts underneath, then the wipe reveals it.
  // Lesson open for a known unit: ONLY the unit's world screen (snow / bushes / rocks / space /
  // clouds) runs. It covers at once, Chikoo waits in the middle while the lesson loads, the lesson
  // mounts underneath, then it reveals. The old warp loader only shows up for errors (retry).
  const unitTheme = React.useMemo(() => getTransitionThemeForUnit(kickerInfo.unitNumber ?? null), [kickerInfo.unitNumber]);
  // World 2 (Build Your Own Robot) lessons open straight away: no opening animation.
  const instantOpen = /^les_w4/i.test(String(lessonId || '')) || String((initialLesson as any)?.module_id || '').startsWith('w4_');
  const instantOpenRef = useRef(instantOpen);
  instantOpenRef.current = instantOpen;
  const useWorldWipe = !instantOpen && IN_LESSON_THEMED_TRANSITIONS && kickerInfo.unitNumber != null && !prefersReducedMotion;
  const [worldWipeActive, setWorldWipeActive] = useState(useWorldWipe);
  const [lessonMounted, setLessonMounted] = useState(false);
  const coveredRef = useRef(false);

  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const mountWaitCleanupRef = useRef<(() => void) | null>(null);
  const hasTriggeredReady = useRef(false);
  const hasTriggeredFinish = useRef(false);

  const onReadyRef = useRef(onReady);
  const readyLessonRef = useRef<Lesson | null>(null);
  const useWorldWipeRef = useRef(false);
  useWorldWipeRef.current = useWorldWipe;
  const onFinishedRef = useRef(onFinished);
  const onCancelRef = useRef(onCancel);
  const initialLessonRef = useRef(initialLesson);

  useEffect(() => {
    onReadyRef.current = onReady;
  }, [onReady]);

  useEffect(() => {
    onFinishedRef.current = onFinished;
  }, [onFinished]);

  useEffect(() => {
    onCancelRef.current = onCancel;
  }, [onCancel]);

  useEffect(() => {
    initialLessonRef.current = initialLesson;
  }, [initialLesson]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    // The progress number is only shown by the warp loader. Under the world wipe it is hidden, so
    // don't re-render every frame while the transition (and the lesson mount) needs the main thread.
    if (useWorldWipe && !error) return;
    let animationFrameId: number;
    let isRunning = true;
    const animate = () => {
      if (!isRunning) return;
      setDisplayProgress((prev) => {
        if (prev >= progress) return prev;
        const diff = progress - prev;
        const step = Math.max(1, Math.ceil(diff * 0.25));
        const next = Math.min(progress, prev + step);
        if (next < progress && isRunning) {
          animationFrameId = requestAnimationFrame(animate);
        }
        return next;
      });
    };
    animationFrameId = requestAnimationFrame(animate);
    return () => {
      isRunning = false;
      cancelAnimationFrame(animationFrameId);
    };
  }, [progress, useWorldWipe, error]);

  const getStatusText = (pct: number) => {
    if (pct < 30) return 'Preparing your adventure...';
    if (pct < 80) return 'Loading exciting challenges...';
    if (pct < 100) return 'Almost ready! 🚀';
    return 'Ready to explore! ✨';
  };

  const clearAllTimers = () => {
    timersRef.current.forEach(t => clearTimeout(t));
    timersRef.current = [];
  };

  const addTimer = (cb: () => void, ms: number) => {
    const timer = setTimeout(cb, ms);
    timersRef.current.push(timer);
    return timer;
  };

  /**
   * Mount the lesson under the world screen once it is both loaded and fully covered.
   *
   * Cheap-phone friendly: wait one frame so the fully-covered frame is on screen, then hand the
   * lesson to App inside startTransition() so React renders the (big) lesson tree in time slices
   * instead of one long blocking task. The reveal starts only after LessonSession reports that it
   * is mounted (+2 frames to paint), with a timeout fallback so we can never get stuck covered.
   * The world-wipe animations themselves run on the compositor, so they stay smooth meanwhile.
   */
  const mountLessonIfCovered = () => {
    const ready = readyLessonRef.current;
    if (!ready || !coveredRef.current || hasTriggeredReady.current) return;
    hasTriggeredReady.current = true;

    let done = false;
    let raf1 = 0;
    let raf2 = 0;
    let unsubscribe: () => void = () => {};
    let fallback: ReturnType<typeof setTimeout> | null = null;
    const finish = () => {
      if (done) return;
      done = true;
      unsubscribe();
      if (fallback) clearTimeout(fallback);
      raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => setLessonMounted(true));
      });
    };
    unsubscribe = onLessonMounted(() => finish());
    mountWaitCleanupRef.current = () => {
      done = true;
      unsubscribe();
      if (fallback) clearTimeout(fallback);
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };

    raf1 = requestAnimationFrame(() => {
      startTransition(() => {
        onReadyRef.current?.(ready);
      });
      // Safety net: reveal anyway if the mount signal never arrives.
      fallback = setTimeout(finish, 2500);
    });
  };

  useEffect(() => () => {
    mountWaitCleanupRef.current?.();
  }, []);

  useEffect(() => {
    let isMounted = true;
    mountWaitCleanupRef.current?.();
    mountWaitCleanupRef.current = null;
    hasTriggeredReady.current = false;
    hasTriggeredFinish.current = false;
    loadCompleteRef.current = false;
    clearAllTimers();
    setWarpPhase('loading');
    coveredRef.current = false;
    readyLessonRef.current = null;
    setLessonMounted(false);
    setWorldWipeActive(useWorldWipeRef.current);
    setError(null);
    setProgress(10);

    const runLoader = async () => {
      const requestUuid = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `req_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
      const startTimeMs = performance.now();
      const startTimeIso = new Date().toISOString();

      console.log(`[LessonTransition][${requestUuid}] 🚀 REQUEST CYCLE STARTED at ${startTimeIso}`);
      console.log(`[LessonTransition][${requestUuid}] Target Lesson ID: "${lessonId}"`);

      let fullLesson: Lesson | null = null;
      const initialLessonVal = initialLessonRef.current;

      // 1. Use initialLesson directly ONLY if it has real challenges and is not a light stub
      if (
        initialLessonVal &&
        initialLessonVal.id &&
        Array.isArray(initialLessonVal.challenges) &&
        initialLessonVal.challenges.length > 0 &&
        !initialLessonVal.isLight
      ) {
        fullLesson = { ...initialLessonVal };
        setProgress(40);
      } else {
        // 2. Fetch full lesson content via fetchLessonContentById
        try {
          console.log(`[LessonTransition][${requestUuid}] 📡 Requesting fetchLessonContentById for ID="${lessonId}"...`);
          const fetched = await fetchLessonContentById(lessonId, { requestUuid, startTimeMs });
          if (!isMounted) return;
          fullLesson = fetched;
          setProgress(40);
        } catch (err: any) {
          if (!isMounted) return;
          console.error(`[LessonTransition][${requestUuid}] ❌ Content fetch failed:`, err);
          setError(err?.message || 'Unable to load lesson. Please check your connection and try again.');
          return;
        }
      }

      if (!fullLesson || !Array.isArray(fullLesson.challenges) || fullLesson.challenges.length === 0) {
        if (isMounted) {
          setError('Lesson content is currently unavailable. Please try again.');
        }
        return;
      }

      console.log(`[LessonTransition][${requestUuid}] 🏁 Final Resolved Lesson: ID="${fullLesson.id}", Title="${fullLesson.title}", TotalScreens=${fullLesson.challenges.length}`);

      // 2. Preload assets (capped at 2000ms)
      try {
        console.log(`[LessonTransition][${requestUuid}] 🖼️ Preloading assets for "${fullLesson.title}"...`);
        await preloadLessonAssets(
          fullLesson,
          (pct) => {
            if (isMounted) {
              const totalPct = 40 + (pct * 0.6);
              setProgress(Math.min(100, Math.round(totalPct)));
            }
          },
          Math.min(maxTimeoutMs, 2000)
        );
      } catch (err) {
        console.warn(`[LessonTransition][${requestUuid}] ⚠️ Non-fatal asset preload issue:`, err);
      }

      if (!isMounted) return;
      setProgress(100);

      // 3. Finalize: warp launch sequence.
      //    dwell (so the level card is readable) -> 'launch' (Chikoo hops, pop + haptic)
      //    -> onReady (lesson mounts underneath) + 'reveal' (circular wipe) -> onFinished.
      loadCompleteRef.current = true;
      if (instantOpenRef.current) {
        if (!hasTriggeredReady.current) {
          hasTriggeredReady.current = true;
          onReadyRef.current?.(fullLesson);
        }
        if (!hasTriggeredFinish.current) {
          hasTriggeredFinish.current = true;
          onFinishedRef.current?.();
          setPhase('idle');
        }
        return;
      }
      if (useWorldWipeRef.current) {
        readyLessonRef.current = fullLesson;
        mountLessonIfCovered();
        return;
      }
      const reduced = reducedRef.current;
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      const dwellMs = reduced ? 0 : Math.max(0, WARP_MIN_DWELL_MS - (now - mountedAtRef.current));
      const launchMs = reduced ? 0 : WARP_LAUNCH_MS;
      const revealMs = reduced ? 260 : WARP_REVEAL_MS;
      const readyLesson = fullLesson;

      addTimer(() => {
        if (!isMounted) return;
        if (!reduced) {
          try { soundManager.play('pop'); } catch (_) {}
        }
        try { haptic('tap'); } catch (_) {}
        setWarpPhase('launch');

        addTimer(() => {
          if (!isMounted) return;
          console.log(`[LessonTransition][${requestUuid}] ✅ Lesson "${readyLesson.title}" (ID="${readyLesson.id}") fully ready! Invoking onReady callback.`);
          if (!hasTriggeredReady.current) {
            hasTriggeredReady.current = true;
            onReadyRef.current?.(readyLesson);
          }
          setWarpPhase('reveal');

          addTimer(() => {
            if (!isMounted) return;
            if (!hasTriggeredFinish.current) {
              hasTriggeredFinish.current = true;
              onFinishedRef.current?.();
              setPhase('idle');
            }
          }, revealMs);
        }, launchMs);
      }, dwellMs);
    };

    runLoader();

    // Failsafe timer: show Retry UI instead of opening a fake lesson
    const failsafeTimer = setTimeout(() => {
      if (isMounted && !hasTriggeredReady.current && !loadCompleteRef.current) {
        console.warn(`[LessonLoader] Failsafe timeout triggered for ${lessonId}`);
        setError('Lesson is taking longer than expected to load. Please retry.');
      }
    }, maxTimeoutMs + 1000);

    return () => {
      isMounted = false;
      clearTimeout(failsafeTimer);
      clearAllTimers();
    };
  }, [lessonId, maxTimeoutMs, retryCount]);

  if (!mounted || phase === 'idle' || (instantOpen && !error)) {
    return null;
  }

  const overlayContent = (
    <div
      id="lesson-entrance-warp-portal"
      className="fixed inset-0 z-[99999] overflow-hidden select-none pointer-events-auto m-0 p-0"
      style={{
        width: '100vw',
        height: '100dvh',
        touchAction: 'none'
      }}
    >
      {(!useWorldWipe || error) && <LessonWarpLoader
        title={initialLesson?.title || 'Your next adventure'}
        kicker={kickerInfo.kicker}
        unitNumber={kickerInfo.unitNumber}
        progress={displayProgress}
        phase={error ? 'loading' : warpPhase}
        tips={WARP_TIPS}
        error={error}
        onRetry={() => setRetryCount(c => c + 1)}
        onCancel={onCancel ? () => onCancelRef.current?.() : undefined}
      />}
      {useWorldWipe && (
        <ThemedTransition
          isActive={worldWipeActive && !error}
          theme={unitTheme}
          label={kickerInfo.kicker}
          title={introTitle}
          zIndex={100000}
          ready={lessonMounted}
          onCovered={() => {
            coveredRef.current = true;
            mountLessonIfCovered();
          }}
          onFinished={() => {
            if (!hasTriggeredFinish.current) {
              hasTriggeredFinish.current = true;
              onFinishedRef.current?.();
              setPhase('idle');
            }
          }}
        />
      )}
    </div>
  );

  if (typeof document !== 'undefined' && document.body) {
    return createPortal(overlayContent, document.body);
  }

  return overlayContent;
};

export default LessonTransition;
