import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { loadFont as loadInter } from '@remotion/google-fonts/Inter';
import { loadFont as loadSerif } from '@remotion/google-fonts/InstrumentSerif';

// World 4 · Lesson 3 "Prompt Like a Pro": new pieces from the corrected script (docs/world2-video/W4U1_FIXED_SCRIPTS.md).
//   w2l3-opener  MG line 0 "Pichli baar… Aaj…" (navy, map strip)
//   w2l3-mg      MG lines 5-8 (What's on it / Must-have / Ek bhi part chhoda / gol-mol), rebuilt in the style of the original
// Voice: audio/w2l3_fix/00-04.wav (copied to public/l3fix/). scripts/w2l3_patch.sh stitches everything into 3.mp4.

const { fontFamily: SANS } = loadInter('normal', { weights: ['500', '700', '800'] });
const { fontFamily: SERIF } = loadSerif('italic');

const FPS = 30;
const f = (s: number) => Math.round(s * FPS);
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const LEAD = 0.15; // seconds of silence cut from the start of every wav

type W = { w: string; t: number; accent?: boolean };
type Sec = { ink: string; accent: string; mute: string };
const DARK: Sec = { ink: '#FFFFFF', accent: '#F4C152', mute: 'rgba(255,255,255,0.3)' };
const ON_YELLOW: Sec = { ink: '#16130A', accent: '#FFFFFF', mute: 'rgba(22,19,10,0.3)' };

const usePop = (start: number, damping = 12) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - start, fps, config: { damping, stiffness: 170, mass: 0.7 } });
};
// word time (s, in the wav) -> frame in the clip
const at = (t: number) => f(t - LEAD);

const Caption: React.FC<{ pages: W[][]; sec?: Sec; y?: number; right?: number }> = ({ pages, sec = DARK, y = 1300, right = 330 }) => {
  const t = useCurrentFrame() / FPS + LEAD;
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
const words = (s: string, times: number[], accents: number[] = []): W[] =>
  s.split(' ').map((w, i) => ({ w, t: times[i], accent: accents.includes(i) }));

const Chikoo: React.FC<{ pose: string; x?: number; y?: number; size?: number }> = ({ pose, x = 790, y = 1330, size = 260 }) => {
  const frame = useCurrentFrame();
  const bob = Math.sin((frame / FPS) * 3.2) * 8;
  const tilt = Math.sin((frame / FPS) * 2.1) * 2.5;
  return (
    <Img src={staticFile(`w2web/${pose}.png`)} style={{
      position: 'absolute', left: x, top: y + bob, width: size,
      transform: `rotate(${tilt}deg)`, filter: 'drop-shadow(0 18px 24px rgba(0,0,0,0.28))',
    }} />
  );
};

const Stamp: React.FC<{ text: string; at: number; color: string; y: number; rot?: number; size?: number }> = ({ text, at: a, color, y, rot = -8, size = 88 }) => {
  const frame = useCurrentFrame();
  const s = usePop(a, 8);
  if (frame < a) return null;
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center' }}>
      <div style={{
        transform: `rotate(${rot}deg) scale(${interpolate(s, [0, 1], [2.2, 1])})`, opacity: Math.min(1, s * 2),
        border: `10px solid ${color}`, color, fontFamily: SANS, fontWeight: 800, fontSize: size, padding: '4px 36px',
        borderRadius: 22, background: 'rgba(255,255,255,0.95)', letterSpacing: 2, whiteSpace: 'nowrap',
      }}>{text}</div>
    </div>
  );
};

