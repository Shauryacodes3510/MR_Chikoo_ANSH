import React from 'react';
import { AbsoluteFill, interpolate, random, useCurrentFrame } from 'remotion';

const W = 1080;
const H = 1920;

export const Rain: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {Array.from({ length: 110 }, (_, i) => {
        const speed = 38 + random(`rs${i}`) * 30;
        const len = 50 + random(`rl${i}`) * 70;
        const x = random(`rx${i}`) * (W + 300) - 150;
        const y = ((random(`ry${i}`) * (H + 300) + f * speed) % (H + 300)) - 150;
        return (
          <div
            key={i}
            style={{
              position: 'absolute', left: x, top: y, width: 3, height: len,
              background: 'linear-gradient(rgba(255,255,255,0), rgba(220,240,255,0.55))',
              transform: 'rotate(14deg)', borderRadius: 2,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Two quick double flashes per scene. */
export const Lightning: React.FC = () => {
  const f = useCurrentFrame();
  const flash = (at: number) =>
    interpolate(f, [at, at + 1, at + 3, at + 5, at + 6, at + 14], [0, 0.85, 0.15, 0.7, 0.4, 0], {
      extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
    });
  return <AbsoluteFill style={{ background: '#e9f3ff', opacity: Math.max(flash(4), flash(70)), mixBlendMode: 'screen' }} />;
};

export const Fireflies: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      {Array.from({ length: 28 }, (_, i) => {
        const x = random(`fx${i}`) * W + Math.sin(f / 25 + i) * 40;
        const y = random(`fy${i}`) * H * 0.8 + Math.cos(f / 30 + i * 2) * 30;
        const blink = 0.35 + 0.65 * Math.max(0, Math.sin(f / 9 + i * 1.7));
        const s = 8 + random(`fs${i}`) * 10;
        return (
          <div key={i} style={{
            position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: '50%',
            background: '#fff6a8', opacity: blink, boxShadow: '0 0 18px 8px rgba(255,220,90,0.75)',
          }} />
        );
      })}
    </AbsoluteFill>
  );
};

export const Sparkles: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      {Array.from({ length: 16 }, (_, i) => {
        const x = 60 + random(`sx${i}`) * (W - 120);
        const y = 120 + random(`sy${i}`) * H * 0.6;
        const t = Math.sin(f / 7 + i * 1.3);
        const sc = Math.max(0, t);
        return (
          <div key={i} style={{
            position: 'absolute', left: x, top: y, fontSize: 34 + random(`ss${i}`) * 30, color: '#fffbe0',
            transform: `scale(${sc}) rotate(${f * 3}deg)`, textShadow: '0 0 16px #ffe680',
          }}>✦</div>
        );
      })}
    </AbsoluteFill>
  );
};

export const Glow: React.FC = () => {
  const f = useCurrentFrame();
  const o = 0.35 + 0.2 * Math.sin(f / 10);
  return (
    <AbsoluteFill style={{
      background: 'radial-gradient(circle at 50% 62%, rgba(255,200,90,0.9), rgba(255,170,60,0) 45%)',
      opacity: o, mixBlendMode: 'screen',
    }} />
  );
};

/** Face-scan grid sweeping down the frame. */
export const Scan: React.FC = () => {
  const f = useCurrentFrame();
  const y = interpolate(f % 75, [0, 75], [380, 1150]);
  return (
    <AbsoluteFill style={{ mixBlendMode: 'screen' }}>
      <div style={{
        position: 'absolute', left: 140, right: 140, top: 360, height: 820, borderRadius: 40,
        border: '4px solid rgba(80,230,255,0.8)',
        backgroundImage: 'linear-gradient(rgba(80,230,255,0.12) 2px, transparent 2px), linear-gradient(90deg, rgba(80,230,255,0.12) 2px, transparent 2px)',
        backgroundSize: '60px 60px', opacity: interpolate(f, [0, 10], [0, 1], { extrapolateRight: 'clamp' }),
      }} />
      <div style={{
        position: 'absolute', left: 140, right: 140, top: y, height: 8,
        background: 'rgba(120,240,255,1)', boxShadow: '0 0 40px 14px rgba(80,230,255,0.7)',
      }} />
    </AbsoluteFill>
  );
};

export const Vignette: React.FC = () => (
  <AbsoluteFill style={{
    background:
      'linear-gradient(rgba(0,0,0,0.45), rgba(0,0,0,0) 16%, rgba(0,0,0,0) 58%, rgba(0,0,0,0.55) 100%), radial-gradient(circle at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.35))',
  }} />
);
