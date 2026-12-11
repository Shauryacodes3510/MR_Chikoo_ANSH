import { AI_CURRICULUM, PRACTICE_CURRICULUM } from './content';
import { Module, Lesson } from './curriculumTypes';
import { supabase, getLightCurriculum } from './supabase';
import { getChallengePacks, mapChallengePackToLesson, getPuzzlePacks, ensureUuid } from './practiceStoreNew';
import { getFifteenPremiumChallenges } from './premiumChallengesGenerator';

export class LessonLoadError extends Error {
  public cause?: unknown;
  constructor(message: string, cause?: unknown) {
    super(message);
    this.name = 'LessonLoadError';
    this.cause = cause;
  }
}

function cacheHydratedLesson(lesson: Lesson): void {
  const cleanId = lesson.id.toLowerCase().trim();
  for (const mod of [...AI_CURRICULUM, ...PRACTICE_CURRICULUM]) {
    const match = mod.lessons?.find(
      (l: any) => l && l.id && (l.id.toLowerCase() === cleanId || ensureUuid(l.id) === ensureUuid(cleanId))
    );
    if (match) {
      match.challenges = lesson.challenges;
      match.isLight = false;
    }
  }
}

/**
 * Copies full challenges from the current in-memory curriculum onto matching
 * light lessons (same id), so a light reload never downgrades hydrated lessons.
 */
export function preserveHydratedChallenges(nextModules: Module[]): void {
  const hydrated = new Map<string, Lesson>();
  for (const mod of [...AI_CURRICULUM, ...PRACTICE_CURRICULUM]) {
    for (const l of mod.lessons || []) {
      if (l && l.id && !l.isLight && Array.isArray(l.challenges) && l.challenges.length > 0) {
        hydrated.set(l.id.toLowerCase().trim(), l);
      }
    }
  }
  if (hydrated.size === 0) return;

  for (const mod of nextModules) {
    for (const l of mod.lessons || []) {
      if (!l || !l.id || !l.isLight) continue;
      const full = hydrated.get(l.id.toLowerCase().trim());
      if (full) {
        l.challenges = full.challenges;
        l.isLight = false;
      }
    }
  }
}

/**
 * Fetches lesson content by ID from memory cache or Supabase database.
 */