// ------------------------------------------------------------------ recipe card + phone (same layout as the original MG)
type Row = { icon: string; label: string; value?: string; state?: 'empty' | 'filled' | 'gone'; pop?: number };
const RecipeCard: React.FC<{ rows: Row[] }> = ({ rows }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 50, top: 170, width: 560, background: '#FFFFFF', borderRadius: 26, padding: '26px 24px 18px', boxShadow: '0 24px 50px rgba(0,0,0,0.25)' }}>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, color: '#D2352B', marginBottom: 14, letterSpacing: 0.5 }}>PROMPT RECIPE 🍳</div>
      {rows.map((r) => {
        const p = r.pop === undefined ? 1 : interpolate(frame, [r.pop, r.pop + 8], [0, 1], clamp);
        const filled = r.state === 'filled' && p > 0;
        const gone = r.state === 'gone';
        const shake = gone && r.pop !== undefined ? Math.sin((frame - r.pop) * 1.4) * 10 * Math.max(0, 1 - (frame - r.pop) / 14) * (frame >= r.pop ? 1 : 0) : 0;
        return (
          <div key={r.label} style={{
            display: 'flex', alignItems: 'center', gap: 16, height: 112, marginBottom: 12, padding: '0 18px', borderRadius: 16,
            border: `3px ${gone ? 'dashed' : 'solid'} ${gone ? '#E5484D' : filled ? '#2BC44E' : '#E4E4E4'}`,
            background: gone ? '#FFF0F0' : filled ? '#F0FBF2' : '#FAFAFA', transform: `translateX(${shake}px)`,
          }}>
            <div style={{ fontSize: 40, width: 50 }}>{gone ? '❓' : r.icon}</div>
            <div>
              <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 20, color: gone ? '#E5484D' : '#8A8A8A', letterSpacing: 1 }}>{r.label}</div>
              {r.value && !gone && (
                <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 28, color: '#1B1B1B', opacity: filled ? p : 1, transform: `translateY(${(1 - p) * 10}px)` }}>{r.value}</div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

const ROWS = (o: Partial<Record<'goal' | 'what' | 'must', Row>> = {}): Row[] => [
  o.goal ?? { icon: '🎯', label: 'GOAL', value: 'Cricket club page', state: 'filled' },
  { icon: '👥', label: 'WHO', value: '10–14 saal ke bachche', state: 'filled' },
  { icon: '🎨', label: 'LOOK', value: 'Bright green, fun', state: 'filled' },
  o.what ?? { icon: '📋', label: "WHAT'S ON IT", value: 'Timings + players list', state: 'filled' },
  o.must ?? { icon: '✅', label: 'MUST-HAVE', value: 'Join button, jo kaam kare', state: 'filled' },
];

const Drop: React.FC<{ from: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ from, children, style }) => {
  const s = usePop(from, 10);
  const frame = useCurrentFrame();
  if (frame < from) return null;
  return <div style={{ ...style, opacity: Math.min(1, s * 2), transform: `translateY(${(1 - s) * -60}px) scale(${0.7 + 0.3 * s})` }}>{children}</div>;
};

type PhoneState = { timings?: number; players?: number; join?: number; tap?: number; blur?: number; penguin?: number; pinned?: boolean };
const TIMES = ['Sat · 4 pm', 'Sun · 9 am', 'Wed · 5 pm'];
const PLAYERS = ['Aarav', 'Riya', 'Kabir'];
const Phone: React.FC<PhoneState> = ({ timings, players, join, tap, blur, penguin, pinned }) => {
  const frame = useCurrentFrame();
  const blurAmt = blur === undefined ? 0 : interpolate(frame, [blur, blur + 10], [0, 9], clamp);
  const peng = penguin === undefined ? 0 : interpolate(frame, [penguin, penguin + 6], [0, 1], clamp);
  const tapS = tap === undefined ? 0 : interpolate(frame, [tap, tap + 5, tap + 10], [0, 1, 0], clamp);
  const welcome = tap !== undefined && frame >= tap + 4;
  const wS = usePop((tap ?? 0) + 4, 9);
  return (
    <div style={{ position: 'absolute', left: 650, top: 200, width: 380, height: 790, borderRadius: 54, border: '12px solid #141414', background: '#141414', boxShadow: '0 30px 60px rgba(0,0,0,0.35)', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: 42, background: '#22B455', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, filter: `blur(${blurAmt}px)` }}>
          <div style={{ position: 'absolute', left: 28, top: 40, fontFamily: SANS, fontWeight: 800, fontSize: 46, color: '#FFFFFF', lineHeight: 1.05 }}>Cricket<br />Club 🏏</div>
          {timings !== undefined && TIMES.map((t, i) => (
            <Drop key={t} from={timings + i * 3} style={{ position: 'absolute', left: 28, top: 170 + i * 58, width: 300, height: 46, borderRadius: 12, background: 'rgba(255,255,255,0.22)', color: '#FFFFFF', fontFamily: SANS, fontWeight: 700, fontSize: 26, display: 'flex', alignItems: 'center', paddingLeft: 16 }}>📅 {t}</Drop>
          ))}
          {players !== undefined && (
            <Drop from={players} style={{ position: 'absolute', left: 28, top: 360, width: 300, borderRadius: 14, background: '#FFFFFF', padding: '10px 16px' }}>
              <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 20, color: '#1A7F3C', marginBottom: 4 }}>PLAYERS</div>
              {PLAYERS.map((p) => <div key={p} style={{ fontFamily: SANS, fontWeight: 700, fontSize: 26, color: '#1B1B1B', lineHeight: 1.35 }}>🏏 {p}</div>)}
            </Drop>
          )}
          {join !== undefined && (
            <Drop from={join} style={{ position: 'absolute', left: 50, top: 590, width: 256, height: 92, borderRadius: 22, background: '#F4C152', boxShadow: '0 8px 0 #B88A1E', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 44, color: '#141414', transform: `translateY(${tapS * 6}px)` }}>
              Join!
              {pinned && <span style={{ position: 'absolute', right: -14, top: -30, fontSize: 52 }}>📌</span>}
            </Drop>
          )}
        </div>
        {blur !== undefined && frame >= blur && peng < 1 && (
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 220, color: '#F4C152', opacity: interpolate(frame, [blur, blur + 8], [0, 1], clamp) * (1 - peng), transform: `rotate(${Math.sin(frame * 0.3) * 8}deg)` }}>?</div>
        )}
        {peng > 0 && (
          <div style={{ position: 'absolute', inset: 0, background: '#9ED8FF', opacity: peng, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ fontSize: 190, transform: `scale(${0.6 + 0.4 * peng})` }}>🐧</div>
            <div style={{ fontSize: 80, marginTop: -150, marginLeft: 10 }}>🕶️</div>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 40, color: '#14325A', marginTop: 60, textAlign: 'center', lineHeight: 1.1 }}>Cool Penguin<br />Club 😎</div>
          </div>
        )}
        {welcome && (
          <div style={{ position: 'absolute', left: 20, right: 20, top: 300, padding: '22px 10px', borderRadius: 20, background: '#FFFFFF', textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 34, color: '#1A7F3C', transform: `scale(${wS})`, boxShadow: '0 16px 40px rgba(0,0,0,0.3)' }}>
            Welcome to<br />the club! 🎉
          </div>
        )}
      </div>
      {tap !== undefined && frame >= tap - 12 && frame < tap + 26 && (
        <div style={{ position: 'absolute', left: 190, top: interpolate(frame, [tap - 12, tap], [820, 640], clamp), fontSize: 110, transform: `scale(${1 - tapS * 0.15})` }}>👆</div>
      )}
    </div>
  );
};

