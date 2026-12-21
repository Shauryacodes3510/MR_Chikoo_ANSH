import React from 'react';
import { AbsoluteFill, Audio, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { loadFont as loadInter } from '@remotion/google-fonts/Inter';
import { loadFont as loadSerif } from '@remotion/google-fonts/InstrumentSerif';

// World 4 · Lessons 4 + 5: MG inserts from the corrected scripts, on cleaned freeze frames of the finished videos
// (public/l45ins/*.png, caption band removed). scripts/w2l45_patch.sh stitches them in.
//   w2l4-likho   L4 line 3  "Prompt likho, aur AI drawing bana deta hai!"        (between "Step one: logo." and "Saath mein avatar")
//   w2l4-badlo   L4 line 5  first part "Prompt mein …" over a freeze, then the original pink section plays with the new voice
//   w2l5-milao   L5 line 4  "Toh mockup aur app ko milao. Jo alag hai, woh bolo!" (after "kuch alag", before the 3D)
const { fontFamily: SANS } = loadInter('normal', { weights: ['500', '700', '800'] });
const { fontFamily: SERIF } = loadSerif('italic');
const FPS = 30;
const f = (s: number) => Math.round(s * FPS);
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

type W = { w: string; t: number; accent?: boolean };
const words = (s: string, times: number[], accents: number[] = []): W[] => s.split(' ').map((w, i) => ({ w, t: times[i], accent: accents.includes(i) }));
const usePop = (start: number, damping = 12) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - start, fps, config: { damping, stiffness: 170, mass: 0.7 } });
};

const Caption: React.FC<{ pages: W[][]; lead: number }> = ({ pages, lead }) => {
  const t = useCurrentFrame() / FPS + lead;
  let idx = -1;
  pages.forEach((p, i) => { if (t >= p[0].t - 0.12) idx = i; });
  if (idx < 0) return null;
  const ws = pages[idx];
  const inS = interpolate(t, [ws[0].t - 0.12, ws[0].t + 0.08], [0, 1], clamp);
  return (
    <div style={{ position: 'absolute', left: 66, right: 330, top: 1296, opacity: inS, transform: `translateY(${(1 - inS) * 16}px)` }}>
      {ws.map((w, i) => {
        const on = t >= w.t;
        const st: React.CSSProperties = w.accent
          ? { fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, fontSize: 84, color: on ? '#F4C152' : 'rgba(255,255,255,0.3)' }
          : { fontFamily: SANS, fontWeight: 800, fontSize: 72, letterSpacing: -2, color: on ? '#FFFFFF' : 'rgba(255,255,255,0.3)' };
        return <span key={i} style={{ ...st, lineHeight: 1.12 }}>{w.w}{' '}</span>;
      })}
    </div>
  );
};
const Bg: React.FC<{ src: string }> = ({ src }) => <Img src={staticFile(src)} style={{ position: 'absolute', inset: 0, width: 1080, height: 1920 }} />;
const Ring: React.FC<{ at: number; x: number; y: number; w: number; h: number; color: string; round?: boolean }> = ({ at, x, y, w, h, color, round }) => {
  const frame = useCurrentFrame();
  const s = usePop(at, 9);
  if (frame < at) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: round ? '50%' : 22, border: `8px solid ${color}`, opacity: Math.min(1, s * 2), transform: `scale(${1.25 - 0.25 * s})`, boxShadow: `0 0 26px ${color}` }} />;
};

// ---------------- L4 line 3: "Prompt likho, aur AI drawing bana deta hai!"
const LK = words('Prompt likho, aur AI drawing bana deta hai!', [0.35, 0.8, 1.59, 1.8, 2.05, 2.55, 2.8, 3.0], [1, 4]);
const LK_LEAD = 0.2;
export const W2L4_LIKHO_FRAMES = f(3.64 - LK_LEAD - 0.15);
export const W2L4Likho: React.FC = () => {
  const frame = useCurrentFrame();
  const at = (t: number) => f(t - LK_LEAD);
  const pop = at(2.05);
  const s = usePop(pop, 9);
  const typed = Math.max(0, Math.min(1, (frame - at(0.6)) / 14));
  return (
    <AbsoluteFill style={{ background: '#3b2fd9' }}>
      <Audio src={staticFile('l4fix/likho.wav')} startFrom={f(LK_LEAD)} />
      <Bg src="l45ins/l4_a.png" />
      {frame >= pop && (
        <div style={{ position: 'absolute', inset: 0, opacity: Math.min(1, s * 1.6), transform: `scale(${0.96 + 0.04 * s})`, transformOrigin: '30% 35%' }}><Bg src="l45ins/l4_b.png" /></div>
      )}
      {/* the image prompt box glows while "Prompt likho" is said, with a typing caret */}
      <Ring at={at(0.35)} x={62} y={152} w={958} h={176} color="#F4C152" />
      {frame >= at(0.6) && frame < pop && (
        <div style={{ position: 'absolute', left: 600 + typed * 30, top: 232, width: 6, height: 52, background: '#141414', opacity: Math.floor(frame / 8) % 2 ? 1 : 0.2 }} />
      )}
      {frame >= pop && frame < pop + 26 && (
        <div style={{ position: 'absolute', left: 250, top: 420, fontSize: 140, opacity: interpolate(frame, [pop, pop + 26], [1, 0], clamp), transform: `scale(${0.6 + s})` }}>✨</div>
      )}
      {frame >= at(2.05) && (
        <div style={{ position: 'absolute', left: 560, top: 560, padding: '16px 26px', borderRadius: 18, background: '#FFFFFF', fontFamily: SANS, fontWeight: 800, fontSize: 40, color: '#141414', opacity: Math.min(1, s * 2), transform: `scale(${0.7 + 0.3 * s})`, boxShadow: '0 14px 30px rgba(0,0,0,0.25)' }}>🤖 AI ne banaya!</div>
      )}
      <Caption pages={[[{ w: 'Step', t: -1 }, { w: 'one:', t: -1 }, { w: 'logo.', t: -1, accent: true }], LK]} lead={LK_LEAD} />
    </AbsoluteFill>
  );
};

