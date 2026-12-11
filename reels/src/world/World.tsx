// Code-drawn jungle pieces. Every element sways, drifts or glows per frame.
import React from 'react';
import { random } from 'remotion';

/** Jungle leaf, stem at (0,0), pointing up; sways around its stem. */
export const Leaf: React.FC<{
  x: number; y: number; s?: number; rot?: number; color?: string; vein?: string; f: number; amp?: number; phase?: number;
}> = ({ x, y, s = 1, rot = 0, color = '#2E8B57', vein = 'rgba(0,0,0,0.25)', f, amp = 4, phase = 0 }) => {
  const sway = Math.sin(f / 18 + phase) * amp;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot + sway}) scale(${s})`}>
      <path d="M0,0 C-70,-50 -95,-210 0,-300 C95,-210 70,-50 0,0 Z" fill={color} />
      <path d="M0,-10 L0,-285" stroke={vein} strokeWidth={6} />
      {[-70, -130, -190].map((yy, i) => (
        <g key={i} stroke={vein} strokeWidth={4} fill="none">
          <path d={`M0,${yy} Q-30,${yy - 20} -52,${yy - 46 + i * 8}`} />
          <path d={`M0,${yy} Q30,${yy - 20} 52,${yy - 46 + i * 8}`} />
        </g>
      ))}
    </g>
  );
};

/** A spray of leaves from one point, like a jungle plant. */
export const Plant: React.FC<{ x: number; y: number; s?: number; color?: string; f: number; phase?: number; spread?: number; n?: number }> = ({
  x, y, s = 1, color = '#2E8B57', f, phase = 0, spread = 70, n = 5,
}) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const t = n === 1 ? 0 : i / (n - 1) - 0.5;
      return <Leaf key={i} x={x} y={y} s={s * (1 - Math.abs(t) * 0.35)} rot={t * spread * 2} color={color} f={f} phase={phase + i} amp={3 + i} />;
    })}
  </g>
);

/** Hanging vine that swings from the top. */
export const Vine: React.FC<{ x: number; len: number; f: number; phase?: number; color?: string }> = ({ x, len, f, phase = 0, color = '#1F5E3A' }) => (
  <g transform={`rotate(${Math.sin(f / 25 + phase) * 3} ${x} -20)`}>
    <path d={`M${x},-20 Q${x + 30},${len * 0.5} ${x},${len}`} stroke={color} strokeWidth={10} fill="none" />
    {Array.from({ length: Math.floor(len / 90) }, (_, i) => (
      <ellipse key={i} cx={x + (i % 2 ? 22 : -10) + 14} cy={60 + i * 90} rx={26} ry={12} fill={color}
        transform={`rotate(${i % 2 ? 30 : -30} ${x + 14} ${60 + i * 90})`} />
    ))}
  </g>
);

export const Trunk: React.FC<{ x: number; w: number; color: string; top?: number }> = ({ x, w, color, top = -50 }) => (
  <g>
    <rect x={x} y={top} width={w} height={2100} fill={color} />
    <rect x={x + w * 0.62} y={top} width={w * 0.14} height={2100} fill="rgba(255,255,255,0.06)" />
    {[300, 700, 1100].map((y, i) => (
      <path key={i} d={`M${x},${y} q${w / 2},20 ${w},0`} stroke="rgba(0,0,0,0.25)" strokeWidth={6} fill="none" />
    ))}
  </g>
);

/** Bumpy treeline silhouette across the frame. */
export const Treeline: React.FC<{ y: number; color: string; seed: string; bump?: number; dx?: number }> = ({ y, color, seed, bump = 90, dx = 0 }) => {
  let d = `M-200,2000 L-200,${y}`;
  for (let x = -200; x <= 1300; x += 120) {
    const h = bump * (0.5 + random(`${seed}${x}`));
    d += ` Q${x + 60},${y - h} ${x + 120},${y - h * 0.3}`;
  }
  d += ' L1300,2000 Z';
  return <path d={d} fill={color} transform={`translate(${dx} 0)`} />;
};

export const Cloud: React.FC<{ x: number; y: number; s: number; color: string }> = ({ x, y, s, color }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={color}>
    <ellipse cx={0} cy={0} rx={160} ry={70} />
    <ellipse cx={-110} cy={20} rx={110} ry={55} />
    <ellipse cx={120} cy={15} rx={120} ry={60} />
    <ellipse cx={20} cy={-50} rx={100} ry={70} />
  </g>
);

export const Bolt: React.FC<{ x: number; y: number; s?: number; opacity: number }> = ({ x, y, s = 1, opacity }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity} style={{ filter: 'drop-shadow(0 0 18px #bfe3ff)' }}>
    <polyline points="0,0 -40,140 10,150 -50,320 -10,330 -70,520" stroke="#F4FAFF" strokeWidth={14} fill="none" strokeLinejoin="round" />
    <polyline points="-10,150 40,230" stroke="#F4FAFF" strokeWidth={8} fill="none" />
  </g>
);

/** School bus seen from behind. */
export const Bus: React.FC<{ f: number; lights: number }> = ({ f, lights }) => {
  const jiggle = Math.sin(f / 2) * 2;
  return (
    <g transform={`translate(0 ${jiggle})`}>
      <rect x={-160} y={-260} width={320} height={250} rx={26} fill="#F5B82E" stroke="#3a2a10" strokeWidth={8} />
      <rect x={-130} y={-230} width={110} height={90} rx={10} fill="#22324a" />
      <rect x={20} y={-230} width={110} height={90} rx={10} fill="#22324a" />
      <rect x={-160} y={-120} width={320} height={16} fill="#2b2b2b" />
      <rect x={-170} y={-40} width={340} height={36} rx={10} fill="#3a3a3a" />
      {[-125, 125].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy={-75} r={18} fill={`rgba(255,${40 + 30 * lights},40,1)`} style={{ filter: `drop-shadow(0 0 ${10 + 30 * lights}px #ff3b30)` }} />
          <rect x={cx - 38} y={-6} width={76} height={46} rx={16} fill="#151515" />
        </g>
      ))}
    </g>
  );
};

