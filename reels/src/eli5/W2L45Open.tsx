import React from 'react';
import { AbsoluteFill, Audio, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { loadFont as loadInter } from '@remotion/google-fonts/Inter';
import { loadFont as loadSerif } from '@remotion/google-fonts/InstrumentSerif';

// World 4 · Lessons 4 + 5: the missing "Pichli baar… Aaj…" opener (MG line 0 of the corrected scripts), navy, Unit 1 map strip.
// Same look as the Lesson 3 opener (W2L3Fix.tsx). Voice: audio/w2l45_open/00.wav (L4), 01.wav (L5).
const { fontFamily: SANS } = loadInter('normal', { weights: ['500', '700', '800'] });
const { fontFamily: SERIF } = loadSerif('italic');
const FPS = 30;
const f = (s: number) => Math.round(s * FPS);
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export type W = { w: string; t: number; accent?: boolean };
export const words = (s: string, times: number[], accents: number[] = []): W[] => s.split(' ').map((w, i) => ({ w, t: times[i], accent: accents.includes(i) }));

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
    <div style={{ position: 'absolute', left: 80, right: 330, top: 1300, opacity: inS, transform: `translateY(${(1 - inS) * 16}px)` }}>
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

export const MapStrip: React.FC<{ today: number; doneAt: number; nextAt: number }> = ({ today, doneAt, nextAt }) => {
  const frame = useCurrentFrame();
  const done = usePop(doneAt, 9);
  const nx = usePop(nextAt, 8);
  const glow = 0.5 + 0.5 * Math.sin((frame / FPS) * 5);
  const bounce = frame >= nextAt ? Math.abs(Math.sin(((frame - nextAt) / FPS) * 5)) * 10 * Math.max(0, 1 - (frame - nextAt) / 45) : 0;
  const X0 = 132, DX = 88, Y = 255, R = 32;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 400 }}>
      {Array.from({ length: 10 }, (_, i) => {
        const n = i + 1;
        let fill = 'rgba(255,255,255,0.16)', border = 'rgba(255,255,255,0.45)', color = 'rgba(255,255,255,0.9)', label = String(n), scale = 1, shadow = 'none';
        if (n < today - 1) { fill = '#2BC44E'; border = '#FFFFFF'; color = '#FFFFFF'; label = '✓'; }
        if (n === today - 1) {
          fill = done > 0.5 ? '#2BC44E' : '#F4C152'; border = '#FFFFFF'; color = done > 0.5 ? '#FFFFFF' : '#141414';
          label = done > 0.5 ? '✓' : String(n); scale = 1 + Math.sin(Math.min(1, done) * Math.PI) * 0.35;
        }
        if (n === today) {
          fill = `rgba(244,193,82,${0.16 + 0.84 * nx})`; border = nx > 0.3 ? '#FFFFFF' : 'rgba(255,255,255,0.45)';
          color = nx > 0.5 ? '#141414' : 'rgba(255,255,255,0.9)'; scale = 1 + 0.18 * nx;
          shadow = nx > 0.1 ? `0 0 ${24 + glow * 22}px rgba(244,193,82,${0.85 * nx})` : 'none';
        }
        return (
          <div key={n} style={{
            position: 'absolute', left: X0 + i * DX - R, top: Y - R - (n === today ? bounce : 0), width: R * 2, height: R * 2, borderRadius: R,
            background: fill, border: `4px solid ${border}`, color, boxShadow: shadow, transform: `scale(${scale})`,
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 800, fontSize: label === '10' ? 28 : 32,
          }}>{label}</div>
        );
      })}
    </div>
  );
};

