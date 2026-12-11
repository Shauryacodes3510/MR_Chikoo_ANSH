import React, { useCallback, useEffect, useRef, useState } from 'react';
import { X, Play, RotateCcw } from 'lucide-react';
import { soundManager } from '../../lib/sounds';
import type { StoryVideo } from '../../lib/lessonVideo';

interface LessonVideoScreenProps {
  video: StoryVideo;
  /** Next screen's video, loaded in the background while this one plays. */
  nextVideoUrl?: string | null;
  continueLabel: string;
  /** Screen was already watched (user came back): show Continue straight away. */
  alreadyWatched?: boolean;
  progress?: number;
  onContinue: () => void;
  onClose: () => void;
  /** Called on load error / stall: the parent swaps in the image screen. */
  onFail: (reason: string) => void;
}

/** If the video hasn't become playable by then, fall back to the image screen. */
const LOAD_TIMEOUT_MS = 12000;

export default function LessonVideoScreen({
  video,
  nextVideoUrl,
  continueLabel,
  alreadyWatched = false,
  progress = 0,
  onContinue,
  onClose,
  onFail,
}: LessonVideoScreenProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [ended, setEnded] = useState(alreadyWatched);
  const [needsTap, setNeedsTap] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const failedRef = useRef(false);
  const endedRef = useRef(alreadyWatched);
  // The parent passes a new onFail on every render; keep the latest in a ref so the
  // callbacks below stay stable (otherwise a parent re-render restarted the video).
  const onFailRef = useRef(onFail);
  onFailRef.current = onFail;

  const fail = useCallback((reason: string) => {
    if (failedRef.current) return;
    failedRef.current = true;
    onFailRef.current(reason);
  }, []);

  const tryPlay = useCallback(() => {
    const el = videoRef.current;
    if (!el) return;
    el.muted = false;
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
  // Skipped when the screen was already watched: Continue shows and the video waits for Replay.
  useEffect(() => {
    if (!endedRef.current) tryPlay();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [video.url]);

  // Don't block the lesson on a slow/broken network.
  useEffect(() => {
    if (isReady || ended) return;
    const t = setTimeout(() => fail('timeout'), LOAD_TIMEOUT_MS);
    return () => clearTimeout(t);
  }, [isReady, fail]);

  // Background music would fight the video's own sound.
  useEffect(() => {
    if (isPlaying) soundManager.pauseLessonMusic();
  }, [isPlaying]);
  useEffect(() => () => { soundManager.resumeLessonMusic(); }, []);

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

  const handleReplay = () => {
    const el = videoRef.current;
    if (!el) return;
    el.currentTime = 0;
    endedRef.current = false;
    setEnded(false);
    tryPlay();
    soundManager.play('click');
  };

  const handleEnded = () => {
    endedRef.current = true;
    setEnded(true);
    setIsPlaying(false);
    soundManager.resumeLessonMusic();
  };

  return (
    <div className="absolute inset-0 z-[450] bg-black text-white flex flex-col overflow-hidden select-none">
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
        className="absolute inset-0 w-full h-full object-contain bg-black"
        onCanPlay={() => setIsReady(true)}
        onPlaying={() => { setIsReady(true); setIsPlaying(true); setNeedsTap(false); }}
        onPause={() => setIsPlaying(false)}
        onEnded={handleEnded}
        onError={() => fail('error')}
        onClick={() => {
          const el = videoRef.current;
          if (!el || ended) return;
          if (el.paused) tryPlay(); else el.pause();
        }}
      />

      {/* Loads the next story video while this one plays. */}
      {nextVideoUrl && (
        <video src={nextVideoUrl} preload="auto" muted playsInline className="hidden" aria-hidden="true" />
      )}

      {/* Top bar: close + progress */}
      <div className="relative z-10 flex items-center gap-3 px-4 pt-4">
        <button
          onClick={onClose}
          aria-label="Close lesson"
          className="p-2 rounded-full bg-black/40 hover:bg-black/60 transition-colors cursor-pointer"
        >
          <X className="w-6 h-6" />
        </button>
        <div className="flex-1 h-3 rounded-full bg-white/20 overflow-hidden">
          <div className="h-full bg-chikoo-blue-500 rounded-full transition-all" style={{ width: `${Math.max(0, Math.min(100, progress))}%` }} />
        </div>
      </div>

      {/* Tap to play (autoplay blocked or paused by the user) */}
      {!ended && (needsTap || (isReady && !isPlaying)) && (
        <button
          onClick={tryPlay}
          aria-label="Play video"
          className="absolute inset-0 z-10 m-auto w-28 h-28 rounded-full bg-white/90 text-slate-900 flex items-center justify-center shadow-2xl cursor-pointer"
        >
          <Play className="w-14 h-14 ml-2 fill-current" />
        </button>
      )}

      {/* Continue only after the video ends; small replay next to it */}
      {ended && (
        <div className="absolute bottom-0 inset-x-0 z-10 p-5 pb-8 flex items-center gap-3 bg-gradient-to-t from-black/80 to-transparent">
          <button
            onClick={handleReplay}
            aria-label="Replay video"
            className="shrink-0 w-14 h-14 rounded-2xl bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
          >
            <RotateCcw className="w-6 h-6" />
          </button>
          <button
            onClick={onContinue}
            className="btn-3d btn-3d-blue flex-1 py-4 text-xl uppercase tracking-wider shadow-[0_6px_0_#1899d6] active:translate-y-1 active:shadow-none transition-all cursor-pointer"
          >
            {continueLabel}
          </button>
        </div>
      )}
    </div>
  );
}
