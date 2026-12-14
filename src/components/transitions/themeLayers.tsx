import React, { useMemo } from 'react';
import { Anim, AnimSpec } from './waapi';
import { WARP_TIPS } from '../ui/LessonWarpLoader';
import { CHIKOO_POSE_URL, TRANSITION_BADGE_URL } from './transitionThemes';

/**
 * Visual layers for each themed screen transition. Purely presentational:
 * ThemedTransition drives `phase` and the timings.
 *
 * Every theme fully covers the viewport at the end of 'cover', stays covered
 * through 'hold', and uncovers during 'reveal'. Only transform / opacity are
 * animated, through WAAPI (see ./waapi), so everything runs on the compositor and keeps
 * moving while the main thread is busy mounting the lesson underneath.
 */

export type TransitionPhase = 'cover' | 'hold' | 'reveal';

export interface ThemeLayerProps {
  phase: TransitionPhase;
  /** seconds */
  cover: number;
  /** seconds */
  hold: number;
  /** seconds */
  reveal: number;
  label?: string | null;
  /** Big title for a lesson-open title card (e.g. "What is AI?"); only some themes show it. */
  title?: string | null;
}

/** Deterministic pseudo-random in [0, 1). */
export const rnd = (i: number, salt: number) => {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
const EASE_IN: [number, number, number, number] = [0.64, 0, 0.78, 0];
const EASE_IN_OUT: [number, number, number, number] = [0.65, 0, 0.35, 1];
const EASE_BACK_OUT: [number, number, number, number] = [0.34, 1.4, 0.64, 1];

const covering = (p: TransitionPhase) => p !== 'reveal';

/* ------------------------------------------------------------------ */
/* CLOUDS                                                             */
/* ------------------------------------------------------------------ */

const CloudBank: React.FC<{
  side: 'left' | 'right';
  phase: TransitionPhase;
  cover: number;
  reveal: number;
  width: string;
  color: string;
  shade: string;
  delay: number;
  salt: number;
}> = ({ side, phase, cover, reveal, width, color, shade, delay, salt }) => {
  const dir = side === 'left' ? -1 : 1;
  const on = covering(phase);
  const inner = side === 'left' ? 'right' : 'left';
  const puffs = useMemo(
    () =>
      Array.from({ length: 8 }, (_, i) => ({
        size: 26 + rnd(i, salt) * 16,
        top: i * 14 - 4 + rnd(i, salt + 1) * 4,
      })),
    [salt]
  );
  return (
    <Anim
      animKey={on ? 'on' : 'off'}
      spec={
        on
          ? { frames: [{ x: `${dir * 135}%` }, { x: '0%' }], duration: cover, delay, ease: EASE_OUT }
          : { frames: [{ x: '0%' }, { x: `${dir * 140}%` }], duration: reveal, delay: delay * 0.5, ease: EASE_IN }
      }
      className="absolute top-[-6%] bottom-[-6%]"
      style={{ [side]: 0, width, background: color } as React.CSSProperties}
    >
      {puffs.map((p, i) => (
        <span
          key={i}
          className="absolute rounded-full"
          style={{
            width: `${p.size}vmin`,
            height: `${p.size}vmin`,
            top: `${p.top}%`,
            [inner]: `-${p.size * 0.42}vmin`,
            background: color,
            boxShadow: `inset ${dir * 1.4}vmin -1.6vmin 0 ${shade}`,
          } as React.CSSProperties}
        />
      ))}
    </Anim>
  );
};

export const CloudsLayer: React.FC<ThemeLayerProps> = ({ phase, cover, reveal }) => (
  <>
    <CloudBank side="left" phase={phase} cover={cover} reveal={reveal} width="62%" color="#cfe8fb" shade="rgba(125,180,230,0.45)" delay={0} salt={1} />
    <CloudBank side="right" phase={phase} cover={cover} reveal={reveal} width="62%" color="#cfe8fb" shade="rgba(125,180,230,0.45)" delay={0} salt={2} />
    <CloudBank side="left" phase={phase} cover={cover} reveal={reveal} width="54%" color="#ffffff" shade="rgba(186,224,253,0.7)" delay={0.07} salt={3} />
    <CloudBank side="right" phase={phase} cover={cover} reveal={reveal} width="54%" color="#ffffff" shade="rgba(186,224,253,0.7)" delay={0.07} salt={4} />
  </>
);

/* ------------------------------------------------------------------ */
/* BUSHES                                                             */
/* ------------------------------------------------------------------ */

const BushHalf: React.FC<{
  side: 'left' | 'right';
  phase: TransitionPhase;
  cover: number;
  reveal: number;
  color: string;
  leaf: string;
  delay: number;
  salt: number;
  flowers?: boolean;
}> = ({ side, phase, cover, reveal, color, leaf, delay, salt, flowers }) => {
  const dir = side === 'left' ? -1 : 1;
  const on = covering(phase);
  const inner = side === 'left' ? 'right' : 'left';
  const top = useMemo(
    () => Array.from({ length: 5 }, (_, i) => ({ size: 24 + rnd(i, salt) * 14, left: i * 24 - 6 })),
    [salt]
  );
  const edge = useMemo(
    () => Array.from({ length: 7 }, (_, i) => ({ size: 20 + rnd(i, salt + 3) * 12, top: i * 16 + 2 })),
    [salt]
  );
  const leaves = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => ({
        left: 6 + rnd(i, salt + 5) * 84,
        top: 4 + rnd(i, salt + 6) * 90,
        rot: rnd(i, salt + 7) * 360,
        size: 4 + rnd(i, salt + 8) * 4,
      })),
    [salt]
  );
  return (
    <Anim
      animKey={on ? 'on' : 'off'}
      spec={
        on
          ? { frames: [{ x: '0%', y: '115%' }, { x: '0%', y: '0%' }], duration: cover, delay, ease: EASE_BACK_OUT }
          : { frames: [{ x: '0%', y: '0%' }, { x: `${dir * 125}%`, y: '0%' }], duration: reveal, delay: delay * 0.4, ease: EASE_IN }
      }
      className="absolute bottom-[-4%] h-[108%]"
      style={{ [side]: 0, width: '57%', background: color } as React.CSSProperties}
    >
      {top.map((b, i) => (
        <span
          key={`t${i}`}
          className="absolute rounded-full"
          style={{ width: `${b.size}vmin`, height: `${b.size}vmin`, left: `${b.left}%`, top: `-${b.size * 0.45}vmin`, background: color }}
        />
      ))}
      {edge.map((b, i) => (
        <span
          key={`e${i}`}
          className="absolute rounded-full"
          style={{ width: `${b.size}vmin`, height: `${b.size}vmin`, top: `${b.top}%`, [inner]: `-${b.size * 0.4}vmin`, background: color } as React.CSSProperties}
        />
      ))}
      {leaves.map((l, i) => (
        <span
          key={`l${i}`}
          className="absolute"
          style={{
            left: `${l.left}%`,
            top: `${l.top}%`,
            width: `${l.size}vmin`,
            height: `${l.size * 0.55}vmin`,
            background: leaf,
            borderRadius: '0 100% 0 100%',
            transform: `rotate(${l.rot}deg)`,
          }}
        />
      ))}
      {flowers &&
        [0, 1, 2].map((i) => (
          <span
            key={`f${i}`}
            className="absolute rounded-full"
            style={{
              left: `${15 + rnd(i, salt + 9) * 65}%`,
              top: `${10 + rnd(i, salt + 10) * 75}%`,
              width: '3.2vmin',
              height: '3.2vmin',
              background: '#fde047',
              boxShadow: '0 0 0 1.3vmin #f9a8d4',
            }}
          />
        ))}
    </Anim>
  );
};

