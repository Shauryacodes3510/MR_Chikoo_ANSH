import { useState, useEffect, useRef, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { soundManager } from '../lib/sounds';
import { isStoryScreen } from '../lib/curriculumTypes';

export interface ScreenAudioState {
  audioUrl: string | null;
  narrationText: string | null;
  status: string | null;
  isPlaying: boolean;
  isPaused: boolean;
  isLoading: boolean;
  progress: number; // 0 to 100
  currentTime: number; // in seconds
  duration: number; // in seconds
  volume: number; // 0 to 1
  isMuted: boolean;
  hasAudio: boolean;
  error: string | null;
}

export interface UseScreenAudioOptions {
  lessonId?: string | null;
  screenId?: string | null;
  challenge?: any;
  screenText?: string | null;
  language?: string | null; // 'en' | 'english' | 'hi' | 'hinglish' | 'mr' | 'marathi'
  /** Chikoo reads the screen by himself when it appears (subject to sound + Auto-read settings). */
  autoPlay?: boolean;
  /** Hold back auto-play; switching this on stops the current narration. */
  suspended?: boolean;
  /** Settle delay after the screen appears before auto-play starts. */
  autoPlayDelayMs?: number;
  fallbackNarrations?: Record<string, any>;
  clearCacheOnLanguageChange?: boolean;
  onEnded?: () => void;
}

// In-memory module cache for student session to prevent redundant network fetches
const studentAudioCache = new Map<string, {
  url: string | null;
  text: string | null;
  status: string | null;
  language?: string;
}>();

// Helper to normalize language string to DB and UI formats
export function normalizeLanguageCode(rawLang?: string | null): { dbLang: 'en' | 'hinglish' | 'mr'; uiLang: 'english' | 'hinglish' | 'marathi' } {
  const l = (rawLang || '').toLowerCase().trim();
  if (l === 'mr' || l === 'marathi') {
    return { dbLang: 'mr', uiLang: 'marathi' };
  }
  if (l === 'hi' || l === 'hindi' || l === 'hinglish') {
    return { dbLang: 'hinglish', uiLang: 'hinglish' };
  }
  return { dbLang: 'en', uiLang: 'english' };
}

/**
 * Extracts the exact text displayed on the current lesson screen.
 * Strictly adheres to: What the student sees is exactly what is used for narration.
 * Does not rewrite, summarize, or creatively generate new text.
 */
export function extractScreenText(challenge: any, directText?: string | null, targetLang?: 'en' | 'hinglish' | 'mr' | string): string {
  if (directText && typeof directText === 'string' && directText.trim()) {
    return directText.trim();
  }

  if (!challenge) return '';

  const ch = challenge as any;

  if (!isStoryScreen(challenge)) {
    // Strictly extract ONLY the raw question/instruction from the interaction screen
    if (ch.question && typeof ch.question === 'string' && ch.question.trim()) {
      return ch.question.trim();
    }
    return '';
  }

  const rawContent = ch.contentScreen || ch.visualLessonScreen || ch.storyData || {};
  const sceneType = (rawContent.sceneType || ch.sceneType || ch.type || '').toLowerCase();

  // 1. If language-specific stored content is available in challenge
  const langKey = targetLang ? normalizeLanguageCode(targetLang).dbLang : 'en';
  if (langKey === 'mr') {
    if (ch.explanation_marathi) return ch.explanation_marathi;
    if (ch.explanation?.marathi?.text) return ch.explanation.marathi.text;
    if (ch.audioNarrations?.marathi?.text) return ch.audioNarrations.marathi.text;
    if (ch.audioNarrations?.mr?.text) return ch.audioNarrations.mr.text;
  }
  if (langKey === 'hinglish') {
    if (ch.explanation?.hinglish?.text) return ch.explanation.hinglish.text;
    if (ch.audioNarrations?.hinglish?.text) return ch.audioNarrations.hinglish.text;
    if (ch.audioNarrations?.hi?.text) return ch.audioNarrations.hi.text;
  }

  // 2. Dialogue strip scene / Dialogue screens
  const dialogueList = rawContent.dialogue || ch.dialogue || ch.dialogueMessages || ch.messages;
  if (Array.isArray(dialogueList) && dialogueList.length > 0) {
    const lines = dialogueList.map((d: any) => {
      if (typeof d === 'string') return d.trim();
      const speaker = d.speaker || d.character || d.name || '';
      const text = d.text || d.message || d.speech || d.line || '';
      return speaker ? `${speaker}: ${text}` : text;
    }).filter(Boolean);

    if (lines.length > 0) {
      return lines.join('. ');
    }
  }

  // 3. Story scene / Hero scene / Cinematic / Reading / Content screens
  const heading = rawContent.heading || ch.contentHeading || ch.heading || ch.title || '';
  const subheading = rawContent.subheading || ch.contentSubheading || ch.subheading || '';
  const contentBody = rawContent.contentBody || 
                      ch.contentBody || 
                      (typeof ch.explanation === 'string' ? ch.explanation : ch.explanation?.text) || 
                      ch.content || 
                      '';
  const highlightBox = rawContent.highlightBox || ch.highlightBox || '';
  const quote = rawContent.quote || ch.quote || '';
  const quoteAuthor = rawContent.quoteAuthor || ch.quoteAuthor || '';
  const quoteText = quote ? (quoteAuthor ? `"${quote}" - ${quoteAuthor}` : `"${quote}"`) : '';

  const parts = [
    heading,
    subheading,
    contentBody,
    highlightBox ? `Key clue: ${highlightBox}` : '',
    quoteText
  ].map(s => String(s || '').trim()).filter(Boolean);

  if (parts.length > 0) {
    return parts.join('. ').replace(/\s*\.\s*\./g, '.').trim();
  }

  // 4. Fallback to question text if provided
  if (ch.question && typeof ch.question === 'string' && ch.question.trim()) {
    return ch.question.trim();
  }

  return '';
}

// Exportable cache clearing helper for screen audio
export function clearScreenAudioCache(screenId?: string, language?: string) {
  if (!screenId && !language) {
    studentAudioCache.clear();
    return;
  }
  const dbLang = language ? normalizeLanguageCode(language).dbLang : null;
  for (const key of Array.from(studentAudioCache.keys())) {
    const matchScreen = !screenId || key.includes(screenId);
    const matchLang = !dbLang || key.endsWith(`_${dbLang}`);
    if (matchScreen && matchLang) {
      studentAudioCache.delete(key);
    }
  }
}

type CachedAudioRecord = { url: string | null; text: string | null; status: string | null; language?: string };

const isPlayableRecord = (r: CachedAudioRecord | null | undefined): boolean =>
  !!(r && r.url && (r.status === 'ready' || !r.status));

// De-duplicates concurrent lookups for the same lesson + screen + language (hook + prefetch).
const inflightAudioLookups = new Map<string, Promise<CachedAudioRecord>>();

/**
 * Resolves the pre-recorded narration for a screen in the given language.
 * Order: module cache → challenge.audioNarrations → /api/screen-audio → Supabase.
 * Misses are cached too (url: null) so we don't re-query every time the screen appears.
 */
export function resolveScreenAudio(params: {
  lessonId?: string | null;
  screenId?: string | null;
  language?: string | null;
  narrations?: Record<string, any> | null;
}): Promise<CachedAudioRecord> {
  const { lessonId, screenId, language, narrations } = params;
  const { dbLang, uiLang } = normalizeLanguageCode(language);
  const miss: CachedAudioRecord = { url: null, text: null, status: null };
  if (!screenId) return Promise.resolve(miss);
  const recordKey = `${lessonId || ''}_${screenId}_${dbLang}`;

  const cached = studentAudioCache.get(recordKey);
  if (cached) return Promise.resolve(cached);

  if (narrations && typeof narrations === 'object') {
    const candidate = narrations[uiLang] || narrations[dbLang];
    if (candidate?.url) {
      const item = { url: candidate.url, text: candidate.text || null, status: candidate.status || 'ready' };
      studentAudioCache.set(recordKey, item);
      return Promise.resolve(item);
    }
  }

  const pending = inflightAudioLookups.get(recordKey);
  if (pending) return pending;

  const lookup = (async (): Promise<CachedAudioRecord> => {
    try {
      const qs = new URLSearchParams({ screenId, ...(lessonId ? { lessonId } : {}) });
      const res = await fetch(`/api/screen-audio?${qs.toString()}`);
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.audioNarrations) {
          // The endpoint returns every language for the screen; cache them all so a
          // narration-language switch doesn't need another round trip.
          for (const [lang, rec] of Object.entries<any>(json.audioNarrations)) {
            if (!rec?.url) continue;
            const key = `${lessonId || ''}_${screenId}_${normalizeLanguageCode(lang).dbLang}`;
            if (!studentAudioCache.has(key)) {
              studentAudioCache.set(key, { url: rec.url, text: rec.text || null, status: rec.status || 'ready' });
            }
          }
          const matched = json.audioNarrations[uiLang] || json.audioNarrations[dbLang];
          if (matched?.url) {
            const item = { url: matched.url, text: matched.text || null, status: matched.status || 'ready' };
            studentAudioCache.set(recordKey, item);
            return item;
          }
        }
      }
    } catch {
      // Non-blocking
    }

    if (isSupabaseConfigured && supabase) {
      try {
        let query = supabase
          .from('lesson_screen_audio')
          .select('*')
          .eq('screen_id', screenId)
          .eq('language', dbLang);
        if (lessonId) query = query.eq('lesson_id', lessonId);
        const { data, error } = await query;
        const matched = !error && Array.isArray(data) ? data[0] : null;
        if (matched?.audio_url) {
          const item = { url: matched.audio_url, text: matched.narration_text || null, status: matched.status || 'ready' };
          studentAudioCache.set(recordKey, item);
          return item;
        }
      } catch {}
    }

    studentAudioCache.set(recordKey, miss);
    return miss;
  })();

  inflightAudioLookups.set(recordKey, lookup);
  lookup.finally(() => inflightAudioLookups.delete(recordKey));
  return lookup;
}

