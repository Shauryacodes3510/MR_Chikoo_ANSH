import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile } from 'remotion';
import { loadFont as loadSerif } from '@remotion/google-fonts/InstrumentSerif';
import { MapStrip, Opener } from './W2L45Open';
import {
  Badge, Btn, Chain, chainFrames, Code, Emo, Finger, Line, leadOfLine, MONO, Phone, Pop, SANS, Stamp, Tag, useLine, wordsOf,
} from './W2L67MG';

// World 4 · Lessons 8, 9, 10: the corrected-script MG on the new voice (audio/w2l8_new, w2l9_new, w2l10_new).
// L9 rewritten for beginners (Ansh, 21 Dec 2026): prompt → agent writes code → you read + approve → terminal (cmd) →
// connect the folder to GitHub once → git push → Vercel link → improve → push again. L10 ends with the next-unit tease
// (Chikoo's brain = LLM, eyes, mouth, sensors).
const { fontFamily: SERIF } = loadSerif('italic');
const FPS = 30;
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const Terminal: React.FC<{ x: number; y: number; w?: number; h?: number; lines: { at: number; text: string; color?: string }[]; title?: string }> = ({ x, y, w = 860, h = 300, lines, title = 'Terminal (cmd)' }) => {
  const { frame, wf, on } = useLine();
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, height: h, background: '#0d0f14', borderRadius: 22, overflow: 'hidden', boxShadow: '0 18px 40px rgba(0,0,0,0.45)' }}>
      <div style={{ height: 52, background: '#23262f', display: 'flex', alignItems: 'center', gap: 10, paddingLeft: 20 }}>
        {['#ff5f57', '#febc2e', '#28c840'].map((c) => <div key={c} style={{ width: 18, height: 18, borderRadius: 9, background: c }} />)}
        <div style={{ marginLeft: 14, fontFamily: SANS, fontWeight: 700, fontSize: 28, color: '#c9ccd6' }}>{title}</div>
      </div>
      <div style={{ padding: '18px 26px', fontFamily: MONO, fontSize: 38, lineHeight: 1.45, whiteSpace: 'pre' }}>
        {lines.map((l, i) => {
          if (!on(l.at)) return null;
          const n = Math.floor(interpolate(frame, [wf(l.at), wf(l.at) + 14], [0, l.text.length], clamp));
          return <div key={i} style={{ color: l.color ?? '#e8eaf0' }}>{l.text.slice(0, n)}</div>;
        })}
        <span style={{ color: '#4fffb0', opacity: Math.floor(frame / 8) % 2 ? 1 : 0.15 }}>▌</span>
      </div>
    </div>
  );
};
const Folder: React.FC<{ x: number; y: number; at: number; files?: string[] }> = ({ x, y, at, files = ['index.html', 'style.css', 'app.js'] }) => (
  <Pop at={at} x={x} y={y}>
    <div style={{ textAlign: 'center' }}>
      <Emo e="📁" size={170} />
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, color: '#fff', marginBottom: 8 }}>quiz-app</div>
      {files.map((f) => <div key={f} style={{ fontFamily: MONO, fontSize: 26, color: '#141414', background: '#fff', borderRadius: 10, padding: '4px 12px', margin: 4 }}>{f}</div>)}
    </div>
  </Pop>
);
const Almaari: React.FC<{ x: number; y: number; at: number; open?: boolean }> = ({ x, y, at, open }) => (
  <Pop at={at} x={x} y={y}>
    <div style={{ textAlign: 'center' }}>
      <div style={{ width: 230, height: 260, borderRadius: 18, background: '#8a5a33', border: '8px solid #5a3a1f', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, position: 'relative' }}>
        {!open && <><div style={{ width: 96, height: 236, background: '#a0703f', borderRadius: 6 }} /><div style={{ width: 96, height: 236, background: '#a0703f', borderRadius: 6 }} /></>}
        {open && <div style={{ fontSize: 100 }}>📄</div>}
      </div>
      <Tag bg="#141414" color="#fff" size={36}>🐙 GitHub</Tag>
    </div>
  </Pop>
);
const Fly: React.FC<{ at: number; from: [number, number]; to: [number, number]; e: string; dur?: number; size?: number }> = ({ at, from, to, e, dur = 16, size = 90 }) => {
  const { frame, wf } = useLine();
  const p = interpolate(frame, [wf(at), wf(at) + dur], [0, 1], clamp);
  if (frame < wf(at) || p >= 1) return null;
  return <div style={{ position: 'absolute', left: from[0] + (to[0] - from[0]) * p - size / 2, top: from[1] + (to[1] - from[1]) * p - Math.sin(p * Math.PI) * 120 - size / 2, fontSize: size }}>{e}</div>;
};
const Arrow: React.FC<{ at: number; x0: number; x1: number; y: number; color?: string; label?: string }> = ({ at, x0, x1, y, color = '#F4C152', label }) => {
  const { frame, wf, on } = useLine();
  if (!on(at)) return null;
  const p = interpolate(frame, [wf(at), wf(at) + 12], [0, 1], clamp);
  return (
    <>
      <div style={{ position: 'absolute', left: x0, top: y - 5, width: (x1 - x0) * p, height: 10, background: `repeating-linear-gradient(90deg, ${color} 0 22px, transparent 22px 36px)` }} />
      {p >= 1 && <div style={{ position: 'absolute', left: x1 - 10, top: y - 24, width: 0, height: 0, borderTop: '24px solid transparent', borderBottom: '24px solid transparent', borderLeft: `34px solid ${color}` }} />}
      {label && p >= 1 && <div style={{ position: 'absolute', left: (x0 + x1) / 2, top: y - 80, transform: 'translateX(-50%)' }}><Tag bg={color} size={34}>{label}</Tag></div>}
    </>
  );
};
const LinkTag: React.FC<{ at: number; x: number; y: number; url: string }> = ({ at, x, y, url }) => (
  <Pop at={at} x={x} y={y}><div style={{ background: '#fff', borderRadius: 40, padding: '16px 30px', fontFamily: MONO, fontSize: 38, color: '#3f6fa8', boxShadow: '0 12px 28px rgba(0,0,0,0.25)', whiteSpace: 'nowrap' }}>🔗 {url}</div></Pop>
);
const AppScreen: React.FC<{ color?: string; title?: string }> = ({ color = '#FF9A1F', title = 'Quiz App' }) => (
  <>
    <div style={{ position: 'absolute', top: 100, left: 0, right: 0, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 48, color: '#141414' }}>{title}</div>
    <Btn y={330} color={color} />
  </>
);

