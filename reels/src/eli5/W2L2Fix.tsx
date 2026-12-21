import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing } from 'remotion';
import { loadFont as loadInter } from '@remotion/google-fonts/Inter';
import { loadFont as loadSerif } from '@remotion/google-fonts/InstrumentSerif';
import { loadFont as loadMono } from '@remotion/google-fonts/JetBrainsMono';

// World 4 · Lesson 2 "Hack the Code": the 3 pieces patched into the finished video (reels/lessons/world 4/2.mp4).
// Rendered silent; scripts/w2l2_patch.sh adds the voice (audio/w2l2_fix/*.wav) and stitches them into the old video.
//   w2l2-opener   the missing "Pichli baar… Aaj…" opener with the Unit 1 map strip (new navy section)
//   w2l2-ins-h1   "H1 matlab, page ka title!"   on a freeze of the H1 section (caption band cleaned)
//   w2l2-ins-js   "Yeh JS hai, page ka dimaag!" on a freeze of the cricket-fix section (caption band cleaned)
// Word times are in seconds inside each clip (from the speech spans of the recorded lines).

const { fontFamily: SANS } = loadInter('normal', { weights: ['500', '700', '800'] });
const { fontFamily: SERIF } = loadSerif('italic');
const { fontFamily: MONO } = loadMono('normal', { weights: ['500'] });

const FPS = 30;
const f = (s: number) => Math.round(s * FPS);
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export const W2L2_OPENER_FRAMES = f(6.6);
export const W2L2_H1_FRAMES = f(2.6);
export const W2L2_JS_FRAMES = f(3.3);

type W = { w: string; t: number; accent?: boolean };
type Sec = { ink: string; accent: string; mute: string };
const DARK: Sec = { ink: '#FFFFFF', accent: '#F4C152', mute: 'rgba(255,255,255,0.3)' };

const usePop = (start: number, damping = 12) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - start, fps, config: { damping, stiffness: 170, mass: 0.7 } });
};

/** Word-by-word caption, same look as MG.tsx: Inter ExtraBold 72 white, key words Instrument Serif italic gold. */
const Caption: React.FC<{ pages: W[][]; sec?: Sec; y?: number; right?: number }> = ({ pages, sec = DARK, y = 1290, right = 110 }) => {
  const t = useCurrentFrame() / FPS;
  let idx = -1;
  pages.forEach((p, i) => { if (t >= p[0].t - 0.12) idx = i; });
  if (idx < 0) return null;
  const words = pages[idx];
  const inS = interpolate(t, [words[0].t - 0.12, words[0].t + 0.08], [0, 1], clamp);
  return (
    <div style={{ position: 'absolute', left: 80, right, top: y, opacity: inS, transform: `translateY(${(1 - inS) * 16}px)` }}>
      {words.map((w, i) => {
        const on = t >= w.t;
        const style: React.CSSProperties = w.accent
          ? { fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, fontSize: 84, color: on ? sec.accent : sec.mute }
          : { fontFamily: SANS, fontWeight: 800, fontSize: 72, letterSpacing: -2, color: on ? sec.ink : sec.mute };
        return <span key={i} style={{ ...style, lineHeight: 1.12 }}>{w.w}{' '}</span>;
      })}
    </div>
  );
};

const Chikoo: React.FC<{ pose: string; x: number; y: number; size?: number; enter?: number }> = ({ pose, x, y, size = 280, enter = 0 }) => {
  const frame = useCurrentFrame();
  const s = usePop(enter, 10);
  const bob = Math.sin((frame / FPS) * 3.2) * 8;
  const tilt = Math.sin((frame / FPS) * 2.1) * 2.5;
  return (
    <Img src={staticFile(`w2web/${pose}.png`)} style={{
      position: 'absolute', left: x, top: y + bob + (1 - s) * 160, width: size, opacity: Math.min(1, s * 1.5),
      transform: `scale(${0.6 + 0.4 * s}) rotate(${tilt}deg)`, filter: 'drop-shadow(0 18px 24px rgba(0,0,0,0.28))',
    }} />
  );
};