const FlyingLeaves: React.FC<{ phase: TransitionPhase; reveal: number }> = ({ phase, reveal }) => {
  const leaves = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => ({
        x: (rnd(i, 31) - 0.5) * 90,
        y: -20 - rnd(i, 32) * 45,
        rot: (rnd(i, 33) - 0.5) * 540,
        delay: rnd(i, 34) * 0.15,
      })),
    []
  );
  if (phase !== 'reveal') return null;
  return (
    <>
      {leaves.map((l, i) => (
        <Anim
          as="span"
          key={i}
          animKey="fly"
          className="absolute left-1/2 top-1/2"
          spec={{
            frames: [
              { x: 0, y: 0, rotate: 0, opacity: 1, scale: 0.6 },
              { x: `${l.x}vw`, y: `${l.y}vh`, rotate: l.rot, opacity: 0, scale: 1.2 },
            ],
            duration: reveal * 1.2,
            delay: l.delay,
            ease: 'easeOut',
          }}
          style={{
            width: '5vmin',
            height: '2.8vmin',
            background: i % 2 ? '#51cf66' : '#8ce99a',
            borderRadius: '0 100% 0 100%',
          }}
        />
      ))}
    </>
  );
};

export const BushesLayer: React.FC<ThemeLayerProps> = ({ phase, cover, reveal }) => (
  <>
    <BushHalf side="left" phase={phase} cover={cover} reveal={reveal} color="#1f7a35" leaf="#2b9348" delay={0} salt={11} />
    <BushHalf side="right" phase={phase} cover={cover} reveal={reveal} color="#1f7a35" leaf="#2b9348" delay={0.05} salt={12} />
    <BushHalf side="left" phase={phase} cover={cover} reveal={reveal} color="#40a050" leaf="#69c174" delay={0.1} salt={13} flowers />
    <BushHalf side="right" phase={phase} cover={cover} reveal={reveal} color="#40a050" leaf="#69c174" delay={0.14} salt={14} flowers />
    <FlyingLeaves phase={phase} reveal={reveal} />
  </>
);

/* ------------------------------------------------------------------ */
/* ROCKS                                                              */
/* ------------------------------------------------------------------ */

const BOULDER_SHAPES = [
  '46% 54% 58% 42% / 52% 44% 56% 48%',
  '60% 40% 45% 55% / 45% 58% 42% 55%',
  '38% 62% 52% 48% / 58% 46% 54% 42%',
];
const BOULDER_COLORS = ['#8d6e63', '#a1887f', '#795548', '#9e8a78', '#6d4c41'];

/** Camera shake when the boulder wall lands (framer: x/y keyframes, easeOut per segment). */
const ROCK_SHAKE: AnimSpec = {
  frames: [
    { x: 0, y: 0 },
    { x: -7, y: 4 },
    { x: 6, y: -3 },
    { x: -4, y: 2 },
    { x: 2, y: 0 },
    { x: 0, y: 0 },
  ],
  duration: 0.32,
  ease: 'easeOut',
};

export const RocksLayer: React.FC<ThemeLayerProps> = ({ phase, cover, reveal }) => {
  const on = covering(phase);
  const edgeBoulders = useMemo(
    () =>
      Array.from({ length: 6 }, (_, i) => ({
        left: i * 18 - 6 + rnd(i, 41) * 6,
        size: 24 + rnd(i, 42) * 14,
        color: BOULDER_COLORS[i % BOULDER_COLORS.length],
        shape: BOULDER_SHAPES[i % BOULDER_SHAPES.length],
        spin: (rnd(i, 43) - 0.5) * 60,
      })),
    []
  );
  const wallRocks = useMemo(
    () =>
      Array.from({ length: 9 }, (_, i) => ({
        left: 4 + rnd(i, 44) * 80,
        top: 10 + rnd(i, 45) * 70,
        size: 9 + rnd(i, 46) * 12,
        color: BOULDER_COLORS[(i + 2) % BOULDER_COLORS.length],
        shape: BOULDER_SHAPES[(i + 1) % BOULDER_SHAPES.length],
      })),
    []
  );
  const dust = useMemo(
    () => Array.from({ length: 8 }, (_, i) => ({ left: i * 13 + rnd(i, 47) * 6, size: 16 + rnd(i, 48) * 12 })),
    []
  );

  return (
    <Anim
      className="absolute inset-0"
      animKey={phase === 'hold' ? 'shake' : 'still'}
      spec={phase === 'hold' ? ROCK_SHAKE : null}
    >
      <Anim
        className="absolute left-[-4%] right-[-4%] top-[-12%] h-[114%]"
        animKey={on ? 'on' : 'off'}
        spec={
          on
            ? {
                frames: [
                  { y: '-125%', offset: 0, ease: 'easeIn' },
                  { y: '0%', offset: 0.72, ease: 'easeOut' },
                  { y: '-2.5%', offset: 0.86, ease: 'easeIn' },
                  { y: '0%', offset: 1 },
                ],
                duration: cover,
              }
            : { frames: [{ y: '0%' }, { y: '125%' }], duration: reveal, ease: EASE_IN }
        }
        style={{
          background: 'linear-gradient(180deg, #c58a4f 0%, #a86f3c 45%, #8a5a32 100%)',
        }}
      >
        {/* canyon strata */}
        {[22, 44, 66, 84].map((t, i) => (
          <span
            key={t}
            className="absolute left-[-5%] right-[-5%]"
            style={{
              top: `${t}%`,
              height: `${3 + (i % 2) * 2}vmin`,
              background: i % 2 ? 'rgba(90,52,24,0.28)' : 'rgba(255,214,160,0.22)',
              borderRadius: '50% 40% 55% 45%',
            }}
          />
        ))}
        {wallRocks.map((r, i) => (
          <span
            key={`w${i}`}
            className="absolute"
            style={{
              left: `${r.left}%`,
              top: `${r.top}%`,
              width: `${r.size}vmin`,
              height: `${r.size * 0.8}vmin`,
              background: r.color,
              borderRadius: r.shape,
              boxShadow: 'inset -1vmin -1.4vmin 0 rgba(0,0,0,0.2), inset 0.8vmin 0.8vmin 0 rgba(255,255,255,0.14)',
            }}
          />
        ))}
        {edgeBoulders.map((b, i) => (
          <Anim
            as="span"
            key={`b${i}`}
            className="absolute"
            animKey={on ? 'on' : 'off'}
            spec={
              on
                ? { frames: [{ rotate: b.spin }, { rotate: 0 }], duration: cover, ease: EASE_OUT }
                : { frames: [{ rotate: 0 }, { rotate: -b.spin }], duration: reveal, ease: EASE_IN }
            }
            style={{
              left: `${b.left}%`,
              bottom: `-${b.size * 0.4}vmin`,
              width: `${b.size}vmin`,
              height: `${b.size * 0.85}vmin`,
              background: b.color,
              borderRadius: b.shape,
              boxShadow: 'inset -1.6vmin -2vmin 0 rgba(0,0,0,0.22), inset 1.2vmin 1.2vmin 0 rgba(255,255,255,0.16)',
            }}
          />
        ))}
      </Anim>

      {phase !== 'cover' &&
        dust.map((d, i) => (
          <Anim
            as="span"
            key={`d${i}`}
            className="absolute rounded-full"
            animKey="puff"
            spec={{
              frames: [{ scale: 0.3, opacity: 0.95, y: 0 }, { scale: 1.9, opacity: 0, y: '-6vh' }],
              duration: 0.75,
              delay: i * 0.02,
              ease: 'easeOut',
            }}
            style={{
              left: `${d.left}%`,
              bottom: `-${d.size * 0.3}vmin`,
              width: `${d.size}vmin`,
              height: `${d.size}vmin`,
              background: '#ead7b7',
            }}
          />
        ))}
    </Anim>
  );
};

/* ------------------------------------------------------------------ */
/* SPACE                                                              */
/* ------------------------------------------------------------------ */

