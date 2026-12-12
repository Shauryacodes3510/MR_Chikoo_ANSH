import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, Play, Pause, RotateCcw, Lock, Maximize2, Minimize2, Volume2, VolumeX,
  ChevronLeft, Sparkles, HelpCircle, Compass, Check,
} from 'lucide-react';
import { soundManager } from '../../lib/sounds';
import type { StoryVideo, VideoScreenText } from '../../lib/lessonVideo';
import EnergyIndicator from '../ui/EnergyIndicator';

/**
 * The one layout every lesson story video uses (any screen with a `storyVideo`, see
 * lib/lessonVideo.ts): lesson HUD, video card with "Watch & Discover" + the screen's
 * question, custom controls, a "Story → Concept" bottom sheet and a Continue button that
 * stays locked until the video has been watched to the end.
 */
interface LessonVideoScreenProps {
  video: StoryVideo;
  /** Text for the layout, from getVideoScreenText() (screen data + storyVideo overrides). */
  text: VideoScreenText;
  /** Next screen's video, loaded in the background while this one plays. */
  nextVideoUrl?: string | null;
  continueLabel: string;
  /** Screen was already watched in this session (user came back): unlocked, waits for Play. */
  alreadyWatched?: boolean;
  /** The kid finished this lesson in an earlier session: Continue unlocked and free seeking. */
  isLessonCompletedBefore?: boolean;
  /** The AI idea this lesson teaches, shown in the bottom sheet (from Unit Quick Notes). */
  concept?: { term: string; line: string; eg?: string } | null;
  /** The screen after this one is a question: shows a "Question coming next!" chip near the end. */
  nextIsQuestion?: boolean;
  progress?: number;
  currentIndex?: number;
  totalScreens?: number;
  energy?: number;
  nextEnergyIn?: number | null;
  /** Narration language + change handler (same selector as the image story screens). */
  language?: string;
  onLanguageChange?: (lang: string) => void;
  onPrevious?: () => void;
  canGoPrevious?: boolean;
  onContinue: () => void;
  onClose: () => void;
  /** Called on load error / stall: the parent swaps in the image screen. */
  onFail: (reason: string) => void;
}

/** If the video hasn't become playable by then, fall back to the image screen. */
const LOAD_TIMEOUT_MS = 12000;
/** Seconds before the end at which the "Question coming next!" chip appears. */
const NEXT_QUESTION_CHIP_SECONDS = 6;

const NARRATION_LANGUAGES = [
  { id: 'en', label: 'English' },
  { id: 'hi', label: 'हिन्दी' },
  { id: 'mr', label: 'मराठी' },
];

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) sec = 0;
  const s = Math.floor(sec);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function getFullscreenElement(): Element | null {
  return document.fullscreenElement || (document as any).webkitFullscreenElement || null;
}

const BURST = Array.from({ length: 10 }, (_, i) => {
  const angle = (i / 10) * Math.PI * 2;
  return { x: Math.cos(angle) * 46, y: Math.sin(angle) * 30, color: ['#a78bfa', '#f472b6', '#fbbf24', '#34d399'][i % 4] };
});

