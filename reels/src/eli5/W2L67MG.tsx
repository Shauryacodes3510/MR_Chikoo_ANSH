import React from 'react';
import { AbsoluteFill, Audio, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { loadFont as loadInter } from '@remotion/google-fonts/Inter';
import { loadFont as loadSerif } from '@remotion/google-fonts/InstrumentSerif';
import { MapStrip, Opener } from './W2L45Open';
import WORDS from './w2l67_words.json';
import WORDS2 from './w2l810_words.json';

// World 4 · Lessons 6 + 7: the corrected-script MG, rebuilt line by line on the new voice (audio/w2l6_new, w2l7_new).
// Word times come from the speech spans (src/eli5/w2l67_words.json); each line's visuals key off its own words.
export const { fontFamily: SANS } = loadInter('normal', { weights: ['500', '700', '800'] });
const { fontFamily: SERIF } = loadSerif('italic');
export const MONO = 'Consolas, "Courier New", monospace';
const FPS = 30;
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
type LineData = { dur: number; start: number; end: number; words: { w: string; t: number }[] };
const D = { ...(WORDS as Record<string, LineData>), ...(WORDS2 as Record<string, LineData>) };
// lines 6_xx / 7_xx live in public/l67, 8_xx / 9_xx / 10_xx in public/l810
export const wavOf = (k: string) => `${k.startsWith('6_') || k.startsWith('7_') ? 'l67' : 'l810'}/${k}.wav`;
export const leadOfLine = (k: string) => Math.max(0, D[k].start - 0.12);
export const wordsOf = (k: string) => D[k].words;
const leadOf = (k: string) => Math.max(0, D[k].start - 0.12);
export const lineFrames = (k: string) => Math.round((D[k].end + 0.22 - leadOf(k)) * FPS);

// ---------- per-line context: wf(i) = frame (inside the line) when word i is said ----------
const Ctx = React.createContext<{ k: string }>({ k: '6_01' });
export const useLine = () => {
  const { k } = React.useContext(Ctx);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lead = leadOf(k);
  const wf = (i: number) => Math.round((D[k].words[Math.min(i, D[k].words.length - 1)].t - lead) * FPS);
  const pop = (i: number, damping = 11) => spring({ frame: frame - wf(i), fps, config: { damping, stiffness: 180, mass: 0.7 } });
  const on = (i: number) => frame >= wf(i);
  return { frame, wf, pop, on };
};

// ---------- building blocks ----------
export const Pop: React.FC<{ at: number; x: number; y: number; children: React.ReactNode; rot?: number; from?: number; style?: React.CSSProperties }> = ({ at, x, y, children, rot = 0, from = 0.4, style }) => {
  const { pop, on } = useLine();
  if (!on(at)) return null;
  const s = pop(at);
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${from + (1 - from) * s}) rotate(${rot}deg)`, opacity: Math.min(1, s * 2), ...style }}>{children}</div>;
};
export const Emo: React.FC<{ e: string; size?: number }> = ({ e, size = 140 }) => <div style={{ fontSize: size, lineHeight: 1 }}>{e}</div>;
export const Tag: React.FC<{ children: React.ReactNode; bg?: string; color?: string; size?: number }> = ({ children, bg = '#FFFFFF', color = '#141414', size = 44 }) => (
  <div style={{ background: bg, color, fontFamily: SANS, fontWeight: 800, fontSize: size, padding: '14px 26px', borderRadius: 20, whiteSpace: 'nowrap', boxShadow: '0 12px 28px rgba(0,0,0,0.25)' }}>{children}</div>
);
export const Stamp: React.FC<{ at: number; x: number; y: number; text: string; color?: string; size?: number }> = ({ at, x, y, text, color = '#D2352B', size = 76 }) => {
  const { pop, on } = useLine();
  if (!on(at)) return null;
  const s = pop(at, 9);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(-8deg) scale(${2.2 - 1.2 * s})`, opacity: Math.min(1, s * 2),
      border: `10px solid ${color}`, color, background: 'rgba(255,255,255,0.92)', borderRadius: 22, padding: '10px 30px', fontFamily: SANS, fontWeight: 800, fontSize: size, whiteSpace: 'nowrap' }}>{text}</div>
  );
};
/** code box: types `text` from word `at`; from word `fixAt` shows `fixed` with a green flash */
export const Code: React.FC<{ at: number; x: number; y: number; text: string; fixed?: string; fixAt?: number; size?: number; w?: number }> = ({ at, x, y, text, fixed, fixAt, size = 40, w = 860 }) => {
  const { frame, wf, on } = useLine();
  if (!on(at)) return null;
  const isFixed = fixed !== undefined && fixAt !== undefined && on(fixAt);
  const n = Math.floor(interpolate(frame, [wf(at), wf(at) + 16], [0, text.length], clamp));
  const shown = isFixed ? fixed! : text.slice(0, n);
  const flash = isFixed ? interpolate(frame, [wf(fixAt!), wf(fixAt!) + 14], [1, 0], clamp) : 0;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, background: '#15171f', borderRadius: 22, padding: '24px 30px', boxSizing: 'border-box',
      fontFamily: MONO, fontSize: size, color: isFixed ? '#7cf5b5' : '#f4f1e6', whiteSpace: 'pre', boxShadow: `0 16px 36px rgba(0,0,0,0.35), 0 0 0 ${6 * flash}px #2BC44E` }}>
      {shown}{!isFixed && n < text.length && <span style={{ opacity: Math.floor(frame / 6) % 2 ? 1 : 0.2 }}>▌</span>}
    </div>
  );
};
export const Phone: React.FC<{ x: number; y: number; w?: number; h?: number; children?: React.ReactNode; screen?: string; overflow?: boolean }> = ({ x, y, w = 380, h = 700, children, screen = '#FFFFFF', overflow }) => (
  <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, height: h, borderRadius: 54, background: '#1b1d24', padding: 14, boxSizing: 'border-box', boxShadow: '0 26px 60px rgba(0,0,0,0.4)' }}>
    <div style={{ position: 'relative', width: '100%', height: '100%', borderRadius: 42, background: screen, overflow: overflow ? 'visible' : 'hidden' }}>{children}</div>
  </div>
);
export const Btn: React.FC<{ color?: string; scale?: number; label?: string; y?: number }> = ({ color = '#B9BEC7', scale = 1, label = 'Start', y = 470 }) => (
  <div style={{ position: 'absolute', left: '50%', top: y, transform: `translate(-50%,0) scale(${scale})`, width: 220, height: 84, borderRadius: 20, background: color, color: '#141414',
    fontFamily: SANS, fontWeight: 800, fontSize: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 0 rgba(0,0,0,0.18)' }}>{label}</div>
);
export const QCard: React.FC<{ q: string; s?: number }> = ({ q, s = 1 }) => (
  <div style={{ position: 'absolute', left: 20, right: 20, top: 160, height: 220, borderRadius: 24, background: '#5a2fc9', color: '#fff', fontFamily: SANS, fontWeight: 800, fontSize: 52,
    display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, opacity: Math.min(1, s * 2) }}>{q}</div>
);
export const Finger: React.FC<{ at: number; x: number; y: number }> = ({ at, x, y }) => {
  const { frame, wf } = useLine();
  const t = frame - wf(at) + 8;
  if (t < 0 || t > 34) return null;
  const press = t > 8 && t < 16 ? 1 : 0;
  const ring = interpolate(t, [8, 26], [0, 1], clamp);
  return (
    <>
      {t > 8 && <div style={{ position: 'absolute', left: x - 80 * ring, top: y - 80 * ring, width: 160 * ring, height: 160 * ring, borderRadius: '50%', border: '6px solid rgba(255,255,255,0.9)', opacity: 1 - ring }} />}
      <div style={{ position: 'absolute', left: x - 30, top: y - 10 + (8 - Math.min(8, t)) * 10 + press * 10, fontSize: 110 }}>👆</div>
    </>
  );
};

export const Caption: React.FC<{ dark?: boolean; split?: number }> = ({ dark, split }) => {
  const { k } = React.useContext(Ctx);
  const t = useCurrentFrame() / FPS + leadOf(k);
  const ws = D[k].words;
  const cut = split ?? (ws.length > 9 ? Math.ceil(ws.length / 2) : ws.length);
  const page = t >= ws[Math.min(cut, ws.length - 1)].t - 0.1 && cut < ws.length ? ws.slice(cut) : ws.slice(0, cut);
  const base = dark ? '#141414' : '#FFFFFF', dim = dark ? 'rgba(20,20,20,0.28)' : 'rgba(255,255,255,0.32)';
  return (
    <div style={{ position: 'absolute', left: 70, right: 320, top: 1330 }}>
      {page.map((w, i) => (
        <span key={i + w.w} style={{ fontFamily: SANS, fontWeight: 800, fontSize: 70, letterSpacing: -2, lineHeight: 1.12, color: t >= w.t ? base : dim }}>{w.w} </span>
      ))}
    </div>
  );
};
export const Line: React.FC<{ k: string; bg: string; dark?: boolean; split?: number; children: React.ReactNode }> = ({ k, bg, dark, split, children }) => (
  <Ctx.Provider value={{ k }}>
    <AbsoluteFill style={{ background: bg, overflow: 'hidden' }}>
      <Audio src={staticFile(wavOf(k))} startFrom={Math.round(leadOf(k) * FPS)} />
      {children}
      <Caption dark={dark} split={split} />
      <Img src={staticFile('w2web/wave.png')} style={{ position: 'absolute', left: 800, top: 1360, width: 250, filter: 'drop-shadow(0 18px 24px rgba(0,0,0,0.28))' }} />
    </AbsoluteFill>
  </Ctx.Provider>
);
export const Badge: React.FC<{ at: number; e: string; t: string; color: string; x?: number; y?: number }> = ({ at, e, t, color, x = 540, y = 170 }) => (
  <Pop at={at} x={x} y={y}><Tag bg={color} color="#fff" size={52}>{e} {t}</Tag></Pop>
);
export const Chain: React.FC<{ keys: string[]; render: (k: string) => React.ReactNode }> = ({ keys, render }) => {
  let at = 0;
  return <>{keys.map((k) => { const s = at; at += lineFrames(k); return <Sequence key={k} from={s} durationInFrames={lineFrames(k)}>{render(k)}</Sequence>; })}</>;
};
export const chainFrames = (keys: string[]) => keys.reduce((a, k) => a + lineFrames(k), 0);

// =====================================================================================================
// LESSON 6 · MG
const L6Body: React.FC = () => {
  const { pop, on, frame, wf } = useLine();
  const slots = [['🦴', 'HTML'], ['👕', 'CSS'], ['📒', 'JSON'], ['🧠', 'JS']];
  const pulse = on(10) ? 1 + 0.06 * Math.sin((frame - wf(10)) * 0.5) : 1;
  return (
    <>
      <Pop at={10} x={540} y={640}><div style={{ fontSize: 520, lineHeight: 1, opacity: 0.25, transform: `scale(${pulse})` }}>🧍</div></Pop>
      {slots.map(([e, t], i) => {
        const s = on(4) ? pop(4 + 0) : 0;
        return (
          <div key={t} style={{ position: 'absolute', left: i % 2 ? 640 : 160, top: 300 + Math.floor(i / 2) * 420, width: 280, height: 300, borderRadius: 34, border: '6px dashed rgba(255,255,255,0.7)',
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, transform: `scale(${(0.5 + 0.5 * s) * pulse})`, opacity: s }}>
            <div style={{ fontSize: 120, opacity: 0.35 }}>{e}</div>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 38, color: 'rgba(255,255,255,0.6)' }}>{t}</div>
          </div>
        );
      })}
      <Pop at={4} x={540} y={170}><Tag bg="#F4C152" size={56}>4 BUILDERS</Tag></Pop>
    </>
  );
};
const L6Html: React.FC = () => {
  const { on, pop } = useLine();
  return (
    <>
      <Badge at={0} e="🦴" t="HTML = haddi" color="#e07b39" />
      <Code at={4} x={540} y={300} text="<h1>Quiz App</h1>" size={46} w={700} />
      <Phone x={540} y={500}>
        {on(7) && <div style={{ position: 'absolute', top: 120, left: 0, right: 0, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 56, color: '#141414', transform: `scale(${pop(7)})` }}>Quiz App</div>}
        {on(10) && <div style={{ transform: `scale(${pop(10)})`, position: 'absolute', inset: 0 }}><Btn /></div>}
      </Phone>
    </>
  );
};
const L6Css: React.FC = () => {
  const { on, pop } = useLine();
  return (
    <>
      <Badge at={0} e="👕" t="CSS = kapde" color="#8a1f4e" />
      <Code at={1} x={540} y={270} text={'button {\n  background: orange;\n  font-size: 30px;\n}'} size={40} w={700} />
      <Phone x={540} y={560} h={640}>
        <div style={{ position: 'absolute', top: 100, left: 0, right: 0, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 56, color: '#141414' }}>Quiz App</div>
        <Btn y={330} color={on(4) ? '#FF9A1F' : '#B9BEC7'} scale={on(5) ? 1 + 0.35 * pop(5) : 1} />
      </Phone>
      <Stamp at={7} x={820} y={1160} text="MAST! 😎" color="#F4C152" size={60} />
    </>
  );
};
const L6Json: React.FC = () => {
  const { on, pop } = useLine();
  const card = (q: string, a: string, at: number, y: number) => (
    <Pop at={at} x={330} y={y}><div style={{ width: 520, background: '#FFFFFF', borderRadius: 18, padding: '18px 22px', fontFamily: MONO, fontSize: 32, color: '#141414', boxShadow: '0 10px 24px rgba(0,0,0,0.2)', whiteSpace: 'pre' }}>{`{ "q": "${q}",\n  "a": "${a}" }`}</div></Pop>
  );
  return (
    <>
      <Badge at={0} e="📒" t="JSON = data" color="#6b4423" />
      <Pop at={3} x={330} y={330}><Tag bg="#141414" color="#F4C152" size={40}>questions.json</Tag></Pop>
      {card('2 + 2 = ?', '4', 3, 520)}
      {card('5 + 3 = ?', '8', 6, 720)}
      {card('Chikoo kaun?', 'Otter', 14, 960)}
      <Phone x={850} y={420} w={300} h={540}>
        <div style={{ position: 'absolute', top: 60, left: 0, right: 0, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 36, color: '#141414' }}>Sawaal</div>
        <div style={{ position: 'absolute', top: 170, left: 0, right: 0, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 150, color: '#5a2fc9', transform: `scale(${on(14) ? 1 + 0.3 * (1 - pop(14)) : 1})` }}>{on(14) ? 3 : 2}</div>
        {on(14) && <div style={{ position: 'absolute', top: 380, left: 0, right: 0, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 44, color: '#2BC44E', opacity: pop(14) }}>+1 ✨</div>}
      </Phone>
    </>
  );
};
const L6Event: React.FC = () => (
  <>
    <Badge at={1} e="🧠" t="JS = dimaag" color="#2a1a7a" />
    <Pop at={4} x={540} y={420}><Tag bg="#F4C152" size={64}>EVENT = kuch hua!</Tag></Pop>
    <Pop at={8} x={220} y={780}><div style={{ textAlign: 'center' }}><Emo e="👆" size={180} /><Tag size={40}>tap</Tag></div></Pop>
    <Pop at={9} x={540} y={780}><div style={{ textAlign: 'center' }}><Emo e="🖱️" size={180} /><Tag size={40}>click</Tag></div></Pop>
    <Pop at={10} x={860} y={780}><div style={{ textAlign: 'center' }}><Emo e="↔️" size={180} /><Tag size={40}>swipe</Tag></div></Pop>
  </>
);
const L6Onclick: React.FC = () => {
  const { on, pop } = useLine();
  return (
    <>
      <Code at={0} x={540} y={170} text="start.onclick = show" size={50} w={760} />
      <Pop at={1} x={170} y={660}><Emo e="👂" size={150} /></Pop>
      <Phone x={560} y={380}>
        {on(7) ? <QCard q="2 + 2 = ?" s={pop(7)} /> : <div style={{ position: 'absolute', top: 120, left: 0, right: 0, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 56, color: '#141414' }}>Quiz App</div>}
        {!on(7) && <Btn color="#FF9A1F" />}
        {on(7) && ['3', '4', '22'].map((a, i) => <div key={a} style={{ position: 'absolute', left: 40, right: 40, top: 420 + i * 72, height: 60, borderRadius: 16, background: '#EEF0F4', fontFamily: SANS, fontWeight: 800, fontSize: 34, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{a}</div>)}
      </Phone>
      <Finger at={4} x={560} y={900} />
      <Pop at={4} x={880} y={880}><Tag bg="#141414" color="#7cf5b5" size={40}>onclick</Tag></Pop>
      <Pop at={7} x={880} y={560}><Tag bg="#141414" color="#F4C152" size={40}>show</Tag></Pop>
    </>
  );
};
const L6State: React.FC = () => {
  const { on, pop } = useLine();
  const score = on(10) ? 20 : on(3) ? 10 : 0;
  return (
    <>
      <Phone x={330} y={250} w={400} h={760}>
        <QCard q="2 + 2 = ?" />
        {['3', '4 ✓', '22'].map((a, i) => <div key={a} style={{ position: 'absolute', left: 30, right: 30, top: 430 + i * 80, height: 66, borderRadius: 16, background: i === 1 && on(0) ? '#2BC44E' : '#EEF0F4', color: i === 1 && on(0) ? '#fff' : '#141414', fontFamily: SANS, fontWeight: 800, fontSize: 36, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{a}</div>)}
        <div style={{ position: 'absolute', top: 40, right: 24, fontFamily: SANS, fontWeight: 800, fontSize: 40, color: '#141414' }}>⭐ {score}</div>
      </Phone>
      <Finger at={0} x={330} y={790} />
      <Finger at={10} x={330} y={790} />
      <Pop at={2} x={330} y={180}><Tag bg="#F4C152" size={64}>+10 ⭐</Tag></Pop>
      <Pop at={4} x={790} y={380}><Tag bg="#141414" color="#F4C152" size={72}>STATE</Tag></Pop>
      <Pop at={8} x={790} y={720}>
        <div style={{ textAlign: 'center' }}><Emo e="🧠💭" size={130} />
          <div style={{ marginTop: 10, background: '#fff', borderRadius: 26, padding: '18px 28px', fontFamily: MONO, fontSize: 46, color: '#141414', transform: `scale(${on(10) ? 1 + 0.25 * (1 - pop(10)) : 1})` }}>score: {score}</div>
        </div>
      </Pop>
    </>
  );
};
const L6Alive: React.FC = () => {
  const { frame, wf, on, pop } = useLine();
  const icons = ['🦴', '👕', '📒', '🧠'];
  const m = interpolate(frame, [wf(4), wf(6)], [0, 1], clamp);
  const zap = on(6) ? interpolate(frame, [wf(6), wf(6) + 12], [1, 0], clamp) : 0;
  return (
    <>
      {icons.map((e, i) => on(i) && (
        <div key={e} style={{ position: 'absolute', left: 140 + i * 230 + (540 - 140 - i * 230 - 0) * m - 70, top: 320 + 300 * m, fontSize: 140, transform: `scale(${pop(i) * (1 - 0.6 * m)})`, opacity: 1 - m * 0.9 }}>{e}</div>
      ))}
      <Phone x={540} y={520} w={340} h={620} screen={on(6) ? '#FFF6D6' : '#FFFFFF'}>
        {on(6) && <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 200 }}>⚡</div>}
      </Phone>
      {zap > 0 && <AbsoluteFill style={{ background: `rgba(255,240,160,${zap * 0.8})` }} />}
      <Stamp at={6} x={540} y={1180} text="IT'S ALIVE! ⚡" color="#F4C152" />
    </>
  );
};
const L6Cta: React.FC = () => {
  const { wf } = useLine();
  return (
    <>
      <div style={{ position: 'absolute', top: -40 }}><MapStrip today={7} doneAt={wf(6)} nextAt={wf(10)} /></div>
      <Stamp at={5} x={540} y={620} text="TUMHARI BAARI!" color="#FFFFFF" size={84} />
      <Pop at={6} x={540} y={830}><Tag size={52}>📱 Quiz App banao</Tag></Pop>
      <Pop at={10} x={720} y={330}><Emo e="🐞" size={110} /></Pop>
      <Pop at={10} x={540} y={1080}><Tag bg="#141414" color="#F4C152" size={50}>Agli baar: BUG HUNTER 🐞</Tag></Pop>
    </>
  );
};
const L6_KEYS = ['6_01', '6_02', '6_03', '6_04', '6_05', '6_06', '6_07', '6_08', '6_09'];
export const W2L6_MG_FRAMES = chainFrames(L6_KEYS);
export const W2L6MG: React.FC = () => (
  <Chain keys={L6_KEYS} render={(k) => ({
    '6_01': <Line k={k} bg="#14185a"><L6Body /></Line>,
    '6_02': <Line k={k} bg="#f6efdc" dark><L6Html /></Line>,
    '6_03': <Line k={k} bg="#c0306e"><L6Css /></Line>,
    '6_04': <Line k={k} bg="#f2b632" dark split={8}><L6Json /></Line>,
    '6_05': <Line k={k} bg="#5a2fc9" split={4}><L6Event /></Line>,
    '6_06': <Line k={k} bg="#1f7a4a" split={4}><L6Onclick /></Line>,
    '6_07': <Line k={k} bg="#7a3fd1" split={4}><L6State /></Line>,
    '6_08': <Line k={k} bg="#232327"><L6Alive /></Line>,
    '6_09': <Line k={k} bg="#d2352b" split={8}><L6Cta /></Line>,
  } as Record<string, React.ReactNode>)[k]} />
);

// =====================================================================================================
// LESSON 7 · MG
const L7Bug: React.FC = () => {
  const { frame, wf, on } = useLine();
  const crawl = interpolate(frame, [wf(4) - 6, wf(4) + 40], [-100, 1100], clamp);
  return (
    <>
      <div style={{ position: 'absolute', left: 110, top: 180, width: 860, background: '#15171f', borderRadius: 22, padding: '24px 30px', boxSizing: 'border-box', fontFamily: MONO, fontSize: 36, color: '#f4f1e6', whiteSpace: 'pre', lineHeight: 1.5 }}>
        {'<button>Start</button>\nbutton { background: orange; }\nstart.onclick = show'}
      </div>
      {on(3) && <div style={{ position: 'absolute', left: crawl, top: 260, fontSize: 90, transform: 'rotate(90deg)' }}>🐞</div>}
      {['🧒', '👧', '🧑'].map((e, i) => (
        <Pop key={e} at={5 + i} x={220 + i * 320} y={700}><div style={{ position: 'relative', textAlign: 'center' }}><Emo e={e} size={150} /><Emo e="💻" size={110} /><div style={{ position: 'absolute', right: -24, top: 120, fontSize: 60 }}>🐞</div></div></Pop>
      ))}
      <Pop at={6} x={540} y={960}><Tag size={46}>Har coder banata hai</Tag></Pop>
      <Stamp at={9} x={540} y={1150} text="PROS BHI 😎" color="#D9A21B" size={70} />
    </>
  );
};
const L7Rule: React.FC = () => {
  const { on, pop } = useLine();
  const steps: [string, string, number][] = [['👀', 'DEKHO', 2], ['🤔', 'BUILDER PEHCHANO', 4], ['🔨', 'FIX', 5], ['👆', 'TEST', 6]];
  return (
    <>
      <Pop at={0} x={540} y={200}><Tag bg="#141414" color="#F4C152" size={56}>🕵️ DETECTIVE RULE</Tag></Pop>
      {steps.map(([e, t, at], i) => {
        const lit = on(at);
        return (
          <div key={t} style={{ position: 'absolute', left: 120, top: 330 + i * 225, width: 840, height: 190, borderRadius: 30, background: lit ? '#FFFFFF' : 'rgba(20,20,20,0.08)', display: 'flex', alignItems: 'center', gap: 34, paddingLeft: 40, boxSizing: 'border-box',
            transform: `scale(${lit ? 0.9 + 0.1 * pop(at) : 0.9})`, boxShadow: lit ? '0 14px 30px rgba(0,0,0,0.18)' : 'none' }}>
            <div style={{ fontSize: 110, opacity: lit ? 1 : 0.3 }}>{e}</div>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 56, color: lit ? '#141414' : 'rgba(20,20,20,0.3)' }}>{i + 1}. {t}</div>
          </div>
        );
      })}
    </>
  );
};
const L7Html: React.FC = () => {
  const { on, pop } = useLine();
  return (
    <>
      <Phone x={300} y={250} w={380} h={680}>
        <div style={{ position: 'absolute', top: 110, left: 0, right: 0, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 50, color: '#141414' }}>Quiz App</div>
        {on(8) ? <div style={{ position: 'absolute', inset: 0, transform: `scale(${pop(8)})` }}><Btn color="#FF9A1F" y={400} /></div> : <div style={{ position: 'absolute', left: 70, right: 70, top: 400, height: 84, borderRadius: 20, border: '5px dashed #D2352B' }} />}
      </Phone>
      <Pop at={1} x={300} y={1020}><Tag bg="#D2352B" color="#fff" size={48}>Button gayab! 😶</Tag></Pop>
      <Pop at={3} x={790} y={300}><Tag bg="#e07b39" color="#fff" size={48}>🦴 HTML</Tag></Pop>
      <Code at={3} x={790} y={420} text={'<buton>\n Start\n</buton>'} fixed={'<button>\n Start\n</button>'} fixAt={8} size={44} w={430} />
      <Pop at={5} x={900} y={720}><Emo e="🔍" size={130} /></Pop>
    </>
  );
};
const L7Css: React.FC = () => {
  const { on } = useLine();
  return (
    <>
      <Phone x={300} y={250} w={380} h={680}>
        <div style={{ position: 'absolute', top: 110, left: 0, right: 0, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 50, color: '#141414' }}>Quiz App</div>
        <Btn y={400} color={on(6) ? '#FF9A1F' : '#B9BEC7'} />
      </Phone>
      <Pop at={1} x={300} y={1020}><Tag bg="#141414" color="#fff" size={46}>Grey?! Boring! 😴</Tag></Pop>
      <Pop at={3} x={790} y={300}><Tag bg="#8a1f4e" color="#fff" size={48}>👕 CSS</Tag></Pop>
      <Code at={3} x={790} y={420} text={'button {\n background:\n   orang;\n}'} fixed={'button {\n background:\n   orange;\n}'} fixAt={6} size={42} w={430} />
      <Stamp at={6} x={790} y={860} text="+ e ✓" color="#2BC44E" size={64} />
    </>
  );
};
const L7Js: React.FC = () => {
  const { on, pop } = useLine();
  return (
    <>
      <Phone x={300} y={250} w={380} h={680}>
        {on(7) ? <QCard q="2 + 2 = ?" s={pop(7)} /> : <>
          <div style={{ position: 'absolute', top: 110, left: 0, right: 0, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 50, color: '#141414' }}>Quiz App</div>
          <Btn y={400} color="#FF9A1F" /></>}
      </Phone>
      <Finger at={1} x={300} y={690} />
      <Pop at={3} x={480} y={330}><Emo e="💤" size={120} /></Pop>
      <Pop at={4} x={790} y={300}><Tag bg="#2a1a7a" color="#fff" size={48}>🧠 JS</Tag></Pop>
      <Code at={4} x={720} y={1000} text="start.onclik = show" fixed="start.onclick = show" fixAt={7} size={46} w={720} />
      <Stamp at={7} x={790} y={560} text="+ c ✓" color="#2BC44E" size={64} />
    </>
  );
};
const L7Json: React.FC = () => {
  const { on } = useLine();
  return (
    <>
      <Phone x={300} y={250} w={380} h={680}><QCard q={on(8) ? '2 + 2 = ?' : '2 + 🍕 = ?'} /></Phone>
      <Pop at={1} x={300} y={1020}><Tag bg="#D2352B" color="#fff" size={48}>Pizza?! 🍕</Tag></Pop>
      <Pop at={8} x={790} y={300}><Tag bg="#6b4423" color="#fff" size={48}>📒 JSON</Tag></Pop>
      <Code at={4} x={790} y={420} text={'questions.json\n{ "q":\n  "2 + 🍕 = ?" }'} fixed={'questions.json\n{ "q":\n  "2 + 2 = ?" }'} fixAt={8} size={38} w={440} />
    </>
  );
};
const L7Report: React.FC = () => {
  const { frame, wf, on } = useLine();
  const rows: [string, string, number][] = [['1. Kya kiya:', 'Start dabaya', 5], ['2. Kya hua:', 'kuch nahi hua', 7], ['3. Code:', 'start.onclik = show', 10]];
  const t = frame - wf(11);
  const crumple = on(11) ? interpolate(t, [0, 16], [0, 1], clamp) : 0;
  return (
    <>
      <Pop at={1} x={540} y={200}><Tag bg="#141414" color="#F4C152" size={54}>🤖 AI ko bug report</Tag></Pop>
      <div style={{ position: 'absolute', left: 90, top: 300, width: 900, background: '#fff', borderRadius: 30, padding: '30px 36px', boxSizing: 'border-box', boxShadow: '0 16px 36px rgba(0,0,0,0.2)' }}>
        {rows.map(([a, b, at]) => (
          <div key={a} style={{ display: 'flex', gap: 18, alignItems: 'baseline', height: 110, opacity: on(at) ? 1 : 0.25 }}>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 44, color: '#141414', whiteSpace: 'nowrap' }}>{a}</div>
            <div style={{ fontFamily: on(at) && at === 10 ? MONO : SANS, fontWeight: 700, fontSize: at === 10 ? 36 : 44, color: '#5a2fc9' }}>{on(at) ? b : '…'}</div>
          </div>
        ))}
      </div>
      {crumple < 1 && <div style={{ position: 'absolute', left: 300, top: 760, transform: `translate(${crumple * 700}px, ${-crumple * 300}px) rotate(${-4 + crumple * 400}deg) scale(${1 - 0.8 * crumple})` }}>
        <Tag bg="#ffb3d1" size={50}>Bug report: “vibes kharab” 🔮</Tag></div>}
      <Stamp at={11} x={540} y={1150} text="VIBES NAHI! ✗" color="#D2352B" size={68} />
    </>
  );
};
const L7Fit: React.FC = () => {
  const { frame, wf, on } = useLine();
  const w = on(9) ? interpolate(frame, [wf(9), wf(9) + 10], [640, 300], clamp) : 640;
  return (
    <>
      <Pop at={2} x={540} y={200}><Tag bg="#141414" color="#fff" size={50}>📱 Phone pe test karo</Tag></Pop>
      <Phone x={540} y={320} w={380} h={680} overflow>
        <div style={{ position: 'absolute', left: 30, top: 180, width: w, height: 220, borderRadius: 24, background: '#FF9A1F', fontFamily: SANS, fontWeight: 800, fontSize: 52, color: '#141414', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: on(6) && !on(9) ? '0 0 0 6px #D2352B' : 'none' }}>Card</div>
      </Phone>
      <Code at={6} x={540} y={1060} text=".card { width: 600px }" fixed=".card { width: 200px }" fixAt={9} size={44} w={700} />
      <Pop at={7} x={900} y={560}><Tag bg="#D2352B" color="#fff" size={44}>Bahar! ✗</Tag></Pop>
      <Stamp at={11} x={540} y={740} text="FIT ✓" color="#2BC44E" size={80} />
    </>
  );
};
const L7_KEYS = ['7_01', '7_02', '7_03', '7_04', '7_05', '7_06', '7_07', '7_08'];
export const W2L7_MG_FRAMES = chainFrames(L7_KEYS);
export const W2L7MG: React.FC = () => (
  <Chain keys={L7_KEYS} render={(k) => ({
    '7_01': <Line k={k} bg="#14185a" split={5}><L7Bug /></Line>,
    '7_02': <Line k={k} bg="#f6efdc" dark><L7Rule /></Line>,
    '7_03': <Line k={k} bg="#5a2fc9" split={3}><L7Html /></Line>,
    '7_04': <Line k={k} bg="#c0306e" split={4}><L7Css /></Line>,
    '7_05': <Line k={k} bg="#232327" split={4}><L7Js /></Line>,
    '7_06': <Line k={k} bg="#1f7a4a" split={4}><L7Json /></Line>,
    '7_07': <Line k={k} bg="#f2b632" dark split={5}><L7Report /></Line>,
    '7_08': <Line k={k} bg="#7a3fd1" split={6}><L7Fit /></Line>,
  } as Record<string, React.ReactNode>)[k]} />
);

