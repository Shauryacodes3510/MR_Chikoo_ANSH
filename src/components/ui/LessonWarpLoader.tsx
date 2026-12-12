import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { soundManager } from '../../lib/sounds';
import { haptic } from '../../lib/haptics';

/**
 * LessonWarpLoader: the full-screen lesson loader (clean, Duolingo-style).
 * (Name kept so the existing wiring keeps working.)
 *
 * Purely presentational. The real preload / timeout logic lives in
 * LessonTransition.tsx, which drives `progress` and `phase`.
 *
 * phase:
 *  - 'loading' : Chikoo bounces, a "level card" (kicker + title) flips in,
 *                the thick progress bar fills, tips rotate
 *  - 'launch'  : Chikoo squashes (anticipation) and hops, the card pulses
 *  - 'reveal'  : the loader shrinks away as a circle centred on Chikoo,
 *                uncovering the lesson underneath (plain fade under
 *                prefers-reduced-motion or when clip-path isn't supported)
 *
 * Only transform/opacity/clip-path animations, so it stays smooth on low-end phones.
 */

export type WarpPhase = 'loading' | 'launch' | 'reveal';

/** Minimum time the loader stays up so the level card can actually be read. */
export const WARP_MIN_DWELL_MS = 800;
/** Chikoo's anticipation squash + hop. onReady fires at the end of this. */
export const WARP_LAUNCH_MS = 180;
/** Circular wipe (or fade) uncovering the lesson. onFinished fires at the end of this. */
export const WARP_REVEAL_MS = 350;

export const CHIKOO_PILOT_URL = '/heading_aibo.webp';

export const WARP_TIPS = [
  'Fun fact: AI learns from examples, just like you learn by practising!',
  'Tip: Get 3 right in a row to light up a Combo Flame!',
  'Fun fact: Face unlock on a phone uses AI to recognise your face.',
  'Tip: Read every clue carefully before you tap.',
  'Fun fact: Voice assistants turn your words into text in a blink.',
  'Tip: Every correct answer earns you cookies!',
  'Fun fact: Self-driving cars use AI to spot people and stop signs.',
];

interface WarpTheme {
  core: string;
  mid: string;
  deep: string;
  rings: [string, string, string];
}

const UNIT_THEMES: WarpTheme[] = [
  { core: '#38bdf8', mid: '#2563eb', deep: '#0b1240', rings: ['#7dd3fc', '#fbbf24', '#a5b4fc'] },
  { core: '#c084fc', mid: '#7c3aed', deep: '#1a0b3d', rings: ['#e9d5ff', '#fbbf24', '#67e8f9'] },
  { core: '#2dd4bf', mid: '#0d9488', deep: '#06232a', rings: ['#99f6e4', '#fde047', '#7dd3fc'] },
  { core: '#fb923c', mid: '#ea580c', deep: '#2a0f06', rings: ['#fed7aa', '#fde047', '#f9a8d4'] },
  { core: '#f472b6', mid: '#db2777', deep: '#2a0620', rings: ['#fbcfe8', '#fde047', '#a5b4fc'] },
  { core: '#4ade80', mid: '#16a34a', deep: '#05240f', rings: ['#bbf7d0', '#fde047', '#7dd3fc'] },
];

export const getWarpTheme = (unitNumber?: number | null): WarpTheme => {
  if (!unitNumber || unitNumber < 1) return UNIT_THEMES[0];
  return UNIT_THEMES[(unitNumber - 1) % UNIT_THEMES.length];
};

