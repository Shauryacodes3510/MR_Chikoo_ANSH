import React from 'react';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { Chikoo3D, Shaurya3D } from './Characters';
import { Bedroom, CorkBoard, SH_SEAT, TABLE_TOP, sticky } from './Bedroom';
import mouthEnv from './l5_mouth.json';

// World 4 · Lesson 5 "Mockup to Real": 3D humour break rebuilt in the NIGHT BEDROOM (corrected script).
// All 4 lines are unchanged, so the original voice from 5.mp4 (17.63-33.2 s) is reused: public/l5fix/mid.wav.
// Camera: ALWAYS FAR (whole room + what they do in view); locked-off shots, slow linear zoom ~1.5 %/s alternating in/out.
// Quick white flash cut in and out (no eye zoom), as the script asks.

const FPS = 30;
export const L5_MID_FRAMES = 467;
const L = [
  { who: 'shaurya', f: 3, e: 118, text: 'Simple hai. AI, isko better bana de!' },
  { who: 'shaurya', f: 120, e: 228, text: 'Yeh kya?! Har jagah unicorn aur glitter!' },
  { who: 'chikoo', f: 230, e: 392, text: 'Tune "better" bola! AI ko lagta hai unicorn sab kuch better kar dete hain!' },
  { who: 'chikoo', f: 394, e: 467, text: 'Exact bol, kya badalna hai.' },
];
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

// ---------- cork board, notes appear line by line ----------
const paintBoard = (frame: number) => (g: CanvasRenderingContext2D) => {
  if (frame >= 12) sticky(g, 'Prompt:', 300, 170, 330, 150, '#fff27a', '#232323', 64, -0.05);
  if (frame >= 40) sticky(g, '"better"', 700, 190, 330, 150, '#9fe7ff', '#26408a', 70, 0.04);
  if (frame >= 240) {
    const p = Math.min(1, (frame - 240) / 8);
    g.strokeStyle = '#d9302a'; g.lineWidth = 10; g.lineCap = 'round';
    g.beginPath(); g.moveTo(560, 196); g.lineTo(560 + 280 * p, 186); g.stroke();
  }
  if (frame >= 255) sticky(g, '= 🦄✨🌈', 330, 450, 380, 160, '#ffb3d1', '#232323', 64, 0.03);
  if (frame >= 400) sticky(g, 'header bada karo ✅', 720, 460, 420, 160, '#b8f5b0', '#1a5a2a', 46, -0.04);
};

// ---------- camera: far, locked-off, slow linear zoom alternating in/out ----------
type V3 = [number, number, number];
const SHOTS: { from: number; pos: V3; target: V3; zoom: 1 | -1 }[] = [
  // the whole room from the door: lazy Shaurya on the bed, Chikoo by the lamp, board above
  { from: 0, pos: [0.7, 1.75, 4.6], target: [0.6, 1.3, -1.6], zoom: 1 },
  // unicorn chaos: same far view, slightly lower and to the left (phone grows out of his hand over it)
  { from: 120, pos: [-0.2, 1.45, 4.4], target: [0.7, 1.3, -1.6], zoom: -1 },
  // from the left corner: bed, laughing Chikoo, board
  { from: 230, pos: [-1.9, 1.85, 3.0], target: [1.0, 1.35, -2.1], zoom: 1 },
  // from the right corner: Chikoo by the lamp, "header bada karo" on the board
  { from: 394, pos: [3.0, 1.7, 2.6], target: [0.5, 1.4, -2.2], zoom: -1 },
];
const RATE = 0.015;
const BASE_FOV = 50;
const CameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  let idx = 0;
  SHOTS.forEach((s, i) => { if (frame >= s.from) idx = i; });
  const shot = SHOTS[idx];
  const end = idx === SHOTS.length - 1 ? L5_MID_FRAMES : SHOTS[idx + 1].from;
  const t = (frame - shot.from) / FPS;
  const D = (end - shot.from) / FPS;
  const z = shot.zoom > 0 ? 1 + RATE * t : 1 + RATE * (D - t);
  camera.fov = (2 * Math.atan(Math.tan((BASE_FOV * Math.PI) / 360) / z) * 180) / Math.PI;
  camera.updateProjectionMatrix();
  camera.position.set(...shot.pos);
  camera.lookAt(...shot.target);
  return null;
};

