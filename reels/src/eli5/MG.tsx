import React from 'react';
import { AbsoluteFill, Audio, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing } from 'remotion';
import { loadFont as loadInter } from '@remotion/google-fonts/Inter';
import { loadFont as loadSerif } from '@remotion/google-fonts/InstrumentSerif';
import { loadFont as loadMono } from '@remotion/google-fonts/JetBrainsMono';
import mg from './w2l1_mg_timing.json';

// World 2 · Lesson 1 motion graphics, in the w2-web-preview look (flat colour sections, UI cards,
// word-by-word captions, 2D Chikoo in a corner) but with NO heading at the top while it animates.
// Voice: public/eli5/w2l1_mg.wav (Chikoo, Puck). Word times: w2l1_mg_timing.json (from the speech spans).

const { fontFamily: SANS } = loadInter('normal', { weights: ['500', '700', '800'] });
const { fontFamily: SERIF } = loadSerif('italic');
const { fontFamily: MONO } = loadMono('normal', { weights: ['500'] });

const FPS = 30;
export const MG_FRAMES = Math.round(mg.total * FPS);
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

type Sec = { bg: string; glow: string; ink: string; accent: string; mute: string };
const DARK = (bg: string, glow: string, accent = '#F4C152'): Sec => ({ bg, glow, ink: '#FFFFFF', accent, mute: 'rgba(255,255,255,0.3)' });
const LIGHT = (bg: string, glow: string, accent: string): Sec => ({ bg, glow, ink: '#141414', accent, mute: 'rgba(20,20,20,0.28)' });
// one section per voice line
const SECS: Sec[] = [
  DARK('#0E1033', '#2B2F86'), // 0 3 layers
  DARK('#0F4A3C', '#1F7A63'), // 1 shop page
  DARK('#3B2FE0', '#5B50FF'), // 2 HTML tags
  DARK('#26262B', '#3E3E46', '#FF6B57'), // 3 plain
  DARK('#B8326E', '#E2508F'), // 4 CSS
  LIGHT('#F2B705', '#FFD54A', '#3B2FE0'), // 5 JS
  DARK('#5A2BC9', '#7D4FF0'), // 6 likes
  LIGHT('#F1E8DA', '#FFF7EA', '#C2412D'), // 7 yaad rakho
  DARK('#0E1033', '#2B2F86', '#7CF5B5'), // 8 AI
  DARK('#C2412D', '#E2604A'), // 9 tumhari baari
];

const L = mg.lines;
const f = (s: number) => Math.round(s * FPS);
/** frame when word `w` (n-th match) is said in line `i` */
const tw = (i: number, w: string, n = 0) => {
  const hits = L[i].words.filter((x) => x.w.toLowerCase().replace(/[^a-z0-9₹]/g, '').startsWith(w.toLowerCase()));
  return f((hits[n] ?? hits[0] ?? L[i].words[0]).t);
};
const lineF = (i: number) => f(L[i].start);

const usePop = (start: number, damping = 12) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - start, fps, config: { damping, stiffness: 170, mass: 0.7 } });
};

// ---------------------------------------------------------------- captions (word by word)
const ACCENT = new Set(['html', 'css', 'js', 'kya', 'hai', 'kaisa', 'dikhe', 'kare', 'teen', 'cheezon', 'shopping', 'page', 'plain', 'sundar', 'kaam', 'kamaal', 'ai', 'pehla', 'dil', 'like', 'peela', 'bada']);
type Page = { words: { w: string; t: number; accent: boolean }[] };
const PAGES: Page[] = [];
L.forEach((line) => {
  let cur: Page = { words: [] };
  line.words.forEach((x, k) => {
    const clean = x.w.toLowerCase().replace(/[^a-z]/g, '');
    cur.words.push({ w: x.w, t: x.t, accent: ACCENT.has(clean) });
    const end = /[.!?]$/.test(x.w) || cur.words.length >= 6 || (/,$/.test(x.w) && cur.words.length >= 4);
    if (end || k === line.words.length - 1) { PAGES.push(cur); cur = { words: [] }; }
  });
});