// ------------------------------------------------------------------ line 0: opener (navy)
const MapStrip: React.FC<{ hack: number; perfect: number }> = ({ hack, perfect }) => {
  const frame = useCurrentFrame();
  const done = usePop(hack, 9);
  const today = usePop(perfect, 8);
  const glow = 0.5 + 0.5 * Math.sin((frame / FPS) * 5);
  const bounce = frame >= perfect ? Math.abs(Math.sin(((frame - perfect) / FPS) * 5)) * 10 * Math.max(0, 1 - (frame - perfect) / 45) : 0;
  const X0 = 132, DX = 88, Y = 255, R = 32;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 400 }}>
      {Array.from({ length: 10 }, (_, i) => {
        const n = i + 1;
        let fill = 'rgba(255,255,255,0.16)', border = 'rgba(255,255,255,0.45)', color = 'rgba(255,255,255,0.9)', label = String(n), scale = 1, shadow = 'none';
        if (n === 1) { fill = '#2BC44E'; border = '#FFFFFF'; color = '#FFFFFF'; label = '✓'; }
        if (n === 2) {
          fill = done > 0.5 ? '#2BC44E' : '#F4C152'; border = '#FFFFFF'; color = done > 0.5 ? '#FFFFFF' : '#141414';
          label = done > 0.5 ? '✓' : '2'; scale = 1 + Math.sin(Math.min(1, done) * Math.PI) * 0.35;
        }
        if (n === 3) {
          fill = `rgba(244,193,82,${0.16 + 0.84 * today})`; border = today > 0.3 ? '#FFFFFF' : 'rgba(255,255,255,0.45)';
          color = today > 0.5 ? '#141414' : 'rgba(255,255,255,0.9)'; scale = 1 + 0.18 * today;
          shadow = today > 0.1 ? `0 0 ${24 + glow * 22}px rgba(244,193,82,${0.85 * today})` : 'none';
        }
        return (
          <div key={n} style={{
            position: 'absolute', left: X0 + i * DX - R, top: Y - R - (n === 3 ? bounce : 0), width: R * 2, height: R * 2, borderRadius: R,
            background: fill, border: `4px solid ${border}`, color, boxShadow: shadow, transform: `scale(${scale})`,
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 800, fontSize: label === '10' ? 28 : 32,
          }}>{label}</div>
        );
      })}
    </div>
  );
};

