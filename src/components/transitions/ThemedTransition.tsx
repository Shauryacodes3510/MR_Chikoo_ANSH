import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  CHIKOO_POSE_URL,
  TRANSITION_BADGE_URL,
  TRANSITION_THEMES,
  preloadChikooPoses,
  TransitionTheme,
} from './transitionThemes';
import {
  BushesLayer,
  CloudsLayer,
  DuoLoaderLayer,
  RocksLayer,
  SnowLayer,
  SpaceLayer,
  ThemeLayerProps,
  TransitionPhase,
} from './themeLayers';

/** How Chikoo arrives / idles / leaves for each world while the screen is covered. */
const POSE_MOTION: Record<TransitionTheme, {
  enter: Record<string, number>;
  exit: Record<string, number>;
  idle: Record<string, number[]>;
  idleDuration: number;
  origin: string;
}> = {
  // slides in on the snow like a skier, little wobble
  snow: { enter: { opacity: 0, x: -160, rotate: -14 }, exit: { opacity: 0, x: 160, rotate: 10 }, idle: { rotate: [-5, 5, -5], x: [-4, 4, -4] }, idleDuration: 0.9, origin: '50% 100%' },
  // swings in on the vine like a pendulum
  bushes: { enter: { opacity: 0, x: -120, y: -60, rotate: -30 }, exit: { opacity: 0, x: 120, y: -60, rotate: 25 }, idle: { rotate: [-9, 9, -9] }, idleDuration: 1.1, origin: '30% 0%' },
  // drops from the top and lands with a squash, then hops
  rocks: { enter: { opacity: 0, y: -260 }, exit: { opacity: 0, y: -200 }, idle: { y: [0, -16, 0, 0], scaleY: [1, 1.04, 0.92, 1] }, idleDuration: 0.7, origin: '50% 100%' },
  // floats in spinning gently, then drifts weightlessly
  space: { enter: { opacity: 0, scale: 0.2, rotate: -120 }, exit: { opacity: 0, scale: 0.2, rotate: 90 }, idle: { y: [0, -12, 0], rotate: [-8, 8, -8] }, idleDuration: 2.2, origin: '50% 50%' },
  // glides in on his cloud from the right, soft bob
  clouds: { enter: { opacity: 0, x: 180, y: 20 }, exit: { opacity: 0, x: -180, y: -20 }, idle: { y: [0, -10, 0] }, idleDuration: 1.4, origin: '50% 100%' },
  duo: { enter: { opacity: 0, y: 30 }, exit: { opacity: 0, y: -24 }, idle: { y: [0, -10, 0] }, idleDuration: 0.7, origin: '50% 100%' },
};

if (typeof window !== 'undefined') preloadChikooPoses();

export type { TransitionTheme } from './transitionThemes';
export {
  getTransitionThemeForUnit,
  TRANSITION_THEMES,
  TRANSITION_THEME_LIST,
} from './transitionThemes';

/**
 * ThemedTransition: a full-screen "cover -> swap -> reveal" screen transition.
 *
 *   isActive false -> true starts it:
 *     'cover'  (coverMs)  the theme's shapes wipe in until the viewport is fully covered
 *     'hold'   (holdMs)   onCovered() fires at the start: swap the screen underneath now
 *     'reveal' (revealMs) the shapes wipe away, uncovering the new screen
 *     then onFinished() fires and the overlay unmounts.
 *
 * Under prefers-reduced-motion (or reducedMotion prop) it is a simple solid-colour fade.
 * Rendered in a portal on document.body so it escapes the phone-width column.
 */
export interface ThemedTransitionProps {
  isActive: boolean;
  theme: TransitionTheme;
  onCovered?: () => void;
  onFinished?: () => void;
  coverMs?: number;
  holdMs?: number;
  revealMs?: number;
  /** Small caption on the centre badge / loader, e.g. "Unit 3 · Lesson 2". */
  label?: string | null;
  /** Show the bouncing Chikoo in the centre while covered (world themes). Default true. */
  showMascot?: boolean;
  /** Force the reduced-motion fade (otherwise follows the OS setting). */
  reducedMotion?: boolean;
  /** Tip text for the 'duo' loader (random tip if omitted). */
  tip?: string;
  zIndex?: number;
}

type Phase = 'idle' | TransitionPhase;

const LAYERS: Record<Exclude<TransitionTheme, 'duo'>, React.FC<ThemeLayerProps>> = {
  clouds: CloudsLayer,
  bushes: BushesLayer,
  rocks: RocksLayer,
  space: SpaceLayer,
  snow: SnowLayer,
};

const BADGE_TEXT: Record<TransitionTheme, string> = {
  clouds: '#0369a1',
  bushes: '#ffffff',
  rocks: '#fff7ed',
  space: '#ffffff',
  snow: '#0369a1',
  duo: '#ffffff',
};