const Caption: React.FC<{ sec: Sec; y: number; right?: number }> = ({ sec, y, right = 110 }) => {
  const t = useCurrentFrame() / FPS;
  let idx = -1;
  PAGES.forEach((p, i) => { if (t >= p.words[0].t - 0.12) idx = i; });
  if (idx < 0) return null;
  const words = PAGES[idx].words;
  const lastT = words[words.length - 1].t;
  if (t > lastT + 1.2 && (PAGES[idx + 1]?.words[0].t ?? 1e9) > t) return null;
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

// ---------------------------------------------------------------- shared pieces
const Chikoo: React.FC<{ pose: string; x: number; y: number; size?: number; flip?: boolean; enter?: number }> = ({ pose, x, y, size = 300, flip, enter = 0 }) => {
  const frame = useCurrentFrame();
  const s = usePop(enter, 10);
  const bob = Math.sin((frame / FPS) * 3.2) * 8;
  const tilt = Math.sin((frame / FPS) * 2.1) * 2.5;
  return (
    <Img src={staticFile(`w2web/${pose}.png`)} style={{
      position: 'absolute', left: x, top: y + bob + (1 - s) * 160, width: size, opacity: Math.min(1, s * 1.5),
      transform: `scale(${(flip ? -1 : 1) * (0.6 + 0.4 * s)}, ${0.6 + 0.4 * s}) rotate(${tilt}deg)`,
      filter: 'drop-shadow(0 18px 24px rgba(0,0,0,0.28))',
    }} />
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h?: number; pop: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, h, pop, children, style }) => (
  <div style={{
    position: 'absolute', left: x, top: y, width: w, height: h, background: '#FFFFFF', borderRadius: 34,
    boxShadow: '0 24px 60px rgba(0,0,0,0.22), 0 2px 0 rgba(0,0,0,0.05)', overflow: 'hidden',
    opacity: Math.min(1, pop * 1.4), transform: `translateY(${(1 - pop) * 80}px) scale(${0.85 + 0.15 * pop})`, ...style,
  }}>{children}</div>
);

const Bg: React.FC<{ sec: Sec }> = ({ sec }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 55% at 50% 45%, ${sec.glow} 0%, ${sec.bg} 70%)` }} />
);

const Stamp: React.FC<{ text: string; at: number; color: string; x?: number; y: number; rot?: number }> = ({ text, at, color, x, y, rot = -10 }) => {
  const frame = useCurrentFrame();
  const s = usePop(at, 8);
  if (frame < at) return null;
  return (
    <div style={{ position: 'absolute', left: x ?? 0, right: x === undefined ? 0 : undefined, top: y, display: 'flex', justifyContent: 'center' }}>
      <div style={{
        transform: `rotate(${rot}deg) scale(${interpolate(s, [0, 1], [2.2, 1])})`, opacity: Math.min(1, s * 2),
        border: `10px solid ${color}`, color, fontFamily: SANS, fontWeight: 800, fontSize: 96, padding: '4px 36px',
        borderRadius: 22, background: 'rgba(255,255,255,0.94)', letterSpacing: 2,
      }}>{text}</div>
    </div>
  );
};

const Typed: React.FC<{ text: string; at: number; cps?: number; style?: React.CSSProperties }> = ({ text, at, cps = 26, style }) => {
  const frame = useCurrentFrame();
  const n = Math.max(0, Math.floor(((frame - at) / FPS) * cps));
  const caret = frame >= at && n < text.length && Math.floor(frame / 8) % 2 === 0;
  return <div style={style}>{text.slice(0, n)}<span style={{ opacity: caret ? 1 : 0 }}>▍</span></div>;
};

const Finger: React.FC<{ x: number; y: number; from: number; tapAt: number }> = ({ x, y, from, tapAt }) => {
  const frame = useCurrentFrame();
  if (frame < from) return null;
  const move = interpolate(frame, [from, tapAt - 2], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const press = frame >= tapAt && frame < tapAt + 5 ? 0.85 : 1;
  return (
    <div style={{ position: 'absolute', left: x + (1 - move) * 220, top: y + (1 - move) * 260, fontSize: 150, transform: `scale(${press})`, filter: 'drop-shadow(0 10px 12px rgba(0,0,0,0.35))' }}>👆</div>
  );
};

// ---------------------------------------------------------------- ShoeShop page (one component, many looks)
const Shoe: React.FC<{ size: number; grey?: boolean }> = ({ size, grey }) => (
  <svg width={size} height={size * 0.62} viewBox="0 0 200 124" style={grey ? { filter: 'grayscale(1)' } : undefined}>
    <path d="M14 70 C20 40 48 30 66 34 L92 60 C108 62 126 56 146 60 C176 66 190 80 190 96 L14 96 Z" fill="#3B6CF6" />
    <path d="M66 34 L92 60" stroke="white" strokeWidth="6" />
    <path d="M78 46 l10 -8 M88 54 l10 -8 M98 60 l10 -8" stroke="white" strokeWidth="5" strokeLinecap="round" />
    <path d="M120 66 C140 70 150 78 158 86" stroke="#FFD43B" strokeWidth="8" fill="none" strokeLinecap="round" />
    <rect x="8" y="94" width="186" height="18" rx="9" fill="#F4F4F4" stroke="#D0D3DA" strokeWidth="3" />
  </svg>
);

const TagBox: React.FC<{ tag: string; at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ tag, at, children, style }) => {
  const frame = useCurrentFrame();
  const s = usePop(at, 10);
  return (
    <div style={{ position: 'relative', ...style }}>
      {children}
      {frame >= at && (
        <>
          <div style={{ position: 'absolute', inset: -10, border: '4px dashed #3B2FE0', borderRadius: 14, opacity: s, transform: `scale(${1.15 - 0.15 * s})` }} />
          <div style={{ position: 'absolute', right: -14, top: -34, padding: '4px 12px', borderRadius: 10, background: '#3B2FE0', color: 'white', fontFamily: MONO, fontSize: 26, opacity: s, transform: `scale(${s})` }}>{tag}</div>
        </>
      )}
    </div>
  );
};

type Look = { plain?: boolean; cream?: number; bigPrice?: number; yellow?: number; cart?: number; pressed?: boolean; tags?: { h1: number; img: number; p: number; button: number } };

const ShopPage: React.FC<Look> = ({ plain, cream = 1, bigPrice = 1, yellow = 1, cart = 0, pressed, tags }) => {
  const T = (tag: string, at: number | undefined, el: React.ReactNode, style?: React.CSSProperties) =>
    at !== undefined ? <TagBox tag={tag} at={at} style={style}>{el}</TagBox> : <div style={style}>{el}</div>;
  if (plain) {
    return (
      <div style={{ height: '100%', background: 'white', padding: 40, fontFamily: '"Times New Roman", serif', color: 'black' }}>
        <div style={{ fontSize: 40 }}>ShoeShop</div>
        <div style={{ margin: '20px 0', width: 260, height: 160, background: '#ddd', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Shoe size={200} grey /></div>
        <div style={{ fontSize: 44 }}>Super Run Shoes</div>
        <div style={{ fontSize: 34 }}>Rs. 999</div>
        <button style={{ marginTop: 20, fontSize: 32, fontFamily: '"Times New Roman", serif' }}>Add to Cart</button>
      </div>
    );
  }
  const btnBg = `rgb(${Math.round(225 + 30 * yellow)},${Math.round(225 - 13 * yellow)},${Math.round(225 - 166 * yellow)})`;
  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: `rgba(255,246,227,${cream})` }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '22px 30px', background: '#F3F4F7', borderBottom: '2px solid #E4E6EC' }}>
        {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => <div key={c} style={{ width: 20, height: 20, borderRadius: 99, background: c }} />)}
        <div style={{ marginLeft: 16, flex: 1, padding: '8px 20px', borderRadius: 99, background: 'white', fontFamily: MONO, fontSize: 24, color: '#6B7080' }}>shoeshop.in</div>
      </div>
      <div style={{ padding: '26px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 40, color: '#141414' }}>ShoeShop</div>
        <div style={{ position: 'relative', fontSize: 0, transform: `scale(${cart ? 1.15 : 1})` }}>
          <svg width="56" height="52" viewBox="0 0 130 120"><path d="M8 14 H30 L44 80 H108 L120 32 H36" fill="none" stroke="#141414" strokeWidth="12" strokeLinejoin="round" strokeLinecap="round" /><circle cx="52" cy="104" r="10" fill="#141414" /><circle cx="98" cy="104" r="10" fill="#141414" /></svg>
          <div style={{ position: 'absolute', right: -12, top: -10, width: 34, height: 34, borderRadius: 99, background: cart ? '#28C840' : '#E7452F', color: 'white', fontFamily: SANS, fontWeight: 800, fontSize: 22, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{cart}</div>
        </div>
      </div>
      <div style={{ padding: '6px 40px 30px' }}>
        {T('<img>', tags?.img, (
          <div style={{ height: 300, borderRadius: 26, background: 'linear-gradient(160deg,#EAF0FF,#D9E3FF)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Shoe size={360} /></div>
        ))}
        <div style={{ height: 34 }} />
        {T('<h1>', tags?.h1, <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 52, color: '#141414', letterSpacing: -1 }}>Super Run Shoes</div>, { display: 'inline-block' })}
        <div style={{ fontSize: 34, color: '#F5A623', margin: '10px 0 6px', letterSpacing: 4 }}>★★★★☆</div>
        {T('<p>', tags?.p, <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 56 + 30 * bigPrice, color: '#E7452F' }}>₹999</div>, { display: 'inline-block' })}
        <div style={{ height: 30 }} />
        {T('<button>', tags?.button, (
          <div style={{ padding: '24px 0', borderRadius: 22, background: btnBg, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 42, color: '#141414', transform: pressed ? 'scale(0.95)' : undefined }}>Add to Cart</div>
        ))}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- sections
const MiniPage: React.FC<{ mode: 'html' | 'css' | 'js' }> = ({ mode }) => {
  const box = (w: number | string, h: number, c: string, extra: React.CSSProperties = {}) => (
    <div style={{ width: w, height: h, borderRadius: 10, marginBottom: 14, ...(mode === 'html' ? { border: '4px dashed #9AA0AE' } : { background: c }), ...extra }} />
  );
  return (
    <div style={{ padding: 26, height: '100%', boxSizing: 'border-box', background: mode === 'css' ? '#FFF6E3' : 'white' }}>
      {box('70%', 34, '#141414')}
      <div style={{ display: 'flex', gap: 18 }}>
        {box(150, 120, '#7FB3FF')}
        <div style={{ flex: 1 }}>{box('90%', 22, '#C9CCD6')}{box('60%', 40, '#E7452F')}{box('80%', 44, '#FFD43B', mode === 'js' ? { boxShadow: '0 0 0 8px rgba(255,212,59,0.45)' } : {})}</div>
      </div>
    </div>
  );
};

const S0Layers: React.FC = () => {
  const sec = SECS[0];
  const frame = useCurrentFrame();
  const LAYERS = [
    { key: 'html' as const, label: 'HTML', note: 'kya hai', color: '#F4C152', at: tw(0, 'HTML') },
    { key: 'css' as const, label: 'CSS', note: 'kaisa dikhe', color: '#7FB3FF', at: tw(0, 'CSS') },
    { key: 'js' as const, label: 'JS', note: 'kya kare', color: '#FF7A59', at: tw(0, 'JS') },
  ];
  const appear = usePop(lineF(0) + 4, 14);
  const split = interpolate(frame, [tw(0, 'teen') - 6, tw(0, 'teen') + 20], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill>
      <Bg sec={sec} />
      <div style={{ position: 'absolute', left: 70, top: 240, width: 560, height: 560, perspective: 1600 }}>
        {LAYERS.map((l, i) => (
          <div key={l.key} style={{
            position: 'absolute', left: 30, top: 140 + (i - 1) * 165 * split, width: 500, height: 300, borderRadius: 28, overflow: 'hidden', background: 'white', opacity: appear,
            transform: `rotateX(${52 * split}deg) rotateZ(${-28 * split}deg) scale(${0.85 + 0.15 * appear})`,
            boxShadow: frame >= l.at ? `0 0 0 6px ${l.color}, 0 30px 60px rgba(0,0,0,0.45)` : '0 30px 60px rgba(0,0,0,0.45)', zIndex: 3 - i,
          }}>
            <MiniPage mode={l.key} />
          </div>
        ))}
      </div>
      {LAYERS.map((l, i) => <LayerLabel key={l.key} l={l} i={i} />)}
      <Chikoo pose="explain" x={760} y={1300} size={290} enter={lineF(0)} />
      <Caption sec={sec} y={1000} />
    </AbsoluteFill>
  );
};
const LayerLabel: React.FC<{ l: { label: string; note: string; color: string; at: number }; i: number }> = ({ l, i }) => {
  const s = usePop(l.at, 11);
  return (
    <div style={{ position: 'absolute', left: 640, top: 330 + i * 160, opacity: Math.min(1, s * 1.4), transform: `translateX(${(1 - s) * 80}px)` }}>
      <div style={{ display: 'inline-block', padding: '8px 22px', borderRadius: 16, background: l.color, fontFamily: SANS, fontWeight: 800, fontSize: 54, color: '#141414' }}>{l.label}</div>
      <div style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 50, color: 'white', marginTop: 4 }}>{l.note}</div>
    </div>
  );
};

const S1Shop: React.FC = () => {
  const sec = SECS[1];
  const pop = usePop(lineF(1) + 3, 13);
  return (
    <AbsoluteFill>
      <Bg sec={sec} />
      <Card x={110} y={200} w={860} h={1020} pop={pop}><ShopPage /></Card>
      <Chikoo pose="pointup" x={760} y={1300} size={290} enter={lineF(1)} />
      <Caption sec={sec} y={1290} right={330} />
    </AbsoluteFill>
  );
};

const S2Html: React.FC = () => {
  const sec = SECS[2];
  return (
    <AbsoluteFill>
      <Bg sec={sec} />
      <Card x={110} y={200} w={860} h={1020} pop={1}>
        <ShopPage tags={{ h1: tw(2, 'Naam'), img: tw(2, 'photo'), p: tw(2, 'price'), button: tw(2, 'button') }} />
      </Card>
      <Chikoo pose="explain" x={780} y={1320} size={270} enter={lineF(2)} />
      <Caption sec={sec} y={1290} right={320} />
    </AbsoluteFill>
  );
};

const S3Plain: React.FC = () => {
  const sec = SECS[3];
  const frame = useCurrentFrame();
  const flip = interpolate(frame, [lineF(3) + 10, lineF(3) + 22], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Bg sec={sec} />
      <Card x={110} y={200} w={860} h={1020} pop={1} style={{ transform: `rotateY(${(flip < 0.5 ? flip : 1 - flip) * 160}deg)` }}>
        <ShopPage plain={flip >= 0.5} />
      </Card>
      <Stamp text="PLAIN!" at={tw(3, 'plain')} color="#E7452F" y={760} />
      <Chikoo pose="think" x={780} y={1320} size={270} enter={lineF(3)} />
      <Caption sec={sec} y={1290} right={320} />
    </AbsoluteFill>
  );
};

const S4Css: React.FC = () => {
  const sec = SECS[4];
  const frame = useCurrentFrame();
  const c1 = tw(4, 'Colours'); const c2 = tw(4, 'Price'); const c3 = tw(4, 'button');
  const k = (a: number) => interpolate(frame, [a + 10, a + 22], [0, 1], clamp);
  const anyCss = frame >= c1 + 10;
  const code = [['body { background: cream }', c1], ['.price { font-size: 86px }', c2], ['button { background: yellow }', c3]] as const;
  return (
    <AbsoluteFill>
      <Bg sec={sec} />
      <div style={{ position: 'absolute', left: 90, right: 90, top: 150, padding: '26px 34px', borderRadius: 26, background: '#16111C', boxShadow: '0 20px 50px rgba(0,0,0,0.35)' }}>
        {code.map(([t, at]) => <Typed key={t} text={t} at={at} style={{ fontFamily: MONO, fontSize: 36, color: '#FFD9EA', lineHeight: 1.55, minHeight: 56 }} />)}
      </div>
      <Card x={160} y={420} w={760} h={900} pop={1}>
        <ShopPage plain={!anyCss} cream={k(c1)} bigPrice={k(c2)} yellow={k(c3)} />
      </Card>
      {[c1, c2, c3].map((a) => frame >= a + 10 && frame < a + 30 && (
        <div key={a} style={{ position: 'absolute', left: 140 + ((a * 37) % 600), top: 500 + ((a * 53) % 600), fontSize: 110, opacity: interpolate(frame, [a + 10, a + 30], [1, 0]), transform: `scale(${interpolate(frame, [a + 10, a + 30], [0.5, 1.4])})` }}>✨</div>
      ))}
      <Chikoo pose="wow" x={790} y={1340} size={260} enter={lineF(4)} />
      <Caption sec={sec} y={1360} right={320} />
    </AbsoluteFill>
  );
};

const S5Js: React.FC = () => {
  const sec = SECS[5];
  const frame = useCurrentFrame();
  const tap = tw(5, 'aur', 1) - 4;
  const added = frame >= tap;
  const toast = usePop(tap, 9);
  return (
    <AbsoluteFill>
      <Bg sec={sec} />
      <div style={{ position: 'absolute', left: 90, right: 90, top: 150, padding: '26px 34px', borderRadius: 26, background: '#141414' }}>
        <Typed text="button.onclick = addToCart" at={tw(5, 'kaam')} style={{ fontFamily: MONO, fontSize: 40, color: '#FFE27A', minHeight: 56 }} />
      </div>
      <Card x={160} y={360} w={760} h={900} pop={1}>
        <ShopPage cart={added ? 1 : 0} pressed={frame >= tap && frame < tap + 5} />
      </Card>
      <Finger x={560} y={1060} from={tw(5, 'Add') - 6} tapAt={tap} />
      {added && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 300, display: 'flex', justifyContent: 'center' }}>
          <div style={{ padding: '18px 36px', borderRadius: 99, background: '#28C840', color: 'white', fontFamily: SANS, fontWeight: 800, fontSize: 48, transform: `scale(${toast})` }}>✓ Added to cart!</div>
        </div>
      )}
      <Chikoo pose={added ? 'wow' : 'pointup'} x={790} y={1340} size={260} enter={lineF(5)} />
      <Caption sec={sec} y={1330} right={320} />
    </AbsoluteFill>
  );
};

const Phone: React.FC<{ x: number; pop: number; children: React.ReactNode }> = ({ x, pop, children }) => (
  <div style={{ position: 'absolute', left: x, top: 260, width: 400, height: 760, borderRadius: 60, background: '#0b0b0e', padding: 16, opacity: pop, transform: `translateY(${(1 - pop) * 100}px)`, boxShadow: '0 30px 60px rgba(0,0,0,0.4)' }}>
    <div style={{ width: '100%', height: '100%', borderRadius: 46, background: 'white', overflow: 'hidden', position: 'relative' }}>{children}</div>
  </div>
);

const S6Likes: React.FC = () => {
  const sec = SECS[6];
  const frame = useCurrentFrame();
  const heart = tw(6, 'dil'); const like = tw(6, 'like');
  const p1 = usePop(lineF(6) + 2, 12); const p2 = usePop(lineF(6) + 8, 12);
  const hs = usePop(heart, 7); const ls = usePop(like, 7);
  return (
    <AbsoluteFill>
      <Bg sec={sec} />
      <Phone x={90} pop={p1}>
        <div style={{ height: 420, background: 'linear-gradient(135deg,#F9B233,#E1306C 55%,#7B3FE4)' }} />
        <div style={{ padding: 24, display: 'flex', alignItems: 'center', gap: 16, fontFamily: SANS, fontWeight: 800, fontSize: 44 }}>
          <span style={{ fontSize: 70, color: frame >= heart ? '#E7452F' : '#bbb', transform: `scale(${frame >= heart ? 1 + 0.4 * (1 - hs) : 1})`, display: 'inline-block' }}>{frame >= heart ? '♥' : '♡'}</span>
          {frame >= heart ? 121 : 120}
        </div>
      </Phone>
      <Phone x={590} pop={p2}>
        <div style={{ height: 420, background: '#E9352B', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: 0, height: 0, borderTop: '50px solid transparent', borderBottom: '50px solid transparent', borderLeft: '84px solid white', marginLeft: 20 }} />
        </div>
        <div style={{ padding: 24, display: 'flex', alignItems: 'center', gap: 16, fontFamily: SANS, fontWeight: 800, fontSize: 44 }}>
          <span style={{ fontSize: 60, transform: `scale(${frame >= like ? 1 + 0.4 * (1 - ls) : 1})`, display: 'inline-block', filter: frame >= like ? 'none' : 'grayscale(1)' }}>👍</span>
          {frame >= like ? '4,521' : '4,520'}
        </div>
      </Phone>
      <Stamp text="JS KA KAMAAL!" at={tw(6, 'kamaal')} color="#28A745" y={1060} rot={-6} />
      <Chikoo pose="wow" x={790} y={1360} size={250} enter={lineF(6)} />
      <Caption sec={sec} y={1290} right={320} />
    </AbsoluteFill>
  );
};

const S7Recap: React.FC = () => {
  const sec = SECS[7];
  const cards = [
    { t: 'HTML', n: 'kya hai', d: 'naam, photo, price, button', c: '#F4C152', at: tw(7, 'HTML') },
    { t: 'CSS', n: 'kaisa dikhe', d: 'colours, size, layout', c: '#7FB3FF', at: tw(7, 'CSS') },
    { t: 'JS', n: 'kya kare', d: 'click, like, add to cart', c: '#FF7A59', at: tw(7, 'JS') },
  ];
  return (
    <AbsoluteFill>
      <Bg sec={sec} />
      <Stamp text="YAAD RAKHO!" at={lineF(7)} color="#C2412D" y={140} rot={-4} />
      {cards.map((c, i) => <RecapCard key={c.t} c={c} i={i} />)}
      <Chikoo pose="pointup" x={790} y={1360} size={250} enter={lineF(7)} />
      <Caption sec={sec} y={1300} right={320} />
    </AbsoluteFill>
  );
};
const RecapCard: React.FC<{ c: { t: string; n: string; d: string; c: string; at: number }; i: number }> = ({ c, i }) => {
  const s = usePop(c.at, 9);
  return (
    <div style={{ position: 'absolute', left: 90, right: 90, top: 380 + i * 290, height: 250, borderRadius: 30, background: 'white', boxShadow: '0 20px 40px rgba(0,0,0,0.15)', display: 'flex', alignItems: 'center', gap: 34, padding: '0 40px', opacity: Math.min(1, s * 1.5), transform: `translateX(${(1 - s) * (i % 2 ? 300 : -300)}px) rotate(${(1 - s) * 6}deg)` }}>
      <div style={{ padding: '14px 26px', borderRadius: 18, background: c.c, fontFamily: SANS, fontWeight: 800, fontSize: 64 }}>{c.t}</div>
      <div>
        <div style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 70, color: '#141414' }}>{c.n}</div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 34, color: '#6B7080' }}>{c.d}</div>
      </div>
    </div>
  );
};

const S8Ai: React.FC = () => {
  const sec = SECS[8];
  const frame = useCurrentFrame();
  const ask = tw(8, 'AI'); const done = Math.max(ask + 40, tw(8, 'likh', 1));
  const build = interpolate(frame, [ask + 20, done + 10], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Bg sec={sec} />
      <div style={{ position: 'absolute', left: 90, right: 90, top: 150, padding: '26px 34px', borderRadius: 26, background: 'white', fontFamily: SANS, fontWeight: 700, fontSize: 40, color: '#141414', boxShadow: '0 20px 50px rgba(0,0,0,0.35)' }}>
        <span style={{ color: '#7C82A0' }}>Builder AI › </span>
        <Typed text="Mere liye shoe shop page banao" at={ask} cps={24} style={{ display: 'inline' }} />
      </div>
      <div style={{ position: 'absolute', left: 90, width: 420, top: 340, padding: 24, borderRadius: 22, background: '#05071A', fontFamily: MONO, fontSize: 24, color: '#7CF5B5', lineHeight: 1.6, height: 640, overflow: 'hidden' }}>
        {['<h1>Super Run Shoes</h1>', '<img src="shoe.png">', '<p>₹999</p>', '<button>Add to Cart</button>', '.price { font-size: 86px }', 'button { background: yellow }', 'button.onclick = addToCart'].map((l, i) => (
          <div key={l} style={{ opacity: build * 7 > i ? 1 : 0 }}>{l}</div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 550, top: 340, width: 440, height: 840, borderRadius: 50, background: '#0b0b0e', padding: 14 }}>
        <div style={{ width: '100%', height: '100%', borderRadius: 38, overflow: 'hidden', background: 'white', clipPath: `inset(0 0 ${(1 - build) * 100}% 0)` }}>
          <div style={{ transform: 'scale(0.5)', transformOrigin: 'top left', width: '200%', height: '200%' }}><ShopPage /></div>
        </div>
      </div>
      <Stamp text="AI NE LIKHA!" at={done + 6} color="#28A745" y={1000} rot={-8} />
      <Chikoo pose="wow" x={790} y={1360} size={250} enter={lineF(8)} />
      <Caption sec={sec} y={1290} right={320} />
    </AbsoluteFill>
  );
};

const S9Baari: React.FC = () => {
  const sec = SECS[9];
  const frame = useCurrentFrame();
  const pop = usePop(lineF(9) + 4, 11);
  const fade = interpolate(frame, [MG_FRAMES - 14, MG_FRAMES], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Bg sec={sec} />
      <Stamp text="TUMHARI BAARI!" at={tw(9, 'Chalo')} color="#C2412D" y={150} rot={-5} />
      <div style={{ position: 'absolute', left: 290, top: 360, width: 500, height: 900, borderRadius: 60, background: '#0b0b0e', padding: 16, opacity: pop, transform: `scale(${0.8 + 0.2 * pop})` }}>
        <div style={{ width: '100%', height: '100%', borderRadius: 46, background: 'white', padding: 34, boxSizing: 'border-box' }}>
          <div style={{ fontFamily: MONO, fontSize: 30, color: '#9AA0AE', textAlign: 'center', marginBottom: 24 }}>YOUR PAGE</div>
          {[60, 240, 50, 80].map((h, i) => <div key={i} style={{ height: h, border: '5px dashed #C9CCD6', borderRadius: 16, marginBottom: 22 }} />)}
        </div>
      </div>
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} style={{ position: 'absolute', left: 150 + i * 180, top: 300 + ((i * 397) % 900), fontSize: 80, opacity: 0.5 + 0.5 * Math.sin(frame / 5 + i) }}>✨</div>
      ))}
      <Chikoo pose="wave" x={760} y={1290} size={300} enter={lineF(9)} />
      <Caption sec={sec} y={1290} right={330} />
      <AbsoluteFill style={{ background: '#000', opacity: fade }} />
    </AbsoluteFill>
  );
};

const SCENES = [S0Layers, S1Shop, S2Html, S3Plain, S4Css, S5Js, S6Likes, S7Recap, S8Ai, S9Baari];

export const MG: React.FC = () => {
  const frame = useCurrentFrame();
  let i = 0;
  L.forEach((l, k) => { if (frame >= f(l.start) - 4) i = k; });
  const S = SCENES[i];
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <S key={i} />
      <Audio src={staticFile('eli5/w2l1_mg.wav')} />
      <Audio src={staticFile('eli5/music_w2.wav')} volume={0.1} />
    </AbsoluteFill>
  );
};