// =====================================================================================================
// LESSON 8 · Ship It
const L8Mast: React.FC = () => {
  const { on } = useLine();
  return (
    <>
      <Pop at={0} x={540} y={200}><Tag bg="#F4C152" size={44}>📱 Mera phone</Tag></Pop>
      <Phone x={540} y={280} w={380} h={620}><AppScreen /></Phone>
      {[[170, 430], [910, 430], [540, 1060]].map(([x, y], i) => on(8) && (
        <Pop key={i} at={8} x={x} y={y}><div style={{ width: 160, height: 280, borderRadius: 30, background: '#1b1d24', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, color: '#fff', fontFamily: SANS, fontWeight: 800 }}>?</div></Pop>
      ))}
      <Stamp at={9} x={540} y={1180} text="SIRF EK PHONE 🔒" color="#F4C152" size={60} />
    </>
  );
};
const L8Link: React.FC = () => (
  <>
    <Pop at={0} x={540} y={420}><Emo e="🌍" size={300} /></Pop>
    <Pop at={5} x={540} y={720}><Emo e="🔗" size={170} /></Pop>
    <LinkTag at={6} x={540} y={900} url="my-app.vercel.app" />
    <Pop at={12} x={540} y={1080}><Tag bg="#F4C152" size={52}>🏠 Link = app ka address</Tag></Pop>
  </>
);
const L8Github: React.FC = () => {
  const { on } = useLine();
  return (
    <>
      <Pop at={0} x={540} y={210}><Tag bg="#141414" color="#fff" size={54}>🐙 GitHub = almaari</Tag></Pop>
      <Almaari x={540} y={620} at={2} open={on(5)} />
      {['index.html', 'style.css', 'app.js'].map((f, i) => <Fly key={f} at={5} from={[150 + i * 380, 1100]} to={[540, 600]} e="📄" dur={14 + i * 4} />)}
      <Pop at={6} x={760} y={520}><Emo e="🔒" size={130} /></Pop>
      <Pop at={6} x={540} y={1020}><Tag bg="#2BC44E" color="#fff" size={48}>Code SAFE ✓</Tag></Pop>
    </>
  );
};
const L8Vercel: React.FC = () => (
  <>
    <Pop at={2} x={180} y={600}><div style={{ textAlign: 'center' }}><Emo e="📄" size={140} /><Tag size={34}>code</Tag></div></Pop>
    <Arrow at={2} x0={290} x1={410} y={620} />
    <Pop at={0} x={540} y={600}><div style={{ width: 230, height: 230, borderRadius: 30, background: '#141414', color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 40 }}><div style={{ fontSize: 110 }}>▲</div>Vercel</div></Pop>
    <Arrow at={4} x0={670} x1={790} y={620} />
    <Pop at={4} x={900} y={600}><div style={{ textAlign: 'center' }}><Emo e="🌐" size={140} /><Tag size={34}>website</Tag></div></Pop>
    <LinkTag at={10} x={540} y={960} url="my-app.vercel.app" />
  </>
);
const L8Cities: React.FC = () => {
  const { on } = useLine();
  const cities: [string, number, number, number][] = [['Delhi', 330, 360, 6], ['Mumbai', 230, 760, 7], ['Kolkata', 800, 560, 8]];
  return (
    <>
      <LinkTag at={0} x={540} y={190} url="my-app.vercel.app" />
      <Finger at={2} x={700} y={190} />
      {cities.map(([c, x, y, at]) => (
        <Pop key={c} at={at} x={x} y={y}><div style={{ textAlign: 'center' }}>
          <div style={{ width: 150, height: 250, borderRadius: 26, background: '#1b1d24', padding: 8, boxSizing: 'border-box' }}><div style={{ width: '100%', height: '100%', borderRadius: 18, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 26 }}>Quiz App ✓</div></div>
          <Tag size={32}>📍 {c}</Tag></div></Pop>
      ))}
      <Pop at={10} x={700} y={980}><div style={{ textAlign: 'center' }}>
        <div style={{ width: 170, height: 290, borderRadius: 28, background: '#1b1d24', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80 }}>{on(12) ? '📴' : '📱'}</div>
        <Tag size={32}>Tumhara phone</Tag></div></Pop>
      <Stamp at={15} x={330} y={1150} text="App phir bhi ON ✓" color="#2BC44E" size={52} />
    </>
  );
};
const Steps: React.FC<{ steps: [string, string, number][]; y?: number; dark?: boolean }> = ({ steps, y = 560, dark }) => {
  const { on, pop } = useLine();
  const W = 1000 / steps.length;
  return (
    <>
      {steps.map(([e, t, at], i) => {
        const lit = on(at);
        return (
          <div key={t} style={{ position: 'absolute', left: 40 + i * W, top: y, width: W - 20, height: 300, borderRadius: 28, background: lit ? '#FFFFFF' : dark ? 'rgba(20,20,20,0.08)' : 'rgba(255,255,255,0.1)',
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, transform: `scale(${lit ? 0.9 + 0.1 * pop(at) : 0.9})`, boxShadow: lit ? '0 14px 30px rgba(0,0,0,0.2)' : 'none' }}>
            <div style={{ fontSize: 100, opacity: lit ? 1 : 0.3 }}>{e}</div>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 32, textAlign: 'center', color: lit ? '#141414' : 'rgba(20,20,20,0.3)' }}>{t}</div>
          </div>
        );
      })}
    </>
  );
};
const L8Flow: React.FC = () => <Steps dark steps={[['✍️', 'Likho', 0], ['📦', 'GitHub save', 1], ['▲', 'Vercel build', 5], ['🔗', 'Link share', 8]]} />;
const L8V2: React.FC = () => {
  const { on } = useLine();
  return (
    <>
      <LinkTag at={0} x={540} y={190} url="my-app.vercel.app" />
      <Pop at={2} x={540} y={300}><Tag bg="#2BC44E" color="#fff" size={40}>Same link ✓</Tag></Pop>
      <Phone x={330} y={400} w={360} h={620}><AppScreen color={on(1) ? '#8a4fff' : '#FF9A1F'} /></Phone>
      <Pop at={6} x={330} y={1100}><Tag bg="#141414" color="#F4C152" size={48}>v1 → v2</Tag></Pop>
      <Pop at={10} x={800} y={700}>
        <div style={{ width: 300, height: 540, borderRadius: 40, background: '#1b1d24', padding: 12, boxSizing: 'border-box' }}>
          <div style={{ width: '100%', height: '100%', borderRadius: 30, background: 'linear-gradient(#5a2fc9,#c0306e)', display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12, padding: 18, boxSizing: 'border-box', alignContent: 'start' }}>
            {['📷', '🎵', '💬', '🗺️', '⏰'].map((e) => <div key={e} style={{ fontSize: 52, textAlign: 'center' }}>{e}</div>)}
            <div style={{ width: 70, height: 70, borderRadius: 18, background: '#F4C152', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 26 }}>Quiz</div>
          </div>
        </div>
      </Pop>
    </>
  );
};
const L8Cta: React.FC = () => {
  const { wf } = useLine();
  return (
    <>
      <div style={{ position: 'absolute', top: -40 }}><MapStrip today={9} doneAt={wf(7)} nextAt={wf(13)} /></div>
      <Pop at={4} x={540} y={520}><Emo e="🌍" size={220} /></Pop>
      <Stamp at={7} x={540} y={760} text="TUMHARI BAARI!" color="#FFFFFF" size={84} />
      <Pop at={13} x={808} y={330}><Emo e="🤖" size={100} /></Pop>
      <Pop at={13} x={540} y={1040}><Tag bg="#141414" color="#F4C152" size={50}>Agli baar: PRO TOOLS 🤖</Tag></Pop>
    </>
  );
};
export const L8_MG_A = ['8_01', '8_02', '8_03', '8_04', '8_05'];
export const L8_MG_B = ['8_06', '8_07', '8_08'];
export const W2L8_MGA_FRAMES = chainFrames(L8_MG_A);
export const W2L8_MGB_FRAMES = chainFrames(L8_MG_B);
const L8R: Record<string, (k: string) => React.ReactNode> = {
  '8_01': (k) => <Line k={k} bg="#7a3fd1" split={5}><L8Mast /></Line>,
  '8_02': (k) => <Line k={k} bg="#14185a" split={7}><L8Link /></Line>,
  '8_03': (k) => <Line k={k} bg="#f6efdc" dark split={4}><L8Github /></Line>,
  '8_04': (k) => <Line k={k} bg="#1f7a4a" split={8}><L8Vercel /></Line>,
  '8_05': (k) => <Line k={k} bg="#5a2fc9" split={10}><L8Cities /></Line>,
  '8_06': (k) => <Line k={k} bg="#f2b632" dark split={5}><L8Flow /></Line>,
  '8_07': (k) => <Line k={k} bg="#c0306e" split={7}><L8V2 /></Line>,
  '8_08': (k) => <Line k={k} bg="#d2352b" split={9}><L8Cta /></Line>,
};
export const W2L8MGA: React.FC = () => <Chain keys={L8_MG_A} render={(k) => L8R[k](k)} />;
export const W2L8MGB: React.FC = () => <Chain keys={L8_MG_B} render={(k) => L8R[k](k)} />;

