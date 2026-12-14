import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useReducedMotion } from 'framer-motion';
import {
  CHIKOO_POSE_URL,
  TRANSITION_BADGE_URL,
  TRANSITION_THEMES,
  preloadChikooPoses,
  TransitionTheme,
} from './transitionThemes';
import {
  BushesLayer,
  CaveLayer,
  CloudsLayer,
  DuoLoaderLayer,
  IntroTitleCard,
  JungleLayer,
  RocksLayer,
  SnowLayer,
  SpaceLayer,
  ThemeLayerProps,
  TransitionPhase,
} from './themeLayers';
import { Anim, AnimSpec, Ease, Frame } from './waapi';
import { playLessonIntro } from './introJingle';

/** How Chikoo arrives / idles / leaves for each world while the screen is covered. */
type Kf = Record<string, number | number[]>;
const POSE_MOTION: Record<Exclude<TransitionTheme, 'bushes'>, {
  enter: Kf;            // initial
  arrive: Kf;           // animate (keyframes ok), ends at rest
  arriveTimes?: number[];
  arriveEase: Ease;
  exit: Kf;             // exit (keyframes ok)
  exitTimes?: number[];
  idle: Record<string, number[]>;
  idleDuration: number;
  origin: string;
}> = {
  // skis in down the slope from the left, carves a little past centre and settles with a squash;
  // leaves with a crouch and a jump off to the right
  snow: {
    enter: { opacity: 1, x: -360, y: -80, rotate: -18, scaleX: 1, scaleY: 1 },
    arrive: { x: [-360, 26, -6, 0], y: [-80, 6, -2, 0], rotate: [-18, 9, -3, 0], scaleX: [1, 1, 1.08, 1], scaleY: [1, 1, 0.9, 1] },
    arriveTimes: [0, 0.7, 0.86, 1], arriveEase: 'easeOut',
    exit: { x: [0, -14, 60, 380], y: [0, 8, -60, 20], rotate: [0, -8, 6, 18], scaleY: [1, 0.86, 1.08, 1] },
    exitTimes: [0, 0.22, 0.5, 1],
    idle: { rotate: [-3, 3, -3], y: [0, -3, 0] }, idleDuration: 1.2, origin: '50% 100%',
  },
  // hops in rock-to-rock from the bottom-left in two arcs, squashes on each landing;
  // crouches, then one big hop out to the right
  rocks: {
    enter: { opacity: 1, x: -300, y: 120, rotate: -10, scaleX: 1, scaleY: 1 },
    arrive: {
      x: [-300, -150, -150, 0, 0, 0], y: [120, -60, 30, -70, 0, 0], rotate: [-10, -4, 0, 4, 0, 0],
      scaleX: [1, 0.96, 1.1, 0.96, 1.1, 1], scaleY: [1, 1.06, 0.86, 1.06, 0.88, 1],
    },
    arriveTimes: [0, 0.26, 0.44, 0.72, 0.86, 1], arriveEase: 'easeInOut',
    exit: { x: [0, -6, 160, 340], y: [0, 10, -120, 160], rotate: [0, -4, 8, 16], scaleY: [1, 0.84, 1.08, 1] },
    exitTimes: [0, 0.2, 0.55, 1],
    idle: { y: [0, -6, 0], scaleY: [1, 1.02, 1] }, idleDuration: 0.9, origin: '50% 100%',
  },
  // floats in spinning gently, then drifts weightlessly (unchanged: the user's favourite)
  space: {
    enter: { opacity: 0, scale: 0.2, rotate: -120 },
    arrive: { opacity: 1, scale: 1, rotate: 0 }, arriveEase: [0.34, 1.56, 0.64, 1],
    exit: { opacity: 0, scale: 0.2, rotate: 90 },
    idle: { y: [0, -12, 0], rotate: [-8, 8, -8] }, idleDuration: 2.2, origin: '50% 50%',
  },
  // glides in on his cloud from the right with a soft overshoot; leans back, then zooms out left
  clouds: {
    enter: { opacity: 1, x: 360, y: 30, rotate: 8 },
    arrive: { x: [360, -16, 4, 0], y: [30, -8, 2, 0], rotate: [8, -4, 1, 0] }, arriveTimes: [0, 0.72, 0.88, 1], arriveEase: [0.22, 1, 0.36, 1],
    exit: { x: [0, 22, -400], y: [0, 4, -40], rotate: [0, 6, -10] },
    exitTimes: [0, 0.25, 1],
    idle: { y: [0, -8, 0] }, idleDuration: 1.6, origin: '50% 100%',
  },
  // steps out of the dark with his headlamp: fades up from below with a little bounce, sways
  // like he is looking around; leaves by walking towards the light (grows and fades)
  cave: {
    enter: { opacity: 0, x: 0, y: 70, scale: 0.7, rotate: 0 },
    arrive: { opacity: [0, 1, 1, 1], y: [70, -14, 4, 0], scale: [0.7, 1.06, 0.98, 1] }, arriveTimes: [0, 0.6, 0.82, 1], arriveEase: 'easeOut',
    exit: { opacity: [1, 1, 0], scale: [1, 1.15, 1.7], y: [0, -6, -20] }, exitTimes: [0, 0.4, 1],
    idle: { rotate: [-4, 4, -4], y: [0, -4, 0] }, idleDuration: 1.8, origin: '50% 100%',
  },
  // pops up from the bottom through the leaves, waves, then runs off right after the paw prints
  jungle: {
    enter: { opacity: 1, x: 0, y: 320, rotate: 0, scaleX: 1, scaleY: 1 },
    arrive: { y: [320, -30, 8, 0], scaleY: [1, 1.06, 0.9, 1], scaleX: [1, 0.96, 1.08, 1], rotate: [0, -4, 2, 0] }, arriveTimes: [0, 0.62, 0.84, 1], arriveEase: 'easeOut',
    exit: { x: [0, -12, 120, 400], y: [0, 6, -50, -10], rotate: [0, -6, 8, 14], scaleY: [1, 0.86, 1.06, 1] }, exitTimes: [0, 0.2, 0.55, 1],
    idle: { rotate: [-3, 3, -3], y: [0, -6, 0] }, idleDuration: 1.1, origin: '50% 100%',
  },
  duo: {
    enter: { opacity: 0, y: 30 }, arrive: { opacity: 1, y: 0 }, arriveEase: 'easeOut',
    exit: { opacity: 0, y: -24 }, idle: { y: [0, -10, 0] }, idleDuration: 0.7, origin: '50% 100%',
  },
};