export async function fetchLessonContentById(
  lessonId: string,
  options?: { requestUuid?: string; startTimeMs?: number }
): Promise<Lesson> {
  const reqUuid = options?.requestUuid || (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `req_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`);
  const startMs = options?.startTimeMs || performance.now();
  const startIso = new Date().toISOString();
  const cleanId = lessonId.toLowerCase().trim();

  console.log(`[SupabaseLoader][${reqUuid}] 🔍 START fetchLessonContentById for ID="${lessonId}" (clean="${cleanId}") at ${startIso}`);

  // 1. Search in AI_CURRICULUM and PRACTICE_CURRICULUM (only if full challenges are present and not light)
  for (const mod of [...AI_CURRICULUM, ...PRACTICE_CURRICULUM]) {
    const found = mod.lessons?.find((l: any) => l && l.id && (l.id.toLowerCase() === cleanId || ensureUuid(l.id) === ensureUuid(cleanId)));
    if (found && Array.isArray(found.challenges) && found.challenges.length > 0 && !found.isLight) {
      const endMs = performance.now();
      const endIso = new Date().toISOString();
      const durationMs = Math.round(endMs - startMs);
      console.log(`[SupabaseLoader][${reqUuid}] ✅ Memory Curriculum Cache Match (Module="${mod.title}") at ${endIso} (${durationMs}ms)`, {
        requestUuid: reqUuid,
        targetLessonId: lessonId,
        returnedLessonId: found.id,
        idMatch: found.id.toLowerCase() === cleanId || ensureUuid(found.id) === ensureUuid(cleanId),
        title: found.title,
        screenCount: found.challenges?.length || 0,
        screenContentValid: (found.challenges?.length || 0) > 0,
        screenTypes: found.challenges?.map((c: any) => c.type || 'unknown') || []
      });
      return found;
    }
  }

  // 2. Search in Challenge Packs (Adventure Journey Map)
  try {
    const chalPacks = getChallengePacks();
    const foundPack = chalPacks.find(p => p && (
      p.id === lessonId || 
      ensureUuid(p.id) === ensureUuid(cleanId) || 
      cleanId.includes(p.id.toLowerCase()) || 
      p.id.toLowerCase().includes(cleanId)
    ));
    if (foundPack) {
      const endMs = performance.now();
      const endIso = new Date().toISOString();
      const durationMs = Math.round(endMs - startMs);
      const mapped = mapChallengePackToLesson(
        foundPack, 
        lessonId, 
        foundPack.topic || 'AI Adventure Challenge',
        foundPack.description
      );
      console.log(`[SupabaseLoader][${reqUuid}] ✅ Challenge Pack Match (Topic="${foundPack.topic}") at ${endIso} (${durationMs}ms)`, {
        requestUuid: reqUuid,
        targetLessonId: lessonId,
        returnedLessonId: mapped.id,
        title: mapped.title,
        screenCount: mapped.challenges?.length || 0,
        screenContentValid: (mapped.challenges?.length || 0) > 0
      });
      return mapped;
    }
  } catch (e) {
    console.warn(`[SupabaseLoader][${reqUuid}] ⚠️ Challenge packs lookup error:`, e);
  }

  // 3. Search in dynamic customLessonsArray on window
  if (typeof window !== 'undefined' && (window as any).customLessonsArray) {
    const found = (window as any).customLessonsArray.find((l: any) => l && l.id && (l.id.toLowerCase() === cleanId || ensureUuid(l.id) === ensureUuid(cleanId)));
    if (found) {
      const endMs = performance.now();
      const endIso = new Date().toISOString();
      console.log(`[SupabaseLoader][${reqUuid}] ✅ Window customLessonsArray Match at ${endIso} (${Math.round(endMs - startMs)}ms)`, {
        requestUuid: reqUuid,
        returnedLessonId: found.id,
        title: found.title
      });
      return found;
    }
  }

  // 4. Try fetching from backend /api/database/lessons/:id or Supabase database
  let apiConfirmedNotFound = false;
  let sbConfirmedNotFound = false;
  let lastError: unknown = null;

  const apiStartMs = performance.now();
  const apiStartIso = new Date().toISOString();
  try {
    console.log(`[SupabaseLoader][${reqUuid}] 📡 Requesting API endpoint: /api/database/lessons/${encodeURIComponent(cleanId)} at ${apiStartIso}`);
    const apiRes = await fetch(`/api/database/lessons/${encodeURIComponent(cleanId)}`);
    const apiEndMs = performance.now();
    const apiEndIso = new Date().toISOString();
    const apiDurationMs = Math.round(apiEndMs - apiStartMs);

    console.log(`[SupabaseLoader][${reqUuid}] 📥 API Response Received at ${apiEndIso} (HTTP Status: ${apiRes.status}, Latency: ${apiDurationMs}ms)`);

    if (apiRes.ok) {
      const json = await apiRes.json();
      if (json && json.success && json.lesson) {
        const data = json.lesson;
        const resultLesson: Lesson = {
          id: data.id,
          moduleId: data.module_id,
          title: data.title,
          description: data.description || '',
          difficulty: data.difficulty || 'Easy',
          xpReward: data.xp_reward ?? 100,
          challenges: data.challenges || [],
          isLight: false,
          orderIndex: data.order_index ?? 0,
          isChallenge: data.is_challenge || false,
          isBonus: data.is_bonus || false
        };

        const idMatch = resultLesson.id.toLowerCase() === cleanId || ensureUuid(resultLesson.id) === ensureUuid(cleanId);
        const screenCount = resultLesson.challenges.length;

        console.log(`[SupabaseLoader][${reqUuid}] 📊 API RESPONSE VALIDATION RESULTS:`, {
          requestUuid: reqUuid,
          targetLessonId: lessonId,
          returnedLessonId: resultLesson.id,
          idMatch,
          title: resultLesson.title,
          titleValid: !!resultLesson.title && resultLesson.title.trim().length > 0,
          screenCount,
          screenContentValid: screenCount > 0,
          screenTypes: resultLesson.challenges.map(c => c.type || 'unknown'),
          source: 'API /api/database/lessons',
          apiDurationMs
        });

        cacheHydratedLesson(resultLesson);
        return resultLesson;
      } else if (json && json.success && json.lesson === null) {
        apiConfirmedNotFound = true;
      } else {
        console.warn(`[SupabaseLoader][${reqUuid}] ⚠️ API returned success=false or missing lesson object:`, json);
      }
    } else {
      console.warn(`[SupabaseLoader][${reqUuid}] ⚠️ API endpoint returned non-200 status code: ${apiRes.status}`);
    }
  } catch (apiErr) {
    lastError = apiErr;
    console.warn(`[SupabaseLoader][${reqUuid}] ⚠️ API request exception:`, apiErr);
  }

  // 5. Direct Supabase Query Cycle
  const sbStartMs = performance.now();
  const sbStartIso = new Date().toISOString();
  console.log(`[SupabaseLoader][${reqUuid}] ⚡ Executing Supabase query on table "lessons": .eq("id", "${lessonId}") at ${sbStartIso}`);

  try {
    if (supabase) {
      const { data, error } = await supabase
        .from('lessons')
        .select('*')
        .eq('id', lessonId)
        .maybeSingle();

      const sbEndMs = performance.now();
      const sbEndIso = new Date().toISOString();
      const sbDurationMs = Math.round(sbEndMs - sbStartMs);

      console.log(`[SupabaseLoader][${reqUuid}] 📥 Supabase Query Completed at ${sbEndIso} (Latency: ${sbDurationMs}ms, Error: ${error ? error.message : 'none'})`);

      if (error) {
        lastError = error;
        console.error(`[SupabaseLoader][${reqUuid}] ❌ Supabase Query Error:`, error);
      } else if (data) {
        const resultLesson: Lesson = {
          id: data.id,
          moduleId: data.module_id,
          title: data.title,
          description: data.description || '',
          difficulty: data.difficulty || 'Easy',
          xpReward: data.xp_reward ?? 100,
          challenges: data.challenges || [],
          isLight: false,
          orderIndex: data.order_index ?? 0,
          isChallenge: data.is_challenge || false,
          isBonus: data.is_bonus || false
        };

        const idMatch = resultLesson.id.toLowerCase() === cleanId || ensureUuid(resultLesson.id) === ensureUuid(cleanId);
        const screenCount = resultLesson.challenges.length;

        console.log(`[SupabaseLoader][${reqUuid}] 📊 SUPABASE RESPONSE VALIDATION RESULTS:`, {
          requestUuid: reqUuid,
          targetLessonId: lessonId,
          returnedLessonId: resultLesson.id,
          idMatch,
          title: resultLesson.title,
          titleValid: !!resultLesson.title && resultLesson.title.trim().length > 0,
          screenCount,
          screenContentValid: screenCount > 0,
          screenTypes: resultLesson.challenges.map(c => c.type || 'unknown'),
          source: 'Supabase Table "lessons"',
          sbDurationMs
        });

        cacheHydratedLesson(resultLesson);
        return resultLesson;
      } else {
        sbConfirmedNotFound = true;
        console.warn(`[SupabaseLoader][${reqUuid}] ⚠️ Supabase returned no data record (null) for eq("id", "${lessonId}")`);
      }
    }
  } catch (err) {
    lastError = err;
    console.error(`[SupabaseLoader][${reqUuid}] ❌ Supabase Exception during query:`, err);
  }

  // 6. Generate fallback ONLY when the server/database confirmed the lesson does not exist
  if (!apiConfirmedNotFound && !sbConfirmedNotFound) {
    throw new LessonLoadError(`Unable to load lesson "${lessonId}". Please check your connection and try again.`, lastError);
  }

  const totalDurationMs = Math.round(performance.now() - startMs);
  const cleanTitle = lessonId.replace(/[_-]/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  console.warn(`[SupabaseLoader][${reqUuid}] ⚠️ Lesson confirmed not found in database. Generating dynamic fallback challenges after ${totalDurationMs}ms for title="${cleanTitle}".`);

  const fallbackLesson: Lesson = {
    id: lessonId,
    title: cleanTitle || 'AI Journey Stage',
    description: 'Explore, observe, and master key concepts with Chikoo.',
    difficulty: 'Easy',
    xpReward: 50,
    challenges: getFifteenPremiumChallenges(lessonId, cleanTitle)
  };

  console.log(`[SupabaseLoader][${reqUuid}] 📊 FALLBACK LESSON VALIDATION RESULTS:`, {
    requestUuid: reqUuid,
    targetLessonId: lessonId,
    returnedLessonId: fallbackLesson.id,
    idMatch: true,
    title: fallbackLesson.title,
    titleValid: true,
    screenCount: fallbackLesson.challenges.length,
    screenContentValid: fallbackLesson.challenges.length > 0,
    screenTypes: fallbackLesson.challenges.map(c => c.type || 'unknown'),
    source: 'Dynamic Generator'
  });

  return fallbackLesson;
}

import { buildCurriculumFromRaw } from './content';

export const USE_LIGHT_CURRICULUM = import.meta.env.VITE_LIGHT_CURRICULUM !== 'false';

const curriculumInFlight = new Map<'light' | 'full', Promise<{ aiModules: Module[], practiceModules: Module[] }>>();

/**
 * Fetches the production curriculum from the server API (with full service-role privileges)
 * or falls back to direct Supabase. Concurrent calls of the same mode share one in-flight promise.
 */
export async function fetchProductionCurriculum(options?: { light?: boolean }): Promise<{ aiModules: Module[], practiceModules: Module[] }> {
  const mode: 'light' | 'full' = options?.light === true ? 'light' : 'full';
  const existing = curriculumInFlight.get(mode);
  if (existing) {
    return existing;
  }

  const promise = fetchProductionCurriculumInternal(options).finally(() => {
    curriculumInFlight.delete(mode);
  });
  curriculumInFlight.set(mode, promise);
  return promise;
}

async function fetchProductionCurriculumInternal(options?: { light?: boolean }): Promise<{ aiModules: Module[], practiceModules: Module[] }> {
  const isLight = options?.light === true;
  try {
    let modulesData: any[] = [];
    let lessonsData: any[] = [];

    if (isLight) {
      // 1 (light). Use dedicated light curriculum loader + cache
      try {
        const lightRes = await getLightCurriculum();
        if (lightRes.modules.length > 0) {
          modulesData = lightRes.modules;
          lessonsData = lightRes.lessons;
        }
      } catch (lightErr) {
        console.warn('[fetchProductionCurriculum:light] getLightCurriculum failed, trying direct Supabase:', lightErr);
      }

      // 2 (light). Direct Supabase fallback with light columns only
      if ((modulesData.length === 0 || lessonsData.length === 0) && supabase) {
        try {
          const { data: worlds, error: worldError } = await supabase
            .from('worlds')
            .select('*, modules(*, lessons(id, module_id, title, description, difficulty, xp_reward, order_index))')
            .order('world_number');

          if (!worldError && worlds && worlds.length > 0) {
            const directModules = worlds.flatMap((w: any) => w.modules || []);
            const directLessons = directModules.flatMap((m: any) =>
              (m.lessons || []).map((l: any) => ({ ...l, challenges: [], isLight: true }))
            );
            if (directModules.length > 0 && (directLessons.length > 0 || modulesData.length === 0)) {
              modulesData = directModules;
              lessonsData = directLessons;
            }
          }
        } catch (sbErr) {
          console.warn('[fetchProductionCurriculum:light] Supabase direct query failed:', sbErr);
        }
      }
    } else {
      // 1. First attempt: Server-side curriculum endpoint with service-role permissions
      try {
        const apiRes = await fetch('/api/database/curriculum');
        const contentType = apiRes.headers.get('content-type') || '';
        if (apiRes.ok && contentType.includes('application/json')) {
          const json = await apiRes.json();
          if (json && json.success && Array.isArray(json.modules) && json.modules.length > 0) {
            modulesData = json.modules;
            lessonsData = Array.isArray(json.lessons) ? json.lessons : [];
            if (lessonsData.length === 0) {
              console.warn('[fetchProductionCurriculum] API returned modules but 0 lessons', json.warnings || '');
            }
          }
        }
      } catch (apiErr) {
        console.warn('[fetchProductionCurriculum] /api/database/curriculum fetch failed, trying direct Supabase:', apiErr);
      }

      // 2. Direct Supabase fallback if API wasn't available and supabase is configured
      if ((modulesData.length === 0 || lessonsData.length === 0) && supabase) {
        try {
          const { data: worlds, error: worldError } = await supabase
            .from('worlds')
            .select('*, modules(*, lessons(*))')
            .order('world_number');

          if (!worldError && worlds && worlds.length > 0) {
            const directModules = worlds.flatMap((w: any) => w.modules || []);
            const directLessons = directModules.flatMap((m: any) => m.lessons || []);
            // Don't replace API modules with a lesson-less direct result
            if (directModules.length > 0 && (directLessons.length > 0 || modulesData.length === 0)) {
              modulesData = directModules;
              lessonsData = directLessons;
            }
          }
        } catch (sbErr) {
          console.warn('[fetchProductionCurriculum] Supabase direct query failed:', sbErr);
        }
      }
    }

    // 3. Fallback to bundled curriculum if no database modules were retrieved
    if (modulesData.length === 0) {
      console.log('[fetchProductionCurriculum] Using bundled local curriculum.');
      return { aiModules: [...AI_CURRICULUM], practiceModules: [...PRACTICE_CURRICULUM] };
    }

    // Transform and map to Module structure with their assigned lessons
    const { aiModules, pracModules } = buildCurriculumFromRaw(modulesData, lessonsData);

    // A light refresh carries no screens. Keep screens already hydrated in memory
    // (full load, admin panel, opened lessons) instead of wiping them to [].
    if (isLight) {
      preserveHydratedChallenges([...aiModules, ...pracModules]);
    }

    // Update the runtime curriculum variables
    AI_CURRICULUM.splice(0, AI_CURRICULUM.length, ...aiModules);
    PRACTICE_CURRICULUM.splice(0, PRACTICE_CURRICULUM.length, ...pracModules);

    return { aiModules, practiceModules: pracModules };
  } catch (error) {
    console.warn('Recovered from curriculum fetch issue with bundled fallback:', error);
    return { aiModules: [...AI_CURRICULUM], practiceModules: [...PRACTICE_CURRICULUM] };
  }
}

import { Chapter, MCQ, Flashcard } from './curriculumTypes';

/**
 * Resolves a lesson dynamically from the Junior Explorer curriculum and transforms it into Chapter structure.
 */
export function getChapter(chapterId: string): Chapter | undefined {
  const cleanId = chapterId.toLowerCase().trim();
  
  let foundLesson = AI_CURRICULUM.flatMap(m => m.lessons).find(l => l.id.toLowerCase() === cleanId);

  if (foundLesson) {
    // Cast and map details securely
    const mcqs: MCQ[] = (foundLesson.challenges || []).map(c => ({
      id: c.id,
      question: c.question,
      options: c.options || [],
      correctAnswer: c.correctAnswer || '',
      explanation: typeof c.explanation === 'object' && c.explanation !== null ? (c.explanation as any).text || '' : String(c.explanation || '')
    }));

    return {
      id: foundLesson.id,
      title: foundLesson.title,
      description: foundLesson.description,
      lessonContent: foundLesson.description, // Use safe description or simple content
      keyPoints: [
        "Learn through natural curiosity wonders.",
        "Observe everyday analogies and metaphors.",
        "Solve interactive puzzle and speed challenges."
      ],
      summary: foundLesson.description,
      examples: [
        "Everyday nature and cosmic observations.",
        "Relatable physical structures and movements."
      ],
      practicalActivities: [
        {
          title: "🔍 Outdoor Nature Scout",
          protocol: "Look around your school yard or window. Record 2 natural patterns that adapt to their surroundings."
        }
      ],
      flashcards: [
        { front: "What drives natural curiosity?", back: "Asking simple humbler questions about the world around us." },
        { front: "How can we study science?", back: "By using everyday toys, recipes, or maps as relatable models." }
      ],
      mcqs,
      estimatedTime: "10 min",
      difficulty: foundLesson.difficulty as 'Easy' | 'Medium' | 'Hard',
      imageMetadata: {
        illustrationUrl: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&auto=format&fit=crop",
        imageStyle: "Illustration",
        prompts: {
          educational: "Diagram representing space or nature",
          illustration: "Charming explorer vector art",
          infographic: "Process timeline diagram",
          scenario: "Everyday life explorer panel"
        }
      }
    };
  }

  // Fallback defaults
  throw new Error(`Lesson not found: ${chapterId}`);
}

export function getQuiz(chapterId: string): MCQ[] {
  const chapter = getChapter(chapterId);
  return chapter ? chapter.mcqs : [];
}

export function getFlashcards(chapterId: string): Flashcard[] {
  const chapter = getChapter(chapterId);
  return chapter ? chapter.flashcards : [];
}

export function getSummary(chapterId: string): { title: string; summary: string; keyPoints: string[] } | undefined {
  const chapter = getChapter(chapterId);
  if (!chapter) return undefined;
  return {
    title: chapter.title,
    summary: chapter.summary,
    keyPoints: chapter.keyPoints
  };
}