// ---------------- L4 line 5 (first part): "Prompt mein …" over the pink section before the original takes over at "ek word badlo"
export const W2L4_BADLO_PRE_FRAMES = f(1.4 - 0.2); // new wav 0.2 -> 1.4 s, then the original pink section (13.8 s) continues with the new voice
export const W2L4BadloPre: React.FC = () => (
  <AbsoluteFill style={{ background: '#c0306e' }}>
    <Audio src={staticFile('l4fix/badlo.wav')} startFrom={f(0.2)} />
    <Bg src="l45ins/l4_c.png" />
    <Ring at={f(0.27 - 0.2)} x={62} y={152} w={958} h={176} color="#FFFFFF" />
    <Caption pages={[[{ w: 'Prompt', t: 0.27 }, { w: 'mein…', t: 0.75 }]]} lead={0.2} />
  </AbsoluteFill>
);

// ---------------- L5 line 4: "Toh mockup aur app ko milao. Jo alag hai, woh bolo!"
const MI = words('Toh mockup aur app ko milao. Jo alag hai, woh bolo!', [0.27, 0.45, 0.8, 0.95, 1.1, 1.5, 2.46, 2.65, 2.95, 3.43, 3.6], [5, 10]);
const MI_LEAD = 0.15;
export const W2L5_MILAO_FRAMES = f(4.48 - MI_LEAD - 0.2);
const PAIRS: [number, number, number, number][] = [
  [450, 375, 590, 335], // header <-> header
  [455, 560, 590, 800], // body <-> background
  [470, 765, 605, 690], // buttons <-> buttons
];
export const W2L5Milao: React.FC = () => {
  const frame = useCurrentFrame();
  const at = (t: number) => f(t - MI_LEAD);
  const m = at(1.5);
  const lensX = interpolate(frame, [at(0.3), m + 10], [-200, 470], { ...clamp });
  const bolo = usePop(at(3.6), 8);
  return (
    <AbsoluteFill style={{ background: '#2a2a2e' }}>
      <Audio src={staticFile('l5fix/milao.wav')} startFrom={f(MI_LEAD)} />
      <Bg src="l45ins/l5_d.png" />
      {/* 3rd red circle: the square buttons (the original showed only header + background) */}
      <div style={{ position: 'absolute', left: 585, top: 640, width: 430, height: 110, borderRadius: '50%', border: '7px solid rgba(229,72,77,0.9)' }} />
      {/* dotted lines join the matching parts, one by one from "milao" */}
      <svg style={{ position: 'absolute', inset: 0 }} width={1080} height={1920}>
        {PAIRS.map(([x1, y1, x2, y2], i) => {
          const p = interpolate(frame, [m + i * 5, m + i * 5 + 10], [0, 1], clamp);
          return p > 0 && (
            <g key={i}>
              <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke="#F4C152" strokeWidth={7} strokeDasharray="14 12" strokeLinecap="round" />
              <circle cx={x1} cy={y1} r={10} fill="#F4C152" />
              {p >= 1 && <circle cx={x2} cy={y2} r={10} fill="#F4C152" />}
            </g>
          );
        })}
      </svg>
      {/* magnifier slides in between the two */}
      <div style={{ position: 'absolute', left: lensX, top: 470, fontSize: 130, transform: `rotate(${Math.sin(frame * 0.2) * 8}deg)`, filter: 'drop-shadow(0 10px 18px rgba(0,0,0,0.5))' }}>🔍</div>
      {/* speech bubble on "bolo" */}
      {frame >= at(3.6) && (
        <div style={{ position: 'absolute', left: 300, top: 960, padding: '18px 28px', borderRadius: 26, background: '#FFFFFF', fontFamily: SANS, fontWeight: 800, fontSize: 42, color: '#141414', transform: `scale(${bolo})`, transformOrigin: '20% 100%', boxShadow: '0 14px 30px rgba(0,0,0,0.35)' }}>💬 “Header bada karo!”</div>
      )}
      <Caption pages={[MI.slice(0, 6), MI.slice(6)]} lead={MI_LEAD} />
    </AbsoluteFill>
  );
};