/**
 * framer-motion style "props -> keyframe arrays" into WAAPI frames.
 * `base` holds the values the element has before this animation (props not animated keep them);
 * scalars mean [from base, to value]; arrays are keyframes (with optional `times`).
 */
const toFrames = (base: Record<string, number>, kf: Kf, times?: number[], ease?: Ease): Frame[] => {
  const count = Math.max(2, ...Object.values(kf).map((v) => (Array.isArray(v) ? v.length : 2)));
  return Array.from({ length: count }, (_, i) => {
    const f: Record<string, number> = { ...base };
    for (const [prop, v] of Object.entries(kf)) {
      if (Array.isArray(v)) f[prop] = v[Math.min(i, v.length - 1)];
      else f[prop] = i === 0 ? base[prop] ?? (prop === 'opacity' || prop.startsWith('scale') ? 1 : 0) : v;
    }
    const frame = { ...f } as Frame;
    if (times && times[i] !== undefined) frame.offset = times[i];
    if (ease) frame.ease = ease;
    return frame;
  });
};

/** End state of a framer keyframe object (last value of every prop) on top of `base`. */
const endState = (base: Record<string, number>, kf: Kf): Record<string, number> => {
  const out = { ...base };
  for (const [prop, v] of Object.entries(kf)) out[prop] = Array.isArray(v) ? v[v.length - 1] : v;
  return out;
};

