import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { loadFont as loadFredoka } from '@remotion/google-fonts/Fredoka';
import { loadFont as loadLilita } from '@remotion/google-fonts/LilitaOne';

export const body = loadFredoka('normal', { weights: ['500', '600', '700'], subsets: ['latin'] }).fontFamily;
export const display = loadLilita('normal', { weights: ['400'], subsets: ['latin'] }).fontFamily;

export const C = {
  blue: '#1F6FFF', sky: '#56C2FF', navy: '#0A1A4F', ink: '#13213D', pink: '#FF2E7E', green: '#14C08F',
  gold: '#FFC83D', orange: '#FF7A1A', purple: '#6C5CE7', red: '#FF4B4B', cream: '#FFF6E5',
};

export const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
export const lerp = (f: number, a: number[], b: number[], ease = Easing.bezier(0.22, 1, 0.36, 1)) =>
  interpolate(f, a, b, { ...clamp, easing: ease });

export const useSpring = (delay: number, config: Partial<{ damping: number; stiffness: number; mass: number }> = {}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping: 11, stiffness: 160, ...config } });
};

export const poseSrc = (name: string) => staticFile(`assets/promo/poses/${name}.png`);
export const icon = (name: string) => staticFile(`assets/promo/icons/${name}`);
export const ui = (name: string) => staticFile(`assets/promo/ui/${name}.png`);

/** Chikoo: always one of the official-animation cutouts, only ever moved, scaled, tilted or squashed. */
export const Chikoo: React.FC<{
  pose: string; x: number; y: number; h: number; rot?: number; rotY?: number; sx?: number; sy?: number;
  opacity?: number; glow?: string; shadow?: boolean; idle?: boolean;
}> = ({ pose, x, y, h, rot = 0, rotY = 0, sx = 1, sy = 1, opacity = 1, glow, shadow = true, idle = true }) => {
  const frame = useCurrentFrame();
  const breathe = idle ? 1 + Math.sin(frame / 7) * 0.012 : 1;
  const w = h * (896 / 1200);
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h, width: w, height: h, opacity, perspective: 1400 }}>
      {shadow && (
        <div style={{
          position: 'absolute', left: w * 0.18, right: w * 0.18, bottom: h * 0.035, height: h * 0.05, borderRadius: '50%',
          background: 'rgba(10,26,79,0.28)', filter: 'blur(10px)', transform: `scaleX(${sx})`,
        }} />
      )}
      <Img src={poseSrc(pose)} style={{
        width: '100%', height: '100%', transformOrigin: '50% 92%',
        transform: `rotateY(${rotY}deg) rotate(${rot}deg) scale(${sx}, ${sy * breathe})`,
        filter: glow ? `drop-shadow(0 0 28px ${glow}) drop-shadow(0 18px 24px rgba(0,0,0,0.18))` : 'drop-shadow(0 18px 24px rgba(10,26,79,0.18))',
      }} />
    </div>
  );
};

/** Chunky 3D extruded word, Lilita One with a stroked face and stacked shadow depth. */
export const Text3D: React.FC<{
  text: string; size: number; color?: string; side?: string; stroke?: string; depth?: number; style?: React.CSSProperties;
}> = ({ text, size, color = '#fff', side = C.navy, stroke, depth = 14, style }) => {
  const shadows = Array.from({ length: depth }, (_, i) => `0 ${i + 1}px 0 ${side}`).join(',');
  return (
    <span style={{
      fontFamily: display, fontSize: size, color, lineHeight: 1, display: 'inline-block', letterSpacing: size * 0.01,
      WebkitTextStroke: stroke ? `${size / 16}px ${stroke}` : undefined, paintOrder: 'stroke fill',
      textShadow: `${shadows}, 0 ${depth + 10}px 28px rgba(0,0,0,0.35)`, ...style,
    }}>{text}</span>
  );
};