export const ThemedTransition: React.FC<ThemedTransitionProps> = ({
  isActive,
  theme,
  onCovered,
  onFinished,
  coverMs,
  holdMs,
  revealMs,
  label,
  showMascot = true,
  reducedMotion,
  tip,
  zIndex = 99999,
}) => {
  const meta = TRANSITION_THEMES[theme] || TRANSITION_THEMES.clouds;
  const osReduced = !!useReducedMotion();
  const reduced = reducedMotion ?? osReduced;

  const [phase, setPhase] = useState<Phase>('idle');
  const [runId, setRunId] = useState(0);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const onCoveredRef = useRef(onCovered);
  const onFinishedRef = useRef(onFinished);
  onCoveredRef.current = onCovered;
  onFinishedRef.current = onFinished;

  const cover = reduced ? 180 : coverMs ?? meta.coverMs;
  const hold = reduced ? Math.min(holdMs ?? meta.holdMs, 400) : holdMs ?? meta.holdMs;
  const reveal = reduced ? 220 : revealMs ?? meta.revealMs;

  useEffect(() => {
    const clear = () => {
      timersRef.current.forEach((t) => clearTimeout(t));
      timersRef.current = [];
    };
    clear();
    if (!isActive) {
      setPhase('idle');
      return;
    }
    const add = (cb: () => void, ms: number) => {
      timersRef.current.push(setTimeout(cb, ms));
    };
    setRunId((r) => r + 1);
    setPhase('cover');
    add(() => {
      setPhase('hold');
      try {
        onCoveredRef.current?.();
      } catch (err) {
        console.error('[ThemedTransition] onCovered failed', err);
      }
      add(() => {
        setPhase('reveal');
        add(() => {
          setPhase('idle');
          onFinishedRef.current?.();
        }, reveal);
      }, hold);
    }, cover);
    return clear;
    // Timings are read once per run; restarting mid-run on prop churn would double-fire callbacks.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive]);

  if (phase === 'idle' || typeof document === 'undefined') return null;

  const s = { cover: cover / 1000, hold: hold / 1000, reveal: reveal / 1000 };
  const covered = phase !== 'reveal';
  const Layer = theme === 'duo' ? null : LAYERS[theme] || CloudsLayer;

  const overlay = (
    <div
      key={runId}
      data-transition-theme={theme}
      className="fixed inset-0 overflow-hidden select-none pointer-events-auto"
      style={{ zIndex, width: '100vw', height: '100dvh', touchAction: 'none' }}
      role={theme === 'duo' ? 'status' : undefined}
      aria-label={theme === 'duo' ? 'Loading' : undefined}
      aria-hidden={theme === 'duo' ? undefined : true}
    >
      {reduced ? (
        <motion.div
          className="absolute inset-0 flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: covered ? 1 : 0 }}
          transition={{ duration: covered ? s.cover : s.reveal, ease: 'easeInOut' }}
          style={{ background: meta.solid }}
        >
          {showMascot && (
            <img
              src={CHIKOO_POSE_URL[theme]}
              alt=""
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = TRANSITION_BADGE_URL;
              }}
              className="w-32 h-32 object-contain"
            />
          )}
        </motion.div>
      ) : (
        <>
          {/* Coverage backstop: solid theme colour, only fully opaque while the shapes already cover. */}
          {theme !== 'duo' && (
            <motion.div
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={covered ? { opacity: phase === 'hold' ? 1 : [0, 0, 1] } : { opacity: 0 }}
              transition={
                covered
                  ? { duration: phase === 'hold' ? 0 : s.cover, times: [0, 0.9, 1] }
                  : { duration: s.reveal * 0.12 }
              }
              style={{ background: meta.solid }}
            />
          )}

          {Layer ? (
            <Layer phase={phase} cover={s.cover} hold={s.hold} reveal={s.reveal} label={label} />
          ) : (
            <DuoLoaderLayer phase={phase} cover={s.cover} hold={s.hold} reveal={s.reveal} label={label} tip={tip} />
          )}

          {/* Centre badge: Chikoo hops in while the screen is covered. */}
          {theme !== 'duo' && showMascot && (
            <AnimatePresence>
              {covered && (
                <motion.div
                  key="badge"
                  className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none"
                  initial={POSE_MOTION[theme].enter}
                  animate={{ opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 }}
                  exit={{ ...POSE_MOTION[theme].exit, transition: { duration: 0.2, ease: 'easeIn' } }}
                  transition={{ duration: 0.42, delay: s.cover * 0.55, ease: [0.34, 1.56, 0.64, 1] }}
                >
                  <motion.img
                    src={CHIKOO_POSE_URL[theme]}
                    alt=""
                    draggable={false}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = TRANSITION_BADGE_URL;
                    }}
                    className="w-52 h-52 object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.25)]"
                    style={{ transformOrigin: POSE_MOTION[theme].origin }}
                    animate={POSE_MOTION[theme].idle}
                    transition={{ duration: POSE_MOTION[theme].idleDuration, repeat: Infinity, ease: 'easeInOut' }}
                  />
                  {label && (
                    <span
                      className="mt-2 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider"
                      style={{
                        color: BADGE_TEXT[theme],
                        background: theme === 'clouds' || theme === 'snow' ? 'rgba(186,230,253,0.6)' : 'rgba(0,0,0,0.22)',
                      }}
                    >
                      {label}
                    </span>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </>
      )}
    </div>
  );

  return document.body ? createPortal(overlay, document.body) : overlay;
};

export default ThemedTransition;