const rnd = (i: number, salt: number) => {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

const STREAK_COUNT = 30;
// Launch hop: quick squash (anticipation) -> stretch up -> land.
const LAUNCH_HOP = {
  y: [0, 5, -44, 0],
  scaleY: [1, 0.84, 1.1, 1],
  scaleX: [1, 1.12, 0.94, 1],
};
const LAUNCH_HOP_TIMES = [0, 0.28, 0.68, 1];
const AT_REST = { y: 0, scaleX: 1, scaleY: 1, rotate: 0 };

/** True when the browser can render (and thus animate) a circle() clip-path. */
const supportsClipCircle = (() => {
  try {
    return (
      typeof CSS !== 'undefined' &&
      typeof CSS.supports === 'function' &&
      (CSS.supports('clip-path', 'circle(10px at 10px 10px)') ||
        CSS.supports('-webkit-clip-path', 'circle(10px at 10px 10px)'))
    );
  } catch {
    return false;
  }
})();

interface WipeGeometry {
  x: number;
  y: number;
  /** Radius that just covers the farthest corner of the loader. */
  r: number;
}

const statusFor = (pct: number) => {
  if (pct < 40) return 'Fuelling the rocket';
  if (pct < 80) return 'Loading your challenges';
  if (pct < 100) return 'Opening the portal';
  return 'Blast off!';
};


export interface LessonWarpLoaderProps {
  title: string;
  /** e.g. "Unit 2 · Lesson 3" */
  kicker?: string | null;
  unitNumber?: number | null;
  /** 0..100 */
  progress: number;
  phase: WarpPhase;
  tips?: string[];
  error?: string | null;
  onRetry?: () => void;
  onCancel?: () => void;
  className?: string;
}

export const LessonWarpLoader: React.FC<LessonWarpLoaderProps> = ({
  title,
  kicker,
  unitNumber,
  progress,
  phase,
  tips = WARP_TIPS,
  error,
  onRetry,
  onCancel,
  className = '',
}) => {
  const reduced = !!useReducedMotion();
  const theme = getWarpTheme(unitNumber);
  const pct = Math.min(100, Math.max(0, Math.round(progress)));
  const [tipIdx, setTipIdx] = useState(() => Math.floor(Math.random() * Math.max(1, tips.length)));

  useEffect(() => {
    if (tips.length < 2 || error) return;
    const t = window.setInterval(() => setTipIdx((i) => (i + 1) % tips.length), 2600);
    return () => window.clearInterval(t);
  }, [tips.length, error]);

  const leaving = phase === 'reveal';
  const hopping = phase === 'launch';
  const useWipe = !reduced && supportsClipCircle;

  // Measure where Chikoo sits so the circular wipe closes in on him.
  const rootRef = useRef<HTMLDivElement>(null);
  const mascotRef = useRef<HTMLDivElement>(null);
  const [wipe, setWipe] = useState<WipeGeometry | null>(null);
  useLayoutEffect(() => {
    // Measure once at launch (or at reveal if launch was skipped) so the
    // wipe's keyframes stay stable and never restart mid-animation.
    if (!useWipe || phase === 'loading' || (phase === 'reveal' && wipe)) return;
    const root = rootRef.current;
    const mascot = mascotRef.current;
    if (!root || !mascot) return;
    const rb = root.getBoundingClientRect();
    const mb = mascot.getBoundingClientRect();
    const x = mb.left + mb.width / 2 - rb.left;
    const y = mb.top + mb.height / 2 - rb.top;
    const r = Math.ceil(
      Math.max(Math.hypot(x, y), Math.hypot(rb.width - x, y), Math.hypot(x, rb.height - y), Math.hypot(rb.width - x, rb.height - y)) + 8
    );
    setWipe({ x, y, r });
  }, [phase, useWipe]);

  const rootAnimate = leaving
    ? useWipe
      ? {
          opacity: 1,
          clipPath: wipe
            ? [`circle(${wipe.r}px at ${wipe.x}px ${wipe.y}px)`, `circle(0px at ${wipe.x}px ${wipe.y}px)`]
            : ['circle(150% at 50% 40%)', 'circle(0% at 50% 40%)'],
        }
      : { opacity: 0 }
    : { opacity: 1 };
  const rootTransition = leaving
    ? { duration: WARP_REVEAL_MS / 1000, ease: useWipe ? ([0.55, 0, 0.9, 0.4] as const) : ('easeOut' as const) }
    : { duration: 0.18, ease: 'easeOut' as const };

  return (
    <motion.div
      ref={rootRef}
      initial={{ opacity: 0 }}
      animate={rootAnimate}
      transition={rootTransition}
      className={`absolute inset-0 flex flex-col items-center bg-white dark:bg-[#1f1e1d] text-slate-800 dark:text-white select-none ${className}`}
      style={leaving && useWipe ? { willChange: 'clip-path' } : undefined}
      role="status"
      aria-live="polite"
      aria-label={`Loading ${title}, ${pct} percent`}
    >
      <div className="flex-1 w-full max-w-[400px] flex flex-col items-center justify-center px-8">
        {/* Bouncing Chikoo + squashing shadow */}
        <div ref={mascotRef} className="relative w-36 h-40 flex items-end justify-center">
          <motion.img
            src={CHIKOO_PILOT_URL}
            alt=""
            draggable={false}
            className="relative z-10 w-32 h-32 object-contain"
            animate={
              error
                ? { y: 0, rotate: [0, -6, 6, 0] }
                : hopping
                ? reduced
                  ? AT_REST
                  : LAUNCH_HOP
                : leaving
                ? AT_REST
                : reduced
                ? { y: 0 }
                : { y: [0, -26, 0], scaleY: [1, 1.04, 0.94, 1], scaleX: [1, 0.97, 1.05, 1] }
            }
            transition={
              error
                ? { duration: 0.6, repeat: Infinity, repeatDelay: 1.2 }
                : hopping
                ? { duration: WARP_LAUNCH_MS / 1000, times: LAUNCH_HOP_TIMES, ease: 'easeOut' }
                : leaving
                ? { duration: 0.12 }
                : { duration: 0.75, repeat: Infinity, ease: 'easeInOut' }
            }
            style={{ transformOrigin: '50% 100%' }}
          />
          <motion.div
            className="absolute bottom-0 w-20 h-3 rounded-[50%] bg-slate-900/10 dark:bg-black/40"
            animate={
              reduced || error || leaving
                ? { scaleX: 1, opacity: 0.9 }
                : hopping
                ? { scaleX: [1, 1.15, 0.55, 1], opacity: [0.9, 1, 0.45, 0.9] }
                : { scaleX: [1, 0.6, 1], opacity: [0.9, 0.5, 0.9] }
            }
            transition={
              hopping
                ? { duration: WARP_LAUNCH_MS / 1000, times: LAUNCH_HOP_TIMES, ease: 'easeOut' }
                : { duration: 0.75, repeat: reduced || error || leaving ? 0 : Infinity, ease: 'easeInOut' }
            }
          />
        </div>

        {/* Level card: kicker + title, dealt in like a new card */}
        <div className="mt-5 w-full" style={{ perspective: 900 }}>
          <motion.div
            initial={reduced ? { opacity: 0 } : { opacity: 0, rotateX: -80, y: -28, scale: 0.9 }}
            animate={
              hopping && !reduced
                ? { opacity: 1, rotateX: 0, y: 0, scale: [1, 1.05, 1] }
                : { opacity: 1, rotateX: 0, y: 0, scale: 1 }
            }
            transition={
              reduced
                ? { duration: 0.2 }
                : hopping
                ? { duration: WARP_LAUNCH_MS / 1000, ease: 'easeOut' }
                : { type: 'spring', stiffness: 260, damping: 18, mass: 0.8, delay: 0.12, opacity: { duration: 0.15, delay: 0.12 } }
            }
            style={{ transformOrigin: '50% 0%', borderColor: theme.core }}
            className="relative w-full rounded-3xl border-2 border-b-[5px] bg-white dark:bg-[#2a2928] px-5 pt-4 pb-4 text-center"
          >
            {kicker && (
              <span
                className="inline-block px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-[0.14em] text-white"
                style={{ background: `linear-gradient(90deg, ${theme.core}, ${theme.mid})` }}
              >
                {kicker}
              </span>
            )}
            <h1 className={`${kicker ? 'mt-2' : ''} font-display font-black text-[21px] leading-tight tracking-tight line-clamp-2`}>{title}</h1>
          </motion.div>
        </div>

        {error ? (
          <div className="mt-7 w-full text-center">
            <p className="text-[14px] font-bold text-slate-500 dark:text-slate-400 leading-snug">{error}</p>
            <div className="mt-5 flex flex-col gap-2.5">
              {onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="w-full h-12 rounded-2xl bg-sky-500 text-white font-display font-black uppercase tracking-wider shadow-[0_5px_0_#0369a1] active:translate-y-1 active:shadow-none transition-all cursor-pointer"
                >
                  Try again
                </button>
              )}
              {onCancel && (
                <button
                  type="button"
                  onClick={onCancel}
                  className="w-full h-12 rounded-2xl bg-white dark:bg-transparent border-2 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-300 font-display font-black uppercase tracking-wider cursor-pointer"
                >
                  Go back
                </button>
              )}
            </div>
          </div>
        ) : (
          /* Thick progress bar */
          <div className="mt-6 w-full h-4 rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
            <motion.div
              className="relative h-full rounded-full"
              style={{ background: `linear-gradient(90deg, ${theme.core}, ${theme.mid})` }}
              initial={{ width: '6%' }}
              animate={{ width: `${Math.max(6, pct)}%` }}
              transition={{ type: 'spring', stiffness: 90, damping: 20 }}
            >
              <span className="absolute left-2 right-2 top-[3px] h-[4px] rounded-full bg-white/40" />
            </motion.div>
          </div>
        )}
      </div>

      {/* Rotating tip */}
      {!error && tips.length > 0 && (
        <div className="w-full max-w-[400px] px-8 pb-[max(env(safe-area-inset-bottom),2.5rem)] min-h-[92px]">
          <p className="text-center text-[10px] font-black uppercase tracking-[0.18em] text-sky-500">Tip</p>
          <AnimatePresence mode="wait">
            <motion.p
              key={tipIdx}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25 }}
              className="mt-1.5 text-center text-[14px] font-bold text-slate-500 dark:text-slate-400 leading-snug"
            >
              {tips[tipIdx % tips.length]?.replace(/^(Tip|Fun fact):\s*/i, '')}
            </motion.p>
          </AnimatePresence>
        </div>
      )}
    </motion.div>
  );
};