/** Pre-computed WAAPI specs (arrive, exit, idle) for a world's Chikoo pose. */
const poseSpecs = (theme: Exclude<TransitionTheme, 'bushes'>, delay: number, arriveDur: number, exitDur: number) => {
  const m = POSE_MOTION[theme];
  const enter = m.enter as Record<string, number>;
  const rest = endState(enter, m.arrive);
  const arrive: AnimSpec = { frames: toFrames(enter, m.arrive, m.arriveTimes), duration: arriveDur, delay, ease: m.arriveEase };
  const exit: AnimSpec = { frames: toFrames(rest, m.exit, m.exitTimes), duration: exitDur, ease: 'easeInOut' };
  const idle: AnimSpec = {
    frames: toFrames({}, m.idle as Kf),
    duration: m.idleDuration,
    delay: delay + arriveDur,
    iterations: Infinity,
    ease: 'easeInOut',
    // like framer: no idle pose is applied before the loop starts
    fill: 'none',
  };
  return { arrive, exit, idle };
};

/** Jungle: Chikoo swings in like a monkey on a vine hanging from the top of the screen. */
function VineSwingChikoo({ covered, arriveDur, delay, exitDur, label, labelColor }: { covered: boolean; arriveDur: number; delay: number; exitDur: number; label?: string | null; labelColor: string }) {
  // Image is 329x440; the gripping fist is at ~(62,100). Rendered 250px tall -> fist at (35, 57).
  const IMG_H = 250;
  const FIST = { x: 35, y: 57 };
  const vineLen = 'calc(50dvh - 10px)';
  return (
    <Anim
      className="absolute pointer-events-none"
      // hang the vine a bit left of centre so Chikoo's body (right of his fist) ends up centred
      style={{ left: 'calc(50% - 58px)', top: -20, width: 0, height: 0, transformOrigin: '0 0' }}
      animKey={covered ? 'swing-in' : 'swing-out'}
      spec={
        covered
          ? { frames: toFrames({}, { rotate: [-78, 18, -9, 4, 0] }, [0, 0.45, 0.7, 0.88, 1]), duration: arriveDur, delay, ease: 'easeInOut' }
          : { frames: toFrames({}, { rotate: [0, -16, 95] }, [0, 0.3, 1]), duration: exitDur, ease: 'easeInOut' }
      }
    >
      <Anim
        style={{ transformOrigin: '0 0' }}
        animKey="sway"
        spec={{
          frames: toFrames({}, { rotate: [0, 3.5, 0, -3.5, 0] }),
          duration: 2.4,
          delay: delay + arriveDur,
          iterations: Infinity,
          ease: 'easeInOut',
          fill: 'none',
        }}
      >
        {/* the vine, hanging from above the screen down to Chikoo's fist */}
        <div className="absolute" style={{ left: -3, top: 0, width: 6, height: vineLen, borderRadius: 3, background: 'linear-gradient(90deg,#3f7d24,#6cbf3c 55%,#3f7d24)' }}>
          {[18, 34, 52, 70, 86].map((pct, i) => (
            <span key={pct} className="absolute" style={{
              top: `${pct}%`, left: i % 2 ? 4 : -16, width: 16, height: 9, borderRadius: '0 80% 0 80%',
              background: i % 2 ? '#5fb236' : '#4c9a2a', transform: `rotate(${i % 2 ? 25 : -155}deg)`,
            }} />
          ))}
        </div>
        <img
          src={CHIKOO_POSE_URL.bushes.replace('chikoo-jungle', 'chikoo-jungle-swing')}
          alt=""
          draggable={false}
          onError={(e) => { (e.currentTarget as HTMLImageElement).src = CHIKOO_POSE_URL.bushes; }}
          className="absolute max-w-none drop-shadow-[0_10px_18px_rgba(0,0,0,0.25)]"
          style={{ height: IMG_H, left: -FIST.x, top: `calc(${vineLen} - ${FIST.y}px)` }}
        />
        {label && (
          <span className="absolute whitespace-nowrap px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider"
            style={{ left: 40, top: `calc(${vineLen} + ${IMG_H - FIST.y + 6}px)`, transform: 'translateX(-50%)', color: labelColor, background: 'rgba(0,0,0,0.22)' }}>
            {label}
          </span>
        )}
      </Anim>
    </Anim>
  );
}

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
  /** Lesson-open title card text (e.g. "What is AI?"); shown by themes that have a title card. */
  title?: string | null;
  /** Show the bouncing Chikoo in the centre while covered (world themes). Default true. */
  showMascot?: boolean;
  /** Force the reduced-motion fade (otherwise follows the OS setting). */
  reducedMotion?: boolean;
  /** Tip text for the 'duo' loader (random tip if omitted). */
  tip?: string;
  zIndex?: number;
  /**
   * When given, the 'hold' phase lasts at least holdMs AND until this is true (e.g. a lesson
   * still loading underneath). Chikoo keeps idling in the middle meanwhile.
   */
  ready?: boolean;
}