// Buffered <audio> elements for upcoming screens, keyed by URL. The hook adopts one
// when its screen appears so playback starts without a network wait.
const preloadedAudio = new Map<string, HTMLAudioElement>();
const MAX_PRELOADED = 4;

function takePreloadedAudio(url: string): HTMLAudioElement {
  const el = preloadedAudio.get(url);
  if (el) {
    preloadedAudio.delete(url);
    return el;
  }
  const audio = new Audio();
  audio.preload = 'auto';
  audio.src = url;
  return audio;
}

/** Resolve + buffer the narration of an upcoming screen (no playback). Safe to call repeatedly. */
export function prefetchScreenAudio(params: {
  lessonId?: string | null;
  screenId?: string | null;
  language?: string | null;
  narrations?: Record<string, any> | null;
}): void {
  if (typeof window === 'undefined' || typeof Audio === 'undefined' || !params.screenId) return;
  resolveScreenAudio(params)
    .then((rec) => {
      if (!isPlayableRecord(rec) || !rec.url || preloadedAudio.has(rec.url)) return;
      const audio = new Audio();
      audio.preload = 'auto';
      audio.src = rec.url;
      try { audio.load(); } catch {}
      preloadedAudio.set(rec.url, audio);
      while (preloadedAudio.size > MAX_PRELOADED) {
        const oldest = preloadedAudio.keys().next().value as string;
        preloadedAudio.delete(oldest);
      }
    })
    .catch(() => {});
}

