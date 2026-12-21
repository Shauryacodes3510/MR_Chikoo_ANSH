import React from 'react';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { Chikoo3D, Shaurya3D } from './Characters';
import { GarageBoard, chalk } from './Garage';
import { Rooftop, RooftopLights, R_BOARD, R_SEAT, R_TANK_TOP } from './Rooftop';
import { GamingLights, GamingRoom, GR_DESK_TOP, GR_SEAT, Monitor, popup } from './GamingRoom';
import { Riverside, RiverLights, RV_JETTY_TOP, RV_SEAT, Signboard, paintText } from './Riverside';
import SK from './l810_skits.json';

// World 4 · Lessons 8, 9, 10: 3D skits in the NEW rooms (rooftop / gaming room / riverside), on the ORIGINAL voice
// (Gemini voice quota was used up on 20 Dec 2026, so changed 3D lines keep their old audio; boards carry the script's fixes).
// Camera: always far, locked-off shots with a slow linear zoom alternating in/out. Chikoo's pointer never below 0.7.
const FPS = 30;
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
type V3 = [number, number, number];
type Line = { who: 'chikoo' | 'shaurya'; f: number; e: number; text: string };
type Shot = { from: number; pos: V3; target: V3; zoom: 1 | -1 };
const RATE = 0.015, BASE_FOV = 50;
type SkitData = { frames: number; lines: Line[]; mouth: number[] };
const SKD = SK as unknown as Record<string, SkitData>;
const ENV: Record<string, number[]> = Object.fromEntries(Object.entries(SKD).map(([k, v]) => [k, v.mouth]));