export default function LessonVideoScreen({
  video,
  text,
  nextVideoUrl,
  continueLabel,
  alreadyWatched = false,
  isLessonCompletedBefore = false,
  concept = null,
  nextIsQuestion = false,
  progress = 0,
  currentIndex,
  totalScreens,
  energy,
  nextEnergyIn = null,
  language = 'en',
  onLanguageChange,
  onPrevious,
  canGoPrevious = false,
  onContinue,
  onClose,
  onFail,
}: LessonVideoScreenProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const playedFillRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const watchedFillRef = useRef<HTMLDivElement>(null);
  const continueFillRef = useRef<HTMLDivElement>(null);

  /** Video is at its end right now (shows the replay overlay). */
  const [ended, setEnded] = useState(false);
  /** Watched to the end at least once in this visit: unlocks Continue for good. */
  const [hasFinished, setHasFinished] = useState(false);
  const [needsTap, setNeedsTap] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [playRequested, setPlayRequested] = useState(!alreadyWatched);
  const [muted, setMuted] = useState(false);
  const [duration, setDuration] = useState(0);
  const [timeSec, setTimeSec] = useState(0); // whole seconds, for the time label
  const [nearEnd, setNearEnd] = useState(false);
  /** In-app fullscreen: only the video is shown. Works everywhere (WebView, iframe, iPhone). */
  const [isFullscreen, setIsFullscreen] = useState(false);
  /** Controls auto-hide while the video plays; a tap brings them back. */
  const [controlsShown, setControlsShown] = useState(true);
  const docFsRef = useRef(false);
  const [celebrate, setCelebrate] = useState(false);

  const failedRef = useRef(false);
  const mutedRef = useRef(false);
  const maxWatchedRef = useRef(0);
  const scrubbingRef = useRef(false);
  // The parent passes a new onFail on every render; keep the latest in a ref so the
  // callbacks below stay stable (otherwise a parent re-render restarted the video).
  const onFailRef = useRef(onFail);
  onFailRef.current = onFail;

  const continueUnlocked = isLessonCompletedBefore || alreadyWatched || hasFinished;
  const freeSeek = continueUnlocked;
  const freeSeekRef = useRef(freeSeek);
  freeSeekRef.current = freeSeek;
  const conceptUnlocked = hasFinished || alreadyWatched;

  const fail = useCallback((reason: string) => {
    if (failedRef.current) return;
    failedRef.current = true;
    onFailRef.current(reason);
  }, []);

  const tryPlay = useCallback(() => {
    const el = videoRef.current;
    if (!el) return;
    setPlayRequested(true);
    el.muted = mutedRef.current;
    const p = el.play();
    if (p && typeof p.catch === 'function') {
      p.then(() => setNeedsTap(false)).catch((err: any) => {
        // Autoplay with sound blocked (browsers; the Android app allows it): ask for a tap.
        if (err?.name === 'NotAllowedError') setNeedsTap(true);
        else if (err?.name !== 'AbortError') fail(`play: ${err?.name || err}`);
      });
    }
  }, [fail]);

  // Start playing once per video (the user already tapped Start, so sound is allowed in the app).
  // Skipped when the screen was already watched: Continue is open and the video waits for Play.
  useEffect(() => {
    if (!alreadyWatched) tryPlay();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [video.url]);

  // Don't block the lesson on a slow/broken network.
  useEffect(() => {
    if (isReady || !playRequested) return;
    const t = setTimeout(() => fail('timeout'), LOAD_TIMEOUT_MS);
    return () => clearTimeout(t);
  }, [isReady, playRequested, fail]);

  // Background music would fight the video's own sound.
  useEffect(() => {
    if (isPlaying) soundManager.pauseLessonMusic();
  }, [isPlaying]);
  useEffect(() => () => { soundManager.resumeLessonMusic(); }, []);

  useEffect(() => {
    mutedRef.current = muted;
    if (videoRef.current) videoRef.current.muted = muted;
  }, [muted]);

  // Pause when the app goes to the background (Android home button, tab switch).
  useEffect(() => {
    const pause = () => { videoRef.current?.pause(); };
    const onVisibility = () => { if (document.hidden) pause(); };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', pause);
    window.addEventListener('offline', pause);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', pause);
      window.removeEventListener('offline', pause);
      pause();
    };
  }, []);

  // ---- progress drawing (direct DOM writes, so playback stays smooth on low-end phones) ----
  const paint = useCallback(() => {
    const el = videoRef.current;
    if (!el) return;
    const d = el.duration;
    if (!Number.isFinite(d) || d <= 0) return;
    const t = el.currentTime;
    if (!scrubbingRef.current && !el.seeking) maxWatchedRef.current = Math.max(maxWatchedRef.current, t);
    const pct = Math.min(100, (t / d) * 100);
    const watchedPct = freeSeekRef.current ? 100 : Math.min(100, (maxWatchedRef.current / d) * 100);
    if (playedFillRef.current) playedFillRef.current.style.width = `${pct}%`;
    if (thumbRef.current) thumbRef.current.style.left = `${pct}%`;
    if (watchedFillRef.current) watchedFillRef.current.style.width = `${watchedPct}%`;
    if (continueFillRef.current) continueFillRef.current.style.width = `${Math.min(100, (maxWatchedRef.current / d) * 100)}%`;
    const whole = Math.floor(t);
    setTimeSec((prev) => (prev === whole ? prev : whole));
    const isNear = d - t <= NEXT_QUESTION_CHIP_SECONDS;
    setNearEnd((prev) => (prev === isNear ? prev : isNear));
  }, []);

  useEffect(() => {
    if (!isPlaying) { paint(); return; }
    let raf = 0;
    const loop = () => { paint(); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying, paint]);

  useEffect(() => { paint(); }, [freeSeek, paint]);

  // ---- seeking: only up to the furthest point watched, unless the screen is unlocked ----
  const clampTime = useCallback((t: number) => {
    const el = videoRef.current;
    const d = el && Number.isFinite(el.duration) ? el.duration : 0;
    const limit = freeSeekRef.current ? d : Math.min(d, maxWatchedRef.current);
    return Math.max(0, Math.min(t, limit));
  }, []);

  const seekToClientX = useCallback((clientX: number) => {
    const el = videoRef.current;
    const track = trackRef.current;
    if (!el || !track || !Number.isFinite(el.duration) || el.duration <= 0) return;
    const rect = track.getBoundingClientRect();
    const frac = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    el.currentTime = clampTime(frac * el.duration);
    if (ended && el.currentTime < el.duration - 0.05) setEnded(false);
    paint();
  }, [clampTime, ended, paint]);

  const onTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    scrubbingRef.current = true;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    seekToClientX(e.clientX);
  };
  const onTrackPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (scrubbingRef.current) seekToClientX(e.clientX);
  };
  const onTrackPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    scrubbingRef.current = false;
    try { e.currentTarget.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
  };

  // Native seeks (iOS fullscreen player, media keys) get the same limit.
  const handleSeeking = () => {
    const el = videoRef.current;
    if (!el || freeSeekRef.current) return;
    if (el.currentTime > maxWatchedRef.current + 0.75) el.currentTime = maxWatchedRef.current;
  };

  // ---- fullscreen ----
  // The video fills the whole lesson screen (HUD and sheet hidden). We also ask the browser for
  // real fullscreen to hide its bars, but never depend on it: Android WebViews and iframes often refuse.
  useEffect(() => {
    const onChange = () => {
      if (!getFullscreenElement() && docFsRef.current) {
        docFsRef.current = false;
        setIsFullscreen(false); // the kid pressed Back / Esc
      }
    };
    document.addEventListener('fullscreenchange', onChange);
    document.addEventListener('webkitfullscreenchange', onChange as EventListener);
    return () => {
      document.removeEventListener('fullscreenchange', onChange);
      document.removeEventListener('webkitfullscreenchange', onChange as EventListener);
      if (docFsRef.current && getFullscreenElement()) {
        try { (document.exitFullscreen || (document as any).webkitExitFullscreen)?.call(document); } catch { /* ignore */ }
      }
    };
  }, []);

  const leaveFullscreen = useCallback(() => {
    setIsFullscreen(false);
    if (docFsRef.current && getFullscreenElement()) {
      docFsRef.current = false;
      try {
        const r = (document.exitFullscreen || (document as any).webkitExitFullscreen)?.call(document);
        if (r && typeof r.catch === 'function') r.catch(() => {});
      } catch { /* ignore */ }
    }
  }, []);

  const enterFullscreen = useCallback(() => {
    setIsFullscreen(true);
    setControlsShown(true);
    const root = document.documentElement as any;
    try {
      const req = root.requestFullscreen || root.webkitRequestFullscreen;
      if (req && !getFullscreenElement()) {
        const r = req.call(root, { navigationUI: 'hide' });
        docFsRef.current = true;
        if (r && typeof r.catch === 'function') r.catch(() => { docFsRef.current = false; });
      }
    } catch { docFsRef.current = false; }
  }, []);

  const toggleFullscreen = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    soundManager.play('click');
    if (isFullscreen) leaveFullscreen(); else enterFullscreen();
  };

  // ---- play state ----
  // Tapping the video: paused → play; playing → show/hide the controls.
  const handleStageTap = () => {
    if (ended || !isPlaying) { togglePlay(); return; }
    setControlsShown((v) => !v);
  };

  const togglePlay = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    const el = videoRef.current;
    if (!el) return;
    if (ended) { handleReplay(); return; }
    if (el.paused) tryPlay(); else el.pause();
  };

  const handleReplay = () => {
    const el = videoRef.current;
    if (!el) return;
    el.currentTime = 0;
    setEnded(false);
    tryPlay();
    soundManager.play('click');
  };

  const handleEnded = () => {
    setEnded(true);
    setIsPlaying(false);
    paint();
    if (!hasFinished) {
      setHasFinished(true);
      if (!alreadyWatched) {
        setCelebrate(true);
        soundManager.play('correct');
      }
    }
    // Back out of fullscreen so the kid sees the unlocked Continue.
    leaveFullscreen();
    soundManager.resumeLessonMusic();
  };

  useEffect(() => {
    if (!celebrate) return;
    const t = setTimeout(() => setCelebrate(false), 1600);
    return () => clearTimeout(t);
  }, [celebrate]);

  useEffect(() => {
    if (!isPlaying) { setControlsShown(true); return; }
    if (!controlsShown) return;
    const t = setTimeout(() => setControlsShown(false), 2200);
    return () => clearTimeout(t);
  }, [isPlaying, controlsShown]);

  const handleContinue = () => {
    if (!continueUnlocked) return;
    leaveFullscreen();
    videoRef.current?.pause();
    onContinue();
  };

  const selectedLang = language === 'hinglish' || language === 'hindi' ? 'hi'
    : language === 'marathi' ? 'mr'
    : language === 'english' ? 'en'
    : language;

  const showCenterPlay = !ended && (needsTap || (!isPlaying && (isReady || !playRequested)));
  const showQuestionChip = nextIsQuestion && duration > 0 && (nearEnd || ended);
  const hud = 'w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 text-white flex items-center justify-center transition-all active:scale-90 cursor-pointer backdrop-blur-md';

  return (
    <div className="absolute inset-0 z-[450] flex flex-col overflow-hidden select-none text-white bg-[radial-gradient(120%_70%_at_50%_0%,#4c1d95_0%,#2e1065_45%,#140a2e_100%)]">
      {/* Loads the next story video while this one plays. */}
      {nextVideoUrl && (
        <video src={nextVideoUrl} preload="auto" muted playsInline className="hidden" aria-hidden="true" />
      )}

      {/* ---------- Top HUD (same pieces as the story screens' header) ---------- */}
      <div className={`relative z-20 shrink-0 px-3 sm:px-5 pt-[max(env(safe-area-inset-top),0.75rem)] ${isFullscreen ? 'hidden' : ''}`}>
        <div className="flex items-center gap-2">
          <button onClick={onClose} aria-label="Close lesson" title="Close Lesson" className={hud}>
            <X className="w-5 h-5" />
          </button>
          {onPrevious && (
            <button
              type="button"
              onClick={onPrevious}
              disabled={!canGoPrevious}
              aria-label="Previous screen"
              className={`${hud} disabled:opacity-30 disabled:pointer-events-none`}
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}
          {typeof currentIndex === 'number' && typeof totalScreens === 'number' && (
            <span className="px-3 h-8 inline-flex items-center rounded-full bg-white/10 border border-white/10 text-xs font-display font-black tracking-wide">
              {currentIndex + 1} / {totalScreens}
            </span>
          )}
          <div className="flex-1" />
          {typeof energy === 'number' && (
            <div className="h-8 px-2.5 inline-flex items-center rounded-full bg-white/10 border border-white/10">
              <EnergyIndicator energyUnits={energy} nextChargingIn={nextEnergyIn} showZap className="text-white" />
            </div>
          )}
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? 'Unmute video' : 'Mute video'}
            title={muted ? 'Sound on' : 'Sound off'}
            className={hud}
          >
            {muted ? <VolumeX className="w-[18px] h-[18px] text-white/60" /> : <Volume2 className="w-[18px] h-[18px] text-amber-300" />}
          </button>
          {onLanguageChange && (
            <div className="relative h-8 inline-flex items-center rounded-full bg-white/10 border border-white/10 px-2.5">
              <select
                data-no-translate="true"
                value={selectedLang}
                onChange={(e) => onLanguageChange(e.target.value)}
                aria-label="Narration language"
                className="bg-transparent text-[11px] font-bold text-white border-none focus:outline-none cursor-pointer appearance-none"
              >
                {NARRATION_LANGUAGES.map((l) => (
                  <option key={l.id} value={l.id} className="text-black bg-white">{l.label}</option>
                ))}
              </select>
            </div>
          )}
        </div>
        {/* Thin lesson progress bar */}
        <div className="mt-2.5 h-1.5 rounded-full bg-white/15 overflow-hidden">
          <motion.div
            initial={false}
            animate={{ width: `${Math.max(3, Math.min(100, progress))}%` }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="h-full rounded-full bg-gradient-to-r from-violet-400 via-fuchsia-400 to-amber-300 shadow-[0_0_8px_rgba(167,139,250,0.7)]"
          />
        </div>
      </div>

      {/* ---------- Video card ---------- */}
      <div className={`relative z-10 flex-1 min-h-0 ${isFullscreen ? '' : 'px-3 sm:px-5 pt-3'}`}>
        <div
          ref={stageRef}
          onClick={handleStageTap}
          className={
            isFullscreen
              ? 'relative w-full h-full bg-black overflow-hidden'
              : 'relative w-full h-full rounded-[28px] overflow-hidden bg-black/60 ring-1 ring-white/15 shadow-[0_18px_40px_rgba(10,0,40,0.55)]'
          }
        >
          {/* Blurred poster fills the bars around a portrait / landscape video */}
          {video.posterUrl && !isFullscreen && (
            <img
              src={video.posterUrl}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-60"
            />
          )}
          <video
            ref={videoRef}
            key={video.url}
            src={video.url}
            poster={video.posterUrl}
            playsInline
            preload="auto"
            controls={false}
            disablePictureInPicture
            // eslint-disable-next-line react/no-unknown-property
            webkit-playsinline="true"
            className="absolute inset-0 w-full h-full object-contain"
            onLoadedMetadata={(e) => { setDuration(e.currentTarget.duration || 0); paint(); }}
            onDurationChange={(e) => setDuration(e.currentTarget.duration || 0)}
            onCanPlay={() => setIsReady(true)}
            onPlaying={() => { setIsReady(true); setIsPlaying(true); setNeedsTap(false); setEnded(false); }}
            onPause={() => setIsPlaying(false)}
            onTimeUpdate={() => { if (!isPlaying) paint(); }}
            onSeeking={handleSeeking}
            onEnded={handleEnded}
            onError={() => fail('error')}
          />

          {/* Top overlay: Watch & Discover + the screen's question */}
          <div className={`absolute inset-x-0 top-0 p-4 pb-10 bg-gradient-to-b from-black/70 via-black/30 to-transparent pointer-events-none transition-opacity duration-300 ${isFullscreen && !controlsShown ? 'opacity-0' : 'opacity-100'}`}>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-violet-500/90 text-[10px] font-black uppercase tracking-[0.14em] shadow-md">
              <Play className="w-3 h-3 fill-current" /> Watch &amp; Discover
            </span>
            <h2 className="mt-2 max-w-[90%] text-lg sm:text-2xl font-display font-black leading-snug drop-shadow-[0_2px_6px_rgba(0,0,0,0.7)] line-clamp-2">
              {text.title}
            </h2>
          </div>

          {/* Loading shimmer */}
          {playRequested && !isReady && !needsTap && (
            <div className="absolute inset-0 m-auto w-14 h-14 rounded-full border-4 border-white/25 border-t-white animate-spin pointer-events-none" />
          )}

          {/* Big play (autoplay blocked / paused / waiting) */}
          <AnimatePresence>
            {showCenterPlay && (
              <motion.button
                key="play"
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.6, opacity: 0 }}
                onClick={(e) => { e.stopPropagation(); tryPlay(); }}
                aria-label="Play video"
                className="absolute inset-0 m-auto w-20 h-20 rounded-full bg-white/95 text-violet-700 flex items-center justify-center shadow-[0_10px_30px_rgba(0,0,0,0.45)] cursor-pointer"
              >
                <Play className="w-9 h-9 ml-1 fill-current" />
              </motion.button>
            )}
            {ended && (
              <motion.button
                key="replay"
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.6, opacity: 0 }}
                onClick={(e) => { e.stopPropagation(); handleReplay(); }}
                aria-label="Watch again"
                className="absolute inset-0 m-auto h-12 w-fit px-5 rounded-full bg-black/55 border border-white/20 backdrop-blur-md text-white font-black text-sm flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" /> Watch again
              </motion.button>
            )}
          </AnimatePresence>

          {/* Bottom controls */}
          <div
            className="absolute inset-x-0 bottom-0 px-3 pb-3 pt-10 bg-gradient-to-t from-black/80 via-black/40 to-transparent"
            onClick={(e) => e.stopPropagation()}
          >
            <AnimatePresence>
              {showQuestionChip && (
                <motion.div
                  initial={{ y: 10, opacity: 0, scale: 0.9 }}
                  animate={{ y: 0, opacity: 1, scale: 1 }}
                  exit={{ y: 10, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                  className="mb-2 ml-auto w-fit inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-300 text-amber-950 text-[11px] font-black shadow-lg"
                >
                  <HelpCircle className="w-3.5 h-3.5" /> Question coming next!
                </motion.div>
              )}
            </AnimatePresence>

            <div
              className={`flex items-center gap-2.5 transition-opacity duration-300 ${controlsShown ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
            >
              <button
                onClick={togglePlay}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                className="w-9 h-9 shrink-0 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
              >
                {ended ? <RotateCcw className="w-4 h-4" /> : isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 ml-0.5 fill-current" />}
              </button>
              {/* First watch: no timeline at all (no skipping ahead). Shown once the screen is unlocked. */}
              {freeSeek ? (
              <>
              <span className="shrink-0 text-[11px] font-bold tabular-nums text-white/90">
                {formatTime(timeSec)} / {formatTime(duration)}
              </span>

              <div
                ref={trackRef}
                role="slider"
                aria-label="Seek"
                aria-valuemin={0}
                aria-valuemax={Math.round(duration)}
                aria-valuenow={timeSec}
                onPointerDown={onTrackPointerDown}
                onPointerMove={onTrackPointerMove}
                onPointerUp={onTrackPointerUp}
                onPointerCancel={onTrackPointerUp}
                className="relative flex-1 h-6 flex items-center cursor-pointer touch-none"
              >
                <div className="relative w-full h-1.5 rounded-full bg-white/20 overflow-hidden">
                  <div ref={watchedFillRef} className="absolute inset-y-0 left-0 bg-white/35 rounded-full" style={{ width: freeSeek ? '100%' : '0%' }} />
                  <div ref={playedFillRef} className="absolute inset-y-0 left-0 bg-gradient-to-r from-violet-400 to-fuchsia-400 rounded-full" style={{ width: '0%' }} />
                </div>
                <div
                  ref={thumbRef}
                  className="absolute top-1/2 w-3.5 h-3.5 -ml-[7px] -mt-[7px] rounded-full bg-white shadow-[0_0_0_3px_rgba(167,139,250,0.55)] pointer-events-none"
                  style={{ left: '0%' }}
                />
              </div>
              </>
              ) : (
                <div className="flex-1" />
              )}

              <button
                onClick={toggleFullscreen}
                aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
                className="w-9 h-9 shrink-0 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ---------- Bottom sheet ---------- */}
      <motion.div
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 120, damping: 18, delay: 0.05 }}
        className={`${isFullscreen ? 'hidden' : ''} relative z-20 shrink-0 mt-3 bg-white text-slate-900 rounded-t-[30px] shadow-[0_-12px_40px_rgba(10,0,40,0.45)] px-5 sm:px-8 pt-2.5 pb-[max(env(safe-area-inset-bottom),1.25rem)]`}
      >
        <div className="mx-auto mb-3 h-1.5 w-11 rounded-full bg-slate-200" />

        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-violet-50 border border-violet-100 text-[10px] font-black uppercase tracking-[0.14em] text-violet-600">
            ✦ {concept ? "What you'll learn" : text.tag}
          </span>

          {/* Status: adventure in progress → concept unlocked */}
          <div className="relative">
            <AnimatePresence mode="wait" initial={false}>
              {conceptUnlocked ? (
                <motion.span
                  key="unlocked"
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 14 }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-black text-emerald-600"
                >
                  <Check className="w-3.5 h-3.5" strokeWidth={3} /> Concept unlocked ✨
                </motion.span>
              ) : (
                <motion.span
                  key="progress"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-[11px] font-black text-amber-700"
                >
                  <motion.span
                    animate={{ rotate: [0, 18, -14, 0] }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                    className="inline-flex"
                  >
                    <Compass className="w-3.5 h-3.5" />
                  </motion.span>
                  {isLessonCompletedBefore ? 'Explored before' : 'Adventure in progress'}
                  <span className="inline-flex gap-[2px]">
                    {[0, 1, 2].map((i) => (
                      <motion.span
                        key={i}
                        animate={{ opacity: [0.2, 1, 0.2], y: [0, -2, 0] }}
                        transition={{ duration: 1.1, repeat: Infinity, delay: i * 0.18 }}
                        className="w-1 h-1 rounded-full bg-amber-500"
                      />
                    ))}
                  </span>
                </motion.span>
              )}
            </AnimatePresence>

            {/* Celebration burst when the concept unlocks */}
            <AnimatePresence>
              {celebrate && BURST.map((b, i) => (
                <motion.span
                  key={`burst-${i}`}
                  initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
                  animate={{ x: b.x, y: b.y, scale: [0, 1.2, 0.6], opacity: [1, 1, 0] }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.9, ease: 'easeOut' }}
                  className="absolute left-1/2 top-1/2 w-2 h-2 -ml-1 -mt-1 rounded-full pointer-events-none"
                  style={{ backgroundColor: b.color }}
                />
              ))}
            </AnimatePresence>
          </div>
        </div>

        {concept ? (
          <>
            <h3 className="mt-2.5 text-xl sm:text-2xl font-display font-black leading-tight tracking-tight text-violet-700 line-clamp-1">
              {concept.term}
            </h3>
            <p className="mt-1 text-[15px] font-bold text-slate-700 leading-snug line-clamp-2">{concept.line}</p>
            {concept.eg && <p className="mt-0.5 text-[13px] font-semibold text-slate-400 leading-snug line-clamp-1">e.g. {concept.eg}</p>}
          </>
        ) : (
          <>
            <h3 className="mt-2.5 text-xl sm:text-2xl font-display font-black leading-tight tracking-tight line-clamp-2">
              {text.sheetTitle}
            </h3>
            <p className="mt-1 text-sm sm:text-base font-semibold text-slate-500 leading-snug line-clamp-2">
              {text.description}
            </p>
          </>
        )}

        {/* Continue: locked until the video has been watched to the end */}
        <motion.button
          onClick={handleContinue}
          disabled={!continueUnlocked}
          aria-disabled={!continueUnlocked}
          animate={celebrate ? { scale: [1, 1.05, 1] } : { scale: 1 }}
          transition={{ duration: 0.45 }}
          className={`relative mt-4 w-full h-14 rounded-2xl overflow-hidden font-display font-black text-lg uppercase tracking-wider flex items-center justify-center gap-2 transition-[box-shadow,transform,background-color] ${
            continueUnlocked
              ? 'bg-gradient-to-r from-violet-500 to-indigo-500 text-white shadow-[0_6px_0_#5b21b6] active:translate-y-1 active:shadow-none cursor-pointer'
              : 'bg-slate-100 text-slate-400 shadow-[0_6px_0_#e2e8f0] cursor-not-allowed'
          }`}
        >
          {!continueUnlocked && (
            <div ref={continueFillRef} className="absolute inset-y-0 left-0 bg-violet-200/70" style={{ width: '0%' }} />
          )}
          <span className="relative inline-flex items-center gap-2">
            {continueUnlocked ? <Sparkles className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
            {continueLabel}
          </span>
        </motion.button>
        {!continueUnlocked && (
          <p className="mt-2 text-center text-[11px] font-bold text-slate-400">Watch till the end to unlock</p>
        )}
      </motion.div>
    </div>
  );
}
