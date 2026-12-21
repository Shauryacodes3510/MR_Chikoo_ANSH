import React from 'react';
import { interpolate, spring, useVideoConfig } from 'remotion';

// Flat close-up of Shaurya's phone: a generic video app (not a copy of YouTube's design).
export type PhoneState = 'normal' | 'nocss' | 'nojs' | 'blank';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const Styled: React.FC<{ likes: string }> = ({ likes }) => (
  <div style={{ fontFamily: 'Arial, sans-serif', background: '#101014', height: '100%', color: 'white' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '34px 30px' }}>
      <div style={{ width: 62, height: 44, background: '#ff3b3b', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: 0, height: 0, borderLeft: '18px solid white', borderTop: '11px solid transparent', borderBottom: '11px solid transparent' }} />
      </div>
      <div style={{ fontSize: 40, fontWeight: 800 }}>VidTube</div>
    </div>
    <div style={{ height: 390, background: 'linear-gradient(135deg,#ffb347,#ff5f6d)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 170 }}>🐒📱</div>
    <div style={{ padding: '26px 30px' }}>
      <div style={{ fontSize: 40, fontWeight: 800, lineHeight: 1.2 }}>Bandar ne phone chura liya 😂</div>
      <div style={{ fontSize: 28, color: '#aaa', marginTop: 10 }}>Funny Clips · 2M views</div>
      <div style={{ display: 'flex', gap: 18, marginTop: 30 }}>
        <div style={{ background: '#2a2a30', borderRadius: 40, padding: '18px 30px', fontSize: 32, fontWeight: 700 }}>👍 {likes}</div>
        <div style={{ background: '#2a2a30', borderRadius: 40, padding: '18px 30px', fontSize: 32, fontWeight: 700 }}>↗ Share</div>
      </div>
      {['Hahaha 😂😂', 'Bandar OP', 'Mera phone bhi le gaya'].map((c) => (
        <div key={c} style={{ display: 'flex', gap: 16, marginTop: 30, alignItems: 'center' }}>
          <div style={{ width: 52, height: 52, borderRadius: 26, background: '#4a6cf7' }} />
          <div style={{ fontSize: 30 }}>{c}</div>
        </div>
      ))}
    </div>
  </div>
);

const Plain: React.FC = () => (
  <div style={{ fontFamily: '"Times New Roman", serif', background: 'white', height: '100%', color: 'black', padding: 26 }}>
    <div style={{ fontSize: 34 }}>VidTube</div>
    <div style={{ width: 170, height: 100, background: '#ccc', margin: '14px 0', fontSize: 46, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>🐒</div>
    <div style={{ fontSize: 34 }}>Bandar ne phone chura liya</div>
    <div style={{ fontSize: 26 }}>Funny Clips - 2M views</div>
    <div style={{ marginTop: 10, fontSize: 30 }}>
      <span style={{ color: '#0000ee', textDecoration: 'underline' }}>Like</span>{'  '}
      <span style={{ color: '#0000ee', textDecoration: 'underline' }}>Share</span>
    </div>
    <ul style={{ fontSize: 28, marginTop: 14 }}>
      <li>Hahaha</li><li>Bandar OP</li><li>Mera phone bhi le gaya</li>
    </ul>
    <button style={{ fontSize: 26, fontFamily: '"Times New Roman", serif' }}>Play</button>
  </div>
);

export const PhoneScreen: React.FC<{ state: PhoneState; local: number; stamp?: string; stampAt?: number; taps?: number[] }> = ({
  state, local, stamp, stampAt = 0, taps = [],
}) => {
  const { fps } = useVideoConfig();
  const pop = spring({ frame: local, fps, config: { damping: 14 } });
  const stampS = spring({ frame: local - stampAt, fps, config: { damping: 9, stiffness: 180 } });
  // finger: moves between tap targets, presses on each tap frame
  const tapIdx = taps.findLastIndex((t) => local >= t - 6);
  const pressing = taps.some((t) => local >= t && local < t + 4);
  const fingerY = tapIdx % 2 === 0 ? 980 : 520;
  const fingerX = tapIdx % 2 === 0 ? 300 : 520;
  const shake = state === 'nojs' && tapIdx >= 2 ? Math.sin(local * 2.2) * 10 : 0;

  return (
    <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 40%, #2b3a7a, #10142e)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{
        width: 720, height: 1400, borderRadius: 80, background: '#0b0b0e', padding: 26, boxShadow: '0 40px 90px rgba(0,0,0,0.6)',
        transform: `scale(${0.92 + pop * 0.08}) translateX(${shake}px) rotate(${shake * 0.15}deg)`,
      }}>
        <div style={{ width: '100%', height: '100%', borderRadius: 58, overflow: 'hidden', position: 'relative', background: 'white' }}>
          {state === 'normal' && <Styled likes="4,520" />}
          {state === 'nojs' && <Styled likes="4,520" />}
          {state === 'nocss' && <Plain />}
          {state === 'blank' && <div style={{ height: '100%', background: 'white' }} />}
          {/* white flash on the snap */}
          <div style={{ position: 'absolute', inset: 0, background: 'white', opacity: interpolate(local, [0, 6], [0.9, 0], clamp) }} />
        </div>
      </div>
      {taps.length > 0 && tapIdx >= 0 && (
        <div style={{ position: 'absolute', left: 180 + fingerX, top: 260 + fingerY, fontSize: 150, transform: `scale(${pressing ? 0.85 : 1})`, filter: 'drop-shadow(0 10px 10px rgba(0,0,0,0.4))' }}>👆</div>
      )}
      {stamp && local >= stampAt && (
        <div style={{
          position: 'absolute', top: 1380, left: 0, right: 0, display: 'flex', justifyContent: 'center',
        }}>
          <div style={{
            transform: `rotate(-10deg) scale(${interpolate(stampS, [0, 1], [2.4, 1])})`, opacity: Math.min(1, stampS * 2),
            border: '12px solid #e8332c', color: '#e8332c', fontFamily: 'Arial Black, Arial, sans-serif', fontWeight: 900,
            fontSize: 120, padding: '6px 40px', borderRadius: 24, background: 'rgba(255,255,255,0.92)', letterSpacing: 4,
          }}>{stamp}</div>
        </div>
      )}
    </div>
  );
};