// =====================================================================================================
// LESSON 9 · Meet the Real Tools (beginner rewrite)
const L9Team: React.FC = () => {
  const { on, pop } = useLine();
  const card = (at: number, e: string, t: string, sub: string, x: number) => (
    <div style={{ position: 'absolute', left: x, top: 420, width: 380, height: 480, borderRadius: 34, background: on(at) ? '#fff' : 'rgba(255,255,255,0.1)', border: on(at) ? 'none' : '6px dashed rgba(255,255,255,0.5)',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, transform: `scale(${on(at) ? 0.85 + 0.15 * pop(at) : 0.9})`, opacity: on(5) ? 1 : 0 }}>
      {on(at) ? <><div style={{ fontSize: 150 }}>{e}</div><div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 54 }}>{t}</div><div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 32, color: '#666' }}>{sub}</div></> : <div style={{ fontSize: 140, color: 'rgba(255,255,255,0.6)', fontFamily: SANS, fontWeight: 800 }}>?</div>}
    </div>
  );
  return (
    <>
      <Pop at={2} x={540} y={260}><Tag bg="#F4C152" size={60}>AI TEAM ⚡</Tag></Pop>
      {card(8, '💬', 'TALKER', 'baatein karta hai', 70)}
      {card(12, '🤖', 'BUILDER', 'kaam karta hai', 630)}
    </>
  );
};
const L9Chat: React.FC = () => {
  const { on } = useLine();
  return (
    <>
      <div style={{ position: 'absolute', left: 90, top: 300, width: 900, height: 760, borderRadius: 34, background: '#fff', boxShadow: '0 18px 40px rgba(0,0,0,0.3)' }}>
        <div style={{ height: 90, borderBottom: '3px solid #eee', display: 'flex', alignItems: 'center', paddingLeft: 34, fontFamily: SANS, fontWeight: 800, fontSize: 40 }}>💬 Chat AI</div>
        {on(6) && <div style={{ position: 'absolute', right: 30, top: 140, background: '#5a2fc9', color: '#fff', borderRadius: 30, padding: '20px 30px', fontFamily: SANS, fontWeight: 700, fontSize: 42 }}>HTML kya hai? 🤔</div>}
        {on(9) && <div style={{ position: 'absolute', left: 30, top: 290, width: 640, background: '#EEF0F4', borderRadius: 30, padding: '22px 30px', fontFamily: SANS, fontWeight: 700, fontSize: 40, lineHeight: 1.3 }}>HTML app ki haddi hai 🦴: screen pe kya dikhega, woh batata hai!</div>}
      </div>
      {['ChatGPT', 'Gemini', 'Claude'].map((t, i) => <Pop key={t} at={3 + i} x={230 + i * 310} y={200}><Tag size={44}>{t}</Tag></Pop>)}
      <Pop at={9} x={540} y={1150}><Tag bg="#F4C152" size={46}>Samjhata hai, code nahi likhta</Tag></Pop>
    </>
  );
};
const L9Agent: React.FC = () => {
  const { on, frame, wf } = useLine();
  const files = ['📄 index.html', '🎨 style.css', '⚡ app.js'];
  return (
    <>
      {['Claude Code', 'Cursor'].map((t, i) => <Pop key={t} at={4 + i * 2} x={330 + i * 420} y={180}><Tag size={44}>{t}</Tag></Pop>)}
      <Pop at={8} x={540} y={400}><div style={{ width: 880, background: '#5a2fc9', color: '#fff', borderRadius: 30, padding: '24px 32px', fontFamily: SANS, fontWeight: 700, fontSize: 40, lineHeight: 1.3 }}>✍️ Prompt: “Ek quiz app banao, orange Start button ke saath”</div></Pop>
      <Pop at={11} x={540} y={600}><Emo e="🤖" size={130} /></Pop>
      {files.map((f, i) => on(13) && frame >= wf(13) + i * 6 && (
        <div key={f} style={{ position: 'absolute', left: 170, top: 720 + i * 110, width: 740, height: 90, borderRadius: 20, background: '#fff', display: 'flex', alignItems: 'center', paddingLeft: 30, fontFamily: MONO, fontSize: 40, color: '#141414' }}>{f} <span style={{ marginLeft: 'auto', marginRight: 30, color: '#2BC44E', fontFamily: SANS, fontWeight: 800 }}>likh diya ✓</span></div>
      ))}
    </>
  );
};
const L9Approve: React.FC = () => {
  const { on } = useLine();
  return (
    <>
      <Pop at={4} x={330} y={240}><Emo e="🤖" size={130} /></Pop>
      <Pop at={7} x={540} y={560}>
        <div style={{ width: 880, background: '#fff', borderRadius: 30, padding: '30px 36px', boxShadow: '0 18px 40px rgba(0,0,0,0.25)' }}>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 46, color: '#141414' }}>🤖 Agent: “📄 index.html banaun?”</div>
          <div style={{ display: 'flex', gap: 30, marginTop: 30 }}>
            <div style={{ flex: 1, height: 100, borderRadius: 22, background: on(13) ? '#2BC44E' : '#d9f5df', color: on(13) ? '#fff' : '#1a5a2a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 46 }}>✅ Approve</div>
            <div style={{ flex: 1, height: 100, borderRadius: 22, background: '#fde2e2', color: '#a02020', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 46 }}>❌ No</div>
          </div>
        </div>
      </Pop>
      <Pop at={11} x={800} y={250}><Tag bg="#141414" color="#fff" size={46}>👀 pehle padho</Tag></Pop>
      <Finger at={13} x={320} y={700} />
      <Pop at={14} x={540} y={980}><div style={{ textAlign: 'center' }}><Emo e="👑" size={110} /><Emo e="🧒" size={160} /></div></Pop>
      <Stamp at={15} x={540} y={1180} text="BOSS = TUM" color="#D2352B" size={64} />
    </>
  );
};
const L9Terminal: React.FC = () => {
  const { on } = useLine();
  return (
  <>
    <Folder x={250} y={420} at={0} />
    <Arrow at={5} x0={400} x1={660} y={420} label="bhejna hai" />
    <Almaari x={830} y={420} at={5} />
    {on(11) && <Terminal x={540} y={700} h={300} lines={[{ at: 19, text: 'C:\\quiz-app> _', color: '#4fffb0' }]} />}
    <Pop at={15} x={540} y={1110}><Tag bg="#F4C152" size={40}>⬛ Terminal = cmd = command likhne ka dabba</Tag></Pop>
  </>
  );
};
const L9Connect: React.FC = () => {
  const { frame, wf, on } = useLine();
  const p = interpolate(frame, [wf(5), wf(7)], [0, 1], clamp);
  return (
    <>
      <Folder x={230} y={420} at={0} files={[]} />
      <Almaari x={850} y={420} at={5} />
      {on(5) && <div style={{ position: 'absolute', left: 340, top: 410, width: 380 * p, height: 14, background: 'repeating-linear-gradient(90deg,#F4C152 0 30px,#fff 30px 40px)', borderRadius: 7 }} />}
      <Pop at={7} x={540} y={380}><Emo e="🔗" size={110} /></Pop>
      <Terminal x={540} y={760} h={250} lines={[{ at: 3, text: '> git remote add origin', color: '#e8eaf0' }, { at: 4, text: '  github.com/tum/quiz-app', color: '#9fe7ff' }]} />
      <Pop at={8} x={540} y={1100}><Tag bg="#141414" color="#fff" size={42}>Sirf ek baar ka kaam 🙌</Tag></Pop>
      <Stamp at={14} x={790} y={640} text="JUD GAYA ✓" color="#2BC44E" size={56} />
    </>
  );
};
const L9Push: React.FC = () => {
  const { on } = useLine();
  return (
    <>
      <Terminal x={540} y={180} h={220} lines={[{ at: 1, text: '> git push', color: '#F4C152' }, { at: 4, text: '  ✓ code bhej diya', color: '#4fffb0' }]} />
      <Folder x={200} y={640} at={2} files={[]} />
      {[0, 1, 2].map((i) => <Fly key={i} at={5} from={[220, 640]} to={[540, 620]} e="📄" dur={14 + i * 5} />)}
      <Almaari x={540} y={640} at={5} open={on(8)} />
      <Arrow at={11} x0={680} x1={780} y={640} />
      <Pop at={11} x={900} y={620}><div style={{ width: 200, height: 200, borderRadius: 30, background: '#141414', color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 34 }}><div style={{ fontSize: 90 }}>▲</div>Vercel</div></Pop>
      <LinkTag at={14} x={540} y={1040} url="quiz-app.vercel.app" />
    </>
  );
};
const L9Loop: React.FC = () => {
  const { on, frame, wf } = useLine();
  const nodes: [string, string, number, number, number][] = [['💬', 'Agent ko bolo', 4, 540, 330], ['👀', 'Check karo', 7, 880, 660], ['✅', 'Approve', 9, 540, 990], ['⬆️', 'git push', 12, 200, 660]];
  const spin = on(15) ? (frame - wf(15)) * 3 : 0;
  return (
    <>
      <div style={{ position: 'absolute', left: 240, top: 360, width: 600, height: 600, borderRadius: '50%', border: `10px dashed ${on(15) ? '#5a2fc9' : 'rgba(20,20,20,0.15)'}`, transform: `rotate(${spin}deg)` }} />
      {nodes.map(([e, t, at, x, y]) => (
        <Pop key={t} at={at} x={x} y={y}><div style={{ width: 260, padding: '18px 0', borderRadius: 30, background: '#fff', textAlign: 'center', boxShadow: '0 14px 30px rgba(0,0,0,0.2)' }}><div style={{ fontSize: 90 }}>{e}</div><div style={{ fontFamily: on(at) && t === 'git push' ? MONO : SANS, fontWeight: 800, fontSize: 36 }}>{t}</div></div></Pop>
      ))}
      <Pop at={15} x={540} y={660}><Tag bg="#5a2fc9" color="#fff" size={48}>🔁 Yahi chakkar!</Tag></Pop>
      <Pop at={0} x={540} y={170}><Tag bg="#141414" color="#F4C152" size={44}>✨ Improve karna hai?</Tag></Pop>
    </>
  );
};
const L9Key: React.FC = () => {
  const { frame, wf, on } = useLine();
  const p = interpolate(frame, [wf(9), wf(11)], [0, 1], clamp);
  return (
    <>
      <Pop at={1} x={540} y={220}><Tag bg="#F4C152" size={52}>🔑 API KEY = secret password 🤫</Tag></Pop>
      <Code at={1} x={330} y={420} w={560} size={36} text={'// app.js\nconst KEY =\n  "sk-SECRET"'} />
      {on(9) && <div style={{ position: 'absolute', left: 330 + 420 * p, top: 520 - Math.sin(p * Math.PI) * 120, fontSize: 90 }}>🔑</div>}
      <Pop at={9} x={840} y={560}><div style={{ textAlign: 'center' }}><div style={{ width: 240, height: 220, borderRadius: 26, background: '#2a2a32', border: '8px solid #F4C152', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100 }}>🔒</div><Tag bg="#141414" color="#fff" size={40}>.env</Tag></div></Pop>
      <Pop at={10} x={840} y={860}><Tag size={34}>taale wala dabba</Tag></Pop>
      <Stamp at={15} x={330} y={760} text="Code mein ❌" color="#D2352B" size={56} />
    </>
  );
};
const L9Cta: React.FC = () => {
  const { wf } = useLine();
  return (
    <>
      <div style={{ position: 'absolute', top: -40 }}><MapStrip today={10} doneAt={wf(7)} nextAt={wf(11)} /></div>
      <Pop at={5} x={540} y={540}><div style={{ textAlign: 'center' }}><Emo e="👑" size={140} /><Emo e="🤖" size={170} /></div></Pop>
      <Stamp at={7} x={540} y={860} text="TUMHARI BAARI!" color="#FFFFFF" size={84} />
      <Pop at={11} x={900} y={330}><Emo e="🏆" size={100} /></Pop>
      <Pop at={11} x={540} y={1060}><Tag bg="#141414" color="#F4C152" size={50}>Agli baar: BOSS LEVEL 🏆</Tag></Pop>
    </>
  );
};
export const L9_MG_A = ['9_01', '9_02', '9_03', '9_04'];
export const L9_MG_B = ['9_05', '9_06', '9_07', '9_08', '9_09', '9_10'];
export const W2L9_MGA_FRAMES = chainFrames(L9_MG_A);
export const W2L9_MGB_FRAMES = chainFrames(L9_MG_B);
const L9R: Record<string, (k: string) => React.ReactNode> = {
  '9_01': (k) => <Line k={k} bg="#14185a" split={7}><L9Team /></Line>,
  '9_02': (k) => <Line k={k} bg="#5a2fc9" split={6}><L9Chat /></Line>,
  '9_03': (k) => <Line k={k} bg="#232327" split={7}><L9Agent /></Line>,
  '9_04': (k) => <Line k={k} bg="#f2b632" dark split={10}><L9Approve /></Line>,
  '9_05': (k) => <Line k={k} bg="#14185a" split={9}><L9Terminal /></Line>,
  '9_06': (k) => <Line k={k} bg="#1f7a4a" split={8}><L9Connect /></Line>,
  '9_07': (k) => <Line k={k} bg="#c0306e" split={10}><L9Push /></Line>,
  '9_08': (k) => <Line k={k} bg="#f6efdc" dark split={10}><L9Loop /></Line>,
  '9_09': (k) => <Line k={k} bg="#3a1f4a" split={8}><L9Key /></Line>,
  '9_10': (k) => <Line k={k} bg="#d2352b" split={9}><L9Cta /></Line>,
};
export const W2L9MGA: React.FC = () => <Chain keys={L9_MG_A} render={(k) => L9R[k](k)} />;
export const W2L9MGB: React.FC = () => <Chain keys={L9_MG_B} render={(k) => L9R[k](k)} />;