const Stamp: React.FC<{ text: string; at: number; color: string; y: number; rot?: number; size?: number }> = ({ text, at, color, y, rot = -8, size = 96 }) => {
  const frame = useCurrentFrame();
  const s = usePop(at, 8);
  if (frame < at) return null;
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center' }}>
      <div style={{
        transform: `rotate(${rot}deg) scale(${interpolate(s, [0, 1], [2.2, 1])})`, opacity: Math.min(1, s * 2),
        border: `10px solid ${color}`, color, fontFamily: SANS, fontWeight: 800, fontSize: size, padding: '4px 36px',
        borderRadius: 22, background: 'rgba(255,255,255,0.94)', letterSpacing: 2,
      }}>{text}</div>
    </div>
  );
};

/** A small rounded label that pops in (like the "title" / "h1 ke andar" chips in the video). */
const Chip: React.FC<{ at: number; x: number; y: number; bg: string; color?: string; children: React.ReactNode; size?: number }> = ({ at, x, y, bg, color = '#141414', children, size = 40 }) => {
  const frame = useCurrentFrame();
  const s = usePop(at, 10);
  if (frame < at) return null;
  return (
    <div style={{
      position: 'absolute', left: x, top: y, background: bg, color, fontFamily: SANS, fontWeight: 800, fontSize: size,
      padding: '10px 26px', borderRadius: 18, boxShadow: '0 12px 30px rgba(0,0,0,0.28)', whiteSpace: 'nowrap',
      transform: `scale(${s}) translateY(${(1 - s) * 20}px)`, transformOrigin: 'left center',
    }}>{children}</div>
  );
};

/** A glowing outline that draws around something on the frozen frame. */
const Ring: React.FC<{ at: number; x: number; y: number; w: number; h: number; color: string }> = ({ at, x, y, w, h, color }) => {
  const frame = useCurrentFrame();
  const s = usePop(at, 14);
  if (frame < at) return null;
  const pulse = 0.5 + 0.5 * Math.sin(((frame - at) / FPS) * 7);
  return (
    <div style={{
      position: 'absolute', left: x - 10, top: y - 10, width: w + 20, height: h + 20, borderRadius: 16,
      border: `6px solid ${color}`, opacity: s, transform: `scale(${1.25 - 0.25 * s})`,
      boxShadow: `0 0 ${18 + pulse * 18}px ${color}`,
    }} />
  );
};

/** Freeze frame with a very slow push-in, so the held picture doesn't look dead. */
const Freeze: React.FC<{ src: string; frames: number }> = ({ src, frames }) => {
  const frame = useCurrentFrame();
  const z = interpolate(frame, [0, frames], [1, 1.015], clamp);
  return <AbsoluteFill><Img src={staticFile(src)} style={{ width: 1080, height: 1920, transform: `scale(${z})`, transformOrigin: '50% 30%' }} /></AbsoluteFill>;
};

// ------------------------------------------------------------------ 1. opener (navy, map strip)
const O = { pichli: 0.31, baar: 0.72, ai: 1.27, ne: 1.6, code: 2.17, likha: 2.6, aaj: 3.64, us: 4.08, code2: 4.25, ko: 4.55, hum: 4.75, khud: 4.95, hack: 5.4, karenge: 5.65 };
const OPENER_PAGES: W[][] = [
  [{ w: 'Pichli', t: O.pichli }, { w: 'baar,', t: O.baar }, { w: 'AI', t: O.ai, accent: true }, { w: 'ne', t: O.ne }, { w: 'code', t: O.code, accent: true }, { w: 'likha.', t: O.likha }],
  [{ w: 'Aaj,', t: O.aaj }, { w: 'us', t: O.us }, { w: 'code', t: O.code2 }, { w: 'ko', t: O.ko }, { w: 'hum', t: O.hum }, { w: 'khud', t: O.khud }, { w: 'hack', t: O.hack, accent: true }, { w: 'karenge!', t: O.karenge }],
];

