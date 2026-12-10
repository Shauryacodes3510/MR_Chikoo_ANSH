import React from 'react';
import { AbsoluteFill, Img, random, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import type { Scene, Timing } from '../types';
import { Logo } from '../parts/Brand';
import { Chikoo } from '../chikoo/Chikoo';
import { alive, lip, pose } from '../chikoo/anim';

const DOODLES = ['📚', '⚙️', '🌍', '⚛️', '✏️', '💡', '⭐', '🧠', '🎧', '🔍'];

export const EndScene: React.FC<{ scene: Scene; timing?: Timing }> = ({ scene, timing }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame: frame - 4, fps, config: { damping: 11, stiffness: 120 } });
  const head = spring({ frame: frame - 16, fps, config: { damping: 12 } });
  const cta = spring({ frame: frame - 26, fps, config: { damping: 10 } });
  const bob = Math.sin(frame / 10) * 12;
  return (
    <AbsoluteFill style={{ background: 'linear-gradient(#bfe6ff, #e9f7ff 60%, #d3ecff)', overflow: 'hidden' }}>
      {/* slow rotating light rays */}
      <AbsoluteFill style={{
        background: 'repeating-conic-gradient(from 0deg at 50% 62%, rgba(255,255,255,0.45) 0deg 8deg, rgba(255,255,255,0) 8deg 20deg)',
        transform: `rotate(${frame * 0.25}deg) scale(1.8)`, opacity: 0.7,
      }} />
      {DOODLES.map((d, i) => (
        <div key={i} style={{
          position: 'absolute', fontSize: 70 + random(`ds${i}`) * 40,
          left: random(`dx${i}`) * 940, top: 260 + random(`dy${i}`) * 900 + Math.sin((frame + i * 13) / 18) * 25,
          transform: `rotate(${Math.sin((frame + i * 7) / 20) * 15}deg)`, opacity: 0.85,
        }}>{d}</div>
      ))}
      <div style={{ position: 'absolute', top: 150, left: 0, right: 0 }}>
        <Logo size={160} />
      </div>
      {scene.headline && (
        <div style={{
          position: 'absolute', top: 360, left: 60, right: 60, textAlign: 'center', fontSize: 78, fontWeight: 700,
          color: '#10202e', lineHeight: 1.1, transform: `scale(${head})`,
        }}>{scene.headline}</div>
      )}
      {scene.heroImage ? (
        <Img src={staticFile(`assets/${scene.heroImage}`)} style={{
          position: 'absolute', left: '50%', bottom: 330, width: 720,
          transform: `translateX(-50%) translateY(${(1 - enter) * 900 + bob}px) rotate(${Math.sin(frame / 14) * 2}deg)`,
          filter: 'drop-shadow(0 30px 30px rgba(16,32,46,0.25))',
        }} />
      ) : (
      /* animated puppet Chikoo: jumps in, waves, talks */
      <div style={{
        position: 'absolute', left: 540 - 300, top: 560, width: 600,
        transform: `translateY(${(1 - enter) * 1100}px)`,
        filter: 'drop-shadow(0 30px 30px rgba(16,32,46,0.25))',
      }}>
        <Chikoo width={600} pose={alive(frame, pose({
          expr: 'happy',
          mouth: timing ? lip(frame, timing.loudness) : 0,
          ra: [150 + Math.sin(frame / 4) * 18, 30 + Math.sin(frame / 4) * 25],
          la: [20, 10],
          headTilt: Math.sin(frame / 12) * 5,
          bob: -Math.abs(Math.sin(frame / 8)) * 20 + bob * 0,
          squash: enter < 1 ? (1 - enter) * -0.1 : 0,
        }))} />
      </div>
      )}
      {scene.cta && (
        <div style={{ position: 'absolute', bottom: 190, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
          <div style={{
            background: '#FF5A5F', color: '#fff', fontSize: 58, fontWeight: 700, padding: '22px 54px', borderRadius: 999,
            border: '7px solid #10202e', boxShadow: '0 12px 0 #10202e',
            transform: `scale(${cta * (1 + Math.sin(frame / 6) * 0.03)})`,
          }}>▶ {scene.cta}</div>
        </div>
      )}
    </AbsoluteFill>
  );
};