type DemoMode = 'fast' | 'slow' | 'error';

const DemoRun: React.FC<{ mode: DemoMode; onDone: () => void; fullScreen?: boolean }> = ({ mode, onDone, fullScreen }) => {
  const reduced = !!useReducedMotion();
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<WarpPhase>('loading');
  const [error, setError] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const add = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
    const start = performance.now();
    setProgress(10);
    const stepMs = mode === 'slow' ? 260 : 90;
    let p = 10;
    const tick = window.setInterval(() => {
      if (mode === 'error' && p >= 40) {
        window.clearInterval(tick);
        setError('Lesson is taking longer than expected to load. Please retry.');
        return;
      }
      p = Math.min(100, p + (p < 40 ? 15 : 9));
      setProgress(p);
      if (p >= 100) {
        window.clearInterval(tick);
        const dwell = reduced ? 0 : Math.max(0, WARP_MIN_DWELL_MS - (performance.now() - start));
        add(() => {
          if (!reduced) {
            try {
              soundManager.play('pop');
            } catch (_) {}
          }
          haptic('tap');
          setPhase('launch');
          add(() => {
            setRevealed(true);
            setPhase('reveal');
            add(onDone, reduced ? 260 : WARP_REVEAL_MS);
          }, reduced ? 0 : WARP_LAUNCH_MS);
        }, dwell);
      }
    }, stepMs);
    return () => {
      window.clearInterval(tick);
      timers.current.forEach((t) => window.clearTimeout(t));
      timers.current = [];
    };
  }, [mode, onDone, reduced]);

  const content = (
    <div className={fullScreen ? 'fixed inset-0 z-[99999]' : 'absolute inset-0'}>
      {revealed && (
        <div className="absolute inset-0 bg-white flex items-center justify-center">
          <span className="text-sm font-black text-slate-500">Lesson starts here</span>
        </div>
      )}
      <LessonWarpLoader
        title="How Robots See the World"
        kicker="Unit 2 · Lesson 3"
        unitNumber={2}
        progress={progress}
        phase={phase}
        error={error}
        onRetry={onDone}
        onCancel={onDone}
      />
    </div>
  );
  return fullScreen && typeof document !== 'undefined' ? createPortal(content, document.body) : content;
};