type Phase = 'idle' | TransitionPhase;

const LAYERS: Record<Exclude<TransitionTheme, 'duo'>, React.FC<ThemeLayerProps>> = {
  clouds: CloudsLayer,
  bushes: BushesLayer,
  rocks: RocksLayer,
  space: SpaceLayer,
  snow: SnowLayer,
  cave: CaveLayer,
  jungle: JungleLayer,
};

const BADGE_TEXT: Record<TransitionTheme, string> = {
  clouds: '#0369a1',
  bushes: '#ffffff',
  rocks: '#fff7ed',
  space: '#ffffff',
  snow: '#0369a1',
  cave: '#f5e9ff',
  jungle: '#ffffff',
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
  title,
  showMascot = true,
  reducedMotion,
  tip,
  zIndex = 99999,
  ready,
}) => {
  const meta = TRANSITION_THEMES[theme] || TRANSITION_THEMES.clouds;
  const osReduced = !!useReducedMotion();
  const reduced = reducedMotion ?? osReduced;

  const [phase, setPhase] = useState<Phase>('idle');
  const [runId, setRunId] = useState(0);
  const [holdDone, setHoldDone] = useState(false);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const onCoveredRef = useRef(onCovered);
  const onFinishedRef = useRef(onFinished);
  onCoveredRef.current = onCovered;
  onFinishedRef.current = onFinished;

  const cover = reduced ? 180 : coverMs ?? meta.coverMs;
  // A lesson-open title card needs time to be read: hold at least ~1.5 s when there is one.
  const baseHold = holdMs ?? meta.holdMs;
  const hold = reduced ? Math.min(baseHold, 400) : title && theme !== 'duo' ? Math.max(baseHold, 1500) : baseHold;
  const reveal = reduced ? 220 : revealMs ?? meta.revealMs;

  useEffect(() => {
    const clear = () => {
      timersRef.current.forEach((t) => clearTimeout(t));
      timersRef.current = [];
    };
    clear();
    if (!isActive) {
      setPhase('idle');
      setHoldDone(false);
      return;
    }
    const add = (cb: () => void, ms: number) => {
      timersRef.current.push(setTimeout(cb, ms));
    };
    setRunId((r) => r + 1);
    setHoldDone(false);
    setPhase('cover');
    // lesson-open intro: the world's little theme tune (title card lands on its big hit)
    if (title && !reduced) playLessonIntro(theme);
    add(() => {
      setPhase('hold');
      try {
        onCoveredRef.current?.();
      } catch (err) {
        console.error('[ThemedTransition] onCovered failed', err);
      }
      add(() => setHoldDone(true), hold);
    }, cover);
    return clear;
    // Timings are read once per run; restarting mid-run on prop churn would double-fire callbacks.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive]);

  // Leave the hold once its minimum time is up and whatever we wait for is ready.
  useEffect(() => {
    if (phase !== 'hold' || !holdDone || ready === false) return;
    setPhase('reveal');
    const t1 = setTimeout(() => {
      setPhase('idle');
      onFinishedRef.current?.();
    }, reveal);
    timersRef.current.push(t1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, holdDone, ready]);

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
        <Anim
          className="absolute inset-0 flex items-center justify-center"
          animKey={covered ? 'on' : 'off'}
          spec={
            covered
              ? { frames: [{ opacity: 0 }, { opacity: 1 }], duration: s.cover, ease: 'easeInOut' }
              : { frames: [{ opacity: 1 }, { opacity: 0 }], duration: s.reveal, ease: 'easeInOut' }
          }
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
        </Anim>
      ) : (
        <>
          {/* Coverage backstop: solid theme colour, only fully opaque while the shapes already cover. */}
          {theme !== 'duo' && (
            <Anim
              className="absolute inset-0"
              animKey={covered ? 'on' : 'off'}
              spec={
                covered
                  ? { frames: [{ opacity: 0, offset: 0 }, { opacity: 0, offset: 0.9 }, { opacity: 1, offset: 1 }], duration: s.cover }
                  : { frames: [{ opacity: 1 }, { opacity: 0 }], duration: s.reveal * 0.12 }
              }
              style={{ background: meta.solid }}
            />
          )}

          {Layer ? (
            <Layer phase={phase} cover={s.cover} hold={s.hold} reveal={s.reveal} label={label} title={title} />
          ) : (
            <DuoLoaderLayer phase={phase} cover={s.cover} hold={s.hold} reveal={s.reveal} label={label} tip={tip} />
          )}

          {/* Centre badge: Chikoo makes a world-specific entrance while the screen is covered. */}
          {theme !== 'duo' && showMascot && (() => {
            // Chikoo starts arriving a little before full cover and must have landed before the reveal.
            // Lands with ~40% of the hold left so he visibly rests in the middle before leaving.
            const delay = s.cover * 0.3;
            const arriveDur = Math.max(0.45, s.cover * 0.7 + s.hold * 0.6);
            const exitDur = Math.max(0.35, s.reveal * 0.75);
            // jungle (Unit 1): Chikoo drives the bus inside the layer itself
            if (theme === 'jungle') return null;
            if (theme === 'bushes') {
              return (
                <VineSwingChikoo covered={covered} arriveDur={arriveDur} delay={delay} exitDur={exitDur} label={title ? null : label} labelColor={BADGE_TEXT[theme]} />
              );
            }
            const pose = theme as Exclude<TransitionTheme, 'bushes'>;
            const m = POSE_MOTION[pose];
            const specs = poseSpecs(pose, delay, arriveDur, exitDur);
            return (
              <Anim
                className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none"
                animKey={covered ? 'arrive' : 'exit'}
                spec={covered ? specs.arrive : specs.exit}
                style={{ transformOrigin: m.origin }}
              >
                <Anim
                  as="img"
                  src={CHIKOO_POSE_URL[theme]}
                  alt=""
                  draggable={false}
                  onError={(e: React.SyntheticEvent<HTMLImageElement>) => {
                    (e.currentTarget as HTMLImageElement).src = TRANSITION_BADGE_URL;
                  }}
                  className="w-52 h-52 object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.25)]"
                  style={{ transformOrigin: m.origin }}
                  animKey="idle"
                  spec={specs.idle}
                />
                {label && !title && (
                  <span
                    className="mt-2 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider"
                    style={{
                      color: BADGE_TEXT[theme],
                      background: theme === 'clouds' || theme === 'snow' ? 'rgba(186,230,253,0.6)' : theme === 'cave' ? 'rgba(124,58,237,0.35)' : 'rgba(0,0,0,0.22)',
                    }}
                  >
                    {label}
                  </span>
                )}
              </Anim>
            );
          })()}

          {/* Lesson-open title card: "Unit N · Lesson M" + the lesson's name, cartoon-intro style */}
          {theme !== 'duo' && title && (
            <IntroTitleCard theme={theme} phase={phase} cover={s.cover} reveal={s.reveal} kicker={label} title={title} />
          )}
        </>
      )}
    </div>
  );

  return document.body ? createPortal(overlay, document.body) : overlay;
};

export default ThemedTransition;