export const SpaceLayer: React.FC<ThemeLayerProps> = ({ phase, cover, reveal }) => {
  const on = covering(phase);
  const stars = useMemo(
    () =>
      Array.from({ length: 46 }, (_, i) => ({
        left: rnd(i, 51) * 100,
        top: rnd(i, 52) * 100,
        size: 0.5 + rnd(i, 53) * 1.1,
        tw: 0.8 + rnd(i, 54) * 1.2,
      })),
    []
  );
  const streaks = useMemo(() => Array.from({ length: 16 }, (_, i) => ({ angle: i * 22.5 + rnd(i, 55) * 10, len: 18 + rnd(i, 56) * 16 })), []);

  return (
    <>
      {/* The portal disc: grows from the centre to cover, collapses back to reveal. */}
      <Anim
        className="absolute left-1/2 top-1/2 rounded-full overflow-hidden"
        animKey={on ? 'on' : 'off'}
        spec={
          on
            ? { frames: [{ scale: 0, rotate: 0 }, { scale: 1, rotate: 90 }], duration: cover, ease: EASE_IN_OUT }
            : { frames: [{ scale: 1, rotate: 90 }, { scale: 0, rotate: 220 }], duration: reveal, ease: EASE_IN }
        }
        style={{
          width: '160vmax',
          height: '160vmax',
          marginLeft: '-80vmax',
          marginTop: '-80vmax',
          background: 'radial-gradient(circle at 50% 50%, #4c3aa8 0%, #2a1f78 22%, #18124a 48%, #0e0a2e 75%)',
          boxShadow: '0 0 0 1.4vmax rgba(167,139,250,0.55), 0 0 8vmax 3vmax rgba(99,102,241,0.55)',
        }}
      >
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background:
              'repeating-conic-gradient(from 0deg, rgba(196,181,253,0.16) 0deg 9deg, rgba(0,0,0,0) 9deg 24deg)',
          }}
        />
      </Anim>

      {/* Warp streaks shooting out from the centre */}
      {streaks.map((s, i) => (
        <div key={`s${i}`} className="absolute left-1/2 top-1/2" style={{ transform: `rotate(${s.angle}deg)` }}>
          {/* x and (scaleX, opacity) have different keyframe counts in the original, so they run
              on two nested elements: outer = translate, inner = stretch + fade. Restarts every phase. */}
          <Anim
            as="span"
            className="absolute block"
            animKey={phase}
            spec={{
              frames: [{ x: '2vmax' }, { x: '30vmax' }],
              duration: (on ? cover : reveal) * 0.9,
              delay: rnd(i, 57) * 0.12,
              ease: 'easeOut',
            }}
          >
            <Anim
              as="span"
              className="absolute block rounded-full"
              animKey={phase}
              spec={{
                frames: [
                  { scaleX: 0, opacity: 0 },
                  { scaleX: 1, opacity: 1 },
                  { scaleX: 0.4, opacity: 0 },
                ],
                duration: (on ? cover : reveal) * 0.9,
                delay: rnd(i, 57) * 0.12,
                ease: 'easeOut',
              }}
              style={{
                width: `${s.len}vmax`,
                height: '0.35vmax',
                marginTop: '-0.17vmax',
                transformOrigin: 'left center',
                background: 'linear-gradient(90deg, rgba(255,255,255,0), #e0e7ff 60%, #ffffff)',
              }}
            />
          </Anim>
        </div>
      ))}

      {/* Starfield: fades in once covered, then zooms past on reveal (warp). */}
      <Anim
        className="absolute inset-0"
        animKey={on ? 'on' : 'off'}
        spec={
          on
            ? { frames: [{ opacity: 0, scale: 1 }, { opacity: 1, scale: 1 }], duration: cover * 0.4, delay: cover * 0.55 }
            : { frames: [{ opacity: 1, scale: 1 }, { opacity: 0, scale: 2.6 }], duration: reveal * 0.8, ease: EASE_IN }
        }
      >
        {stars.map((s, i) => (
          <Anim
            as="span"
            key={i}
            className="absolute rounded-full bg-white"
            animKey="twinkle"
            spec={{
              frames: [{ opacity: 0.35 }, { opacity: 1 }, { opacity: 0.35 }],
              duration: s.tw,
              delay: rnd(i, 58),
              iterations: Infinity,
              ease: 'easeInOut',
              fill: 'none',
            }}
            style={{
              left: `${s.left}%`,
              top: `${s.top}%`,
              width: `${s.size}vmin`,
              height: `${s.size}vmin`,
              boxShadow: '0 0 1vmin rgba(199,210,254,0.9)',
            }}
          />
        ))}
        {/* ringed planet */}
        <Anim
          className="absolute right-[10%] top-[12%]"
          animKey={on ? 'on' : 'off'}
          spec={
            on
              ? { frames: [{ scale: 0, rotate: -20 }, { scale: 1, rotate: -12 }], duration: 0.4, delay: cover * 0.6, ease: EASE_BACK_OUT }
              : { frames: [{ scale: 1, rotate: -12 }, { scale: 0, rotate: 30 }], duration: 0.4, ease: EASE_BACK_OUT }
          }
          style={{ width: '16vmin', height: '16vmin' }}
        >
          <span
            className="absolute inset-0 rounded-full"
            style={{ background: 'radial-gradient(circle at 35% 30%, #fde68a, #f59e0b 55%, #b45309)' }}
          />
          <span
            className="absolute rounded-[50%]"
            style={{
              left: '-30%',
              right: '-30%',
              top: '38%',
              height: '24%',
              border: '0.9vmin solid rgba(253,230,138,0.85)',
              borderTopColor: 'transparent',
            }}
          />
        </Anim>
        <span
          className="absolute left-[12%] bottom-[16%] rounded-full"
          style={{ width: '7vmin', height: '7vmin', background: 'radial-gradient(circle at 35% 30%, #a5f3fc, #22d3ee 55%, #0e7490)' }}
        />
      </Anim>
    </>
  );
};

/* ------------------------------------------------------------------ */
/* SNOW                                                               */
/* ------------------------------------------------------------------ */