const O = words('Pichli baar humne code hack kiya. Aaj seekhenge, AI ko perfect prompt kaise dein!',
  [0.3, 0.62, 0.9, 1.18, 1.45, 1.8, 2.48, 2.85, 3.6, 3.86, 4.38, 4.85, 5.3, 5.6], [4, 10]);
export const W2L3_OPENER_FRAMES = f(6.24 - LEAD - 0.1);
export const W2L3Opener: React.FC = () => {
  const frame = useCurrentFrame();
  const tS = usePop(at(4.38) + 4, 10);
  const recipe = usePop(at(2.48), 12);
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse 80% 55% at 50% 45%, #2B2F86 0%, #0E1033 70%)', overflow: 'hidden' }}>
      <Audio src={staticFile('l3fix/00.wav')} startFrom={f(LEAD)} />
      <MapStrip hack={at(1.45)} perfect={at(4.38)} />
      {/* last time: a code editor with a 🔧, today: a recipe card */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 470, display: 'flex', justifyContent: 'center', gap: 60 }}>
        <div style={{ width: 360, height: 420, borderRadius: 28, background: '#11132B', border: '3px solid rgba(255,255,255,0.18)', opacity: 1 - 0.55 * recipe, transform: `scale(${1 - 0.12 * recipe})`, padding: 28, fontFamily: 'monospace', fontSize: 30, color: '#7CF5B5', lineHeight: 1.6 }}>
          {'<h1>Hi!</h1>'}<br />{'h1 {'}<br />{'  color: blue;'}<br />{'}'}
          <div style={{ fontSize: 90, marginTop: 20 }}>🔧</div>
        </div>
        <div style={{ width: 360, height: 420, borderRadius: 28, background: '#FFFFFF', opacity: recipe, transform: `translateY(${(1 - recipe) * 60}px) scale(${0.8 + 0.2 * recipe})`, padding: '26px 24px' }}>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 28, color: '#D2352B', marginBottom: 14 }}>PROMPT RECIPE 🍳</div>
          {['🎯', '👥', '🎨', '📋', '✅'].map((e, i) => (
            <div key={e} style={{ height: 56, marginBottom: 8, borderRadius: 12, border: '3px solid #E4E4E4', display: 'flex', alignItems: 'center', paddingLeft: 12, fontSize: 30, opacity: interpolate(frame, [at(2.48) + 6 + i * 3, at(2.48) + 12 + i * 3], [0, 1], clamp) }}>{e}</div>
          ))}
        </div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1000, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 78, color: '#FFFFFF', letterSpacing: -1, opacity: tS, transform: `scale(${0.6 + 0.4 * tS})` }}>
        PROMPT LIKE A <span style={{ fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, color: '#F4C152', fontSize: 96 }}>pro</span> 🍳
      </div>
      <Caption pages={[O.slice(0, 6), O.slice(6)]} y={1300} />
      <Chikoo pose="wave" x={810} y={1340} size={240} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ lines 5-8