const env = mouthEnv as number[];
const mouth = (who: string, frame: number) => {
  const l = L.find((x) => frame >= x.f - 2 && frame < x.e);
  if (!l || l.who !== who) return 0;
  return Math.min(1, Math.max(env[frame] ?? 0, (env[frame - 1] ?? 0) * 0.6) * 1.1);
};

// the unicorn/glitter screen grows out of Shaurya's hand (screen-left) to mid-frame; the room stays visible behind
const GlitterPhone: React.FC = () => {
  const frame = useCurrentFrame();
  const A = 128, B = 222;
  if (frame < A - 6 || frame > B + 6) return null;
  const inS = interpolate(frame, [A - 6, A + 14], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const outS = interpolate(frame, [B - 6, B + 6], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const s = (0.15 + 0.85 * inS) * (1 - outS * 0.85);
  const x = interpolate(inS - outS, [0, 1], [-210, 0]);
  const y = interpolate(inS - outS, [0, 1], [60, -120]);
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: 460, height: 860, borderRadius: 60, border: '14px solid #1b1d24', overflow: 'hidden', position: 'relative', boxShadow: '0 30px 70px rgba(0,0,0,0.55)', opacity: Math.min(1, inS * 3) * (1 - outS),
        background: 'linear-gradient(160deg, #ff7ad9 0%, #ffd36e 30%, #7cf5b5 55%, #7ab8ff 78%, #c88bff 100%)',
        transform: `translate(${x}px, ${y}px) scale(${s}) rotate(${(1 - inS) * -12}deg)` }}>
        {Array.from({ length: 26 }).map((_, i) => (
          <div key={i} style={{ position: 'absolute', left: `${(i * 37) % 100}%`, top: `${(i * 53 + frame * 2) % 100}%`, fontSize: 26 + (i % 3) * 10, opacity: 0.5 + 0.5 * Math.sin(frame * 0.4 + i) }}>✨</div>
        ))}
        <div style={{ position: 'absolute', top: 60, left: 0, right: 0, textAlign: 'center', fontFamily: 'Arial, sans-serif', fontWeight: 800, fontSize: 52, color: '#ffffff', textShadow: '0 4px 0 #c13ea8' }}>✨ QUIZ ✨<br />APP 🌈</div>
        <div style={{ position: 'absolute', top: 260, left: 0, right: 0, textAlign: 'center', fontSize: 190 }}>🦄</div>
        <div style={{ position: 'absolute', top: 470, left: 30, fontSize: 90, transform: `rotate(${Math.sin(frame * 0.2) * 12}deg)` }}>🦄</div>
        <div style={{ position: 'absolute', top: 470, right: 30, fontSize: 90, transform: 'scaleX(-1)' }}>🦄</div>
        <div style={{ position: 'absolute', bottom: 70, left: 60, right: 60, height: 96, borderRadius: 48, background: 'linear-gradient(90deg,#ff7ad9,#c88bff)', color: 'white', fontFamily: 'Arial, sans-serif', fontWeight: 800, fontSize: 44, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Start ✨🌈✨</div>
      </div>
    </AbsoluteFill>
  );
};

const Caption: React.FC<{ text: string; who: string; f: number }> = ({ text, who, f }) => {
  const frame = useCurrentFrame();
  const s = interpolate(frame - f, [0, 5], [0.85, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
  return (
    <div style={{ position: 'absolute', top: 1480, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
      <div style={{
        transform: `scale(${s})`, background: 'rgba(22,28,40,0.9)', color: 'white', fontFamily: 'Arial, sans-serif', fontWeight: 800,
        fontSize: 56, lineHeight: 1.25, padding: '20px 34px', borderRadius: 20, maxWidth: 880, textAlign: 'center',
        borderBottom: `8px solid ${who === 'chikoo' ? '#e8332c' : '#3f6fa8'}`,
      }}>{text}</div>
    </div>
  );
};

export const W2L5Mid: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  let cap = -1;
  L.forEach((l, i) => { if (frame >= l.f - 3) cap = i; });
  const lazy = frame < 120;
  const shocked = frame >= 120 && frame < 230;
  const laughing = frame >= 230 && frame < 394;
  const blink = [60, 200, 300, 440].some((b) => frame >= b && frame < b + 4) ? 1 : 0;
  // room lights flash pink/rainbow while the glitter app is on screen
  const party = shocked ? 0.5 + 0.5 * Math.sin(frame * 0.6) : 0;
  const partyCol = new THREE.Color().setHSL(((frame * 0.03) % 1), 0.9, 0.6);
  const flash = Math.max(interpolate(frame, [0, 5], [1, 0], clamp), interpolate(frame, [L5_MID_FRAMES - 5, L5_MID_FRAMES - 1], [0, 1], clamp));
  return (
    <AbsoluteFill style={{ background: '#1b2550' }}>
      <Audio src={staticFile('l5fix/mid.wav')} />
      <ThreeCanvas width={width} height={height} shadows camera={{ fov: BASE_FOV, near: 0.01, far: 50 }}>
        <CameraRig />
        <hemisphereLight args={['#8fa6ff', '#2a1a10', 0.75]} />
        <directionalLight position={[-3, 4, 2]} intensity={0.9} color="#a9c0ff" />
        <directionalLight position={[0.5, 2.5, 5]} intensity={0.8} color="#ffe2c4" />
        <pointLight position={[TABLE_TOP[0] + 0.17, 1.0, TABLE_TOP[2] - 0.1]} intensity={6} distance={4.5} decay={1.6} color="#ffb347" castShadow />
        <pointLight position={[SH_SEAT[0] + 0.1, 1.15, SH_SEAT[2] + 0.45]} intensity={1.2 + party * 2} distance={1.6} color={shocked ? '#ff7ad9' : '#9fb8ff'} />
        {shocked && <pointLight position={[0.6, 2.6, 0.5]} intensity={4 * party} distance={7} color={partyCol} />}
        <Bedroom />
        <CorkBoard position={[0.6, 2.15, -2.92]} paint={paintBoard(frame)} version={frame} />
        <group position={TABLE_TOP} scale={1.2}>
          <Chikoo3D
            rotation={-0.45}
            talk={mouth('chikoo', frame)}
            bob={Math.sin(frame * 0.12) * 0.005 + (laughing ? Math.abs(Math.sin(frame * 0.45)) * 0.035 : 0)}
            tilt={laughing ? Math.sin(frame * 0.3) * 0.12 : 0}
            look={shocked ? -0.4 : 0}
            pointer={0.15}
          />
        </group>
        <Shaurya3D
          position={SH_SEAT}
          rotation={0.25}
          talk={mouth('shaurya', frame)}
          lean={lazy ? -0.35 : shocked ? 0.25 : -0.1}
          smile={lazy ? 0.7 : shocked ? 0 : 0.2}
          blink={blink}
          look={lazy ? 0.1 : shocked ? 0 : -0.45}
          tilt={shocked ? 0.12 : 0}
          browUp={lazy ? 0.2 : shocked ? 1 : -0.4}
          phone={0.9}
          phoneTilt={1}
          phoneGlow={shocked ? '#ff7ad9' : '#9fb8ff'}
          shake={shocked ? Math.sin(frame * 1.2) * 0.01 : 0}
        />
      </ThreeCanvas>
      <GlitterPhone />
      {cap >= 0 && <Caption text={L[cap].text} who={L[cap].who} f={L[cap].f - 3} />}
      {flash > 0 && <AbsoluteFill style={{ background: `rgba(255,255,255,${flash})` }} />}
    </AbsoluteFill>
  );
};