export const SnowLayer: React.FC<ThemeLayerProps> = ({ phase, cover, reveal, hold }) => {
  const on = covering(phase);
  const mounds = useMemo(
    () => Array.from({ length: 8 }, (_, i) => ({ size: 26 + rnd(i, 61) * 16, top: i * 13 - 2 })),
    []
  );
  const flakes = useMemo(
    () =>
      Array.from({ length: 34 }, (_, i) => ({
        left: rnd(i, 62) * 100,
        size: 1 + rnd(i, 63) * 1.8,
        dur: 1.1 + rnd(i, 64) * 1.1,
        drift: (rnd(i, 65) - 0.5) * 16,
        delay: -rnd(i, 66) * 2,
        star: i % 4 === 0,
      })),
    []
  );
  const total = cover + hold + reveal;

  return (
    <>
      {/* Tilted drift sweeping right -> left */}
      <div className="absolute inset-0" style={{ transform: 'rotate(-9deg) scale(1.5)' }}>
        <Anim
          className="absolute top-[-5%] bottom-[-5%] left-0 w-full"
          animKey={on ? 'on' : 'off'}
          spec={
            on
              ? { frames: [{ x: '135%' }, { x: '0%' }], duration: cover, ease: EASE_OUT }
              : { frames: [{ x: '0%' }, { x: '-140%' }], duration: reveal, ease: EASE_IN }
          }
          style={{
            background: 'linear-gradient(90deg, #ffffff 0%, #eef7ff 40%, #d6ebff 100%)',
          }}
        >
          {mounds.map((m, i) => (
            <React.Fragment key={i}>
              <span
                className="absolute rounded-full"
                style={{
                  width: `${m.size}vmin`,
                  height: `${m.size}vmin`,
                  top: `${m.top}%`,
                  left: `-${m.size * 0.45}vmin`,
                  background: '#ffffff',
                  boxShadow: 'inset 1.4vmin -1.6vmin 0 rgba(147,197,253,0.45)',
                }}
              />
              <span
                className="absolute rounded-full"
                style={{
                  width: `${m.size * 0.9}vmin`,
                  height: `${m.size * 0.9}vmin`,
                  top: `${m.top + 5}%`,
                  right: `-${m.size * 0.4}vmin`,
                  background: '#d6ebff',
                }}
              />
            </React.Fragment>
          ))}
          {[18, 47, 73].map((t, i) => (
            <span
              key={`sp${i}`}
              className="absolute text-sky-300 font-black select-none"
              style={{ top: `${t}%`, left: `${25 + i * 22}%`, fontSize: '5vmin' }}
            >
              ✦
            </span>
          ))}
        </Anim>
      </div>

      {/* Flurry of snowflakes over everything */}
      <Anim
        className="absolute inset-0"
        animKey={on ? 'on' : 'off'}
        spec={
          on
            ? { frames: [{ opacity: 0 }, { opacity: 1 }], duration: 0.2 }
            : { frames: [{ opacity: 1 }, { opacity: 0 }], duration: reveal * 0.6, delay: reveal * 0.4 }
        }
      >
        {flakes.map((f, i) => (
          <Anim
            as="span"
            key={i}
            className="absolute top-0 select-none"
            animKey="fall"
            spec={{
              frames: [{ x: 0, y: '-8vh', rotate: 0 }, { x: `${f.drift}vw`, y: '108vh', rotate: 180 }],
              duration: f.dur,
              delay: f.delay,
              iterations: Math.ceil(total / f.dur) + 2,
              ease: 'linear',
            }}
            style={
              f.star
                ? { left: `${f.left}%`, fontSize: `${f.size * 2.2}vmin`, color: '#7cc4ff', lineHeight: 1 }
                : {
                    left: `${f.left}%`,
                    width: `${f.size}vmin`,
                    height: `${f.size}vmin`,
                    borderRadius: '9999px',
                    background: '#ffffff',
                    boxShadow: '0 0 0.8vmin rgba(59,130,246,0.55)',
                  }
            }
          >
            {f.star ? '❄' : null}
          </Anim>
        ))}
      </Anim>
    </>
  );
};

/* ------------------------------------------------------------------ */
/* DUO-STYLE CHIKOO LOADER                                            */
/* ------------------------------------------------------------------ */

const DUO_TIMES = [0, 0.45, 0.85, 1];
const DUO_HOP: AnimSpec = {
  frames: [
    { y: 0, scaleX: 1.08, scaleY: 0.9 },
    { y: -30, scaleX: 0.96, scaleY: 1.06 },
    { y: 0, scaleX: 1.12, scaleY: 0.86 },
    { y: 0, scaleX: 1, scaleY: 1 },
  ].map((f, i) => ({ ...f, offset: DUO_TIMES[i] })),
  duration: 0.62,
  iterations: Infinity,
  ease: 'easeInOut',
};
const DUO_SHADOW: AnimSpec = {
  frames: [
    { scaleX: 1, opacity: 0.9 },
    { scaleX: 0.6, opacity: 0.5 },
    { scaleX: 1, opacity: 0.9 },
    { scaleX: 1, opacity: 0.9 },
  ].map((f, i) => ({ ...f, offset: DUO_TIMES[i] })),
  duration: 0.62,
  iterations: Infinity,
  ease: 'easeInOut',
};

export const DuoLoaderLayer: React.FC<ThemeLayerProps & { tip?: string }> = ({
  phase,
  cover,
  hold,
  reveal,
  label,
  tip,
}) => {
  const on = covering(phase);
  const pickedTip = useMemo(() => tip || WARP_TIPS[Math.floor(Math.random() * WARP_TIPS.length)], [tip]);
  // Progress bar: a full-width bar slid in from the left with translateX (compositor) instead of
  // animating its width. Visible fill: 6% -> 18% during cover -> 100% during hold.
  const barSpec: AnimSpec =
    phase === 'cover'
      ? { frames: [{ x: '-94%' }, { x: '-82%' }], duration: cover, ease: 'easeInOut' }
      : { frames: [{ x: '-82%' }, { x: '0%' }], duration: hold * 0.92, ease: 'easeInOut' };

  return (
    <Anim
      className="absolute left-0 right-0 top-[-6vh] h-[112vh] flex flex-col items-center justify-center px-6"
      animKey={on ? 'on' : 'off'}
      spec={
        on
          ? { frames: [{ y: '105%' }, { y: '0%' }], duration: cover, ease: EASE_BACK_OUT }
          : { frames: [{ y: '0%' }, { y: '-108%' }], duration: reveal, ease: EASE_IN }
      }
      style={{
        background: '#1cb0f6',
        borderRadius: '48px 48px 0 0',
      }}
    >
      {/* skirt below the panel so the overshoot never shows a gap at the bottom */}
      <span className="absolute left-0 right-0 top-full h-[40vh]" style={{ background: '#1cb0f6' }} />
      {/* flat decorative dots */}
      <span className="absolute left-[8%] top-[18%] w-16 h-16 rounded-full bg-white/10" />
      <span className="absolute right-[10%] top-[30%] w-10 h-10 rounded-full bg-white/10" />
      <span className="absolute left-[14%] bottom-[22%] w-12 h-12 rounded-full bg-white/10" />

      <div className="relative flex flex-col items-center w-full max-w-[360px]">
        <Anim
          as="img"
          src={CHIKOO_POSE_URL.duo}
          alt=""
          draggable={false}
          onError={(e: React.SyntheticEvent<HTMLImageElement>) => {
            (e.currentTarget as HTMLImageElement).src = TRANSITION_BADGE_URL;
          }}
          className="w-40 h-40 object-contain select-none drop-shadow-[0_8px_14px_rgba(0,0,0,0.18)]"
          style={{ transformOrigin: '50% 100%' }}
          animKey="hop"
          spec={DUO_HOP}
        />
        <Anim
          as="span"
          className="block w-20 h-3 rounded-full bg-black/15 -mt-1"
          animKey="hop"
          spec={DUO_SHADOW}
        />

        {label && (
          <span className="mt-5 px-3 py-1 rounded-full bg-white/20 text-white text-[11px] font-black uppercase tracking-wider">
            {label}
          </span>
        )}
        <h2 className="mt-3 text-white text-2xl font-black tracking-tight text-center">Getting things ready…</h2>

        <div className="mt-5 w-[82%] h-5 rounded-full bg-white/25 overflow-hidden">
          <Anim
            className="h-full w-full rounded-full relative"
            animKey={phase === 'cover' ? 'cover' : 'fill'}
            spec={barSpec}
            style={{ background: '#ffc800' }}
          >
            <span className="absolute left-2 right-2 top-1 h-1.5 rounded-full bg-white/45" />
          </Anim>
        </div>

        <p className="mt-6 text-white/95 text-sm font-bold text-center leading-snug max-w-[290px]">{pickedTip}</p>
      </div>
    </Anim>
  );
};

/* ------------------------------------------------------------------ */
/* CAVE (Unit 2)                                                      */
/* The camera rushes into the crystal cave (the same art as the       */
/* Unit 2 lesson background) while dark rock walls close in from the  */
/* sides. Inside, crystals twinkle, the lantern flickers and bats     */
/* flap past. Then we fly out through the glowing tunnel at the end   */
/* and the light opens onto the lesson.                               */
/* ------------------------------------------------------------------ */

const CAVE_ART = '/lesson_bgs/unit2_cave.webp';
if (typeof window !== 'undefined') { const i = new Image(); i.src = CAVE_ART; }