export const LessonWarpLoaderDemo: React.FC = () => {
  const [run, setRun] = useState(0);
  const [mode, setMode] = useState<DemoMode>('fast');
  const [active, setActive] = useState(true);
  const [fullScreen, setFullScreen] = useState(false);

  const start = (m: DemoMode, fs = false) => {
    setMode(m);
    setFullScreen(fs);
    setActive(true);
    setRun((r) => r + 1);
  };
  const handleDone = React.useCallback(() => {
    setActive(false);
    setFullScreen(false);
  }, []);

  return (
    <div className="space-y-3">
      <div className="relative w-full h-[560px] rounded-2xl overflow-hidden border border-sky-200/70 dark:border-slate-700 bg-white">
        {active && !fullScreen ? (
          <DemoRun key={run} mode={mode} onDone={handleDone} />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-center">
            <span className="text-sm font-black text-slate-700">Lesson started!</span>
            <span className="text-xs font-bold text-slate-400">Tap Replay to launch again</span>
          </div>
        )}
        {active && fullScreen && <DemoRun key={`fs-${run}`} mode={mode} onDone={handleDone} fullScreen />}
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => start('fast')}
          className="chikoo-press px-4 py-2.5 rounded-2xl bg-sky-500 text-white font-black text-xs shadow-[0_4px_0_#0369a1] cursor-pointer"
        >
          Replay
        </button>
        <button
          type="button"
          onClick={() => start('slow')}
          className="chikoo-press px-3.5 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold text-xs border border-slate-300 dark:border-slate-700 cursor-pointer"
        >
          Slow network
        </button>
        <button
          type="button"
          onClick={() => start('error')}
          className="chikoo-press px-3.5 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold text-xs border border-slate-300 dark:border-slate-700 cursor-pointer"
        >
          Error state
        </button>
        <button
          type="button"
          onClick={() => start('fast', true)}
          className="chikoo-press px-3.5 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold text-xs border border-slate-300 dark:border-slate-700 cursor-pointer"
        >
          Full screen
        </button>
      </div>
    </div>
  );
};

export default LessonWarpLoader;