/** The Unit 1 map strip, drawn like the one at the end of the video: 10 circles, y ≈ 255. */
const MapStrip: React.FC = () => {
  const frame = useCurrentFrame();
  const done = usePop(f(O.likha), 9); // circle 1 turns ✓ on "likha"
  const today = usePop(f(O.hack), 8); // circle 2 lights up on "hack"
  const enter = usePop(2, 14);
  const bounce = frame >= f(O.hack) ? Math.abs(Math.sin(((frame - f(O.hack)) / FPS) * 5)) * 10 * Math.max(0, 1 - (frame - f(O.hack)) / 45) : 0;
  const glow = 0.5 + 0.5 * Math.sin((frame / FPS) * 5);
  const X0 = 132, DX = 88, Y = 255, R = 32;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 400, opacity: enter, transform: `translateY(${(1 - enter) * -30}px)` }}>
      {Array.from({ length: 10 }, (_, i) => {
        const n = i + 1;
        let fill = 'rgba(255,255,255,0.16)', border = 'rgba(255,255,255,0.45)', color = 'rgba(255,255,255,0.9)', label: string = String(n), scale = 1, shadow = 'none';
        if (n === 1) {
          // starts as "today" (yellow 1), flips to done (green ✓) on "likha"
          fill = done > 0.5 ? '#2BC44E' : '#F4C152'; border = '#FFFFFF'; color = done > 0.5 ? '#FFFFFF' : '#141414';
          label = done > 0.5 ? '✓' : '1'; scale = 1 + Math.sin(Math.min(1, done) * Math.PI) * 0.35;
        }
        if (n === 2) {
          fill = `rgba(244,193,82,${0.16 + 0.84 * today})`; border = today > 0.3 ? '#FFFFFF' : 'rgba(255,255,255,0.45)';
          color = today > 0.5 ? '#141414' : 'rgba(255,255,255,0.9)'; scale = 1 + 0.18 * today;
          shadow = today > 0.1 ? `0 0 ${24 + glow * 22}px rgba(244,193,82,${0.85 * today})` : 'none';
        }
        return (
          <div key={n} style={{
            position: 'absolute', left: X0 + i * DX - R, top: Y - R - (n === 2 ? bounce : 0), width: R * 2, height: R * 2, borderRadius: R,
            background: fill, border: `4px solid ${border}`, color, boxShadow: shadow, transform: `scale(${scale})`,
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 800, fontSize: label === '10' ? 28 : 32,
          }}>{label}</div>
        );
      })}
    </div>
  );
};

const CODE = ['<h1>Hi, I am Chikoo!</h1>', 'h1 { color: blue; }', 'body { background: cream; }'];
const Editor: React.FC = () => {
  const frame = useCurrentFrame();
  const pop = usePop(f(O.ai) - 4, 12);
  const start = f(O.code) - 2;
  const hacked = frame >= f(O.hack);
  return (
    <div style={{
      position: 'absolute', left: 120, top: 640, width: 840, background: '#15131F', borderRadius: 30, padding: '26px 34px 34px',
      boxShadow: '0 24px 60px rgba(0,0,0,0.35)', opacity: Math.min(1, pop * 1.4), transform: `translateY(${(1 - pop) * 80}px) scale(${0.85 + 0.15 * pop})`,
    }}>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 22 }}>
        {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => <div key={c} style={{ width: 18, height: 18, borderRadius: 9, background: c }} />)}
        <div style={{ fontFamily: MONO, fontSize: 26, color: '#8A87A8', marginLeft: 18 }}>index.html</div>
        <div style={{ marginLeft: 'auto', fontFamily: SANS, fontWeight: 800, fontSize: 28, color: hacked ? '#141414' : '#BFE9FF', background: hacked ? '#F4C152' : 'rgba(120,200,255,0.16)', padding: '6px 18px', borderRadius: 12 }}>
          {hacked ? 'TUM' : 'AI'}
        </div>
      </div>
      {CODE.map((line, i) => {
        const at = start + i * 10;
        const n = Math.max(0, Math.min(line.length, Math.floor(((frame - at) / FPS) * 40)));
        const isBlue = i === 1;
        const hl = isBlue && hacked;
        return (
          <div key={i} style={{ fontFamily: MONO, fontSize: 38, lineHeight: 1.6, color: '#EDEBFA', whiteSpace: 'pre', display: 'flex',
            background: hl ? 'rgba(244,193,82,0.18)' : 'transparent', borderLeft: hl ? '6px solid #F4C152' : '6px solid transparent', paddingLeft: 12 }}>
            <span style={{ color: '#5D5A7A', marginRight: 22 }}>{i + 1}</span>
            <span>{line.slice(0, n)}</span>
            {frame >= at && n < line.length && Math.floor(frame / 8) % 2 === 0 ? <span>▍</span> : null}
          </div>
        );
      })}
    </div>
  );
};