// Only one Chikoo narration may sound at a time across every hook instance.
let activeNarration: HTMLAudioElement | null = null;
function claimNarration(audio: HTMLAudioElement) {
  if (activeNarration && activeNarration !== audio) {
    try { activeNarration.pause(); } catch {}
  }
  activeNarration = audio;
}

/** Stop whatever Chikoo narration is currently playing (any screen). */
export function stopAllScreenNarration() {
  if (activeNarration) {
    try { activeNarration.pause(); } catch {}
    activeNarration = null;
  }
}

/**
 * High-Quality Cached Audio Hook.
 *
 * Flow:
 * - Reads pre-generated high-quality audio URL from Supabase / lesson_screen_audio.
 * - Plays via HTMLAudioElement. Zero robotic browser speech synthesis.
 * - autoPlay: Chikoo reads the screen by himself `autoPlayDelayMs` after it appears
 *   (once per screen + language), if sound and the "Auto-read" setting are on.
 * - suspended: while true, auto-play is held back; turning it on stops the current narration
 *   (answer checked, overlay/quit dialog open, transition running...). Manual play still works.
 * - Narration pauses when the tab/app goes to the background.
 * - If audio is missing or the browser blocks autoplay, it silently does nothing.
 */
export function useScreenAudio({
  lessonId,
  screenId,
  challenge,
  language,
  autoPlay = true,
  suspended = false,
  autoPlayDelayMs = 400,
  fallbackNarrations,
  onEnded
}: UseScreenAudioOptions) {
  const [audioState, setAudioState] = useState<ScreenAudioState & { resolvedKey: string }>({
    audioUrl: null,
    narrationText: null,
    status: null,
    isPlaying: false,
    isPaused: false,
    isLoading: false,
    progress: 0,
    currentTime: 0,
    duration: 0,
    volume: 1,
    isMuted: false,
    hasAudio: false,
    error: null,
    resolvedKey: ''
  });

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);
  const activeRecordKeyRef = useRef<string>('');
  const autoPlayedKeyRef = useRef<string>('');
  const isMountedRef = useRef(true);
  const onEndedRef = useRef(onEnded);
  onEndedRef.current = onEnded;
  const volumeRef = useRef(audioState.volume);
  volumeRef.current = audioState.volume;
  const mutedRef = useRef(audioState.isMuted);
  mutedRef.current = audioState.isMuted;

  const { dbLang, uiLang } = normalizeLanguageCode(language);
  const effectiveScreenId = screenId || challenge?.id;
  const recordKey = `${lessonId || ''}_${effectiveScreenId || ''}_${dbLang}`;
  const narrations = fallbackNarrations || challenge?.audioNarrations;

  useEffect(() => {
    isMountedRef.current = true;
    return () => { isMountedRef.current = false; };
  }, []);

  // Stop & unload the current element (detaching handlers first so no stale state updates fire).
  const stopAudio = useCallback(() => {
    const audio = audioRef.current;
    audioRef.current = null;
    if (!audio) return;
    audio.onplay = audio.onpause = audio.onended = audio.onerror = null;
    audio.onloadedmetadata = audio.ontimeupdate = null;
    try {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    } catch {}
    if (activeNarration === audio) activeNarration = null;
    if (isMountedRef.current) {
      setAudioState(prev => (prev.isPlaying || prev.isPaused ? { ...prev, isPlaying: false, isPaused: false } : prev));
    }
  }, []);

  // Pause without unloading (used for stop conditions so replay restarts instantly).
  const haltAudio = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    try {
      audio.pause();
      audio.currentTime = 0;
    } catch {}
    if (activeNarration === audio) activeNarration = null;
    if (isMountedRef.current) {
      setAudioState(prev => ({ ...prev, isPlaying: false, isPaused: false, progress: 0, currentTime: 0 }));
    }
  }, []);

  // Get (or lazily create + wire up) the element for the resolved URL.
  const ensureAudio = useCallback((): HTMLAudioElement | null => {
    if (audioRef.current) return audioRef.current;
    const url = audioUrlRef.current;
    if (!url || typeof Audio === 'undefined') return null;

    const audio = takePreloadedAudio(url);
    audioRef.current = audio;
    audio.volume = volumeRef.current;
    audio.muted = mutedRef.current;

    const isCurrent = () => isMountedRef.current && audioRef.current === audio;
    audio.onloadedmetadata = () => {
      if (isCurrent()) setAudioState(prev => ({ ...prev, duration: audio.duration || 0 }));
    };
    if (audio.readyState >= 1 && audio.duration) {
      setAudioState(prev => ({ ...prev, duration: audio.duration || 0 }));
    }
    audio.ontimeupdate = () => {
      if (isCurrent() && audio.duration) {
        const cur = audio.currentTime || 0;
        setAudioState(prev => ({ ...prev, currentTime: cur, progress: Math.min(100, (cur / (audio.duration || 1)) * 100) }));
      }
    };
    audio.onplay = () => {
      claimNarration(audio);
      if (isCurrent()) setAudioState(prev => ({ ...prev, isPlaying: true, isPaused: false }));
    };
    audio.onpause = () => {
      if (activeNarration === audio) activeNarration = null;
      if (isCurrent()) setAudioState(prev => ({ ...prev, isPlaying: false, isPaused: audio.currentTime > 0 && !audio.ended }));
    };
    audio.onended = () => {
      if (activeNarration === audio) activeNarration = null;
      if (isCurrent()) {
        setAudioState(prev => ({ ...prev, isPlaying: false, isPaused: false, progress: 100 }));
        onEndedRef.current?.();
      }
    };
    audio.onerror = () => {
      if (isCurrent()) {
        setAudioState(prev => ({ ...prev, isPlaying: false, isPaused: false, isLoading: false, hasAudio: false, error: 'Audio playback failed' }));
      }
    };
    return audio;
  }, []);

  const startPlayback = useCallback((fromStart: boolean) => {
    const audio = ensureAudio();
    if (!audio) return;
    claimNarration(audio);
    try {
      if (fromStart) audio.currentTime = 0;
    } catch {}
    audio.play().catch(() => {
      // Autoplay blocked / interrupted: stay silent, the speaker button still works.
      if (isMountedRef.current && audioRef.current === audio) {
        setAudioState(prev => ({ ...prev, isPlaying: false, isPaused: false }));
      }
    });
  }, [ensureAudio]);

  // Resolve the narration record whenever the screen or language changes.
  useEffect(() => {
    activeRecordKeyRef.current = recordKey;
    stopAudio();
    audioUrlRef.current = null;

    if (!effectiveScreenId) {
      setAudioState(prev => ({
        ...prev, audioUrl: null, narrationText: null, status: null, isPlaying: false, isPaused: false,
        isLoading: false, hasAudio: false, error: null, progress: 0, currentTime: 0, duration: 0, resolvedKey: recordKey
      }));
      return;
    }

    let isCancelled = false;
    const apply = (rec: CachedAudioRecord) => {
      if (isCancelled || activeRecordKeyRef.current !== recordKey) return;
      const hasAudio = isPlayableRecord(rec);
      audioUrlRef.current = hasAudio ? rec.url : null;
      setAudioState(prev => ({
        ...prev, audioUrl: rec.url, narrationText: rec.text, status: rec.status, isLoading: false,
        isPlaying: false, isPaused: false, hasAudio, error: null, progress: 0, currentTime: 0, duration: 0, resolvedKey: recordKey
      }));
      // Start buffering right away so the (auto) play is instant.
      if (hasAudio) ensureAudio();
    };

    const cached = studentAudioCache.get(recordKey);
    if (cached) {
      apply(cached);
    } else {
      setAudioState(prev => ({
        ...prev, audioUrl: null, narrationText: null, status: null, isPlaying: false, isPaused: false,
        isLoading: true, hasAudio: false, error: null, progress: 0, currentTime: 0, duration: 0, resolvedKey: ''
      }));
      resolveScreenAudio({ lessonId, screenId: effectiveScreenId, language, narrations }).then(apply, () => apply({ url: null, text: null, status: null }));
    }

    return () => {
      isCancelled = true;
      stopAudio();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recordKey, effectiveScreenId, narrations, stopAudio, ensureAudio]);

  // Auto-read: once per screen appearance (screen + language), after a short settle delay.
  const [autoReadAllowed, setAutoReadAllowed] = useState(() => soundManager.isAutoReadEnabled());
  useEffect(() => soundManager.subscribe(() => setAutoReadAllowed(soundManager.isAutoReadEnabled())), []);

  const isReady = audioState.resolvedKey === recordKey && audioState.hasAudio && !!audioState.audioUrl;
  useEffect(() => {
    if (!autoPlay || suspended || !autoReadAllowed || !isReady) return;
    if (autoPlayedKeyRef.current === recordKey) return;
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
    const timer = setTimeout(() => {
      if (activeRecordKeyRef.current !== recordKey) return;
      autoPlayedKeyRef.current = recordKey;
      startPlayback(true);
    }, Math.max(0, autoPlayDelayMs));
    return () => clearTimeout(timer);
  }, [autoPlay, suspended, autoReadAllowed, isReady, recordKey, autoPlayDelayMs, startPlayback]);

  // Stop conditions: entering a suspended state, sound switched off, app backgrounded.
  const wasSuspendedRef = useRef(suspended);
  useEffect(() => {
    if (suspended && !wasSuspendedRef.current) haltAudio();
    wasSuspendedRef.current = suspended;
  }, [suspended, haltAudio]);

  useEffect(() => soundManager.subscribe(() => {
    if (!soundManager.isEnabled()) haltAudio();
  }), [haltAudio]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const onHide = () => {
      if (document.visibilityState === 'hidden') audioRef.current?.pause();
    };
    const onPageHide = () => audioRef.current?.pause();
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', onPageHide);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('pagehide', onPageHide);
    };
  }, []);

  // Controller Actions (manual — these work even while suspended or with auto-read off)
  const play = useCallback(() => {
    soundManager.play('click');
    const audio = audioRef.current;
    startPlayback(!audio || audio.ended);
  }, [startPlayback]);

  const pause = useCallback(() => {
    if (audioRef.current) {
      soundManager.play('click');
      audioRef.current.pause();
    }
  }, []);

  const resume = useCallback(() => {
    soundManager.play('click');
    startPlayback(false);
  }, [startPlayback]);

  const togglePlay = useCallback(() => {
    if (audioState.isPlaying) {
      pause();
    } else {
      play();
    }
  }, [audioState.isPlaying, pause, play]);

  const replay = useCallback(() => {
    soundManager.play('click');
    startPlayback(true);
  }, [startPlayback]);

  const setVolume = useCallback((newVol: number) => {
    const clamped = Math.max(0, Math.min(1, newVol));
    if (audioRef.current) audioRef.current.volume = clamped;
    setAudioState(prev => ({ ...prev, volume: clamped, isMuted: clamped === 0 }));
  }, []);

  const toggleMute = useCallback(() => {
    if (audioRef.current) {
      const nextMuted = !audioRef.current.muted;
      audioRef.current.muted = nextMuted;
      setAudioState(prev => ({ ...prev, isMuted: nextMuted }));
    }
  }, []);

  const seek = useCallback((seconds: number) => {
    if (audioRef.current && audioRef.current.duration) {
      audioRef.current.currentTime = Math.max(0, Math.min(audioRef.current.duration, seconds));
    }
  }, []);

  const { resolvedKey: _resolvedKey, ...publicState } = audioState;
  return {
    ...publicState,
    dbLang,
    uiLang,
    play,
    pause,
    resume,
    replay,
    togglePlay,
    setVolume,
    toggleMute,
    seek,
    /** Stop immediately (used by stop conditions). */
    halt: haltAudio,
    stop: stopAudio
  };
}