const CameraRig: React.FC<{ shots: Shot[]; total: number }> = ({ shots, total }) => {
  const frame = useCurrentFrame();
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  let idx = 0;
  shots.forEach((s, i) => { if (frame >= s.from) idx = i; });
  const shot = shots[idx];
  const end = idx === shots.length - 1 ? total : shots[idx + 1].from;
  const t = (frame - shot.from) / FPS, D = (end - shot.from) / FPS;
  const z = shot.zoom > 0 ? 1 + RATE * t : 1 + RATE * (D - t);
  camera.fov = (2 * Math.atan(Math.tan((BASE_FOV * Math.PI) / 360) / z) * 180) / Math.PI;
  camera.updateProjectionMatrix();
  camera.position.set(...shot.pos);
  camera.lookAt(...shot.target);
  return null;
};
const mouthOf = (env: number[], lines: Line[]) => (who: string, frame: number) => {
  const l = lines.find((x) => frame >= x.f - 2 && frame < x.e);
  if (!l || l.who !== who) return 0;
  return Math.min(1, Math.max(env[frame] ?? 0, (env[frame - 1] ?? 0) * 0.6) * 1.1);
};
const Caption: React.FC<{ lines: Line[] }> = ({ lines }) => {
  const frame = useCurrentFrame();
  let cap = -1;
  lines.forEach((l, i) => { if (frame >= l.f - 3 && frame < l.e + 6) cap = i; });
  if (cap < 0) return null;
  const l = lines[cap];
  const s = interpolate(frame - (l.f - 3), [0, 5], [0.85, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
  return (
    <div style={{ position: 'absolute', top: 1480, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
      <div style={{ transform: `scale(${s})`, background: 'rgba(22,28,40,0.9)', color: 'white', fontFamily: 'Arial, sans-serif', fontWeight: 800,
        fontSize: 56, lineHeight: 1.25, padding: '20px 34px', borderRadius: 20, maxWidth: 880, textAlign: 'center',
        borderBottom: `8px solid ${l.who === 'chikoo' ? '#e8332c' : '#3f6fa8'}` }}>{l.text}</div>
    </div>
  );
};
const Flash: React.FC<{ total: number; inF?: boolean; outF?: boolean }> = ({ total, inF = true, outF = true }) => {
  const frame = useCurrentFrame();
  const v = Math.max(inF ? interpolate(frame, [0, 5], [1, 0], clamp) : 0, outF ? interpolate(frame, [total - 5, total - 1], [0, 1], clamp) : 0);
  return v > 0 ? <AbsoluteFill style={{ background: `rgba(255,255,255,${v})` }} /> : null;
};
const blinkAt = (frame: number, at: number[]) => (at.some((b) => frame >= b && frame < b + 4) ? 1 : 0);
const strikeLine = (g: CanvasRenderingContext2D, x0: number, x1: number, y: number, p: number, color = '#ff6a6a') => {
  g.strokeStyle = color; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + (x1 - x0) * p, y - 4); g.stroke();
};
const Confetti: React.FC<{ from: number; count?: number }> = ({ from, count = 60 }) => {
  const frame = useCurrentFrame();
  const t = frame - from;
  if (t < 0 || t > 110) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {Array.from({ length: count }).map((_, i) => {
        const x = (i * 157) % 1080, sp = 9 + (i % 5) * 3;
        return <div key={i} style={{ position: 'absolute', left: x + Math.sin(t * 0.1 + i) * 30, top: -40 + t * sp - (i % 7) * 60, width: 18, height: 30, background: ['#F4C152', '#ff7ad9', '#7fe4ff', '#2BC44E', '#e8332c'][i % 5], transform: `rotate(${t * 8 + i * 40}deg)`, opacity: interpolate(t, [80, 110], [1, 0], clamp) }} />;
      })}
    </AbsoluteFill>
  );
};

// =====================================================================================================
// Lesson 8 · humour break on the ROOFTOP (orig 8.mp4 21.23-41.9)
export const L8_MID_FRAMES = SKD['8_mid'].frames;
const L8L: Line[] = SKD['8_mid'].lines;
const l8 = (i: number) => L8L[i].f;
const L8S: Shot[] = [
  { from: 0, pos: [0.2, 1.7, 4.6], target: [0.1, 1.3, -1.6], zoom: 1 },
  { from: 110, pos: [-2.2, 1.9, 3.0], target: [0.4, 1.2, -1.8], zoom: -1 },
  { from: l8(1), pos: [2.4, 1.7, 3.6], target: [0.35, 1.25, -1.8], zoom: 1 },
  { from: l8(3), pos: [0.1, 2.3, 4.2], target: [0.0, 1.35, -2.0], zoom: -1 },
  { from: l8(4), pos: [-2.0, 1.7, 3.4], target: [0.4, 1.3, -1.8], zoom: 1 },
  { from: l8(5), pos: [0.9, 1.8, 4.4], target: [0.1, 1.35, -1.9], zoom: -1 },
];
const paintL8 = (frame: number) => (g: CanvasRenderingContext2D) => {
  if (frame >= 15) chalk(g, 'About me:', 512, 100, 80);
  if (frame >= 40) chalk(g, frame >= 150 ? 'Shaurya, 98…' : 'Shaurya,', 512, 215, 80, '#f4c152');
  if (frame >= l8(1) + 6) strikeLine(g, 640, 790, 222, Math.min(1, (frame - l8(1) - 6) / 8));
  if (frame >= l8(3) + 90) chalk(g, '📵 phone ❌  email ❌', 512, 345, 62, '#ffb3b3');
  if (frame >= l8(3) + 130) chalk(g, 'address ❌  school ❌', 512, 445, 62, '#ffb3b3');
  if (frame >= l8(5) + 20) chalk(g, 'naam ✅ umar ✅ sapna ✅', 512, 565, 60, '#b8f5b0');
};
export const W2L8Mid: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const mouth = mouthOf(ENV['8_mid'], L8L);
  const typing = frame < l8(1);
  const shock = frame >= l8(1) && frame < l8(3);
  const confused = frame >= l8(4) && frame < l8(5);
  const ruko = frame >= l8(1) && frame < l8(2);
  return (
    <AbsoluteFill style={{ background: '#e0708a' }}>
      <Audio src={staticFile('l810/8_mid.wav')} />
      <ThreeCanvas width={width} height={height} shadows camera={{ fov: BASE_FOV, near: 0.01, far: 80 }}>
        <CameraRig shots={L8S} total={L8_MID_FRAMES} />
        <RooftopLights />
        <Rooftop />
        <GarageBoard paint={paintL8(frame)} version={frame} position={R_BOARD} />
        <group position={R_TANK_TOP} scale={1.15}>
          <Chikoo3D rotation={-0.5} talk={mouth('chikoo', frame)} look={typing ? -0.3 : 0}
            bob={Math.sin(frame * 0.12) * 0.005 + (ruko ? Math.abs(Math.sin(frame * 0.6)) * 0.06 : 0)} tilt={frame >= l8(5) ? Math.sin(frame * 0.15) * 0.08 : 0}
            pointer={ruko || (frame >= l8(3) + 85 && frame < l8(4)) || (frame >= l8(5) + 15 && frame < l8(5) + 80) ? 1 : 0.75} />
        </group>
        <Shaurya3D position={R_SEAT} rotation={0.3} talk={mouth('shaurya', frame)} blink={blinkAt(frame, [90, l8(3) + 30, l8(5) + 40])}
          lean={typing ? 0.15 : shock ? -0.2 : 0} smile={typing ? 0.7 : frame >= l8(5) + 40 ? 0.6 : 0} browUp={shock ? 1 : confused ? 0.7 : 0.2}
          look={typing ? 0.05 : -0.4} tilt={confused ? 0.15 : 0} phone={typing ? 0.95 : 0.5} phoneTilt={1} phoneGlow="#ffffff"
          shake={typing ? Math.sin(frame * 1.1) * 0.004 : 0} />
      </ThreeCanvas>
      <Caption lines={L8L} />
      <Flash total={L8_MID_FRAMES} />
    </AbsoluteFill>
  );
};

// =====================================================================================================
// Lesson 9 · humour break in the GAMING ROOM (orig 9.mp4 22.7-29.4 + 30.8-34.4; "RUKKK!" dropped: it repeated L8's joke)
export const L9_MID_FRAMES = SKD['9_mid'].frames;
const L9L: Line[] = SKD['9_mid'].lines;
const C9 = L9L[1].f, N9 = L9L[1].e; // Chikoo's line, then the silent "NO!" ending
const L9S: Shot[] = [
  { from: 0, pos: [0.3, 1.8, 4.6], target: [0.2, 1.4, -1.6], zoom: 1 },
  { from: 95, pos: [-1.3, 1.5, 2.6], target: [0.2, 1.1, -1.0], zoom: -1 }, // medium-wide on the frantic clicking (whole chair + desk in view)
  { from: C9, pos: [2.5, 1.7, 2.9], target: [-0.1, 1.4, -1.8], zoom: 1 },
  { from: N9 - 10, pos: [0.0, 2.2, 4.3], target: [0.1, 1.5, -1.9], zoom: -1 },
];
const paintL9 = (frame: number) => (g: CanvasRenderingContext2D) => {
  if (frame < 40) { g.fillStyle = '#4fffb0'; g.font = 'bold 44px Consolas, monospace'; g.textAlign = 'left'; g.fillText('🤖 Agent: kaam chal raha hai…', 60, 120); return; }
  const clicking = frame >= 60 && frame < C9 && Math.floor(frame / 5) % 2 === 0;
  popup(g, '🤖 Agent', '🗑️ Delete ALL files?', 'YES', clicking ? '#ff9a9a' : '#e5484d');
  if (frame >= C9 + 70) { const p = Math.min(1, (frame - C9 - 70) / 8); g.strokeStyle = '#141414'; g.lineWidth = 12; g.beginPath(); g.moveTo(370, 395); g.lineTo(370 + 280 * p, 395); g.stroke(); }
  if (frame >= N9 + 3) {
    g.fillStyle = '#ffffff'; g.fillRect(140, 490, 740, 76);
    g.fillStyle = '#2BC44E'; g.font = 'bold 60px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('NO 🛑', 510, 528);
  }
};
export const W2L9Mid: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const mouth = mouthOf(ENV['9_mid'], L9L);
  const sleepy = frame < C9;
  const alarm = frame >= C9 && frame < N9 + 3 ? 1 : 0;
  const nope = frame >= N9 + 6;
  return (
    <AbsoluteFill style={{ background: '#24204a' }}>
      <Audio src={staticFile('l810/9_mid.wav')} />
      <ThreeCanvas width={width} height={height} shadows camera={{ fov: BASE_FOV, near: 0.01, far: 50 }}>
        <CameraRig shots={L9S} total={L9_MID_FRAMES} />
        <GamingLights alarm={alarm} t={frame} />
        <GamingRoom alarm={alarm} t={frame} />
        <Monitor paint={paintL9(frame)} version={frame} />
        <group position={GR_DESK_TOP} scale={1.15}>
          <Chikoo3D rotation={-0.5} talk={mouth('chikoo', frame)} look={sleepy ? -0.35 : 0}
            bob={Math.sin(frame * 0.12) * 0.005 + (alarm ? Math.abs(Math.sin(frame * 0.7)) * 0.05 : 0)} tilt={alarm ? Math.sin(frame * 0.5) * 0.12 : 0}
            pointer={alarm ? 1 : 0.75} />
        </group>
        <Shaurya3D position={GR_SEAT} rotation={0.15} talk={mouth('shaurya', frame)} lean={sleepy ? -0.45 : nope ? 0.1 : 0.2}
          smile={sleepy ? 0.3 : nope ? 0.4 : 0} blink={sleepy ? 0.55 : blinkAt(frame, [C9 + 60])} browUp={sleepy ? -0.3 : 1}
          look={nope ? Math.sin(frame * 1.3) * 0.5 : sleepy ? 0 : -0.3} phone={0.6} phoneGlow="#9fb8ff"
          shake={frame >= 60 && frame < C9 ? Math.sin(frame * 2.2) * 0.012 : 0} />
      </ThreeCanvas>
      <Caption lines={L9L} />
      {nope && <div style={{ position: 'absolute', top: 1480, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
        <div style={{ background: 'rgba(22,28,40,0.9)', color: '#7cf5b5', fontFamily: 'Arial, sans-serif', fontWeight: 800, fontSize: 64, padding: '20px 40px', borderRadius: 20, borderBottom: '8px solid #3f6fa8' }}>NO! 🙅‍♂️</div>
      </div>}
      <Flash total={L9_MID_FRAMES} />
    </AbsoluteFill>
  );
};

// =====================================================================================================
// Lesson 10 · hook at the RIVERSIDE, daytime (orig 10.mp4 0-14.0)
export const L10_HOOK_FRAMES = SKD['10_hook'].frames;
const L10H: Line[] = SKD['10_hook'].lines;
const h = (i: number) => L10H[i].f;
const L10HS: Shot[] = [
  { from: 0, pos: [0.3, 1.8, 4.6], target: [0.2, 1.1, -1.6], zoom: 1 },
  { from: h(1), pos: [-2.2, 1.9, 3.0], target: [0.6, 1.0, -1.8], zoom: -1 },
  { from: h(2), pos: [2.3, 1.75, 3.7], target: [0.3, 1.05, -1.6], zoom: 1 },
  { from: h(3), pos: [0.0, 2.3, 4.2], target: [0.2, 1.2, -1.8], zoom: -1 },
];
const paintL10H = (frame: number) => (g: CanvasRenderingContext2D) => {
  paintText(g, "Chikoo's Home 🏠", 512, 150, 84);
  if (frame >= 40) paintText(g, '= ❌ nahi mila 😢', 512, 360, 80, '#b02420');
  if (frame >= h(4) + 12) { const p = Math.min(1, (frame - h(4) - 12) / 8); g.strokeStyle = '#3a2414'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(200, 365); g.lineTo(200 + 620 * p, 355); g.stroke(); }
};
export const W2L10Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const mouth = mouthOf(ENV['10_hook'], L10H);
  const sad = frame < h(1);
  const offended = frame >= h(2) && frame < h(3);
  const thrilled = frame >= h(4);
  return (
    <AbsoluteFill style={{ background: '#8fd0ff' }}>
      <Audio src={staticFile('l810/10_hook.wav')} />
      <ThreeCanvas width={width} height={height} shadows camera={{ fov: BASE_FOV, near: 0.01, far: 80 }}>
        <CameraRig shots={L10HS} total={L10_HOOK_FRAMES} />
        <RiverLights sunset={0} />
        <Riverside sunset={0} t={frame} />
        <Signboard paint={paintL10H(frame)} version={frame} />
        <group position={RV_JETTY_TOP} scale={1.15}>
          <Chikoo3D rotation={-0.5} talk={mouth('chikoo', frame)} look={sad ? -0.2 : 0}
            tilt={sad ? -0.25 : offended ? Math.sin(frame * 0.5) * 0.15 : 0}
            bob={Math.sin(frame * 0.12) * 0.005 + (offended ? Math.abs(Math.sin(frame * 0.6)) * 0.04 : thrilled ? Math.abs(Math.sin(frame * 0.5)) * 0.06 : 0)}
            pointer={offended ? 0.7 + 0.3 * Math.abs(Math.sin(frame * 0.4)) : thrilled ? 1 : 0.75} />
        </group>
        <Shaurya3D position={RV_SEAT} rotation={0.3} talk={mouth('shaurya', frame)} blink={blinkAt(frame, [70, h(1) + 80, h(2) + 40])}
          lean={frame >= h(3) ? 0.2 : -0.1} smile={frame >= h(1) && frame < h(2) ? 0.6 : frame >= h(3) ? 0.9 : 0.1} browUp={frame >= h(3) ? 0.6 : 0}
          look={frame >= h(1) && frame < h(2) ? -0.4 : -0.3} phone={frame >= h(3) ? 1 : 0.4} phoneTilt={1} phoneGlow="#ffffff" />
      </ThreeCanvas>
      <Caption lines={L10H} />
      <Flash total={L10_HOOK_FRAMES} inF={false} />
    </AbsoluteFill>
  );
};

// =====================================================================================================
// Lesson 10 · CTA at the RIVERSIDE, sunset with lanterns + confetti (orig 10.mp4 36.47-end)
export const L10_CTA_FRAMES = SKD['10_cta'].frames;
const L10C: Line[] = SKD['10_cta'].lines;
const c = (i: number) => L10C[i].f;
const L10CS: Shot[] = [
  { from: 0, pos: [0.3, 1.8, 4.6], target: [0.2, 1.15, -1.6], zoom: 1 },
  { from: c(1), pos: [2.3, 1.75, 3.7], target: [0.3, 1.05, -1.6], zoom: -1 },
  { from: c(1) + 70, pos: [0.0, 2.4, 4.4], target: [0.2, 1.25, -1.8], zoom: 1 },
];
const paintL10C = (frame: number) => (g: CanvasRenderingContext2D) => {
  paintText(g, "Chikoo's Home 🏠 ✅ LIVE", 512, 150, 66);
  if (frame >= c(1) + 40) paintText(g, '🏆 BUILDER', 512, 330, 96, '#26408a');
};
export const W2L10Cta: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const mouth = mouthOf(ENV['10_cta'], L10C);
  const joy = frame < c(1);
  return (
    <AbsoluteFill style={{ background: '#ff9a6a' }}>
      <Audio src={staticFile('l810/10_cta.wav')} />
      <ThreeCanvas width={width} height={height} shadows camera={{ fov: BASE_FOV, near: 0.01, far: 80 }}>
        <CameraRig shots={L10CS} total={L10_CTA_FRAMES} />
        <RiverLights sunset={1} />
        <Riverside sunset={1} t={frame} />
        <Signboard paint={paintL10C(frame)} version={frame} />
        <group position={RV_JETTY_TOP} scale={1.15}>
          <Chikoo3D rotation={-0.5} talk={mouth('chikoo', frame)}
            bob={Math.sin(frame * 0.12) * 0.005 + (joy || (frame >= c(1) + 40 && frame < c(1) + 100) ? Math.abs(Math.sin(frame * 0.5)) * 0.05 : 0)}
            pointer={frame >= c(1) + 35 && frame < c(1) + 110 ? 1 : 0.75} />
        </group>
        <Shaurya3D position={RV_SEAT} rotation={0.3} talk={0} blink={blinkAt(frame, [40, c(1) + 60])}
          smile={frame >= c(1) ? 0.95 : 0.6} browUp={frame >= c(1) ? 0.6 : 0.3}
          look={-0.35} phone={0.4} phoneTilt={1} phoneGlow="#7cf5b5" />
      </ThreeCanvas>
      <Confetti from={0} />
      <Confetti from={c(1) + 40} count={80} />
      <Caption lines={L10C} />
      <Flash total={L10_CTA_FRAMES} inF={false} />
    </AbsoluteFill>
  );
};