const DUR = [4.28, 7.0, 6.96, 6.96];
const LEN = DUR.map((d) => f(d - LEAD - 0.2));
export const W2L3_MG_FRAMES = LEN.reduce((a, b) => a + b, 0);

const W1 = words("What's on it: match timings, aur players ki list.", [0.29, 0.64, 0.8, 1.34, 1.68, 2.4, 2.62, 3.1, 3.34], [4, 8]);
const W2 = words('Must-have: jo app mein zaroor ho. Ek Join button, jo sach mein kaam kare!', [0.28, 1.48, 1.62, 1.98, 2.16, 2.72, 3.32, 3.46, 3.8, 4.61, 4.8, 5.08, 5.45, 5.9], [4, 12]);
const W3 = words('Ek bhi part chhoda, toh AI guess karega. Aur AI ka guess… penguin!', [0.3, 0.55, 0.8, 1.37, 2.17, 2.39, 2.86, 3.2, 3.89, 4.23, 4.5, 4.78, 5.99], [3, 6, 12]);
const W4 = words('"Nice", "stuff", "kuch bhi"… yeh sab gol-mol hai. Saaf bolo, saaf milega!', [0.29, 0.84, 1.76, 2.0, 2.41, 2.7, 3.33, 4.2, 4.89, 5.25, 5.6, 5.95], [6, 8]);