const Title: React.FC = () => {
  const s = usePop(f(O.hack) + 2, 9);
  const frame = useCurrentFrame();
  if (frame < f(O.hack)) return null;
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 360, display: 'flex', justifyContent: 'center' }}>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 92, color: '#FFFFFF', letterSpacing: -2, transform: `scale(${0.5 + 0.5 * s})`, opacity: Math.min(1, s * 1.6), textShadow: '0 8px 30px rgba(0,0,0,0.35)' }}>
        HACK THE <span style={{ fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, color: '#F4C152', fontSize: 108 }}>code</span> 🔧
      </div>
    </div>
  );
};

export const W2L2Opener: React.FC = () => (
  <AbsoluteFill style={{ background: 'radial-gradient(ellipse 80% 55% at 50% 45%, #2B2F86 0%, #0E1033 70%)', overflow: 'hidden' }}>
    <MapStrip />
    <Title />
    <Editor />
    <Caption pages={OPENER_PAGES} y={1290} right={300} />
    <Chikoo pose="wave" x={810} y={1330} size={250} enter={4} />
  </AbsoluteFill>
);

// ------------------------------------------------------------------ 2. insert: "H1 matlab, page ka title!"
const H = { h1: 0.2, matlab: 0.63, page: 1.38, ka: 1.73, title: 1.88 };
export const W2L2InsertH1: React.FC = () => (
  <AbsoluteFill>
    <Freeze src="l2fix/h1_clean.png" frames={W2L2_H1_FRAMES} />
    {/* the <h1> tag in line 1 of the editor, then the title on the phone */}
    <Ring at={f(H.h1)} x={160} y={220} w={76} h={46} color="#F4C152" />
    <Chip at={f(H.h1) + 3} x={720} y={356} bg="#F4C152">H1 = TITLE</Chip>
    <Ring at={f(H.title) - 2} x={300} y={612} w={430} h={70} color="#F4C152" />
    <Chip at={f(H.title)} x={640} y={520} bg="#FFFFFF">⬇ title</Chip>
    <Caption pages={[[{ w: 'H1', t: H.h1, accent: true }, { w: 'matlab,', t: H.matlab }, { w: 'page', t: H.page }, { w: 'ka', t: H.ka }, { w: 'title!', t: H.title, accent: true }]]} y={1290} />
  </AbsoluteFill>
);

// ------------------------------------------------------------------ 3. insert: "Yeh JS hai, page ka dimaag!"
const J = { yeh: 0.2, js: 0.52, hai: 1.1, page: 1.75, ka: 2.1, dimaag: 2.35 };
export const W2L2InsertJS: React.FC = () => (
  <AbsoluteFill>
    <Freeze src="l2fix/js_clean.png" frames={W2L2_JS_FRAMES} />
    {/* the score line in the editor is JS */}
    <Ring at={f(J.js) - 2} x={108} y={216} w={480} h={58} color="#7CF5B5" />
    <Chip at={f(J.js)} x={640} y={214} bg="#7CF5B5" size={44}>🧠 JS</Chip>
    <Chip at={f(J.dimaag) - 2} x={560} y={316} bg="#FFFFFF" size={38}>page ka dimaag!</Chip>
    <Caption pages={[[{ w: 'Yeh', t: J.yeh }, { w: 'JS', t: J.js, accent: true }, { w: 'hai,', t: J.hai }, { w: 'page', t: J.page }, { w: 'ka', t: J.ka }, { w: 'dimaag!', t: J.dimaag, accent: true }]]} y={1290} />
  </AbsoluteFill>
);
