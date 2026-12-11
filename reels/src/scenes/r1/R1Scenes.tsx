// Reel 1 "Chikoo is Lost": every scene drawn and animated in code, timed to the voice.
import React from 'react';
import { AbsoluteFill, interpolate, random, useCurrentFrame } from 'remotion';
import { Chikoo, Pose } from '../../chikoo/Chikoo';
import { alive, at, kf, lip, pose, walk } from '../../chikoo/anim';
import { Bolt, Bus, Cloud, GodRays, Leaf, MysteryBox, Plant, PlainRock, RuneRock, Treeline, Trunk, Vine } from '../../world/World';
import { Fireflies, Rain, Sparkles } from '../../parts/Fx';
import { Tag } from '../../parts/Brand';
import type { Timing } from '../../types';

type Props = { timing: Timing; dur: number };

/** Places the puppet with its feet at (x, y). */
const Actor: React.FC<{ x: number; y: number; w: number; pose: Pose; flip?: boolean }> = ({ x, y, w, pose: p, flip }) => (
  <div style={{ position: 'absolute', left: x - w / 2, top: y - w * 1.475, width: w, transform: flip ? 'scaleX(-1)' : undefined }}>
    <Chikoo pose={p} width={w} />
  </div>
);

const flashAt = (f: number, a: number) =>
  interpolate(f, [a, a + 1, a + 3, a + 5, a + 6, a + 14], [0, 1, 0.2, 0.8, 0.4, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

const Camera: React.FC<{ s: number; x?: number; y?: number; shake?: number; children: React.ReactNode }> = ({ s, x = 0, y = 0, shake = 0, children }) => {
  const f = useCurrentFrame();
  const sx = shake * (random(`cx${f}`) - 0.5) * 30;
  const sy = shake * (random(`cy${f}`) - 0.5) * 30;
  return (
    <AbsoluteFill style={{ transform: `translate(${x + sx}px, ${y + sy}px) scale(${s})`, transformOrigin: '50% 55%' }}>{children}</AbsoluteFill>
  );
};

/* ---------------- 1. Storm: the bus drives away ---------------- */
export const R1Storm: React.FC<Props> = ({ timing, dur }) => {
  const f = useCurrentFrame();
  const flash = Math.max(flashAt(f, 4), flashAt(f, 120));
  const busGo = kf(f, [[at(3.1), 0], [at(5.4), 1]]);
  const busY = interpolate(busGo, [0, 1], [1140, 905]);
  const busS = interpolate(busGo, [0, 1], [0.95, 0.16]);
  const runIn = kf(f, [[0, 0], [34, 1]]);
  const reach = kf(f, [[at(3.2), 0], [at(3.6), 1]]);
  const slump = kf(f, [[at(5.2), 0], [at(5.6), 1]]);

  let p = pose({
    expr: reach > 0.5 ? 'worried' : 'worried',
    la: [14, 8],
    ra: [interpolate(reach, [0, 1], [14, 105]) - slump * 70, interpolate(reach, [0, 1], [8, -10])],
    look: { x: 0.7, y: -0.7 },
    headTurn: 0.45,
    headTilt: -4 + slump * -6,
    lean: reach * 10 - slump * 4,
    ears: slump * 18,
    mouth: lip(f, timing.loudness),
  });
  p = alive(f, walk(f, p, f < 34 ? 1 : 0));

  return (
    <AbsoluteFill style={{ background: '#12163a', overflow: 'hidden' }}>
      <Camera s={kf(f, [[0, 1.0], [dur, 1.12]])} shake={Math.max(flashAt(f, 4), flashAt(f, 120)) * 0.6}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute' }}>
          <defs>
            <linearGradient id="r1sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#141a44" />
              <stop offset="0.45" stopColor="#3a3f7c" />
              <stop offset="0.6" stopColor="#5b5f93" />
            </linearGradient>
            <linearGradient id="r1road" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#3b2a22" />
              <stop offset="1" stopColor="#6a4a33" />
            </linearGradient>
          </defs>
          <rect width={1080} height={1920} fill="url(#r1sky)" />
          {[0, 1, 2, 3].map((i) => (
            <Cloud key={i} x={((i * 380 + f * (1.2 + i * 0.3)) % 1600) - 300} y={160 + i * 110} s={1.2 - i * 0.15} color={['#272c5c', '#30356a', '#22264f', '#383d74'][i]} />
          ))}
          <Bolt x={720} y={250} opacity={flashAt(f, 4)} />
          <Bolt x={300} y={300} s={0.8} opacity={flashAt(f, 120)} />
          <Treeline y={900} color="#1d3346" seed="far" bump={140} dx={-f * 0.2} />
          <Treeline y={960} color="#173226" seed="mid" bump={110} dx={-f * 0.4} />
          {/* road with puddles */}
          <polygon points="470,920 610,920 1080,1920 0,1920" fill="url(#r1road)" />
          {[{ x: 560, y: 1080, r: 50 }, { x: 420, y: 1300, r: 90 }, { x: 700, y: 1520, r: 130 }].map((pd, i) => (
            <ellipse key={i} cx={pd.x} cy={pd.y} rx={pd.r * 1.6} ry={pd.r * 0.35} fill="#4d5a86" opacity={0.6 + flash * 0.4} />
          ))}
          <g transform={`translate(540 ${busY}) scale(${busS})`} opacity={interpolate(busGo, [0.85, 1], [1, 0.4], { extrapolateLeft: 'clamp' })}>
            <Bus f={f} lights={(Math.floor(f / 8) % 2) * 0.8 + 0.2} />
          </g>
          {/* exhaust puffs once the bus moves */}
          {busGo > 0 && busGo < 0.9 && [0, 1, 2].map((i) => {
            const t = ((f + i * 6) % 18) / 18;
            return <circle key={i} cx={540 + 60 * busS} cy={busY - 10 * busS - t * 40} r={(20 + t * 40) * busS * 1.6} fill="rgba(200,200,220,0.35)" opacity={1 - t} />;
          })}
          <Trunk x={-40} w={150} color="#14261d" />
          <Trunk x={960} w={140} color="#122219" />
          <Vine x={190} len={700} f={f} />
          <Vine x={880} len={520} f={f} phase={2} />
          <Plant x={60} y={1200} s={1.4} color="#1f6b45" f={f} />
          <Plant x={1040} y={1250} s={1.5} color="#1b5e3d" f={f} phase={3} />
        </svg>
        <Actor x={interpolate(runIn, [0, 1], [-260, 330])} y={1760} w={560} pose={p} />
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute' }}>
          <Plant x={-40} y={2000} s={2.1} color="#0f3a26" f={f} n={4} spread={50} />
          <Plant x={1120} y={2000} s={2.2} color="#0e3523" f={f} n={4} spread={50} phase={2} />
        </svg>
        <Rain />
      </Camera>
      <AbsoluteFill style={{ background: '#e9f3ff', opacity: flash * 0.55, mixBlendMode: 'screen' }} />
    </AbsoluteFill>
  );
};

/* ---------------- 2. Close-up: "I'm lost" ---------------- */
export const R1Lost: React.FC<Props> = ({ timing, dur }) => {
  const f = useCurrentFrame();
  const lookX = kf(f, [[0, 0], [at(1.4), 0], [at(1.7), -1], [at(2.6), -1], [at(2.9), 1], [at(3.7), 1], [at(4.0), 0]]);
  const lost = kf(f, [[at(4.0), 0], [at(4.5), 1]]);
  const shiver = Math.sin(f * 1.9) * 2.5;
  let p = pose({
    expr: lost > 0.5 ? 'sad' : 'worried',
    la: [-22, 122], ra: [-22, 122],
    look: { x: lookX, y: lost * 0.8 },
    headTurn: lookX * 0.35,
    headTilt: lookX * 4 - lost * 8,
    ears: 8 + lost * 22,
    mouth: lip(f, timing.loudness),
  });
  p = alive(f, p);
  const tear = kf(f, [[at(4.4), 0], [at(5.6), 1]]);
  return (
    <AbsoluteFill style={{ background: '#0e2a2a', overflow: 'hidden' }}>
      <Camera s={kf(f, [[0, 1.0], [dur, 1.1]])}>
        {/* soft, out-of-focus jungle behind */}
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', filter: 'blur(10px)' }}>
          <rect width={1080} height={1920} fill="#174040" />
          <Treeline y={700} color="#1d5a4f" seed="l1" bump={200} />
          <Trunk x={120} w={120} color="#0f2f2a" />
          <Trunk x={820} w={150} color="#0f2f2a" />
          <Plant x={200} y={1500} s={2} color="#2a7a5c" f={f} />
          <Plant x={900} y={1400} s={2.2} color="#24705a" f={f} phase={2} />
        </svg>
        <div style={{ position: 'absolute', inset: 0, transform: `translateX(${shiver}px)` }}>
          <Actor x={540} y={2300} w={1120} pose={p} />
          {/* a tear rolls down */}
          {tear > 0 && (
            <div style={{
              position: 'absolute', left: 405, top: 820 + tear * 160, width: 26, height: 36, borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%',
              background: 'rgba(190,235,255,0.95)', opacity: 1 - Math.max(0, tear - 0.8) * 5, boxShadow: '0 0 10px #bfeaff',
            }} />
          )}
        </div>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute' }}>
          <Leaf x={-60} y={520} s={2.2} rot={70} color="#134a33" f={f} amp={5} />
          <Leaf x={1150} y={300} s={2.0} rot={-80} color="#103f2c" f={f} amp={4} phase={2} />
          {/* drips off the leaf tips */}
          {[0, 1].map((i) => {
            const t = ((f + i * 20) % 40) / 40;
            return <ellipse key={i} cx={[480, 640][i]} cy={[620, 380][i] + t * 600} rx={7} ry={11} fill="rgba(200,240,255,0.8)" opacity={1 - t} />;
          })}
        </svg>
        <Rain />
      </Camera>
    </AbsoluteFill>
  );
};

/* ---------------- 3. The clue: a rock with glowing marks ---------------- */
export const R1Clue: React.FC<Props> = ({ timing, dur }) => {
  const f = useCurrentFrame();
  const walkIn = kf(f, [[0, 0], [at(0.25), 1]]);
  const jump = kf(f, [[at(0.3), 0], [at(0.45), 1], [at(0.65), 0]]);
  const turn = kf(f, [[at(0.7), 0], [at(1.0), 1]]);
  const runes = kf(f, [[at(1.4), 0], [at(2.8), 1]]);
  const ask = kf(f, [[at(3.5), 0], [at(3.9), 1]]);
  let p = pose({
    expr: f < at(0.7) ? 'amazed' : ask > 0.5 ? 'curious' : 'amazed',
    la: [14 + jump * 60, 8], ra: [14 + jump * 60 + ask * 75, 8 - ask * 18],
    look: { x: turn, y: -0.1 },
    headTurn: turn * 0.5,
    headTilt: ask * 10,
    lean: ask * 9,
    bob: -jump * 90,
    squash: jump > 0 ? -jump * 0.08 : 0,
    mouth: lip(f, timing.loudness),
  });
  p = alive(f, walk(f, p, f < at(0.25) ? 1 : 0));
  return (
    <AbsoluteFill style={{ background: '#1d4a35', overflow: 'hidden' }}>
      <Camera s={kf(f, [[0, 1.0], [at(1.3), 1.0], [dur, 1.12]])} x={kf(f, [[at(1.3), 0], [dur, -60]])}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute' }}>
          <defs>
            <linearGradient id="r1day" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#8fd3b0" />
              <stop offset="0.5" stopColor="#3f8f68" />
            </linearGradient>
            <linearGradient id="r1ground" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#3d6b35" />
              <stop offset="1" stopColor="#25451f" />
            </linearGradient>
          </defs>
          <rect width={1080} height={1920} fill="url(#r1day)" />
          <Treeline y={800} color="#2e7552" seed="d1" bump={160} />
          <Trunk x={60} w={110} color="#2b4a2f" />
          <Trunk x={860} w={130} color="#284429" />
          <Vine x={300} len={600} f={f} color="#2f6b3f" />
          <Vine x={760} len={760} f={f} phase={1.5} color="#2f6b3f" />
          <GodRays f={f} />
          <path d="M-50,1260 Q540,1180 1130,1260 L1130,1950 L-50,1950 Z" fill="url(#r1ground)" />
          {[{ x: 300, y: 1560, r: 90 }, { x: 640, y: 1700, r: 120 }].map((pd, i) => (
            <ellipse key={i} cx={pd.x} cy={pd.y} rx={pd.r * 1.7} ry={pd.r * 0.3} fill="#8fc9d8" opacity={0.35 + 0.05 * Math.sin(f / 10 + i)} />
          ))}
          <PlainRock x={150} y={1330} s={0.9} />
          <PlainRock x={420} y={1300} s={0.6} />
          <g transform="translate(820 1420)">
            <RuneRock runes={runes} glow={runes >= 1 ? 0.6 + 0.4 * Math.sin(f / 6) : runes} />
          </g>
          <Plant x={1000} y={1500} s={0.9} color="#2f8a55" f={f} phase={1} />
          <Plant x={40} y={1450} s={0.8} color="#2f8a55" f={f} phase={2} />
        </svg>
        <Actor x={interpolate(walkIn, [0, 1], [-200, 350])} y={1720} w={540} pose={p} />
        {runes > 0.95 && (
          <div style={{ position: 'absolute', left: 600, top: 1000, width: 460, height: 500, overflow: 'hidden' }}>
            <div style={{ position: 'absolute', left: -600, top: -1000, width: 1080, height: 1920 }}><Sparkles /></div>
          </div>
        )}
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute' }}>
          <Plant x={-80} y={2000} s={1.9} color="#1d5c34" f={f} n={4} />
          <Plant x={1160} y={2000} s={1.8} color="#1b5530" f={f} n={4} phase={2} />
        </svg>
      </Camera>
      {f > at(1.6) && <Tag text="CLUE #1" delay={at(1.6)} />}
    </AbsoluteFill>
  );
};

/* ---------------- 4. Under the leaves: a warm box ---------------- */
const PILE = Array.from({ length: 22 }, (_, i) => ({
  x: (random(`px${i}`) - 0.5) * 420,
  y: 40 - random(`py${i}`) * 200,
  rot: random(`pr${i}`) * 360,
  dir: (random(`pd${i}`) - 0.3) * Math.PI,
  color: ['#3f7a3a', '#5a8a2e', '#7a6a2a', '#2f6a3a'][i % 4],
}));

export const R1Box: React.FC<Props> = ({ timing, dur }) => {
  const f = useCurrentFrame();
  const brush = f > at(0.8) && f < at(2.4) ? 1 : 0;
  const fly = kf(f, [[at(1.0), 0], [at(2.6), 1]]);
  const reveal = kf(f, [[at(2.5), 0], [at(3.0), 1]]);
  const warm = kf(f, [[at(4.2), 0], [at(4.7), 1]]);
  const glow = reveal * (0.55 + 0.25 * Math.sin(f / 5)) + warm * 0.3;
  const lift = warm * Math.max(0, Math.sin(f / 4)) * 10;
  let p = pose({
    expr: reveal > 0.5 ? 'amazed' : 'curious',
    crouch: 1,
    la: reveal > 0.5 ? [-35, 140] : [30, 20],
    ra: reveal > 0.5 ? [-35, 140] : [60 + brush * Math.sin(f / 2.5) * 35, 10],
    look: { x: 0.8, y: 0.5 - reveal * 0.3 },
    headTurn: 0.4,
    lean: 8 - reveal * 8,
    squash: reveal > 0 && reveal < 1 ? -0.05 : 0,
    mouth: lip(f, timing.loudness),
  });
  p = alive(f, p);
  return (
    <AbsoluteFill style={{ background: '#0b1a1a', overflow: 'hidden' }}>
      <Camera s={kf(f, [[0, 1.0], [at(2.5), 1.05], [at(3.2), 1.16], [dur, 1.2]])} y={kf(f, [[at(2.5), 0], [at(3.2), -60]])}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute' }}>
          <rect width={1080} height={1920} fill="#10282a" />
          <Treeline y={760} color="#163a35" seed="n1" bump={180} />
          <Trunk x={-30} w={140} color="#0c1e1c" />
          <Trunk x={900} w={160} color="#0b1c1a" />
          <Vine x={250} len={560} f={f} color="#123a2c" />
          <path d="M-50,1220 Q540,1140 1130,1220 L1130,1950 L-50,1950 Z" fill="#203a26" />
          {/* light spilling from the box onto the ground */}
          <ellipse cx={760} cy={1440} rx={420 * (0.4 + glow)} ry={110 * (0.4 + glow)} fill="rgba(255,190,80,0.35)" opacity={glow} style={{ filter: 'blur(20px)' }} />
          <g transform="translate(760 1440)">
            {/* rays */}
            <g opacity={reveal * (0.5 + 0.3 * Math.sin(f / 7))} style={{ mixBlendMode: 'screen' }}>
              {Array.from({ length: 9 }, (_, i) => (
                <polygon key={i} points="0,-120 -40,-900 40,-900" fill="rgba(255,215,120,0.28)" transform={`rotate(${-80 + i * 20 + Math.sin(f / 30) * 6})`} />
              ))}
            </g>
            <MysteryBox glow={glow} lift={lift} />
            {PILE.map((l, i) => {
              const t = Math.max(0, Math.min(1, fly * 1.4 - i * 0.03));
              return (
                <g key={i} opacity={1 - t} transform={`translate(${l.x + Math.cos(l.dir) * t * 700} ${l.y - Math.sin(l.dir) * t * 600 - t * 300}) rotate(${l.rot + t * 540}) scale(0.85)`}>
                  <path d="M0,0 C-70,-50 -95,-210 0,-300 C95,-210 70,-50 0,0 Z" fill={l.color} stroke="rgba(0,0,0,0.3)" strokeWidth={6} />
                </g>
              );
            })}
          </g>
        </svg>
        <Actor x={215} y={1780} w={560} pose={p} />
        {/* warm light on Chikoo's face */}
        <AbsoluteFill style={{ background: 'radial-gradient(circle at 30% 60%, rgba(255,190,90,0.55), rgba(255,190,90,0) 35%)', opacity: glow, mixBlendMode: 'screen' }} />
        <Fireflies />
      </Camera>
    </AbsoluteFill>
  );
};

export const R1_SCENES: Record<string, React.FC<Props>> = {
  r1_storm: R1Storm,
  r1_lost: R1Lost,
  r1_clue: R1Clue,
  r1_box: R1Box,
};