// =====================================================================================================
// openers (same look as Lessons 3-5)
const ow = (k: string, acc: number[]) => D[k].words.map((w, i) => ({ w: w.w, t: w.t, accent: acc.includes(i) }));
const big = (e: string) => <div style={{ fontSize: 130 }}>{e}</div>;
const lbl = (t: string, c: string) => <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, color: c, letterSpacing: 1 }}>{t}</div>;
const ACC = (s: string) => <span style={{ fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, color: '#F4C152', fontSize: 92 }}>{s}</span>;
export const W2L6_OPEN_FRAMES = Math.round((D['6_00'].end + 0.25 - leadOf('6_00')) * FPS);
export const W2L6Opener: React.FC = () => {
  const w = ow('6_00', [4, 8]);
  return <Opener wav="l67/6_00.wav" lead={leadOf('6_00')} today={6} doneT={w[4].t} nextT={w[8].t} aajT={w[6].t}
    pages={[w.slice(0, 6), w.slice(6)]} title={<>MAKE IT {ACC('alive')} ⚡</>}
    last={<>{big('📱')}{lbl('MOCKUP → APP', '#F4C152')}</>} next={<>{big('⚡')}{lbl('ZINDA APP', '#D2352B')}</>} />;
};
export const W2L7_OPEN_FRAMES = Math.round((D['7_00'].end + 0.25 - leadOf('7_00')) * FPS);
export const W2L7Opener: React.FC = () => {
  const w = ow('7_00', [2, 5]);
  return <Opener wav="l67/7_00.wav" lead={leadOf('7_00')} today={7} doneT={w[2].t} nextT={w[5].t} aajT={w[4].t}
    pages={[w.slice(0, 4), w.slice(4)]} title={<>BUG {ACC('hunter')} 🐞</>}
    last={<>{big('📱')}{lbl('QUIZ APP', '#F4C152')}</>} next={<>{big('🐞')}{lbl('BUGS', '#D2352B')}</>} />;
};
