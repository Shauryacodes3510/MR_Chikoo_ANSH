import React from 'react';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { Chikoo3D, Shaurya3D } from './Characters';
import { Garage, GarageBoard, GarageLights, G_BENCH_TOP, G_SEAT, chalk } from './Garage';
import { DetectiveOffice, OfficeLights, D_BOARD, D_DESK_TOP, D_SEAT, polaroid, redString } from './DetectiveOffice';
import { CorkBoard, sticky } from './Bedroom';
import mouthEnv from './l67_mouth.json';

// World 4 · Lessons 6 + 7: 3D skits from the corrected scripts in the NEW rooms (garage = L6, detective office = L7).
// Camera: ALWAYS FAR (whole room + what they do), locked-off shots, slow linear zoom ~1.5 %/s alternating in/out.
// Chikoo's pointer never goes below ~0.7, so the stick never stabs into the bench/desk (Ansh, 20 Dec 2026).
const FPS = 30;
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
type V3 = [number, number, number];
type Line = { who: 'chikoo' | 'shaurya'; f: number; e: number; text: string };
type Shot = { from: number; pos: V3; target: V3; zoom: 1 | -1 };
const RATE = 0.015, BASE_FOV = 50;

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
  lines.forEach((l, i) => { if (frame >= l.f - 3) cap = i; });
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
const Flash: React.FC<{ total: number; inF?: boolean }> = ({ total, inF = true }) => {
  const frame = useCurrentFrame();
  const v = Math.max(inF ? interpolate(frame, [0, 5], [1, 0], clamp) : 0, interpolate(frame, [total - 5, total - 1], [0, 1], clamp));
  return v > 0 ? <AbsoluteFill style={{ background: `rgba(255,255,255,${v})` }} /> : null;
};
const blinkAt = (frame: number, at: number[]) => (at.some((b) => frame >= b && frame < b + 4) ? 1 : 0);

// =====================================================================================================
// Lesson 6 hook (garage): "Chal na! Chal na!…" (orig) / "Woh app nahi, photo hai!…" (orig) / "Char builders chahiye. Toh sun!" (orig, trimmed)
export const L6_HOOK_FRAMES = 351;
const L6L: Line[] = [
  { who: 'shaurya', f: 2, e: 122, text: 'Chal na! Chal na! Button daba raha hoon, kuch hota hi nahi!' },
  { who: 'chikoo', f: 124, e: 272, text: 'Woh app nahi, photo hai! Photo ko kitna bhi tap karo, selfie nahi hilti!' },
  { who: 'chikoo', f: 274, e: 351, text: 'Char builders chahiye. Toh sun!' },
];
const L6S: Shot[] = [
  { from: 0, pos: [0.4, 1.8, 4.6], target: [0.3, 1.3, -1.6], zoom: 1 },
  { from: 62, pos: [2.5, 1.75, 2.9], target: [-0.1, 1.2, -1.6], zoom: -1 },
  { from: 124, pos: [-2.0, 1.9, 2.9], target: [0.5, 1.25, -1.8], zoom: 1 },
  { from: 210, pos: [0.2, 2.5, 4.2], target: [0.3, 1.2, -1.8], zoom: -1 },
  { from: 274, pos: [1.6, 1.6, 3.8], target: [0.4, 1.35, -2.0], zoom: 1 },
];
const paintL6 = (frame: number) => (g: CanvasRenderingContext2D) => {
  if (frame >= 10) chalk(g, 'Mera app:', 512, 140, 84);
  if (frame >= 40) chalk(g, 'tap! tap! tap! 😤', 512, 290, 92, '#f4c152');
  if (frame >= 150) chalk(g, '= photo 📸', 512, 440, 84, '#9fe7ff');
  if (frame >= 292) chalk(g, 'zinda = 4 builders ⚡', 512, 570, 64, '#b8f5b0');
};
export const W2L6Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const mouth = mouthOf((mouthEnv as Record<string, number[]>)['6_hook'], L6L);
  const angry = frame < 124;
  const glow = interpolate(frame, [300, 340], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: '#cfeaff' }}>
      <Audio src={staticFile('l67/6_hook.wav')} />
      <ThreeCanvas width={width} height={height} shadows camera={{ fov: BASE_FOV, near: 0.01, far: 50 }}>
        <CameraRig shots={L6S} total={L6_HOOK_FRAMES} />
        <GarageLights />
        <pointLight position={[0.35, 1.4, -2.0]} intensity={4 * glow} distance={3} color="#7fe4ff" />
        <Garage benchGlow={glow} />
        <GarageBoard paint={paintL6(frame)} version={frame} />
        <group position={G_BENCH_TOP} scale={1.15}>
          <Chikoo3D rotation={-0.4} talk={mouth('chikoo', frame)} bob={Math.sin(frame * 0.12) * 0.005 + (frame >= 124 && frame < 200 ? Math.abs(Math.sin(frame * 0.45)) * 0.03 : 0)}
            tilt={frame >= 124 && frame < 200 ? Math.sin(frame * 0.3) * 0.1 : 0} look={frame < 124 ? -0.3 : 0}
            pointer={frame >= 140 && frame < 200 ? 1 : frame >= 286 && frame < 330 ? 1 : 0.75} />
        </group>
        <Shaurya3D position={G_SEAT} rotation={0.35} talk={mouth('shaurya', frame)} blink={blinkAt(frame, [90, 230, 320])}
          lean={angry ? 0.2 : 0} smile={angry ? 0 : 0.15} browUp={angry ? -0.6 : 0.6} look={angry ? 0 : -0.35}
          phone={0.9} phoneTilt={1} phoneGlow="#ffffff" shake={angry ? Math.sin(frame * 1.6) * 0.015 : 0} />
      </ThreeCanvas>
      <Caption lines={L6L} />
      <Flash total={L6_HOOK_FRAMES} />
    </AbsoluteFill>
  );
};

