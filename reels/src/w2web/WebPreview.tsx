import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing } from 'remotion';
import { loadFont as loadInter } from '@remotion/google-fonts/Inter';
import { loadFont as loadSerif } from '@remotion/google-fonts/InstrumentSerif';
import { loadFont as loadMono } from '@remotion/google-fonts/JetBrainsMono';

// World 2 · "Website kaise banti hai" — 24 s preview (script lines 1-4).
// Style: flat colour-block sections, bold sans + italic serif titles, UI cards, word-by-word captions, Chikoo in a corner.

const { fontFamily: SANS } = loadInter('normal', { weights: ['500', '700', '800'] });
const { fontFamily: SERIF } = loadSerif('italic');
const { fontFamily: MONO } = loadMono('normal', { weights: ['500'] });

const FPS = 30;
// voice line starts (s). Speech times inside each line come from chikoo_voice.py spans.
const LINE = [0.2, 6.75, 14.6, 16.8];
const END = 24.3;
export const WEB_PREVIEW_FRAMES = Math.round(END * FPS);

const SECTIONS = [
  { from: 0, bg: '#F1E8DA', glow: '#FFF7EA', ink: '#141414', accent: '#C2412D', mute: 'rgba(20,20,20,0.28)' },
  { from: LINE[1], bg: '#0E1033', glow: '#2B2F86', ink: '#FFFFFF', accent: '#F4C152', mute: 'rgba(255,255,255,0.3)' },
  { from: LINE[2], bg: '#0F4A3C', glow: '#1F7A63', ink: '#FFFFFF', accent: '#F4C152', mute: 'rgba(255,255,255,0.3)' },
  { from: LINE[3], bg: '#3B2FE0', glow: '#5B50FF', ink: '#FFFFFF', accent: '#F4C152', mute: 'rgba(255,255,255,0.3)' },
];

// caption pages: [text, start, end] in line-relative seconds. *word* = italic serif accent.
type Seg = [string, number, number];
const PAGES: { line: number; segs: Seg[] }[] = [
  { line: 0, segs: [['YouTube, Instagram, Amazon...', 0.28, 3.01]] },
  { line: 0, segs: [['roz use karte ho na?', 3.17, 4.23]] },
  { line: 0, segs: [['Kabhi socha,', 4.69, 5.26], ['yeh *bante* *kaise* *hain?*', 5.49, 6.59]] },
  { line: 1, segs: [['Har website,', 0.28, 1.26], ['chahe kitni bhi badi ho,', 1.47, 2.73]] },
  { line: 1, segs: [['sirf', 3.0, 3.39], ['*teen* *cheezon* se banti hai.', 3.61, 4.72]] },
  { line: 1, segs: [['*HTML,*', 4.96, 5.84], ['*CSS,*', 6.07, 6.77], ['aur *JS!*', 6.93, 7.87]] },
  { line: 2, segs: [['Chalo, ek *shopping* *page* kholke dekhte hain.', 0.29, 2.23]] },
  { line: 3, segs: [['*HTML* batata hai,', 0.39, 1.95], ['page pe *kya* *hai.*', 2.11, 3.07]] },
  { line: 3, segs: [['Naam,', 3.6, 4.26], ['photo,', 4.48, 5.09], ['price,', 5.33, 5.78], ['aur button.', 5.94, 6.47]] },
];

type Word = { w: string; t: number; accent: boolean };
const PAGE_WORDS = PAGES.map((p) => {
  const words: Word[] = [];
  for (const [text, a, b] of p.segs) {
    const ws = text.split(' ');
    const total = ws.reduce((s, w) => s + w.length + 1, 0);
    let acc = 0;
    for (const w of ws) {
      words.push({ w: w.replace(/\*/g, ''), t: LINE[p.line] + a + ((b - a) * acc) / total, accent: w.startsWith('*') });
      acc += w.length + 1;
    }
  }
  return words;
});