/** Letters drop in one by one with a 3D flip and bounce. */
export const SlamWord: React.FC<{
  text: string; size: number; delay: number; colors?: string[]; side?: string; stagger?: number; stroke?: string;
}> = ({ text, size, delay, colors = ['#fff'], side = C.navy, stagger = 4, stroke }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ display: 'flex', justifyContent: 'center', perspective: 900 }}>
      {text.split('').map((ch, i) => {
        const s = spring({ frame: frame - delay - i * stagger, fps, config: { damping: 9, stiffness: 190 } });
        const y = interpolate(s, [0, 1], [-size * 2.2, 0]);
        const rx = interpolate(s, [0, 1], [-100, 0]);
        const bob = Math.sin((frame + i * 7) / 10) * size * 0.03 * Math.min(1, s);
        return (
          <span key={i} style={{
            display: 'inline-block', width: ch === ' ' ? size * 0.3 : undefined, opacity: s > 0.02 ? 1 : 0,
            transform: `translateY(${y + bob}px) rotateX(${rx}deg) rotate(${(i % 2 ? 1 : -1) * 3 * Math.min(1, s)}deg)`,
          }}>
            {ch !== ' ' && <Text3D text={ch} size={size} color={colors[i % colors.length]} side={side} stroke={stroke} />}
          </span>
        );
      })}
    </div>
  );
};

/** Four-point sparkle star (the transition shape). */
export const Star4: React.FC<{ size: number; color?: string; color2?: string; style?: React.CSSProperties }> = ({
  size, color = C.sky, color2 = C.blue, style,
}) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100" style={style}>
    <defs>
      <linearGradient id={`g${color}${color2}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={color} /><stop offset="1" stopColor={color2} />
      </linearGradient>
    </defs>
    <path d="M0 -50 C 6 -10, 10 -6, 50 0 C 10 6, 6 10, 0 50 C -6 10, -10 6, -50 0 C -10 -6, -6 -10, 0 -50 Z" fill={`url(#g${color}${color2})`} />
  </svg>
);

/** Rotating light rays from a point. */
export const Rays: React.FC<{ x?: number; y?: number; color?: string; opacity?: number; speed?: number; count?: number }> = ({
  x = 540, y = 900, color = 'rgba(255,255,255,0.10)', opacity = 1, speed = 0.25, count = 18,
}) => {
  const frame = useCurrentFrame();
  const step = 360 / count;
  return (
    <div style={{
      position: 'absolute', left: x - 1800, top: y - 1800, width: 3600, height: 3600, opacity,
      background: `repeating-conic-gradient(from ${frame * speed}deg, ${color} 0deg ${step / 2}deg, transparent ${step / 2}deg ${step}deg)`,
      maskImage: 'radial-gradient(circle, black 10%, transparent 55%)', WebkitMaskImage: 'radial-gradient(circle, black 10%, transparent 55%)',
    }} />
  );
};

/** Confetti burst from a point, simple ballistic physics. */
export const Confetti: React.FC<{ at: number; x: number; y: number; n?: number; power?: number; seed?: string }> = ({
  at, x, y, n = 90, power = 1, seed = 'c',
}) => {
  const frame = useCurrentFrame();
  const t = frame - at;
  if (t < 0 || t > 110) return null;
  const cols = [C.pink, C.gold, C.green, C.sky, C.orange, '#8E5CF7', '#fff'];
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const a = random(`${seed}a${i}`) * Math.PI * 2;
        const v = (18 + random(`${seed}v${i}`) * 34) * power;
        const px = x + Math.cos(a) * v * t * 0.9 * Math.exp(-t / 40) * 1.6;
        const py = y + Math.sin(a) * v * t * 0.9 * Math.exp(-t / 40) * 1.6 + 0.35 * t * t;
        const w = 14 + random(`${seed}w${i}`) * 16;
        return (
          <div key={i} style={{
            position: 'absolute', left: px, top: py, width: w, height: w * (random(`${seed}s${i}`) > 0.5 ? 0.45 : 1),
            borderRadius: random(`${seed}r${i}`) > 0.6 ? '50%' : 3, background: cols[i % cols.length],
            transform: `rotate(${t * (8 + random(`${seed}t${i}`) * 20)}deg) rotateX(${t * 13}deg)`, opacity: interpolate(t, [80, 110], [1, 0], clamp),
          }} />
        );
      })}
    </>
  );
};