// =====================================================================================================
// Lesson 7 hook (detective office): all 4 lines unchanged, orig voice 7.mp4 0-12.6 s
export const L7_HOOK_FRAMES = 384;
const L7L: Line[] = [
  { who: 'shaurya', f: 2, e: 105, text: 'Chikoo! Chikoo! Mera app toot gaya!' },
  { who: 'chikoo', f: 107, e: 178, text: 'Kya dabaya? Kya hua?' },
  { who: 'shaurya', f: 180, e: 257, text: 'Pata nahi… bas vibes kharab hain.' },
  { who: 'chikoo', f: 259, e: 384, text: 'Yeh bug report hai ya horoscope? Chal, detective bante hain!' },
];
const L7S: Shot[] = [
  { from: 0, pos: [0.3, 1.8, 4.6], target: [0.2, 1.4, -1.6], zoom: 1 },
  { from: 107, pos: [2.4, 1.7, 2.9], target: [-0.1, 1.3, -1.6], zoom: -1 },
  { from: 180, pos: [-2.1, 1.9, 2.8], target: [0.4, 1.4, -1.8], zoom: 1 },
  { from: 259, pos: [0.2, 2.4, 4.0], target: [0.3, 1.5, -2.0], zoom: -1 },
  { from: 325, pos: [1.2, 1.6, 3.7], target: [0.3, 1.45, -2.0], zoom: 1 },
];
const paintL7 = (frame: number) => (g: CanvasRenderingContext2D) => {
  polaroid(g, '📱', 180, 190, -0.06);
  polaroid(g, '💥', 850, 180, 0.07);
  if (frame >= 30) sticky(g, '🐞 ???', 520, 150, 300, 140, '#fff27a', '#232323', 60, 0.03);
  if (frame >= 30) redString(g, [[180, 120], [520, 90], [850, 110]], Math.min(1, (frame - 30) / 15));
  if (frame >= 205) sticky(g, 'Bug report: "vibes kharab"', 470, 430, 600, 140, '#ffb3d1', '#232323', 46, -0.03);
  if (frame >= 285) {
    const p = Math.min(1, (frame - 285) / 8);
    g.strokeStyle = '#d9302a'; g.lineWidth = 10; g.lineCap = 'round';
    g.beginPath(); g.moveTo(330, 440); g.lineTo(330 + 400 * p, 432); g.stroke();
  }
  if (frame >= 300) sticky(g, '= horoscope? 🔮', 800, 540, 360, 120, '#c9b8ff', '#2a1a5a', 48, 0.05);
};
export const W2L7Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const mouth = mouthOf((mouthEnv as Record<string, number[]>)['7_hook'], L7L);
  const panic = frame < 107;
  const shrug = frame >= 180 && frame < 259;
  const laugh = frame >= 259 && frame < 330;
  return (
    <AbsoluteFill style={{ background: '#2f5d5a' }}>
      <Audio src={staticFile('l67/7_hook.wav')} />
      <ThreeCanvas width={width} height={height} shadows camera={{ fov: BASE_FOV, near: 0.01, far: 50 }}>
        <CameraRig shots={L7S} total={L7_HOOK_FRAMES} />
        <OfficeLights />
        <DetectiveOffice />
        <CorkBoard position={D_BOARD} paint={paintL7(frame)} version={frame} />
        <group position={D_DESK_TOP} scale={1.15}>
          <Chikoo3D rotation={-0.3} talk={mouth('chikoo', frame)} look={panic ? -0.3 : 0}
            bob={Math.sin(frame * 0.12) * 0.005 + (laugh ? Math.abs(Math.sin(frame * 0.45)) * 0.03 : 0)} tilt={laugh ? Math.sin(frame * 0.3) * 0.1 : frame >= 107 && frame < 180 ? 0.12 : 0}
            pointer={frame >= 115 && frame < 175 ? 0.85 : frame >= 280 && frame < 330 ? 1 : 0.75} />
        </group>
        <Shaurya3D position={D_SEAT} rotation={0.45} talk={mouth('shaurya', frame)} blink={blinkAt(frame, [80, 240, 350])}
          lean={panic ? 0.25 : shrug ? -0.15 : 0} smile={frame >= 330 ? 0.5 : 0} browUp={panic ? 1 : shrug ? 0.4 : 0.2} tilt={shrug ? 0.15 : 0}
          look={panic ? 0 : -0.35} phone={0.9} phoneTilt={1} phoneGlow="#ff5a5a" shake={panic ? Math.sin(frame * 1.4) * 0.02 : 0} />
      </ThreeCanvas>
      <Caption lines={L7L} />
      <Flash total={L7_HOOK_FRAMES} />
    </AbsoluteFill>
  );
};