const at = (line: number, s: number) => Math.round((LINE[line] + s) * FPS);
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const usePop = (start: number, damping = 12) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - start, fps, config: { damping, stiffness: 170, mass: 0.7 } });
};

// ---------------------------------------------------------------- shared pieces

const TopBar: React.FC<{ ink: string }> = ({ ink }) => {
  const frame = useCurrentFrame();
  const p = frame / WEB_PREVIEW_FRAMES;
  return (
    <div style={{ position: 'absolute', left: 80, right: 80, top: 70 }}>
      <div style={{ fontFamily: MONO, fontSize: 26, color: ink, opacity: 0.55 }}>mr.chikoo · world 2</div>
      <div style={{ marginTop: 14, height: 3, background: ink, opacity: 0.15 }} />
      <div style={{ marginTop: -3, height: 3, width: `${p * 100}%`, background: ink, opacity: 0.6 }} />
    </div>
  );
};

const Title: React.FC<{ a: string; b: string; ink: string; accent: string; bFrom?: number }> = ({ a, b, ink, accent, bFrom = 0 }) => {
  const frame = useCurrentFrame();
  const s1 = usePop(2, 16);
  const s2 = usePop(bFrom + 6, 16);
  return (
    <div style={{ position: 'absolute', left: 80, top: 150, right: 80 }}>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 92, letterSpacing: -3, color: ink, lineHeight: 1.02, opacity: s1, transform: `translateY(${(1 - s1) * 30}px)` }}>
        {a}
      </div>
      <div style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 100, color: accent, lineHeight: 1.0, opacity: frame >= bFrom ? s2 : 0, transform: `translateY(${(1 - s2) * 30}px)` }}>
        {b}
      </div>
    </div>
  );
};

const Caption: React.FC<{ sec: (typeof SECTIONS)[number]; y: number; right?: number }> = ({ sec, y, right = 110 }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  let idx = -1;
  PAGE_WORDS.forEach((ws, i) => { if (t >= ws[0].t - 0.12) idx = i; });
  if (idx < 0) return null;
  const words = PAGE_WORDS[idx];
  const lastT = words[words.length - 1].t;
  const nextStart = PAGE_WORDS[idx + 1]?.[0].t ?? END;
  if (t > Math.max(lastT + 1.4, nextStart - 0.12) && t > lastT + 1.4) return null;
  const inS = interpolate(t, [words[0].t - 0.12, words[0].t + 0.08], [0, 1], clamp);
  return (
    <div style={{ position: 'absolute', left: 80, right, top: y, opacity: inS, transform: `translateY(${(1 - inS) * 16}px)` }}>
      {words.map((w, i) => {
        const on = t >= w.t;
        const style: React.CSSProperties = w.accent
          ? { fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, fontSize: 82, color: on ? sec.accent : sec.mute }
          : { fontFamily: SANS, fontWeight: 800, fontSize: 70, letterSpacing: -2, color: on ? sec.ink : sec.mute };
        return (
          <span key={i} style={{ ...style, lineHeight: 1.12, transition: 'none' }}>
            {w.w}{' '}
          </span>
        );
      })}
    </div>
  );
};