/** Expanding ring(s), e.g. a landing shockwave. */
export const Shockwave: React.FC<{ at: number; x: number; y: number; color?: string; flat?: number; size?: number; rings?: number }> = ({
  at, x, y, color = '#fff', flat = 1, size = 1400, rings = 3,
}) => {
  const frame = useCurrentFrame();
  return (
    <>
      {Array.from({ length: rings }, (_, i) => {
        const t = frame - at - i * 5;
        if (t < 0 || t > 32) return null;
        const r = lerp(t, [0, 32], [40, size], Easing.out(Easing.cubic));
        return (
          <div key={i} style={{
            position: 'absolute', left: x - r / 2, top: y - (r * flat) / 2, width: r, height: r * flat, borderRadius: '50%',
            border: `${lerp(t, [0, 32], [26, 2])}px solid ${color}`, opacity: lerp(t, [0, 32], [0.9, 0]),
          }} />
        );
      })}
    </>
  );
};

/** Little stars / sparkles that twinkle around an area. */
export const Twinkles: React.FC<{ n?: number; area?: [number, number, number, number]; colors?: string[]; seed?: string; from?: number }> = ({
  n = 14, area = [0, 0, 1080, 1920], colors = [C.gold, '#fff', C.sky, C.pink], seed = 'tw', from = 0,
}) => {
  const frame = useCurrentFrame();
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const t = frame - from - random(`${seed}d${i}`) * 30;
        if (t < 0) return null;
        const s = (0.5 + 0.5 * Math.sin(t / (5 + random(`${seed}p${i}`) * 6))) * Math.min(1, t / 8);
        const size = 26 + random(`${seed}s${i}`) * 44;
        return (
          <div key={i} style={{
            position: 'absolute', left: area[0] + random(`${seed}x${i}`) * area[2], top: area[1] + random(`${seed}y${i}`) * area[3],
            transform: `scale(${s}) rotate(${t * 3}deg)`,
          }}>
            <Star4 size={size} color={colors[i % colors.length]} color2={colors[(i + 1) % colors.length]} />
          </div>
        );
      })}
    </>
  );
};

/** Soft blurred colour blobs + faint doodles: the light sky backdrop from the reference video. */
export const SkyBG: React.FC<{ tint?: string }> = ({ tint = '#CFEAFF' }) => {
  const frame = useCurrentFrame();
  const blob = (i: number, c: string, x: number, y: number, r: number) => (
    <div key={i} style={{
      position: 'absolute', left: x + Math.sin((frame + i * 40) / 50) * 40, top: y + Math.cos((frame + i * 30) / 60) * 40,
      width: r, height: r, borderRadius: '50%', background: c, filter: 'blur(70px)', opacity: 0.7,
    }} />
  );
  return (
    <AbsoluteFill style={{ background: `linear-gradient(170deg, #EAF6FF 0%, ${tint} 100%)`, overflow: 'hidden' }}>
      {blob(0, '#B5DCFF', -200, 100, 700)}
      {blob(1, '#FFFFFF', 600, 700, 600)}
      {blob(2, '#A8E6FF', 300, 1400, 800)}
      {Array.from({ length: 16 }, (_, i) => (
        <div key={i} style={{
          position: 'absolute', left: random(`dx${i}`) * 1000, top: (random(`dy${i}`) * 2100 - frame * (0.6 + random(`dv${i}`))) % 2100 + (frame * 0 > 0 ? 0 : 0),
          width: 22, height: 22, border: '5px solid rgba(31,111,255,0.14)', borderRadius: i % 3 ? 4 : '50%',
          transform: `rotate(${frame * (i % 2 ? 1 : -1)}deg)`,
        }} />
      ))}
    </AbsoluteFill>
  );
};