// =====================================================================================================
// Lesson 7 CTA (detective office, new angles): Shaurya (orig 7.mp4 50.77-53.55) + Chikoo (NEW line, merged tease)
export const L7_CTA_FRAMES = 313;
const L7C: Line[] = [
  { who: 'shaurya', f: 2, e: 84, text: 'Mil gaya! onclik mein c missing tha!' },
  { who: 'chikoo', f: 88, e: 186, text: 'Shaabaash, detective! Ab sixty second mein teen bug dhundho!' },
  { who: 'chikoo', f: 188, e: 313, text: 'Agli baar: app jaayega internet pe! 🌍' },
];
const L7CS: Shot[] = [
  { from: 0, pos: [-2.2, 1.7, 3.1], target: [0.3, 1.3, -1.6], zoom: 1 },
  { from: 88, pos: [0.3, 1.9, 4.6], target: [0.2, 1.45, -1.8], zoom: -1 },
  { from: 188, pos: [2.4, 2.1, 3.2], target: [-0.1, 1.35, -1.8], zoom: 1 },
];
const paintL7C = (frame: number) => (g: CanvasRenderingContext2D) => {
  polaroid(g, '📱', 180, 190, -0.06);
  polaroid(g, '🐞', 850, 180, 0.07);
  sticky(g, 'onclik → onclick ✅', 520, 170, 440, 140, '#b8f5b0', '#1a5a2a', 50, 0.03);
  if (frame >= 120) sticky(g, '🐞🐞🐞 ⏱ 60s', 330, 450, 400, 140, '#fff27a', '#232323', 56, -0.04);
  if (frame >= 200) sticky(g, 'Next: INTERNET 🌍', 760, 460, 400, 140, '#9fe7ff', '#26408a', 52, 0.04);
};
export const W2L7Cta: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const mouth = mouthOf((mouthEnv as Record<string, number[]>)['7_cta'], L7C);
  const proud = frame < 88;
  return (
    <AbsoluteFill style={{ background: '#2f5d5a' }}>
      <Audio src={staticFile('l67/7_cta.wav')} />
      <ThreeCanvas width={width} height={height} shadows camera={{ fov: BASE_FOV, near: 0.01, far: 50 }}>
        <CameraRig shots={L7CS} total={L7_CTA_FRAMES} />
        <OfficeLights />
        <DetectiveOffice />
        <CorkBoard position={D_BOARD} paint={paintL7C(frame)} version={frame} />
        <group position={D_DESK_TOP} scale={1.15}>
          <Chikoo3D rotation={-0.3} talk={mouth('chikoo', frame)} look={proud ? -0.35 : 0}
            bob={Math.sin(frame * 0.12) * 0.005 + (frame >= 88 && frame < 130 ? Math.abs(Math.sin(frame * 0.5)) * 0.03 : 0)}
            pointer={frame >= 120 && frame < 160 ? 1 : frame >= 205 && frame < 250 ? 1 : 0.75} />
        </group>
        <Shaurya3D position={D_SEAT} rotation={0.45} talk={mouth('shaurya', frame)} blink={blinkAt(frame, [60, 200, 290])}
          lean={proud ? 0.2 : 0} smile={proud ? 1 : 0.7} browUp={proud ? 0.8 : 0.3} look={proud ? 0 : -0.35}
          phone={proud ? 1 : 0.4} phoneTilt={1} phoneGlow="#7cf5b5" />
      </ThreeCanvas>
      <Caption lines={L7C} />
      <Flash total={L7_CTA_FRAMES + 10} />
    </AbsoluteFill>
  );
};
