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
