import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, Play, Pause, RotateCcw, Maximize2, Minimize2, Volume2, VolumeX,
  ChevronLeft, Sparkles, HelpCircle, Check,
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
  /** App admin: can skip the video and seek freely on the first watch. */
  canSkip?: boolean;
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
  canSkip = false,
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

  const isWatched = isLessonCompletedBefore || alreadyWatched || hasFinished;
  const continueUnlocked = isWatched || canSkip;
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
    const t = setTimeout(() => setControlsShown(false), 3000);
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

  // Tap-to-reveal overlay: the label, title, playback controls and chips. While the video plays
  // only the header and Continue stay, so the reel and its burned-in captions are unobstructed.
  const detailsShown = controlsShown || !isPlaying;
  const showCenterPlay = !ended && (needsTap || (!isPlaying && (isReady || !playRequested)));
  const showQuestionChip = nextIsQuestion && duration > 0 && (nearEnd || ended);
  const hud = 'w-10 h-10 rounded-full bg-black/30 hover:bg-black/40 border border-white/15 text-white flex items-center justify-center transition-all active:scale-90 cursor-pointer backdrop-blur-md';

  return (
    <div className="absolute inset-0 z-[450] overflow-hidden select-none text-white bg-black">
      {/* Loads the next story video while this one plays. */}
      {nextVideoUrl && (
        <video src={nextVideoUrl} preload="auto" muted playsInline className="hidden" aria-hidden="true" />
      )}

      {/* ---------- Cinematic stage: the video fills the whole screen ---------- */}
      <div ref={stageRef} onClick={handleStageTap} className="absolute inset-0 bg-black">
        {/* Blurred poster fills any bars on wider screens */}
        {video.posterUrl && (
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
          className="absolute inset-0 w-full h-full object-cover"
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
        {/* Cinematic shading so the HUD and controls stay readable */}
        <div className={`absolute inset-x-0 top-0 bg-gradient-to-b from-black/60 via-black/20 to-transparent pointer-events-none transition-all duration-300 ${detailsShown ? 'h-56' : 'h-24'}`} />
        <div className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent pointer-events-none transition-all duration-300 ${detailsShown ? 'h-72' : 'h-28'}`} />

        {/* Loading spinner */}
        {playRequested && !isReady && !needsTap && (
          <div className="absolute inset-0 m-auto w-14 h-14 rounded-full border-4 border-white/25 border-t-white animate-spin pointer-events-none" />
        )}

        {/* Big play (autoplay blocked / paused / waiting) and Watch again */}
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
      </div>

      {/* ---------- Top HUD over the video ---------- */}
      <div className="absolute inset-x-0 top-0 z-20 px-3 sm:px-5 pt-[max(env(safe-area-inset-top),0.75rem)] pointer-events-none">
        <div className="flex items-center gap-2 pointer-events-auto">
          <button onClick={onClose} aria-label="Close lesson" title="Close Lesson" className={hud}>
            <X className="w-5 h-5" />
          </button>
          <div className="h-10 inline-flex items-center rounded-full bg-black/30 border border-white/15 backdrop-blur-md">
            {onPrevious && (
              <button
                type="button"
                onClick={onPrevious}
                disabled={!canGoPrevious}
                aria-label="Previous screen"
                className="w-10 h-10 flex items-center justify-center cursor-pointer active:scale-90 disabled:opacity-30 disabled:pointer-events-none"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}
            {typeof currentIndex === 'number' && typeof totalScreens === 'number' && (
              <span className={`text-sm font-display font-black tabular-nums ${onPrevious ? 'pr-4' : 'px-4'}`}>
                {currentIndex + 1} / {totalScreens}
              </span>
            )}
          </div>
          <div className="flex-1" />
          {typeof energy === 'number' && (
            <div className="h-10 px-3 inline-flex items-center rounded-full bg-black/30 border border-white/15 backdrop-blur-md">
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
            {muted ? <VolumeX className="w-[18px] h-[18px] text-white/60" /> : <Volume2 className="w-[18px] h-[18px]" />}
          </button>
          {onLanguageChange && (
            <div className="relative h-10 inline-flex items-center rounded-full bg-black/30 border border-white/15 backdrop-blur-md px-2.5">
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

        {/* Lesson progress */}
        <div className="mt-3 h-1.5 rounded-full bg-white/25 overflow-hidden">
          <motion.div
            initial={false}
            animate={{ width: `${Math.max(3, Math.min(100, progress))}%` }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="h-full rounded-full bg-gradient-to-r from-amber-300 to-yellow-300 shadow-[0_0_8px_rgba(252,211,77,0.7)]"
          />
        </div>

        {/* Watch & Discover + the screen's question: only while the overlay is up, so captions stay clear */}
        <div className={`mt-4 transition-opacity duration-300 ${detailsShown ? 'opacity-100' : 'opacity-0'}`}>
          <span className="relative inline-flex items-center gap-1.5 pl-2 pr-3.5 py-1.5 rounded-full bg-gradient-to-b from-amber-200 to-amber-400 text-amber-950 text-[12px] font-display font-black uppercase tracking-wide shadow-[0_3px_0_#b45309,0_6px_14px_rgba(0,0,0,0.35)]">
            <span className="w-5 h-5 rounded-full bg-amber-950/85 text-amber-200 flex items-center justify-center">
              <Play className="w-2.5 h-2.5 ml-0.5 fill-current" />
            </span>
            Watch &amp; Discover
          </span>
          <h2 className="mt-2 max-w-[92%] text-xl sm:text-2xl font-display font-black leading-snug drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)] line-clamp-2">
            {text.title}
          </h2>
        </div>
      </div>

      {/* ---------- Bottom: controls, timeline, continue ---------- */}
      <div
        className="absolute inset-x-0 bottom-0 z-20 px-4 sm:px-6 pb-[max(env(safe-area-inset-bottom),1.1rem)]"
        onClick={(e) => e.stopPropagation()}
      >
        <AnimatePresence>
          {showQuestionChip && detailsShown && (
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

        {/* Play / time / fullscreen */}
        <div className={`transition-opacity duration-300 ${detailsShown ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
        <div className="flex items-center gap-3">
          <button
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            className="w-11 h-11 shrink-0 rounded-full bg-black/35 border border-white/15 backdrop-blur-md flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
          >
            {ended ? <RotateCcw className="w-4 h-4" /> : isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 ml-0.5 fill-current" />}
          </button>
          <span className="text-[13px] font-bold tabular-nums text-white/90 drop-shadow">
            {formatTime(timeSec)} / {formatTime(duration)}
          </span>
          <div className="flex-1" />
          <button
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            className="w-11 h-11 shrink-0 rounded-full bg-black/35 border border-white/15 backdrop-blur-md flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>

        {/* Timeline: seekable once the screen is unlocked; on the first watch it only shows progress */}
        <div
          ref={trackRef}
          role={freeSeek ? 'slider' : undefined}
          aria-label={freeSeek ? 'Seek' : undefined}
          aria-valuemin={freeSeek ? 0 : undefined}
          aria-valuemax={freeSeek ? Math.round(duration) : undefined}
          aria-valuenow={freeSeek ? timeSec : undefined}
          onPointerDown={freeSeek ? onTrackPointerDown : undefined}
          onPointerMove={freeSeek ? onTrackPointerMove : undefined}
          onPointerUp={freeSeek ? onTrackPointerUp : undefined}
          onPointerCancel={freeSeek ? onTrackPointerUp : undefined}
          className={`relative mt-2 h-6 flex items-center touch-none ${freeSeek ? 'cursor-pointer' : ''}`}
        >
          <div className="relative w-full h-1.5 rounded-full bg-white/25 overflow-hidden">
            <div ref={watchedFillRef} className="absolute inset-y-0 left-0 bg-white/35 rounded-full" style={{ width: freeSeek ? '100%' : '0%' }} />
            <div ref={playedFillRef} className="absolute inset-y-0 left-0 bg-gradient-to-r from-amber-300 to-yellow-300 rounded-full" style={{ width: '0%' }} />
          </div>
          <div
            ref={thumbRef}
            className="absolute top-1/2 w-4 h-4 -ml-2 -mt-2 rounded-full bg-white shadow-[0_0_0_3px_rgba(252,211,77,0.6)] pointer-events-none"
            style={{ left: '0%' }}
          />
        </div>
        </div>

        {/* Concept unlocked chip (after the first full watch) */}
        <AnimatePresence>
          {conceptUnlocked && concept && detailsShown && (
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 320, damping: 14 }}
              className="relative mt-2 mx-auto w-fit max-w-full inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-400/20 border border-emerald-300/50 text-[12px] font-black text-emerald-100 backdrop-blur-md"
            >
              <Check className="w-3.5 h-3.5" strokeWidth={3} />
              <span className="truncate">Concept unlocked: {concept.term}</span>
              {celebrate && BURST.map((b, i) => (
                <motion.span
                  key={`burst-${i}`}
                  initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
                  animate={{ x: b.x, y: b.y, scale: [0, 1.2, 0.6], opacity: [1, 1, 0] }}
                  transition={{ duration: 0.9, ease: 'easeOut' }}
                  className="absolute left-1/2 top-1/2 w-2 h-2 -ml-1 -mt-1 rounded-full pointer-events-none"
                  style={{ backgroundColor: b.color }}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Continue: locked (glass, fills as you watch) until the video has been watched to the end */}
        <motion.button
          onClick={handleContinue}
          disabled={!continueUnlocked}
          aria-disabled={!continueUnlocked}
          animate={celebrate ? { scale: [1, 1.05, 1] } : { scale: 1 }}
          transition={{ duration: 0.45 }}
          className={`relative mt-3 mx-auto w-full max-w-sm h-14 rounded-full overflow-hidden font-display font-black text-lg flex items-center justify-center gap-2 transition-[box-shadow,transform,background-color] ${
            continueUnlocked
              ? 'bg-gradient-to-r from-violet-500 to-indigo-500 text-white uppercase tracking-wider shadow-[0_6px_0_#5b21b6] active:translate-y-1 active:shadow-none cursor-pointer'
              : 'bg-emerald-900/40 border-2 border-emerald-300/70 text-white backdrop-blur-md cursor-not-allowed'
          }`}
        >
          {!continueUnlocked && (
            <div ref={continueFillRef} className="absolute inset-y-0 left-0 bg-emerald-400/25" style={{ width: '0%' }} />
          )}
          <span className="relative inline-flex items-center gap-2">
            {isWatched ? <Sparkles className="w-5 h-5" /> : <Play className="w-5 h-5 fill-current" />}
            {isWatched ? continueLabel : canSkip ? 'Skip video ➔' : 'Watch to continue'}
          </span>
        </motion.button>
      </div>
    </div>
  );
}