type OpenerProps = {
  wav: string; lead: number; today: number; doneT: number; nextT: number; aajT: number;
  pages: W[][]; title: React.ReactNode; last: React.ReactNode; next: React.ReactNode;
};
export const Opener: React.FC<OpenerProps> = ({ wav, lead, today, doneT, nextT, aajT, pages, title, last, next }) => {
  const at = (t: number) => f(t - lead);
  const swap = usePop(at(aajT), 12);
  const tS = usePop(at(nextT) + 4, 10);
  const card: React.CSSProperties = { width: 360, height: 420, borderRadius: 28, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16 };
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse 80% 55% at 50% 45%, #2B2F86 0%, #0E1033 70%)', overflow: 'hidden' }}>
      <Audio src={staticFile(wav)} startFrom={f(lead)} />
      <MapStrip today={today} doneAt={at(doneT)} nextAt={at(nextT)} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 470, display: 'flex', justifyContent: 'center', gap: 60 }}>
        <div style={{ ...card, background: '#11132B', border: '3px solid rgba(255,255,255,0.18)', opacity: 1 - 0.55 * swap, transform: `scale(${1 - 0.12 * swap})` }}>{last}</div>
        <div style={{ ...card, background: '#FFFFFF', opacity: swap, transform: `translateY(${(1 - swap) * 60}px) scale(${0.8 + 0.2 * swap})` }}>{next}</div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1000, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 76, color: '#FFFFFF', letterSpacing: -1, opacity: tS, transform: `scale(${0.6 + 0.4 * tS})` }}>{title}</div>
      <Caption pages={pages} lead={lead} />
      <Img src={staticFile('w2web/wave.png')} style={{ position: 'absolute', left: 810, top: 1340, width: 240, filter: 'drop-shadow(0 18px 24px rgba(0,0,0,0.28))' }} />
    </AbsoluteFill>
  );
};

const big = (e: string) => <div style={{ fontSize: 130 }}>{e}</div>;
const lbl = (t: string, c: string) => <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, color: c, letterSpacing: 1 }}>{t}</div>;
const ACC = (s: string) => <span style={{ fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, color: '#F4C152', fontSize: 92 }}>{s}</span>;

// ---- Lesson 4: "Pichli baar humne prompt ki recipe seekhi. Aaj seekhenge, apni app ka mockup banana!" (wording fixed by Ansh, 20 Dec 2026)
const L4W = words('Pichli baar humne prompt ki recipe seekhi. Aaj seekhenge, apni app ka mockup banana!',
  [0.27, 0.55, 0.85, 1.34, 1.7, 1.85, 2.25, 2.91, 3.2, 3.85, 4.15, 4.35, 4.5, 5.0], [5, 12]);
export const W2L4_OPEN_FRAMES = f(5.84 - 0.15 - 0.2);
export const W2L4Opener: React.FC = () => (
  <Opener wav="l4fix/open.wav" lead={0.15} today={4} doneT={1.85} nextT={4.5} aajT={2.91}
    pages={[L4W.slice(0, 7), L4W.slice(7)]}
    title={<>DESIGN {ACC('studio')} ✏️</>}
    last={<>{big('🍳')}{lbl('PROMPT RECIPE', '#F4C152')}</>}
    next={<>{big('✏️')}{lbl('MOCKUP', '#D2352B')}</>} />
);

// ---- Lesson 5: "Pichli baar humne mockup banaya. Aaj seekhenge, mockup se asli app kaise bane!"
const L5W = words('Pichli baar humne mockup banaya. Aaj seekhenge, mockup se asli app kaise bane!',
  [0.3, 0.65, 0.95, 1.3, 1.75, 2.61, 2.95, 3.6, 4.0, 4.46, 4.8, 5.16, 5.4], [3, 9]);
export const W2L5_OPEN_FRAMES = f(6.0 - 0.15 - 0.2);
export const W2L5Opener: React.FC = () => (
  <Opener wav="l5fix/open.wav" lead={0.15} today={5} doneT={1.3} nextT={4.46} aajT={2.61}
    pages={[L5W.slice(0, 5), L5W.slice(5)]}
    title={<>MOCKUP TO {ACC('real')} 🤖</>}
    last={<>{big('✏️')}{lbl('MOCKUP', '#F4C152')}</>}
    next={<>{big('📱')}{lbl('ASLI APP', '#D2352B')}</>} />
);