const Chikoo: React.FC<{ pose: string; x: number; y: number; size?: number; flip?: boolean; enter?: number }> = ({ pose, x, y, size = 300, flip, enter = 0 }) => {
  const frame = useCurrentFrame();
  const s = usePop(enter, 10);
  const bob = Math.sin((frame / FPS) * 3.2) * 8;
  const tilt = Math.sin((frame / FPS) * 2.1) * 2.5;
  return (
    <Img
      src={staticFile(`w2web/${pose}.png`)}
      style={{
        position: 'absolute', left: x, top: y + bob + (1 - s) * 160, width: size, opacity: Math.min(1, s * 1.5),
        transform: `scale(${(flip ? -1 : 1) * (0.6 + 0.4 * s)}, ${0.6 + 0.4 * s}) rotate(${tilt}deg)`,
        filter: 'drop-shadow(0 18px 24px rgba(0,0,0,0.28))',
      }}
    />
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h?: number; pop: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, h, pop, children, style }) => (
  <div
    style={{
      position: 'absolute', left: x, top: y, width: w, height: h, background: '#FFFFFF', borderRadius: 34,
      boxShadow: '0 24px 60px rgba(0,0,0,0.22), 0 2px 0 rgba(0,0,0,0.05)', overflow: 'hidden',
      opacity: Math.min(1, pop * 1.4), transform: `translateY(${(1 - pop) * 80}px) scale(${0.85 + 0.15 * pop})`, ...style,
    }}
  >
    {children}
  </div>
);