/** Where the bright tunnel exit sits in the cave art (as % of the screen). */
const CAVE_TUNNEL = { x: 50, y: 63 };
/** Crystal clusters in the art that get a twinkle. */
const CAVE_SPARKLES = [
  { x: 6, y: 6, s: 5 }, { x: 18, y: 3, s: 3.5 }, { x: 4, y: 66, s: 5.5 }, { x: 14, y: 72, s: 4 },
  { x: 88, y: 43, s: 4.5 }, { x: 94, y: 65, s: 5 }, { x: 70, y: 60, s: 3 }, { x: 30, y: 60, s: 3 },
];

const Sparkle: React.FC<{ x: number; y: number; s: number; delay: number }> = ({ x, y, s, delay }) => (
  <Anim
    as="span"
    className="absolute"
    animKey="tw"
    spec={{ frames: [{ scale: 0, rotate: 0, opacity: 0 }, { scale: 1, rotate: 45, opacity: 1, offset: 0.45 }, { scale: 0, rotate: 90, opacity: 0 }], duration: 0.9, delay, iterations: Infinity, ease: 'easeInOut' }}
    style={{ left: `${x}%`, top: `${y}%`, width: `${s}vmin`, height: `${s}vmin`, marginLeft: `-${s / 2}vmin`, marginTop: `-${s / 2}vmin`, opacity: 0 }}
  >
    <span className="absolute inset-0" style={{ background: 'radial-gradient(circle, #fff 0 12%, rgba(216,180,254,0.9) 30%, rgba(216,180,254,0) 70%)' }} />
    <span className="absolute left-1/2 top-0 bottom-0 w-[14%] -ml-[7%] bg-white" style={{ clipPath: 'polygon(50% 0, 100% 50%, 50% 100%, 0 50%)' }} />
    <span className="absolute top-1/2 left-0 right-0 h-[14%] -mt-[7%] bg-white" style={{ clipPath: 'polygon(0 50%, 50% 0, 100% 50%, 50% 100%)' }} />
  </Anim>
);

const Bat: React.FC<{ top: number; size: number; delay: number; dur: number; flip?: boolean }> = ({ top, size, delay, dur, flip }) => (
  <Anim
    className="absolute left-0"
    animKey="fly"
    spec={{ frames: [{ x: flip ? '-20vw' : '110vw', y: 0, opacity: 1 }, { x: '45vw', y: -size * 3, opacity: 1, offset: 0.5 }, { x: flip ? '110vw' : '-20vw', y: size, opacity: 1 }], duration: dur, delay, ease: 'linear', fill: 'both' }}
    style={{ top: `${top}%`, width: `${size}vmin`, height: `${size * 0.5}vmin`, opacity: 0 }}
  >
    <Anim
      className="absolute inset-0"
      animKey="flap"
      spec={{ frames: [{ scaleY: 1 }, { scaleY: -0.6 }, { scaleY: 1 }], duration: 0.22, iterations: Infinity, ease: 'easeInOut' }}
    >
      <svg viewBox="0 0 100 50" className="w-full h-full" style={{ transform: flip ? 'scaleX(-1)' : undefined }}>
        <path d="M50 18 C45 8 40 10 38 16 C30 4 14 6 0 14 C10 16 14 22 14 28 C22 22 28 24 32 30 C36 24 42 26 46 32 L50 40 L54 32 C58 26 64 24 68 30 C72 24 78 22 86 28 C86 22 90 16 100 14 C86 6 70 4 62 16 C60 10 55 8 50 18 Z" fill="#1a0f2e" />
        <circle cx="46" cy="20" r="1.6" fill="#fde047" /><circle cx="54" cy="20" r="1.6" fill="#fde047" />
      </svg>
    </Anim>
  </Anim>
);

const CAVE_ROCK = '#140a26';