/** Phone mock-up showing a real app screen. */
export const Phone: React.FC<{
  src: string; x: number; y: number; w: number; rotY?: number; rotX?: number; rot?: number; scale?: number; scroll?: number; glow?: string;
  children?: React.ReactNode;
}> = ({ src, x, y, w, rotY = 0, rotX = 0, rot = 0, scale = 1, scroll = 0, glow, children }) => {
  const h = w * 2.05;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, perspective: 1800 }}>
      <div style={{
        width: '100%', height: '100%', transformStyle: 'preserve-3d',
        transform: `scale(${scale}) rotateX(${rotX}deg) rotateY(${rotY}deg) rotate(${rot}deg)`,
      }}>
        {/* frame edge for a little thickness */}
        <div style={{ position: 'absolute', inset: 0, borderRadius: w * 0.14, background: '#2a2f45', transform: 'translateZ(-14px)' }} />
        <div style={{
          position: 'absolute', inset: 0, borderRadius: w * 0.14, background: 'linear-gradient(140deg,#4b5270,#151827)',
          padding: w * 0.035, boxShadow: `0 40px 80px rgba(10,26,79,0.35)${glow ? `, 0 0 90px ${glow}` : ''}`,
        }}>
          <div style={{ position: 'relative', width: '100%', height: '100%', borderRadius: w * 0.11, overflow: 'hidden', background: '#fff' }}>
            <Img src={src} style={{ width: '100%', position: 'absolute', top: -scroll }} />
            <div style={{
              position: 'absolute', top: w * 0.025, left: '50%', width: w * 0.28, height: w * 0.075, marginLeft: -w * 0.14,
              borderRadius: 99, background: '#0c0e18',
            }} />
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(115deg, rgba(255,255,255,0.22) 0%, transparent 35%)' }} />
          </div>
        </div>
        {children}
      </div>
    </div>
  );
};

/** Rounded pill label. */
export const Chip: React.FC<{ text: string; bg?: string; color?: string; size?: number; s?: number; rot?: number; style?: React.CSSProperties }> = ({
  text, bg = '#fff', color = C.ink, size = 56, s = 1, rot = -2, style,
}) => (
  <div style={{
    display: 'inline-block', fontFamily: body, fontWeight: 700, fontSize: size, color, background: bg, padding: `${size * 0.28}px ${size * 0.7}px`,
    borderRadius: 999, boxShadow: `0 ${size * 0.16}px 0 rgba(10,26,79,0.25), 0 20px 40px rgba(10,26,79,0.18)`,
    transform: `scale(${s}) rotate(${rot}deg)`, whiteSpace: 'nowrap', ...style,
  }}>{text}</div>
);

export const Heart: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path d="M12 21s-8-5.2-8-11.2C4 6.6 6.3 4.5 9 4.5c1.5 0 2.4.7 3 1.6.6-.9 1.5-1.6 3-1.6 2.7 0 5 2.1 5 5.3C20 15.8 12 21 12 21z" fill="#FF2E63" />
    <ellipse cx="8.5" cy="8.6" rx="1.8" ry="1.1" fill="#fff" opacity="0.6" transform="rotate(-30 8.5 8.6)" />
  </svg>
);
export const Bolt: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path d="M13.5 2 4.5 13.5h6L9.5 22l10-12.5h-6.2L13.5 2z" fill="#5B6CFF" stroke="#3B3FD9" strokeWidth="0.8" strokeLinejoin="round" />
  </svg>
);

/** Screen shake offset for a hit at `at`. */
export const useShake = (hits: number[], amp = 26) => {
  const frame = useCurrentFrame();
  let x = 0, y = 0;
  for (const at of hits) {
    const t = frame - at;
    if (t >= 0 && t < 16) {
      const k = amp * Math.exp(-t / 4);
      x += (random(`sx${at}${t}`) - 0.5) * 2 * k;
      y += (random(`sy${at}${t}`) - 0.5) * 2 * k;
    }
  }
  return `translate(${x}px, ${y}px)`;
};

/** Full-screen star that spins and grows to cover the frame: the cut between scenes. */
export const StarWipe: React.FC<{ at: number; color?: string; color2?: string; dur?: number }> = ({ at, color = '#fff', color2 = '#fff', dur = 14 }) => {
  const frame = useCurrentFrame();
  const t = frame - at;
  if (t < 0 || t > dur * 2) return null;
  const s = t <= dur ? lerp(t, [0, dur], [0, 9], Easing.in(Easing.cubic)) : 9;
  const o = t <= dur ? 1 : lerp(t, [dur, dur * 2], [1, 0]);
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', opacity: o, pointerEvents: 'none' }}>
      <Star4 size={500} color={color} color2={color2} style={{ transform: `scale(${s}) rotate(${t * 9}deg)` }} />
    </AbsoluteFill>
  );
};