const Bg: React.FC<{ sec: (typeof SECTIONS)[number] }> = ({ sec }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 55% at 50% 48%, ${sec.glow} 0%, ${sec.bg} 70%)` }} />
);

// ---------------------------------------------------------------- section 1: apps

const AppTile: React.FC<{ kind: 'video' | 'photo' | 'shop'; name: string; at: number; x: number }> = ({ kind, name, at: start, x }) => {
  const s = usePop(start, 9);
  const colors = { video: '#E9352B', photo: 'linear-gradient(135deg,#F9B233,#E1306C 55%,#7B3FE4)', shop: '#F08A1C' };
  return (
    <div style={{ position: 'absolute', left: x, top: 0, width: 270, textAlign: 'center', opacity: Math.min(1, s * 1.5), transform: `translateY(${(1 - s) * 90}px) scale(${0.5 + 0.5 * s})` }}>
      <div style={{ width: 230, height: 230, margin: '0 auto', borderRadius: 58, background: colors[kind], display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 20px 40px rgba(0,0,0,0.2)' }}>
        {kind === 'video' && <div style={{ width: 0, height: 0, borderTop: '42px solid transparent', borderBottom: '42px solid transparent', borderLeft: '70px solid white', marginLeft: 18 }} />}
        {kind === 'photo' && (
          <div style={{ width: 130, height: 130, borderRadius: 40, border: '13px solid white', position: 'relative' }}>
            <div style={{ position: 'absolute', left: 25, top: 25, width: 54, height: 54, borderRadius: 99, border: '12px solid white', boxSizing: 'border-box' }} />
          </div>
        )}
        {kind === 'shop' && (
          <svg width="130" height="120" viewBox="0 0 130 120">
            <path d="M8 14 H30 L44 80 H108 L120 32 H36" fill="none" stroke="white" strokeWidth="12" strokeLinejoin="round" strokeLinecap="round" />
            <circle cx="52" cy="104" r="10" fill="white" /><circle cx="98" cy="104" r="10" fill="white" />
          </svg>
        )}
      </div>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40, marginTop: 22, color: '#141414' }}>{name}</div>
    </div>
  );
};

const S1: React.FC = () => {
  const sec = SECTIONS[0];
  const frame = useCurrentFrame();
  const q = at(0, 4.69);
  const qs = usePop(q, 8);
  return (
    <AbsoluteFill>
      <Bg sec={sec} />
      <TopBar ink={sec.ink} />
      <Title a="Roz use karte ho." b="Bante kaise hain?" ink={sec.ink} accent={sec.accent} bFrom={q} />
      <div style={{ position: 'absolute', left: 60, top: 480, width: 960, height: 330 }}>
        <AppTile kind="video" name="YouTube" at={at(0, 0.28)} x={0} />
        <AppTile kind="photo" name="Instagram" at={at(0, 1.1)} x={345} />
        <AppTile kind="shop" name="Amazon" at={at(0, 2.1)} x={690} />
      </div>
      {frame >= q && (
        <div style={{ position: 'absolute', left: 850, top: 90, fontFamily: SERIF, fontStyle: 'italic', fontSize: 260, color: sec.accent, opacity: qs, transform: `scale(${qs}) rotate(${12 + Math.sin(frame / 6) * 4}deg)` }}>?</div>
      )}
      <Chikoo pose={frame < q ? 'wave' : 'think'} x={720} y={1240} size={330} enter={6} />
      <Caption sec={sec} y={1020} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- section 2: 3 layers

const MiniPage: React.FC<{ mode: 'html' | 'css' | 'js' }> = ({ mode }) => {
  const box = (w: number | string, h: number, c: string, extra: React.CSSProperties = {}) => (
    <div style={{ width: w, height: h, borderRadius: 10, marginBottom: 14, ...(mode === 'html' ? { border: '4px dashed #9AA0AE' } : { background: c }), ...extra }} />
  );
  return (
    <div style={{ padding: 26, height: '100%', boxSizing: 'border-box', background: mode === 'css' ? '#FFF6E3' : 'white' }}>
      {box('70%', 34, '#141414')}
      <div style={{ display: 'flex', gap: 18 }}>
        {box(150, 120, '#7FB3FF')}
        <div style={{ flex: 1 }}>
          {box('90%', 22, '#C9CCD6')}
          {box('60%', 40, '#E7452F')}
          {box('80%', 44, '#FFD43B', mode === 'js' ? { boxShadow: '0 0 0 8px rgba(255,212,59,0.45)' } : {})}
        </div>
      </div>
    </div>
  );
};

const LAYERS = [
  { key: 'html', label: 'HTML', note: 'kya hai', color: '#F4C152', at: at(1, 4.96) },
  { key: 'css', label: 'CSS', note: 'kaisa dikhe', color: '#7FB3FF', at: at(1, 6.07) },
  { key: 'js', label: 'JS', note: 'kya kare', color: '#FF7A59', at: at(1, 7.2) },
] as const;

const S2: React.FC = () => {
  const sec = SECTIONS[1];
  const frame = useCurrentFrame();
  const appear = usePop(at(1, 0.28), 14);
  const split = interpolate(frame, [at(1, 3.6), at(1, 4.5)], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill>
      <Bg sec={sec} />
      <TopBar ink={sec.ink} />
      <Title a="Har website =" b="sirf 3 layers." ink={sec.ink} accent={sec.accent} bFrom={at(1, 3.0)} />
      <div style={{ position: 'absolute', left: 70, top: 430, width: 560, height: 560, perspective: 1600 }}>
        {LAYERS.map((l, i) => {
          const lit = frame >= l.at;
          const y = (i - 1) * 165 * split;
          return (
            <div
              key={l.key}
              style={{
                position: 'absolute', left: 30, top: 140 + y, width: 500, height: 300, borderRadius: 28, overflow: 'hidden',
                background: 'white', opacity: appear,
                transform: `rotateX(${52 * split}deg) rotateZ(${-28 * split}deg) scale(${0.85 + 0.15 * appear})`,
                boxShadow: lit ? `0 0 0 6px ${l.color}, 0 30px 60px rgba(0,0,0,0.45)` : '0 30px 60px rgba(0,0,0,0.45)',
                zIndex: 3 - i,
              }}
            >
              <MiniPage mode={l.key} />
              {l.key === 'js' && lit && (
                <div style={{ position: 'absolute', right: 20, bottom: 10, fontSize: 90, color: '#FF7A59', fontFamily: SANS, fontWeight: 800 }}>⚡</div>
              )}
            </div>
          );
        })}
      </div>
      {LAYERS.map((l, i) => {
        const s = usePop(l.at, 11);
        return (
          <div key={l.key} style={{ position: 'absolute', left: 640, top: 520 + i * 160, opacity: Math.min(1, s * 1.4), transform: `translateX(${(1 - s) * 80}px)` }}>
            <div style={{ display: 'inline-block', padding: '8px 22px', borderRadius: 16, background: l.color, fontFamily: SANS, fontWeight: 800, fontSize: 54, color: '#141414' }}>{l.label}</div>
            <div style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 50, color: 'white', marginTop: 4 }}>{l.note}</div>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 80, top: 1000, fontFamily: MONO, fontSize: 28, color: sec.accent, opacity: split }}>
        LAYER {Math.min(3, LAYERS.filter((l) => frame >= l.at).length)}/3
      </div>
      <Chikoo pose="explain" x={760} y={1280} size={300} enter={at(1, 0.2)} />
      <Caption sec={sec} y={1070} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- section 3 + 4: ShoeShop page

const Shoe: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size * 0.62} viewBox="0 0 200 124">
    <path d="M14 70 C20 40 48 30 66 34 L92 60 C108 62 126 56 146 60 C176 66 190 80 190 96 L14 96 Z" fill="#3B6CF6" />
    <path d="M66 34 L92 60" stroke="white" strokeWidth="6" />
    <path d="M78 46 l10 -8 M88 54 l10 -8 M98 60 l10 -8" stroke="white" strokeWidth="5" strokeLinecap="round" />
    <path d="M120 66 C140 70 150 78 158 86" stroke="#FFD43B" strokeWidth="8" fill="none" strokeLinecap="round" />
    <rect x="8" y="94" width="186" height="18" rx="9" fill="#F4F4F4" stroke="#D0D3DA" strokeWidth="3" />
  </svg>
);

const TagBox: React.FC<{ tag: string; at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ tag, at: start, children, style }) => {
  const frame = useCurrentFrame();
  const s = usePop(start, 10);
  const on = frame >= start;
  return (
    <div style={{ position: 'relative', ...style }}>
      {children}
      {on && (
        <>
          <div style={{ position: 'absolute', inset: -10, border: '4px dashed #3B2FE0', borderRadius: 14, opacity: s, transform: `scale(${1.15 - 0.15 * s})` }} />
          <div style={{ position: 'absolute', right: -14, top: -34, padding: '4px 12px', borderRadius: 10, background: '#3B2FE0', color: 'white', fontFamily: MONO, fontSize: 26, opacity: s, transform: `scale(${s})` }}>
            {tag}
          </div>
        </>
      )}
    </div>
  );
};

const ShopPage: React.FC<{ tags: boolean }> = ({ tags }) => {
  const T = (tag: string, t: number, el: React.ReactNode, style?: React.CSSProperties) =>
    tags ? <TagBox tag={tag} at={t} style={style}>{el}</TagBox> : <div style={style}>{el}</div>;
  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '22px 30px', background: '#F3F4F7', borderBottom: '2px solid #E4E6EC' }}>
        {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => <div key={c} style={{ width: 20, height: 20, borderRadius: 99, background: c }} />)}
        <div style={{ marginLeft: 16, flex: 1, padding: '8px 20px', borderRadius: 99, background: 'white', fontFamily: MONO, fontSize: 24, color: '#6B7080' }}>shoeshop.in</div>
      </div>
      <div style={{ padding: '26px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 40, color: '#141414' }}>ShoeShop</div>
        <div style={{ position: 'relative', fontSize: 0 }}>
          <svg width="56" height="52" viewBox="0 0 130 120"><path d="M8 14 H30 L44 80 H108 L120 32 H36" fill="none" stroke="#141414" strokeWidth="12" strokeLinejoin="round" strokeLinecap="round" /><circle cx="52" cy="104" r="10" fill="#141414" /><circle cx="98" cy="104" r="10" fill="#141414" /></svg>
          <div style={{ position: 'absolute', right: -12, top: -10, width: 34, height: 34, borderRadius: 99, background: '#E7452F', color: 'white', fontFamily: SANS, fontWeight: 800, fontSize: 22, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>0</div>
        </div>
      </div>
      <div style={{ padding: '6px 40px 30px' }}>
        {T('<img>', at(3, 4.48), (
          <div style={{ height: 300, borderRadius: 26, background: 'linear-gradient(160deg,#EAF0FF,#D9E3FF)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Shoe size={360} />
          </div>
        ))}
        <div style={{ height: 34 }} />
        {T('<h1>', at(3, 3.6), <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 52, color: '#141414', letterSpacing: -1 }}>Super Run Shoes</div>, { display: 'inline-block' })}
        <div style={{ fontSize: 34, color: '#F5A623', margin: '10px 0 6px', letterSpacing: 4 }}>★★★★☆</div>
        {T('<p>', at(3, 5.33), <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 56, color: '#E7452F' }}>₹999</div>, { display: 'inline-block' })}
        <div style={{ height: 30 }} />
        {T('<button>', at(3, 6.0), (
          <div style={{ padding: '24px 0', borderRadius: 22, background: '#FFD43B', textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 42, color: '#141414' }}>Add to Cart</div>
        ))}
      </div>
    </div>
  );
};

const S3: React.FC = () => {
  const sec = SECTIONS[2];
  const pop = usePop(at(2, 0.25), 13);
  return (
    <AbsoluteFill>
      <Bg sec={sec} />
      <TopBar ink={sec.ink} />
      <Title a="Chalo, kholte hain" b="ek shopping page." ink={sec.ink} accent={sec.accent} bFrom={at(2, 0.9)} />
      <Card x={110} y={410} w={860} h={1020} pop={pop}><ShopPage tags={false} /></Card>
      <Chikoo pose="pointup" x={760} y={1300} size={300} enter={at(2, 0.1)} />
      <Caption sec={sec} y={1500} right={340} />
    </AbsoluteFill>
  );
};

const S4: React.FC = () => {
  const sec = SECTIONS[3];
  const frame = useCurrentFrame();
  const tab = usePop(at(3, 0.3), 10);
  const fade = interpolate(frame, [WEB_PREVIEW_FRAMES - 12, WEB_PREVIEW_FRAMES], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Bg sec={sec} />
      <TopBar ink={sec.ink} />
      <Title a="HTML =" b="page pe kya hai." ink={sec.ink} accent={sec.accent} bFrom={at(3, 2.11)} />
      <div style={{ position: 'absolute', left: 110, top: 395, display: 'flex', gap: 14 }}>
        {['HTML', 'CSS', 'JS'].map((t, i) => (
          <div key={t} style={{ padding: '10px 26px', borderRadius: 14, fontFamily: MONO, fontSize: 30, background: i === 0 ? '#F4C152' : 'rgba(255,255,255,0.14)', color: i === 0 ? '#141414' : 'rgba(255,255,255,0.6)', transform: i === 0 ? `scale(${1 + 0.15 * Math.max(0, 1 - Math.abs(tab - 1) * 4)})` : undefined }}>
            {t}
          </div>
        ))}
      </div>
      <Card x={110} y={480} w={860} h={1000} pop={1}><ShopPage tags /></Card>
      <Chikoo pose={frame < at(3, 3.4) ? 'explain' : 'wow'} x={780} y={1330} size={280} enter={at(3, 0.05)} />
      <Caption sec={sec} y={1530} right={320} />
      <AbsoluteFill style={{ background: '#000', opacity: fade }} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- composition

export const WebPreview: React.FC = () => {
  const frame = useCurrentFrame();
  const f = (s: number) => Math.round(s * FPS);
  const scenes = [S1, S2, S3, S4];
  let i = 0;
  SECTIONS.forEach((sec, k) => { if (frame >= f(sec.from)) i = k; });
  const S = scenes[i];
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <S key={i} />
      {LINE.map((s, k) => (
        <Sequence key={k} from={f(s)} layout="none">
          <Audio src={staticFile(`w2web/0${k}.wav`)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
