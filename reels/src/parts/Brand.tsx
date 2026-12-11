import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';

const LETTERS: Array<[string, string]> = [
  ['C', '#FF5A5F'], ['H', '#FFB020'], ['I', '#2EC27E'], ['K', '#2F80ED'], ['O', '#FF4FA3'], ['O', '#8E5CF7'],
];

/** Bubbly multi-colour CHIKOO wordmark, in the style of the reference video. */
export const Logo: React.FC<{ size?: number; delay?: number }> = ({ size = 150, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ display: 'flex', justifyContent: 'center' }}>
      {LETTERS.map(([ch, color], i) => {
        const s = spring({ frame: frame - delay - i * 3, fps, config: { damping: 9, stiffness: 180 } });
        const bob = Math.sin((frame + i * 6) / 9) * 6;
        return (
          <span key={i} style={{
            fontSize: size, fontWeight: 700, color, lineHeight: 1,
            WebkitTextStroke: `${size / 9}px #fff`, paintOrder: 'stroke fill',
            textShadow: '0 10px 0 rgba(16,32,46,0.18)',
            display: 'inline-block', transform: `translateY(${bob}px) scale(${s}) rotate(${(i % 2 ? 1 : -1) * 4}deg)`,
          }}>{ch}</span>
        );
      })}
    </div>
  );
};

/** Pop-in label chip near the top of the frame. */
export const Tag: React.FC<{ text: string; delay?: number }> = ({ text, delay = 6 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - delay, fps, config: { damping: 10, stiffness: 200 } });
  return (
    <div style={{ position: 'absolute', top: 150, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
      <div style={{
        background: '#FFD23F', color: '#10202e', fontSize: 66, fontWeight: 700, padding: '14px 44px',
        borderRadius: 999, border: '7px solid #10202e', boxShadow: '0 12px 0 #10202e',
        transform: `scale(${s}) rotate(-3deg)`,
      }}>{text}</div>
    </div>
  );
};