/** Big mossy rock; `runes` 0..1 draws the glowing marks on. */
export const RuneRock: React.FC<{ runes: number; glow: number }> = ({ runes, glow }) => {
  const marks = [
    'M-90,-160 L-40,-210 L10,-160 L-40,-110 Z',
    'M40,-200 m-36,0 a36,36 0 1,0 72,0 a36,36 0 1,0 -72,0',
    'M-110,-60 L-70,-90 L-30,-60 L10,-90 L50,-60 L90,-90',
    'M30,-20 L70,-20 L70,20 L110,20',
    'M-80,0 L-80,50 L-30,50',
  ];
  return (
    <g>
      <path d="M-190,80 Q-220,-120 -120,-250 Q0,-330 130,-250 Q230,-150 200,80 Z" fill="#7D8794" stroke="#3d4450" strokeWidth={8} />
      <path d="M-170,-120 Q-90,-290 60,-285 Q-40,-250 -110,-150 Z" fill="rgba(255,255,255,0.12)" />
      <path d="M-150,-200 Q-60,-300 80,-280 Q160,-250 170,-190 Q80,-250 -150,-200 Z" fill="#4C8B3F" />
      <g style={{ filter: `drop-shadow(0 0 ${8 + 22 * glow}px #3EF0FF)` }}>
        {marks.map((d, i) => {
          const local = Math.min(1, Math.max(0, runes * marks.length - i));
          return <path key={i} d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - local}
            stroke="#7FF6FF" strokeWidth={11} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
        })}
      </g>
    </g>
  );
};

export const PlainRock: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-100,40 Q-120,-60 -40,-90 Q50,-110 100,-40 Q120,20 100,40 Z" fill="#6B7380" stroke="#3d4450" strokeWidth={8} />
    <path d="M-60,-70 Q0,-100 60,-70" stroke="rgba(255,255,255,0.15)" strokeWidth={14} fill="none" />
  </g>
);

/** Mysterious metal box; glow 0..1 lights the seams, lid lifts by `lift` px. */
export const MysteryBox: React.FC<{ glow: number; lift: number }> = ({ glow, lift }) => (
  <g>
    <g style={{ filter: `drop-shadow(0 0 ${20 + 60 * glow}px rgba(255,200,80,${0.4 + 0.6 * glow}))` }}>
      <rect x={-150} y={-120} width={300} height={170} rx={16} fill="#5E6A78" stroke="#232a33" strokeWidth={8} />
      {[-120, 120].map((x) => [-90, 20].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r={8} fill="#2c333d" />))}
      <rect x={-30} y={-60} width={60} height={46} rx={8} fill="#3c4552" stroke="#232a33" strokeWidth={6} />
      <rect x={-150} y={-128} width={300} height={10} fill={`rgba(255,${190 + 50 * glow},90,${0.3 + 0.7 * glow})`} />
    </g>
    <g transform={`translate(0 ${-lift})`}>
      <rect x={-162} y={-170} width={324} height={50} rx={14} fill="#6E7B8A" stroke="#232a33" strokeWidth={8} />
      <rect x={-40} y={-190} width={80} height={24} rx={10} fill="#3c4552" stroke="#232a33" strokeWidth={6} />
    </g>
  </g>
);

/** Soft beams of light from the canopy. */
export const GodRays: React.FC<{ f: number; color?: string }> = ({ f, color = '255,250,210' }) => (
  <g style={{ mixBlendMode: 'screen' }}>
    {[0, 1, 2, 3].map((i) => (
      <polygon key={i} points={`${650 + i * 120},-50 ${760 + i * 120},-50 ${350 + i * 170},1700 ${150 + i * 170},1700`}
        fill={`rgba(${color},${0.08 + 0.05 * Math.sin(f / 20 + i * 1.7)})`} />
    ))}
  </g>
);