export const CaveLayer: React.FC<ThemeLayerProps> = ({ phase, cover, hold, reveal }) => {
  const on = covering(phase);
  const motes = useMemo(
    () => Array.from({ length: 10 }, (_, i) => ({ left: 10 + rnd(i, 75) * 80, top: 30 + rnd(i, 76) * 50, size: 0.7 + rnd(i, 77) * 1.1, rise: 8 + rnd(i, 78) * 12 })),
    []
  );
  const origin = `${CAVE_TUNNEL.x}% ${CAVE_TUNNEL.y}%`;
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: on ? undefined : 'transparent' }}>
      {/* THE CAVE: rush in (zoom 1.7 -> 1), then fly out through the tunnel (zoom into the exit and fade) */}
      <Anim
        className="absolute inset-0"
        animKey={on ? 'on' : 'off'}
        spec={
          on
            ? { frames: [{ scale: 1.7, opacity: 0 }, { scale: 1.15, opacity: 1, offset: 0.55 }, { scale: 1 }], duration: cover, ease: EASE_OUT }
            : { frames: [{ scale: 1, opacity: 1 }, { scale: 2.2, opacity: 1, offset: 0.55 }, { scale: 5, opacity: 0 }], duration: reveal, ease: EASE_IN }
        }
        style={{ transformOrigin: origin }}
      >
        {/* slow push-in while we wait */}
        <Anim
          className="absolute inset-0"
          animKey={phase === 'hold' ? 'push' : 'still'}
          spec={phase === 'hold' ? { frames: [{ scale: 1 }, { scale: 1.07 }], duration: Math.max(1, hold * 2), ease: 'easeOut', fill: 'forwards' } : null}
          style={{ transformOrigin: origin }}
        >
          <img src={CAVE_ART} alt="" draggable={false} className="absolute inset-0 w-full h-full object-cover" style={{ objectPosition: 'center 60%' }} />
          {/* headlamp darkness: dark edges, light pool in the middle that breathes */}
          <Anim
            className="absolute inset-0"
            animKey="lamp"
            spec={{ frames: [{ opacity: 0.85 }, { opacity: 0.6 }, { opacity: 0.85 }], duration: 1.6, iterations: Infinity, ease: 'easeInOut' }}
            style={{ background: 'radial-gradient(60% 45% at 50% 52%, rgba(10,4,25,0) 0%, rgba(10,4,25,0.25) 60%, rgba(8,3,20,0.7) 100%)' }}
          />
          {/* the lantern in the art flickers */}
          <Anim
            as="span"
            className="absolute rounded-full"
            animKey="lantern"
            spec={{ frames: [{ opacity: 0.55, scale: 0.9 }, { opacity: 1, scale: 1.1, offset: 0.2 }, { opacity: 0.7, scale: 0.95, offset: 0.45 }, { opacity: 0.95, scale: 1.05, offset: 0.7 }, { opacity: 0.55, scale: 0.9 }], duration: 0.9, iterations: Infinity }}
            style={{ left: '85%', top: '12%', width: '26vmin', height: '26vmin', marginLeft: '-13vmin', marginTop: '-13vmin', background: 'radial-gradient(circle, rgba(255,214,120,0.75) 0%, rgba(255,170,60,0.25) 40%, rgba(255,170,60,0) 70%)' }}
          />
          {/* the tunnel exit glows */}
          <Anim
            as="span"
            className="absolute rounded-full"
            animKey="tunnel"
            spec={{ frames: [{ opacity: 0.5, scale: 0.9 }, { opacity: 0.95, scale: 1.1 }, { opacity: 0.5, scale: 0.9 }], duration: 1.8, iterations: Infinity, ease: 'easeInOut' }}
            style={{ left: `${CAVE_TUNNEL.x}%`, top: `${CAVE_TUNNEL.y}%`, width: '44vmin', height: '30vmin', marginLeft: '-22vmin', marginTop: '-15vmin', background: 'radial-gradient(closest-side, rgba(255,236,170,0.8), rgba(255,200,100,0.25) 55%, rgba(255,200,100,0))' }}
          />
          {phase !== 'cover' && CAVE_SPARKLES.map((p, i) => <Sparkle key={i} x={p.x} y={p.y} s={p.s} delay={i * 0.17} />)}
          {phase === 'hold' && motes.map((m, i) => (
            <Anim
              as="span"
              key={`m${i}`}
              className="absolute rounded-full"
              animKey="drift"
              spec={{ frames: [{ y: 0, opacity: 0 }, { y: `-${m.rise * 0.5}vmin`, opacity: 1, offset: 0.4 }, { y: `-${m.rise}vmin`, opacity: 0 }], duration: 1.6 + rnd(i, 79), delay: rnd(i, 80) * 0.5, iterations: Infinity, ease: 'easeInOut' }}
              style={{ left: `${m.left}%`, top: `${m.top}%`, width: `${m.size}vmin`, height: `${m.size}vmin`, background: '#7dd3fc', boxShadow: '0 0 1.6vmin 0.4vmin rgba(125,211,252,0.7)', opacity: 0 }}
            />
          ))}
        </Anim>
      </Anim>

      {/* ROCK WALLS in the foreground: slam in from the sides/top, rush past the camera on the way out */}
      {(['left', 'right'] as const).map((side) => {
        const d = side === 'left' ? -1 : 1;
        return (
          <Anim
            key={side}
            className="absolute top-[-5%] bottom-[-5%] w-[24%]"
            animKey={on ? 'on' : 'off'}
            spec={
              on
                ? { frames: [{ x: `${d * 105}%` }, { x: `${d * -4}%`, offset: 0.75 }, { x: '0%' }], duration: cover, ease: EASE_OUT }
                : { frames: [{ x: '0%', scale: 1 }, { x: `${d * 120}%`, scale: 1.6 }], duration: reveal * 0.7, ease: EASE_IN }
            }
            style={{
              [side]: '-6%',
              background: `linear-gradient(${side === 'left' ? 90 : 270}deg, ${CAVE_ROCK} 0%, #1c0f33 60%, #2b1a48 100%)`,
              filter: 'drop-shadow(0 0 12px rgba(0,0,0,0.6))',
              clipPath: side === 'left'
                ? 'polygon(0 0, 62% 0, 48% 10%, 70% 22%, 52% 34%, 78% 48%, 56% 60%, 74% 74%, 50% 86%, 66% 100%, 0 100%)'
                : 'polygon(100% 0, 38% 0, 52% 12%, 30% 24%, 50% 36%, 24% 50%, 46% 62%, 28% 76%, 52% 88%, 36% 100%, 100% 100%)',
              transformOrigin: side === 'left' ? '0% 50%' : '100% 50%',
            } as React.CSSProperties}
          />
        );
      })}
      <Anim
        className="absolute left-[-5%] right-[-5%] top-[-2%] h-[11%]"
        animKey={on ? 'on' : 'off'}
        spec={on ? { frames: [{ y: '-110%' }, { y: '6%', offset: 0.8 }, { y: '0%' }], duration: cover, delay: cover * 0.1, ease: EASE_OUT } : { frames: [{ y: '0%', scale: 1 }, { y: '-130%', scale: 1.5 }], duration: reveal * 0.6, ease: EASE_IN }}
        style={{
          background: `linear-gradient(180deg, ${CAVE_ROCK} 40%, #1c0f33 100%)`,
          clipPath: 'polygon(0 0, 100% 0, 100% 55%, 95% 90%, 90% 50%, 82% 72%, 75% 45%, 66% 100%, 58% 48%, 48% 70%, 40% 42%, 32% 85%, 24% 48%, 15% 68%, 8% 40%, 3% 75%, 0 45%)',
        }}
      />

      {/* bats flap across while we wait */}
      {phase === 'hold' && (
        <>
          <Bat top={20} size={18} delay={0.05} dur={Math.max(0.9, hold * 1.1)} />
          <Bat top={30} size={13} delay={0.25} dur={Math.max(1, hold * 1.3)} />
          <Bat top={14} size={11} delay={0.4} dur={Math.max(1.1, hold * 1.4)} flip />
        </>
      )}

      {/* light at the end of the tunnel floods out as we fly through it */}
      {phase === 'reveal' && (
        <Anim
          className="absolute rounded-full"
          animKey="light"
          spec={{ frames: [{ scale: 0.2, opacity: 0 }, { scale: 2.5, opacity: 0.95, offset: 0.45 }, { scale: 6, opacity: 0 }], duration: reveal, ease: EASE_OUT }}
          style={{ left: `${CAVE_TUNNEL.x}%`, top: `${CAVE_TUNNEL.y}%`, width: '60vmin', height: '60vmin', marginLeft: '-30vmin', marginTop: '-30vmin', background: 'radial-gradient(closest-side, rgba(255,250,220,1) 0%, rgba(255,226,150,0.85) 45%, rgba(255,210,120,0) 100%)' }}
        />
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* JUNGLE (Unit 1, forest trail with the dogs and the bus)            */
/* A sunny storybook forest pops up: the sky drops in from the top,   */
/* the hills, trees and dirt road spring up from the bottom. Chikoo's */
/* yellow bus with the two puppies drives in along the trail and      */
/* bounces to a stop, then zooms off as the scene folds away.         */
/* ------------------------------------------------------------------ */

const TreeRow: React.FC<{
  count: number; top: string; size: number; canopy: string[]; trunk: string; salt: number;
  phase: TransitionPhase; cover: number; hold: number; delay: number; drift: number;
}> = ({ count, top, size, canopy, trunk, salt, phase, cover, hold, delay, drift }) => {
  const on = covering(phase);
  const trees = useMemo(
    () => Array.from({ length: count }, (_, i) => ({
      left: (i / (count - 1)) * 120 - 10 + (rnd(i, salt) - 0.5) * 8,
      s: size * (0.8 + rnd(i, salt + 1) * 0.45),
      c: canopy[i % canopy.length],
      pine: rnd(i, salt + 2) > 0.62,
    })),
    [count, size, canopy, salt]
  );
  return (
    <Anim
      className="absolute left-0 right-0"
      animKey={phase === 'hold' ? 'drift' : 'still'}
      spec={phase === 'hold' ? { frames: [{ x: 0 }, { x: `${drift}vmin` }], duration: Math.max(0.8, hold * 1.6), ease: 'linear', fill: 'forwards' } : null}
      style={{ top, height: 0 }}
    >
      {trees.map((t, i) => (
        <Anim
          as="span"
          key={i}
          className="absolute"
          animKey={on ? 'on' : 'off'}
          spec={on ? { frames: [{ scaleY: 0, scaleX: 0.6 }, { scaleY: 1.12, scaleX: 0.95, offset: 0.7 }, { scaleY: 1, scaleX: 1 }], duration: cover * 0.55, delay: delay + i * 0.025, ease: 'easeOut' } : null}
          style={{ left: `${t.left}%`, bottom: 0, width: `${t.s}vmin`, height: `${t.s * 1.35}vmin`, marginLeft: `-${t.s / 2}vmin`, transformOrigin: '50% 100%' }}
        >
          <span className="absolute left-1/2 bottom-0 -translate-x-1/2" style={{ width: '16%', height: '42%', background: trunk, borderRadius: '30% 30% 0 0' }} />
          {t.pine ? (
            <span className="absolute left-0 right-0 bottom-[22%] top-0" style={{ background: `linear-gradient(90deg, ${t.c} 50%, rgba(0,0,0,0.12) 50%), ${t.c}`, clipPath: 'polygon(50% 0, 82% 38%, 70% 38%, 96% 74%, 80% 74%, 100% 100%, 0 100%, 20% 74%, 4% 74%, 30% 38%, 18% 38%)' }} />
          ) : (
            <>
              <span className="absolute rounded-full" style={{ left: '0%', right: '30%', top: '26%', bottom: '24%', background: t.c, boxShadow: 'inset -1.2vmin -1.2vmin 0 rgba(0,0,0,0.12)' }} />
              <span className="absolute rounded-full" style={{ left: '30%', right: '0%', top: '22%', bottom: '28%', background: t.c, boxShadow: 'inset -1.2vmin -1.2vmin 0 rgba(0,0,0,0.14)' }} />
              <span className="absolute rounded-full" style={{ left: '14%', right: '14%', top: '0%', bottom: '42%', background: t.c, boxShadow: 'inset 1vmin 1vmin 0 rgba(255,255,255,0.18), inset -1vmin -1vmin 0 rgba(0,0,0,0.1)' }} />
            </>
          )}
        </Anim>
      ))}
    </Anim>
  );
};

/** Colours of the lesson-open title card per world. */
const TITLE_STYLE: Record<string, { fill: string; stroke: string; glow: string; pill: string; pillEdge: string; burst: string; top: string }> = {
  jungle: { fill: '#ffe14d', stroke: '#5a2d0c', glow: 'rgba(0,0,0,0.35)', pill: '#e8590c', pillEdge: '#9a3412', burst: 'rgba(255,244,190,0.7)', top: '7%' },
  cave: { fill: '#f5e9ff', stroke: '#3b0764', glow: 'rgba(192,132,252,0.85)', pill: '#7c3aed', pillEdge: '#3b0764', burst: 'rgba(196,181,253,0.45)', top: '13%' },
  bushes: { fill: '#fff36b', stroke: '#14532d', glow: 'rgba(0,0,0,0.35)', pill: '#16a34a', pillEdge: '#14532d', burst: 'rgba(240,255,200,0.55)', top: '8%' },
  space: { fill: '#ffffff', stroke: '#4c1d95', glow: 'rgba(103,232,249,0.9)', pill: '#db2777', pillEdge: '#831843', burst: 'rgba(165,243,252,0.4)', top: '8%' },
  default: { fill: '#ffe14d', stroke: '#1e3a8a', glow: 'rgba(0,0,0,0.35)', pill: '#2563eb', pillEdge: '#1e3a8a', burst: 'rgba(255,255,255,0.5)', top: '8%' },
};

/**
 * Cartoon-show title card for a lesson opening: the "Unit N · Lesson M" pill drops in, then the
 * lesson's title bounces in letter by letter on a spinning starburst. Used by every world.
 */
export const IntroTitleCard: React.FC<{ theme: string; phase: TransitionPhase; cover: number; reveal: number; kicker?: string | null; title: string }> = ({ theme, phase, cover, reveal, kicker, title }) => {
  const ts = TITLE_STYLE[theme] || TITLE_STYLE.default;
  const on = covering(phase);
  const words = title.trim().split(/\s+/);
  const big = title.length <= 12 ? 46 : title.length <= 20 ? 38 : 30;
  const start = cover * 0.95;
  let n = 0;
  return (
    <Anim
      className="absolute left-0 right-0 flex flex-col items-center px-4 pointer-events-none"
      style={{ top: ts.top, zIndex: 5 }}
      animKey={on ? 'on' : 'off'}
      spec={on ? null : { frames: [{ y: 0, scale: 1, opacity: 1 }, { y: 20, scale: 1.05, opacity: 1, offset: 0.25 }, { y: -260, scale: 0.8, opacity: 0 }], duration: reveal * 0.8, ease: 'easeIn' }}
    >
      {/* spinning starburst behind the title */}
      <Anim
        className="absolute left-1/2 top-[58%] w-[120vmin] h-[120vmin] -ml-[60vmin] -mt-[60vmin]"
        animKey="burst-in"
        spec={{ frames: [{ scale: 0, opacity: 0 }, { scale: 1, opacity: 1 }], duration: 0.35, delay: start, ease: EASE_BACK_OUT }}
        style={{ opacity: 0 }}
      >
        <Anim
          className="absolute inset-0 rounded-full"
          animKey="spin"
          spec={{ frames: [{ rotate: 0 }, { rotate: 360 }], duration: 14, iterations: Infinity, ease: 'linear' }}
          style={{
            background: `repeating-conic-gradient(${ts.burst} 0deg 9deg, rgba(255,255,255,0) 9deg 22.5deg)`,
            WebkitMaskImage: 'radial-gradient(circle, #000 0%, #000 18%, transparent 52%)',
            maskImage: 'radial-gradient(circle, #000 0%, #000 18%, transparent 52%)',
          }}
        />
      </Anim>
      {kicker && (
        <Anim
          as="span"
          className="relative mb-2 px-3.5 py-1 rounded-full text-[12px] font-black uppercase tracking-[0.14em] text-white"
          animKey="kicker"
          spec={{ frames: [{ y: -40, opacity: 0, scale: 0.6 }, { y: 4, opacity: 1, scale: 1.08, offset: 0.7 }, { y: 0, opacity: 1, scale: 1 }], duration: 0.4, delay: start - 0.1, ease: 'easeOut' }}
          style={{ background: ts.pill, boxShadow: `0 3px 0 ${ts.pillEdge}, 0 6px 14px rgba(0,0,0,0.25)`, opacity: 0 }}
        >
          {kicker}
        </Anim>
      )}
      <div className="relative flex flex-wrap justify-center gap-x-[0.28em] font-display font-black leading-[1.05] text-center" style={{ fontSize: big }}>
        {words.map((w, wi) => (
          <span key={wi} className="inline-flex whitespace-nowrap">
            {Array.from(w).map((ch, ci) => {
              const i = n++;
              return (
                <Anim
                  as="span"
                  key={ci}
                  className="inline-block"
                  animKey="pop"
                  spec={{
                    frames: [
                      { y: -70, scale: 0.3, rotate: (i % 2 ? 1 : -1) * 25, opacity: 0 },
                      { y: 8, scale: 1.25, rotate: (i % 2 ? -1 : 1) * 6, opacity: 1, offset: 0.6 },
                      { y: -3, scale: 0.95, rotate: 0, opacity: 1, offset: 0.82 },
                      { y: 0, scale: 1, rotate: 0, opacity: 1 },
                    ],
                    duration: 0.42,
                    delay: start + 0.08 + i * 0.045,
                    ease: 'easeOut',
                  }}
                  style={{
                    opacity: 0,
                    color: ts.fill,
                    WebkitTextStroke: `6px ${ts.stroke}`,
                    paintOrder: 'stroke fill',
                    textShadow: `0 5px 0 ${ts.stroke}, 0 9px 18px ${ts.glow}`,
                  }}
                >
                  {ch}
                </Anim>
              );
            })}
          </span>
        ))}
      </div>
    </Anim>
  );
};

export const JungleLayer: React.FC<ThemeLayerProps> = ({ phase, cover, hold, reveal, label, title }) => {
  const on = covering(phase);
  // the bus rolls in during the second half of the cover and stops with time to rest in the hold
  const busIn = Math.max(0.5, cover * 0.55 + hold * 0.55);
  const dust = useMemo(() => Array.from({ length: 5 }, (_, i) => ({ dx: 6 + i * 7, size: 5 + rnd(i, 91) * 5 })), []);
  return (
    <div className="absolute inset-0">
      {/* SKY: drops in from the top */}
      <Anim
        className="absolute left-0 right-0 top-0 h-[62%] overflow-hidden"
        animKey={on ? 'on' : 'off'}
        spec={on ? { frames: [{ y: '-102%' }, { y: '0%' }], duration: cover * 0.8, ease: EASE_OUT } : { frames: [{ y: '0%' }, { y: '-104%' }], duration: reveal, delay: reveal * 0.1, ease: EASE_IN }}
        style={{ background: 'linear-gradient(180deg,#5cc3f5 0%,#9be0ff 55%,#fff1c1 100%)' }}
      >
        {/* sun + slowly turning rays (the title card's starburst replaces it) */}
        {!title && <div className="absolute" style={{ right: '8%', top: '9%', width: '26vmin', height: '26vmin' }}>
          <Anim
            className="absolute -inset-[60%]"
            animKey="rays"
            spec={{ frames: [{ rotate: 0 }, { rotate: 90 }], duration: 6, iterations: Infinity, ease: 'linear' }}
            style={{ background: 'repeating-conic-gradient(rgba(255,236,150,0.55) 0deg 10deg, rgba(255,236,150,0) 10deg 30deg)', borderRadius: '50%', WebkitMaskImage: 'radial-gradient(circle, #000 30%, transparent 70%)', maskImage: 'radial-gradient(circle, #000 30%, transparent 70%)' }}
          />
          <span className="absolute inset-0 rounded-full" style={{ background: 'radial-gradient(circle at 40% 38%, #fff8c4 0%, #ffd84a 55%, #ffb627 100%)', boxShadow: '0 0 6vmin 2vmin rgba(255,214,90,0.6)' }} />
        </div>}
        {/* clouds drifting */}
        {[{ l: 6, t: 14, w: 28 }, { l: 46, t: 30, w: 22 }].map((c, i) => (
          <Anim
            key={i}
            className="absolute"
            animKey="cloud"
            spec={{ frames: [{ x: 0 }, { x: `${i ? -8 : 10}vmin` }], duration: 4, iterations: Infinity, ease: 'easeInOut' }}
            style={{ left: `${c.l}%`, top: `${c.t}%`, width: `${c.w}vmin`, height: `${c.w * 0.38}vmin` }}
          >
            <span className="absolute left-0 right-0 bottom-0 h-[60%] rounded-full bg-white" />
            <span className="absolute left-[18%] w-[42%] top-0 h-[90%] rounded-full bg-white" />
            <span className="absolute left-[46%] w-[36%] top-[22%] h-[70%] rounded-full bg-white" />
          </Anim>
        ))}
      </Anim>

      {/* GROUND: hills, trees, trail and grass spring up from the bottom */}
      <Anim
        className="absolute left-0 right-0 bottom-0 h-[64%]"
        animKey={on ? 'on' : 'off'}
        spec={on ? { frames: [{ y: '102%' }, { y: '-3%', offset: 0.8 }, { y: '0%' }], duration: cover, ease: EASE_OUT } : { frames: [{ y: '0%' }, { y: '104%' }], duration: reveal, ease: EASE_IN }}
      >
        {/* rolling hills (back) */}
        <span className="absolute left-[-20%] right-[-20%] top-[-6%] h-[40%]" style={{ background: '#7bc96b', borderRadius: '50% 50% 0 0 / 100% 100% 0 0' }} />
        <span className="absolute left-[-40%] right-[10%] top-[2%] h-[40%]" style={{ background: '#5fb55a', borderRadius: '50% 50% 0 0 / 100% 100% 0 0' }} />
        <div className="absolute left-0 right-0 top-[18%] bottom-0" style={{ background: 'linear-gradient(180deg,#4fa64a,#3d8f3c)' }} />

        <TreeRow count={8} top="20%" size={15} canopy={['#2f8a3a', '#3b9a44', '#287a33']} trunk="#6b4423" salt={101} phase={phase} cover={cover} hold={hold} delay={cover * 0.35} drift={-4} />
        <TreeRow count={6} top="36%" size={23} canopy={['#47b04f', '#3ca046', '#55bd5a']} trunk="#7a4e28" salt={111} phase={phase} cover={cover} hold={hold} delay={cover * 0.45} drift={-9} />

        {/* the dirt trail */}
        <div className="absolute left-[-5%] right-[-5%] top-[44%] h-[17%]" style={{ background: 'linear-gradient(180deg,#e2b778 0%,#d19e5c 100%)', borderTop: '0.8vmin solid #b98545', borderBottom: '0.8vmin solid #a8743a' }}>
          <Anim
            className="absolute left-0 top-1/2 h-[6%] w-[200%]"
            animKey={phase === 'hold' ? 'lines' : 'still'}
            spec={phase === 'hold' ? { frames: [{ x: '0%' }, { x: '25%' }], duration: 0.8, iterations: Infinity, ease: 'linear' } : null}
            style={{ marginLeft: '-50%', background: 'repeating-linear-gradient(90deg, rgba(255,240,205,0.85) 0 6vmin, transparent 6vmin 12vmin)' }}
          />
        </div>

        {/* front grass with flowers */}
        <div className="absolute left-0 right-0 top-[61%] bottom-0" style={{ background: 'linear-gradient(180deg,#5cbf55,#3f9a3e)' }}>
          {Array.from({ length: 9 }, (_, i) => (
            <span key={i} className="absolute rounded-full" style={{ left: `${6 + i * 11 + rnd(i, 121) * 5}%`, top: `${18 + rnd(i, 122) * 50}%`, width: '2.2vmin', height: '2.2vmin', background: ['#fff', '#ffd84a', '#ff8fb1'][i % 3], boxShadow: '0 0 0 0.5vmin rgba(255,255,255,0.25)' }} />
          ))}
        </div>
        <TreeRow count={5} top="100%" size={30} canopy={['#2e8b37', '#35983f']} trunk="#5d3a1c" salt={131} phase={phase} cover={cover} hold={hold} delay={cover * 0.55} drift={-14} />

        {/* the label sits in the grass under the trail */}
        {label && !title && (
          <span className="absolute left-1/2 top-[70%] -translate-x-1/2 whitespace-nowrap px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider text-white" style={{ background: 'rgba(0,0,0,0.25)' }}>
            {label}
          </span>
        )}
      </Anim>

      {/* THE BUS: Chikoo driving, two puppies at the windows. Drives right -> left along the trail. */}
      <div className="absolute left-0 right-0 pointer-events-none" style={{ top: 'calc(36% + 64% * 0.6)', height: 0 }}>
        <Anim
          className="absolute left-1/2"
          animKey={on ? 'in' : 'out'}
          spec={
            on
              ? { frames: [{ x: '110vw', rotate: 0 }, { x: '-6vw', rotate: 2, offset: 0.78, ease: 'easeOut' }, { x: '1.5vw', rotate: -1.5, offset: 0.9 }, { x: '0vw', rotate: 0 }], duration: busIn, delay: cover * 0.4, ease: 'easeOut' }
              : { frames: [{ x: '0vw', rotate: 0 }, { x: '3vw', rotate: -2, offset: 0.2 }, { x: '-130vw', rotate: 1 }], duration: Math.max(0.4, reveal * 0.85), ease: 'easeIn' }
          }
          style={{ bottom: 0, width: 'min(84vw, 360px)', marginLeft: 'calc(min(84vw, 360px) / -2)', transformOrigin: '50% 100%', transform: 'translate(110vw, 0)' }}
        >
          {/* engine rumble: little body bounce on its wheels */}
          <Anim
            animKey="bounce"
            spec={{ frames: [{ y: 0, rotate: 0 }, { y: -3, rotate: -0.6 }, { y: 0, rotate: 0 }, { y: -2, rotate: 0.5 }, { y: 0, rotate: 0 }], duration: 0.42, iterations: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '50% 100%' }}
          >
            <img
              src={CHIKOO_POSE_URL.jungle}
              alt=""
              draggable={false}
              onError={(e) => { (e.currentTarget as HTMLImageElement).src = TRANSITION_BADGE_URL; }}
              className="block w-full h-auto drop-shadow-[0_8px_10px_rgba(60,40,10,0.35)]"
            />
          </Anim>
          {/* dust puffs kicked up behind (to the right of) the back wheel */}
          {dust.map((d, i) => (
            <Anim
              as="span"
              key={i}
              className="absolute rounded-full"
              animKey="dust"
              spec={{ frames: [{ x: 0, y: 0, scale: 0.4, opacity: 0.85 }, { x: `${d.dx}vmin`, y: `-${d.size}vmin`, scale: 1.6, opacity: 0 }], duration: 0.7, delay: i * 0.12, iterations: Infinity, ease: 'easeOut' }}
              style={{ right: '-2%', bottom: '4%', width: `${d.size}vmin`, height: `${d.size}vmin`, background: 'rgba(232,200,150,0.9)' }}
            />
          ))}
        </Anim>
      </div>
    </div>
  );
};