const Bg: React.FC<{ c: string; children: React.ReactNode }> = ({ c, children }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 85% 60% at 50% 40%, ${c} 0%, ${c}CC 100%)`, overflow: 'hidden' }}>{children}</AbsoluteFill>
);

const Line5: React.FC = () => (
  <Bg c="#4636E6">
    <Audio src={staticFile('l3fix/01.wav')} startFrom={f(LEAD)} />
    <RecipeCard rows={ROWS({ what: { icon: '📋', label: "WHAT'S ON IT", value: 'Timings + players list', state: 'filled', pop: at(1.68) }, must: { icon: '✅', label: 'MUST-HAVE' } })} />
    <Phone timings={at(1.68)} players={at(3.0)} />
    <Caption pages={[W1.slice(0, 5), W1.slice(5)]} />
    <Chikoo pose="explain" />
  </Bg>
);
const Line6: React.FC = () => (
  <Bg c="#C83C7A">
    <Audio src={staticFile('l3fix/02.wav')} startFrom={f(LEAD)} />
    <RecipeCard rows={ROWS({ must: { icon: '✅', label: 'MUST-HAVE', value: 'Join button, jo kaam kare', state: 'filled', pop: at(2.16) } })} />
    <Phone timings={-100} players={-100} join={at(2.16)} pinned tap={at(5.45)} />
    <Caption pages={[W2.slice(0, 6), W2.slice(6)]} />
    <Chikoo pose="pointup" />
  </Bg>
);
const Line7: React.FC = () => (
  <Bg c="#2A2A2E">
    <Audio src={staticFile('l3fix/03.wav')} startFrom={f(LEAD)} />
    <RecipeCard rows={ROWS({ goal: { icon: '🎯', label: 'GOAL', state: 'gone', pop: at(1.37) } })} />
    <Phone timings={-100} players={-100} join={-100} blur={at(2.86)} penguin={at(5.99)} />
    <Stamp text="GUESS = GADBAD!" at={at(5.99) + 6} color="#E5484D" y={1020} rot={-7} size={80} />
    <Caption pages={[W3.slice(0, 8), W3.slice(8)]} />
    <Chikoo pose="think" />
  </Bg>
);
const VAGUE = ['"nice"', '"stuff"', '"kuch bhi"'];
const CLEAR = ['bright green ✓', 'Join button ✓', 'players list ✓'];
const Line8: React.FC = () => {
  const frame = useCurrentFrame();
  const gol = at(3.33);
  const saaf = at(4.89);
  const wob = frame >= gol ? Math.sin((frame - gol) * 0.5) * 6 : 0;
  const ring = interpolate(frame, [gol, gol + 14], [0, 1], clamp);
  return (
    <Bg c="#F2B81A">
      <Audio src={staticFile('l3fix/04.wav')} startFrom={f(LEAD)} />
      {VAGUE.map((v, i) => {
        const t = at([0.29, 0.84, 1.76][i]);
        const strike = interpolate(frame, [saaf + i * 3, saaf + i * 3 + 6], [0, 1], clamp);
        return (
          <Drop key={v} from={t} style={{ position: 'absolute', left: 70, top: 250 + i * 200, width: 400, height: 150, borderRadius: 22, background: '#FFFFFF', boxShadow: '0 16px 30px rgba(0,0,0,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SERIF, fontStyle: 'italic', fontSize: 72, color: '#3A3A3A', transform: `rotate(${wob * (i % 2 ? -1 : 1)}deg)` }}>
            {v}
            <div style={{ position: 'absolute', left: 30, top: 72, height: 8, width: 340 * strike, background: '#E5484D', borderRadius: 4 }} />
          </Drop>
        );
      })}
      {/* wobbly gol-mol ring around the vague words */}
      {frame >= gol && (
        <svg style={{ position: 'absolute', left: 20, top: 200, width: 520, height: 700 }} viewBox="0 0 520 700">
          <path d="M260 20 C 470 10, 520 250, 500 360 C 480 560, 380 690, 250 680 C 90 670, 10 520, 20 340 C 30 150, 120 30, 270 40"
            fill="none" stroke="#7A1FA2" strokeWidth="12" strokeLinecap="round" strokeDasharray="2200" strokeDashoffset={2200 * (1 - ring)} />
        </svg>
      )}
      {frame >= gol + 4 && frame < saaf && (
        <div style={{ position: 'absolute', left: 600, top: 520, fontFamily: SANS, fontWeight: 800, fontSize: 64, color: '#7A1FA2', transform: `rotate(${wob}deg)` }}>gol-mol 🌀</div>
      )}
      {CLEAR.map((c, i) => (
        <Drop key={c} from={saaf + 4 + i * 4} style={{ position: 'absolute', left: 560, top: 290 + i * 200, padding: '22px 30px', borderRadius: 22, background: '#22B455', fontFamily: SANS, fontWeight: 800, fontSize: 46, color: '#FFFFFF', boxShadow: '0 12px 24px rgba(0,0,0,0.2)' }}>{c}</Drop>
      ))}
      <Stamp text="SAAF = SAHI!" at={at(5.95)} color="#1A7F3C" y={1000} rot={-6} size={80} />
      <Caption pages={[W4.slice(0, 4), W4.slice(4)]} sec={ON_YELLOW} />
      <Chikoo pose="wow" />
    </Bg>
  );
};

export const W2L3MG: React.FC = () => {
  let from = 0;
  return (
    <AbsoluteFill>
      {[Line5, Line6, Line7, Line8].map((C, i) => {
        const s = from;
        from += LEN[i];
        return <Sequence key={i} from={s} durationInFrames={LEN[i]}><C /></Sequence>;
      })}
    </AbsoluteFill>
  );
};