// =====================================================================================================
// LESSON 10 · BOSS: Chikoo's Home
const ChikooPhone: React.FC<{ dance?: number; pets?: number }> = ({ dance = 0, pets }) => (
  <>
    <div style={{ position: 'absolute', top: 40, left: 0, right: 0, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 38, color: '#141414' }}>Chikoo's Home 🏠</div>
    <Img src={staticFile('w2web/wave.png')} style={{ position: 'absolute', left: 80, top: 120, width: 190, transform: `rotate(${Math.sin(dance * 0.9) * 18}deg) translateY(${-Math.abs(Math.sin(dance * 0.9)) * 20}px)` }} />
    <div style={{ position: 'absolute', left: 20, right: 20, top: 420, display: 'flex', gap: 14 }}>
      <div style={{ flex: 1, height: 74, borderRadius: 18, background: '#FF9A1F', fontFamily: SANS, fontWeight: 800, fontSize: 30, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>💃 Dance</div>
      <div style={{ flex: 1, height: 74, borderRadius: 18, background: '#FF9A1F', fontFamily: SANS, fontWeight: 800, fontSize: 30, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>🥰 Pet</div>
    </div>
    {pets !== undefined && <div style={{ position: 'absolute', left: 0, right: 0, top: 520, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 40 }}>🥰 Pets: {pets}</div>}
  </>
);
const L10Boss: React.FC = () => {
  const { frame, wf, on } = useLine();
  const tiles: [string, string, number][] = [['📋', '1. Plan', 2], ['🔨', '2. Build', 3], ['🔧', '3. Fix', 4], ['🚀', '4. Ship', 5]];
  const shake = [2, 3, 4, 5].some((i) => frame >= wf(i) && frame < wf(i) + 6) ? Math.sin(frame * 3) * 10 : 0;
  return (
    <div style={{ position: 'absolute', inset: 0, transform: `translate(${shake}px, ${shake * 0.6}px)` }}>
      <Pop at={0} x={540} y={240}><Tag bg="#F4C152" size={72}>👑 BOSS LEVEL</Tag></Pop>
      {tiles.map(([e, t, at], i) => on(at) && (
        <Pop key={t} at={at} x={300 + (i % 2) * 480} y={560 + Math.floor(i / 2) * 400} from={1.6}><div style={{ width: 400, height: 340, borderRadius: 34, background: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10 }}><div style={{ fontSize: 140 }}>{e}</div><div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 56 }}>{t}</div></div></Pop>
      ))}
    </div>
  );
};
const L10Plan: React.FC = () => {
  const { on } = useLine();
  const rows: [string, string, number][] = [['Kiske liye?', 'Chikoo ke liye 🦦', 2], ['Kya hoga?', 'Naam, photo, Dance + Pet button', 5], ['Kaisa dikhega?', 'Blue + orange, bade buttons', 8]];
  return (
    <>
      <Pop at={0} x={540} y={220}><Tag bg="#141414" color="#fff" size={54}>📋 PLAN</Tag></Pop>
      {rows.map(([q, a, at], i) => (
        <div key={q} style={{ position: 'absolute', left: 90, top: 340 + i * 250, width: 900, height: 210, borderRadius: 30, background: '#fff', padding: '26px 34px', boxSizing: 'border-box', boxShadow: '0 12px 28px rgba(0,0,0,0.12)', opacity: on(at) ? 1 : 0.45 }}>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 48 }}>{on(at) ? '✅' : '⬜'} {q}</div>
          {on(at) && <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40, color: '#5a2fc9', marginTop: 12 }}>{a}</div>}
        </div>
      ))}
    </>
  );
};
const L10Build: React.FC = () => {
  const { frame, wf, on } = useLine();
  return (
    <>
      {['HTML', 'CSS', 'JS'].map((t, i) => <Pop key={t} at={1 + i} x={250 + i * 290} y={200}><Tag bg="#fff" size={48}>{t} ✓</Tag></Pop>)}
      <Phone x={540} y={330} w={400} h={680}><ChikooPhone dance={on(6) ? frame - wf(6) : 0} /></Phone>
      <Finger at={6} x={440} y={760} />
      <Pop at={8} x={860} y={560}><Emo e="💃" size={140} /></Pop>
    </>
  );
};
const L10Fix: React.FC = () => (
  <>
    <Phone x={300} y={260} w={380} h={680}><ChikooPhone pets={0} /></Phone>
    <Finger at={1} x={380} y={700} />
    <Pop at={5} x={480} y={330}><Emo e="💤" size={110} /></Pop>
    <Code at={6} x={760} y={1020} w={560} size={40} text="petBtn.onclick = pett" fixed="petBtn.onclick = pet" fixAt={10} />
    <Pop at={6} x={900} y={880}><Emo e="🔍" size={110} /></Pop>
    <Stamp at={10} x={800} y={600} text="− t ✓" color="#2BC44E" size={70} />
  </>
);
const L10Test: React.FC = () => {
  const { frame, wf, on } = useLine();
  const pets = on(3) ? Math.min(3, 1 + Math.floor((frame - wf(3)) / 8)) : 0;
  return (
    <>
      <Phone x={540} y={260} w={400} h={680}><ChikooPhone pets={pets} /></Phone>
      <Finger at={1} x={640} y={700} />
      {on(3) && [0, 1, 2].map((i) => <div key={i} style={{ position: 'absolute', left: 300 + i * 220, top: 1000 - ((frame - wf(3) - i * 5) * 8), fontSize: 90, opacity: interpolate(frame - wf(3) - i * 5, [0, 30], [1, 0], clamp) }}>💖</div>)}
      <Stamp at={4} x={540} y={1100} text="TESTED ✓" color="#2BC44E" size={72} />
    </>
  );
};
const L10Ship: React.FC = () => (
  <>
    <LinkTag at={1} x={540} y={300} url="chikoo-home.vercel.app" />
    <Pop at={4} x={540} y={720}><div style={{ position: 'relative' }}><Emo e="🌍" size={360} /><div style={{ position: 'absolute', left: 120, top: -40, fontSize: 150 }}>🏠</div></div></Pop>
    {[[230, 560, 8], [850, 620, 9], [300, 960, 10], [800, 980, 11]].map(([x, y, at], i) => <Pop key={i} at={at} x={x} y={y}><Emo e="📍" size={90} /></Pop>)}
  </>
);
const L10Safe: React.FC = () => {
  const no: [string, number][] = [['📞 Phone', 5], ['📧 Email', 7], ['🏠 Address', 10], ['🏫 School', 11]];
  return (
    <>
      <Pop at={0} x={300} y={420}><Tag bg="#fff" size={48}>✅ Naam</Tag></Pop>
      <Pop at={2} x={300} y={560}><Tag bg="#fff" size={48}>✅ Sapna</Tag></Pop>
      {no.map(([t, at], i) => <Pop key={t} at={at} x={780} y={400 + i * 140} from={1.8}><Tag bg="#fde2e2" color="#a02020" size={44}>❌ {t}</Tag></Pop>)}
      <Stamp at={13} x={540} y={1100} text="SAFE BUILDER 🛡️" color="#D2352B" size={66} />
    </>
  );
};
export const L10_MG = ['10_01', '10_02', '10_03', '10_04', '10_05', '10_06', '10_07'];
export const W2L10_MG_FRAMES = chainFrames(L10_MG);
const L10R: Record<string, (k: string) => React.ReactNode> = {
  '10_01': (k) => <Line k={k} bg="#d2352b"><L10Boss /></Line>,
  '10_02': (k) => <Line k={k} bg="#f6efdc" dark split={4}><L10Plan /></Line>,
  '10_03': (k) => <Line k={k} bg="#5a2fc9" split={4}><L10Build /></Line>,
  '10_04': (k) => <Line k={k} bg="#232327" split={6}><L10Fix /></Line>,
  '10_05': (k) => <Line k={k} bg="#232327"><L10Test /></Line>,
  '10_06': (k) => <Line k={k} bg="#1f7a4a" split={3}><L10Ship /></Line>,
  '10_07': (k) => <Line k={k} bg="#f2b632" dark split={7}><L10Safe /></Line>,
};
export const W2L10MG: React.FC = () => <Chain keys={L10_MG} render={(k) => L10R[k](k)} />;

// =====================================================================================================
// openers
const ow = (k: string, acc: number[]) => wordsOf(k).map((w, i) => ({ w: w.w, t: w.t, accent: acc.includes(i) }));
const big = (e: string) => <div style={{ fontSize: 130 }}>{e}</div>;
const lbl = (t: string, c: string) => <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, color: c, letterSpacing: 1, textAlign: 'center' }}>{t}</div>;
const ACC = (s: string) => <span style={{ fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, color: '#F4C152', fontSize: 92 }}>{s}</span>;
const openFrames = (k: string) => { const w = wordsOf(k); return Math.round((w[w.length - 1].t + 0.9 - leadOfLine(k)) * FPS); };
export const W2L8_OPEN_FRAMES = openFrames('8_00');
export const W2L8Opener: React.FC = () => {
  const w = ow('8_00', [4, 9]);
  return <Opener wav="l810/8_00.wav" lead={leadOfLine('8_00')} today={8} doneT={w[4].t} nextT={w[9].t} aajT={w[6].t}
    pages={[w.slice(0, 6), w.slice(6)]} title={<>SHIP {ACC('it!')} 🚀</>}
    last={<>{big('🐞')}{lbl('BUGS FIX', '#F4C152')}</>} next={<>{big('🌍')}{lbl('INTERNET PE', '#D2352B')}</>} />;
};
export const W2L9_OPEN_FRAMES = openFrames('9_00');
export const W2L9Opener: React.FC = () => {
  const w = ow('9_00', [3, 9]);
  return <Opener wav="l810/9_00.wav" lead={leadOfLine('9_00')} today={9} doneT={w[3].t} nextT={w[9].t} aajT={w[6].t}
    pages={[w.slice(0, 6), w.slice(6)]} title={<>REAL {ACC('tools')} 🤖</>}
    last={<>{big('🌍')}{lbl('APP LIVE', '#F4C152')}</>} next={<>{big('🤖')}{lbl('PRO TOOLS', '#D2352B')}</>} />;
};
export const W2L10_OPEN_FRAMES = openFrames('10_00');
export const W2L10Opener: React.FC = () => {
  const w = ow('10_00', [5, 11]);
  return <Opener wav="l810/10_00.wav" lead={leadOfLine('10_00')} today={10} doneT={w[5].t} nextT={w[11].t} aajT={w[7].t}
    pages={[w.slice(0, 7), w.slice(7)]} title={<>BOSS: {ACC("Chikoo's home")} 🏠</>}
    last={<>{big('👑')}{lbl('AGENT KE BOSS', '#F4C152')}</>} next={<>{big('🏆')}{lbl('BOSS FIGHT', '#D2352B')}</>} />;
};

// ---- L10 ending: what you built (Chikoo's face = the app) → next unit (Chikoo's brain) → then a real robot
const NextUp: React.FC = () => {
  const { on, frame, wf, pop } = useLine();
  const step = (at: number, x: number, y: number, body: React.ReactNode, label: string, sub: string, color: string, done?: boolean) => (
    <div style={{ position: 'absolute', left: x - 170, top: y, width: 340, textAlign: 'center', opacity: on(at) ? 1 : 0, transform: `scale(${on(at) ? 0.7 + 0.3 * pop(at) : 0.7})` }}>
      <div style={{ width: 300, height: 300, margin: '0 auto', borderRadius: 40, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', boxShadow: '0 16px 36px rgba(0,0,0,0.3)' }}>
        {body}
        {done && <div style={{ position: 'absolute', right: -18, top: -18, width: 80, height: 80, borderRadius: 40, background: '#2BC44E', color: '#fff', fontSize: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 800 }}>✓</div>}
      </div>
      <div style={{ marginTop: 18, fontFamily: SANS, fontWeight: 800, fontSize: 44, color, whiteSpace: 'nowrap' }}>{label}</div>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 32, color: 'rgba(255,255,255,0.85)' }}>{sub}</div>
    </div>
  );
  const glow = on(21) ? 0.5 + 0.5 * Math.sin((frame - wf(21)) * 0.25) : 0;
  return (
    <>
      <Pop at={0} x={540} y={130}><Tag bg="#F4C152" size={50}>🗺️ Chikoo banane ka safar</Tag></Pop>
      {step(3, 270, 260, <><div style={{ width: 150, height: 250, borderRadius: 26, background: '#1b1d24', padding: 8, boxSizing: 'border-box' }}><div style={{ width: '100%', height: '100%', borderRadius: 18, background: '#eaf3ff', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Img src={staticFile('w2web/wave.png')} style={{ width: 120 }} /></div></div></>, 'Chehra = App', 'Unit 1 · ho gaya!', '#F4C152', on(7))}
      {step(14, 810, 260, <div style={{ fontSize: 190 }}>🧠</div>, 'Dimaag = LLM', 'Agli unit ➜', '#7fe4ff')}
      <Arrow at={12} x0={450} x1={630} y={410} />
      {step(20, 540, 860, <div style={{ fontSize: 200, filter: `drop-shadow(0 0 ${30 * glow}px #F4C152)` }}>🤖</div>, 'Asli ROBOT!', 'jaldi aa raha hai...', '#FF9A1F')}
      {on(20) && <div style={{ position: 'absolute', left: 780, top: 690, width: 10, height: 150, background: 'repeating-linear-gradient(180deg,#F4C152 0 22px,transparent 22px 36px)', transform: 'rotate(35deg)', transformOrigin: 'top' }} />}
    </>
  );
};
export const L10_END = ['10_15'];
export const W2L10_END_FRAMES = chainFrames(L10_END);
export const W2L10End: React.FC = () => <Chain keys={L10_END} render={(k) => <Line k={k} bg="#14185a" split={9}><NextUp /></Line>} />;
