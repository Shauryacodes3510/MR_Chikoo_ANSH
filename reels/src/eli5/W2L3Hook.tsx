import React, { useMemo } from 'react';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { Chikoo3D, Shaurya3D } from './Characters';
import { Chair, BOARD_W, BOARD_H } from './Set';
import { prog, strike, write } from './board';
import mouthEnv from './l3_mouth.json';

// Lesson 3 hook rebuilt in a KITCHEN (prompt = recipe), same voice as the original 3.mp4 (0-14.1 s).
const FPS = 30;
export const L3_HOOK_FRAMES = 423;
const L = [
  { who: 'shaurya', f: 7, e: 84, text: 'AI, mere liye kuch cool bana de!' },
  { who: 'shaurya', f: 85, e: 228, text: 'Yeh kya?! Sunglasses wala penguin?! Maine cricket socha tha!' },
  { who: 'chikoo', f: 229, e: 364, text: 'Tune socha tha, bola nahi. AI tera dimaag nahi padhta!' },
  { who: 'chikoo', f: 365, e: 423, text: 'Prompt ek recipe hai. Toh sun!' },
];
const ZOOM = 395;
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const Mat: React.FC<{ c: string; rough?: number }> = ({ c, rough = 0.85 }) => <meshStandardMaterial color={c} flatShading roughness={rough} />;

const CH_POS: [number, number, number] = [-0.5, 0.96, 0.0];
const CH_SCALE = 1.1;
const SH_POS: [number, number, number] = [0.8, 0, 0.5]; // moved off the island so his arm does not go into it
const SH_ROT = -1.15;
const SH_HEAD: [number, number, number] = [0.75, 1.2, 0.52];
const EYE: [number, number, number] = [CH_POS[0] - 0.065 * CH_SCALE, CH_POS[1] + 0.462 * CH_SCALE, CH_POS[2] + 0.161 * CH_SCALE];

// ---------- chalk menu board (canvas texture) ----------
const ChalkBoard: React.FC<{ position: [number, number, number]; frame: number }> = ({ position, frame }) => {
  const canvas = useMemo(() => { const c = document.createElement('canvas'); c.width = BOARD_W; c.height = BOARD_H; return c; }, []);
  const tex = useMemo(() => { const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }, [canvas]);
  useMemo(() => {
    const g = canvas.getContext('2d')!;
    g.fillStyle = '#23352c'; g.fillRect(0, 0, BOARD_W, BOARD_H);
    g.globalAlpha = 0.08; g.fillStyle = '#fff';
    for (let i = 0; i < 40; i++) g.fillRect((i * 263) % BOARD_W, (i * 151) % BOARD_H, 120, 3);
    g.globalAlpha = 1;
    write(g, "Today's Special", BOARD_W / 2, 92, 1, 62, '#f4c152');
    write(g, 'Prompt:', BOARD_W / 2, 240, prog(frame, 14, 10), 84, '#f1efe6');
    write(g, '"kuch cool"', BOARD_W / 2, 350, prog(frame, 26, 14), 92, '#9fd3ff');
    strike(g, '"kuch cool"', BOARD_W / 2, 350, 92, prog(frame, 236, 8));
    write(g, '= 🐧😎 ???', BOARD_W / 2, 480, prog(frame, 250, 14), 88, '#ff8a7a');
    tex.needsUpdate = true;
  }, [frame, canvas, tex]);
  return (
    <group position={position}>
      <mesh position={[0, 0, -0.03]}><boxGeometry args={[2.1, 1.42, 0.06]} /><Mat c="#8a5a34" /></mesh>
      <mesh position={[0, 0, 0.01]}><planeGeometry args={[2.0, 1.3]} /><meshStandardMaterial map={tex} roughness={0.95} /></mesh>
      <mesh position={[0, -0.7, 0.05]}><boxGeometry args={[2.0, 0.04, 0.1]} /><Mat c="#8a5a34" /></mesh>
      {['#ffffff', '#f4c152', '#ff8a7a'].map((c, i) => (
        <mesh key={c} position={[-0.3 + i * 0.2, -0.665, 0.06]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.02, 0.02, 0.1, 6]} /><Mat c={c} /></mesh>
      ))}
    </group>
  );
};

// ---------- kitchen ----------
const Kitchen: React.FC<{ frame: number }> = ({ frame }) => (
  <group>
    {/* checker floor */}
    {Array.from({ length: 100 }).map((_, i) => {
      const x = (i % 10) - 5, z = Math.floor(i / 10) - 5;
      return <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[x + 0.5, 0, z + 0.5]} receiveShadow><planeGeometry args={[1, 1]} /><Mat c={(x + z) % 2 ? '#e9e2d0' : '#c9533d'} /></mesh>;
    })}
    {/* back wall: mint + tile band */}
    <mesh position={[0, 2.5, -3]} receiveShadow><boxGeometry args={[14, 5, 0.1]} /><Mat c="#9fd8c4" /></mesh>
    {Array.from({ length: 18 }).map((_, i) => (
      <mesh key={i} position={[-4.4 + (i % 9) * 1.1, 1.05 + Math.floor(i / 9) * 0.32, -2.94]}><planeGeometry args={[1.04, 0.28]} /><Mat c={i % 2 ? '#ffffff' : '#f3f0e6'} rough={0.4} /></mesh>
    ))}
    {/* window with sunny sky + tree */}
    <mesh position={[-2.6, 2.6, -2.93]}><planeGeometry args={[1.6, 1.3]} /><meshBasicMaterial color="#8fd0ff" /></mesh>
    <mesh position={[-2.9, 2.35, -2.92]}><circleGeometry args={[0.45, 10]} /><meshBasicMaterial color="#5aa84a" /></mesh>
    <mesh position={[-2.2, 3.0, -2.92]}><circleGeometry args={[0.16, 12]} /><meshBasicMaterial color="#ffe27a" /></mesh>
    {[[-2.6, 2.6, 0.06, 1.38], [-3.4, 2.6, 0.08, 1.38], [-1.8, 2.6, 0.08, 1.38]].map(([x, y, w, h], i) => (
      <mesh key={i} position={[x, y, -2.9]}><boxGeometry args={[w, h, 0.05]} /><Mat c="#ffffff" /></mesh>
    ))}
    <mesh position={[-2.6, 3.27, -2.9]}><boxGeometry args={[1.68, 0.08, 0.05]} /><Mat c="#ffffff" /></mesh>
    <mesh position={[-2.6, 1.93, -2.88]}><boxGeometry args={[1.8, 0.08, 0.14]} /><Mat c="#ffffff" /></mesh>
    {/* back counter + cabinets */}
    <mesh position={[0.5, 0.45, -2.6]} castShadow receiveShadow><boxGeometry args={[7, 0.9, 0.7]} /><Mat c="#f6a43a" /></mesh>
    <mesh position={[0.5, 0.93, -2.6]}><boxGeometry args={[7.1, 0.06, 0.75]} /><Mat c="#f4f1ea" rough={0.3} /></mesh>
    {Array.from({ length: 6 }).map((_, i) => (
      <mesh key={i} position={[-2.2 + i * 1.0, 0.65, -2.24]}><boxGeometry args={[0.2, 0.04, 0.03]} /><Mat c="#6b4b36" /></mesh>
    ))}
    {[[1.2, 3.6], [2.3, 3.6], [3.4, 3.6]].map(([x, y]) => (
      <mesh key={x} position={[x, y, -2.75]}><boxGeometry args={[1.0, 0.9, 0.45]} /><Mat c="#f6a43a" /></mesh>
    ))}
    {/* stove + steaming pot */}
    <mesh position={[1.4, 0.97, -2.55]}><boxGeometry args={[0.7, 0.03, 0.55]} /><Mat c="#2b2b2f" /></mesh>
    <mesh position={[1.4, 1.12, -2.55]}><cylinderGeometry args={[0.22, 0.2, 0.28, 12]} /><Mat c="#d9302a" rough={0.4} /></mesh>
    {[0, 1, 2].map((i) => {
      const t = ((frame + i * 20) % 60) / 60;
      return <mesh key={i} position={[1.4 + Math.sin(frame * 0.1 + i) * 0.05, 1.35 + t * 0.6, -2.55]} scale={0.6 + t}><icosahedronGeometry args={[0.07, 0]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.6 * (1 - t)} /></mesh>;
    })}
    {/* fridge with magnets */}
    <group position={[3.4, 0, -2.4]}>
      <mesh position={[0, 1.1, 0]} castShadow><boxGeometry args={[1.0, 2.2, 0.8]} /><Mat c="#eef3f6" rough={0.3} /></mesh>
      <mesh position={[0, 1.45, 0.41]}><boxGeometry args={[0.98, 0.02, 0.02]} /><Mat c="#b6c2cc" /></mesh>
      <mesh position={[-0.38, 1.0, 0.42]}><boxGeometry args={[0.04, 0.4, 0.05]} /><Mat c="#9aa7b2" /></mesh>
      {['#e8332c', '#2b55c7', '#f4c152', '#2f9a4a'].map((c, i) => (
        <mesh key={c} position={[-0.2 + i * 0.13, 1.8 - (i % 2) * 0.15, 0.42]}><cylinderGeometry args={[0.04, 0.04, 0.02, 8]} /><Mat c={c} /></mesh>
      ))}
    </group>
    {/* hanging pans */}
    {[-0.9, -0.5].map((x, i) => (
      <mesh key={x} position={[x + 3.0, 3.0, -2.85]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.16 + i * 0.04, 0.16 + i * 0.04, 0.04, 12]} /><Mat c="#3a3a3e" /></mesh>
    ))}
  </group>
);

// kitchen island where Chikoo stands: cutting board, tomatoes, rolling pin, mixing bowl
const Island: React.FC = () => (
  <group position={[-0.3, 0, -0.02]}>
    <mesh position={[0, 0.42, 0]} castShadow receiveShadow><boxGeometry args={[1.6, 0.84, 0.95]} /><Mat c="#2f6f8f" /></mesh>
    <mesh position={[0, 0.87, 0]} receiveShadow><boxGeometry args={[1.7, 0.06, 1.05]} /><Mat c="#c99a62" /></mesh>
    <mesh position={[-0.2, 0.92, 0.0]}><boxGeometry args={[0.55, 0.04, 0.4]} /><Mat c="#e3b67a" /></mesh>
    {[[0.4, 0.2], [0.5, 0.05], [0.33, 0.0]].map(([x, z], i) => (
      <mesh key={i} position={[x, 0.95, z]}><icosahedronGeometry args={[0.06, 1]} /><Mat c="#e2402f" /></mesh>
    ))}
    <mesh position={[0.15, 0.96, 0.3]} rotation={[0, 0.4, Math.PI / 2]}><cylinderGeometry args={[0.035, 0.035, 0.42, 8]} /><Mat c="#d8b07a" /></mesh>
    <mesh position={[0.55, 0.98, -0.25]}><cylinderGeometry args={[0.15, 0.09, 0.14, 12]} /><Mat c="#f4f1ea" rough={0.3} /></mesh>
  </group>
);

// Camera rules (measured from the reference ELI5 video, 20 Dec 2026):
// every shot is a locked-off camera with only a slow, steady (linear) zoom of ~1.5 %/s,
// alternating in / out from shot to shot; no orbit, no ease-in/out; shots >= ~2 s (1 s only for reactions).
// (A CSS backdrop-blur depth of field was tried and dropped: it smears and mirrors the edges over the WebGL canvas.)
// Only the last move (fly into Chikoo's eye) is fast.
type V3 = [number, number, number];
type Shot = { from: number; pos: V3; target: V3; zoom: 1 | -1; focus?: [number, number, number] }; // focus: x%, y%, radius% of the sharp oval
const SHOTS: Shot[] = [
  // wide: Shaurya typing on the stool, Chikoo on the island, kitchen behind (2.8 s, in)
  { from: 0, pos: [0.42, 1.65, 3.9], target: [0.16, 1.22, 0.1], zoom: 1 },
  // "Yeh kya?!" + phone reveal: medium front shot on Shaurya (2.9 s, out)
  { from: 85, pos: [0.0, 1.38, 1.9], target: [0.75, 1.12, 0.5], zoom: -1, focus: [50, 48, 34] },
  // "Maine cricket socha tha!": two-shot from the side (1.9 s, in)
  { from: 172, pos: [1.5, 1.45, 2.3], target: [0.1, 1.2, 0.2], zoom: 1 },
  // Chikoo, wise, board behind him (2.4 s, out)
  { from: 229, pos: [-0.39, 1.45, 1.6], target: [-0.32, 1.72, -0.6], zoom: -1 },
  // "AI tera dimaag nahi padhta!": wide from behind Shaurya, Chikoo + board (2.2 s, in)
  { from: 300, pos: [0.98, 1.74, 2.0], target: [-0.3, 1.7, -0.6], zoom: 1 },
  // "Prompt ek recipe hai": Chikoo to camera (1 s, slow in), then the fast fly into his eye
  { from: 365, pos: [EYE[0], EYE[1], 0.85], target: [EYE[0], EYE[1], -1], zoom: 1 },
];
const RATE = 0.015; // zoom per second
const BASE_FOV = 48;

const CameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const idx = SHOTS.findLastIndex((s) => frame >= s.from);
  const shot = SHOTS[idx];
  const end = idx === SHOTS.length - 1 ? ZOOM : SHOTS[idx + 1].from;
  const sec = Math.min(frame, end) - shot.from;
  const D = (end - shot.from) / FPS;
  const z = shot.zoom > 0 ? 1 + RATE * (sec / FPS) : 1 + RATE * (D - sec / FPS);
  let pos = shot.pos;
  if (frame >= ZOOM) {
    const t = interpolate(frame, [ZOOM, L3_HOOK_FRAMES - 2], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
    pos = [EYE[0], EYE[1], 0.85 + (EYE[2] + 0.01 - 0.85) * t];
  }
  camera.fov = (2 * Math.atan(Math.tan((BASE_FOV * Math.PI) / 360) / z) * 180) / Math.PI;
  camera.updateProjectionMatrix();
  camera.position.set(...pos);
  camera.lookAt(...shot.target);
  return null;
};

const env = mouthEnv as number[];
const mouth = (who: string, frame: number) => {
  const l = L.find((x) => frame >= x.f - 2 && frame < x.e);
  if (!l || l.who !== who) return 0;
  return Math.min(1, Math.max(env[frame] ?? 0, (env[frame - 1] ?? 0) * 0.6) * 1.1);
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

const PenguinPhone: React.FC = () => {
  const frame = useCurrentFrame();
  const A = 118, B = 172;
  if (frame < A - 2 || frame > B + 4) return null;
  const inS = interpolate(frame, [A - 4, A + 12], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const outS = interpolate(frame, [B - 4, B + 4], [0, 1], clamp);
  const shake = frame > A + 12 ? Math.sin(frame * 1.7) * 4 * (1 - outS) : 0;
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', background: `rgba(10,15,25,${0.35 * inS * (1 - outS)})` }}>
      <div style={{ width: 560, height: 1060, borderRadius: 70, border: '16px solid #1b1d24', background: '#9ED8FF', overflow: 'hidden', position: 'relative', boxShadow: '0 40px 80px rgba(0,0,0,0.5)',
        transform: `translate(${(1 - inS) * 260 + shake}px, ${(1 - inS) * 420 + outS * 1100 - 120}px) scale(${0.25 + 0.75 * inS}) rotate(${(1 - inS) * -20 + shake * 0.3}deg)`, opacity: Math.min(1, inS * 2) }}>
        <div style={{ position: 'absolute', top: 70, left: 0, right: 0, textAlign: 'center', fontFamily: 'Arial, sans-serif', fontWeight: 800, fontSize: 64, color: '#14325A', lineHeight: 1.05 }}>Cool Penguin<br />Club 😎</div>
        <div style={{ position: 'absolute', top: 300, left: 0, right: 0, textAlign: 'center', fontSize: 300 }}>🐧</div>
        <div style={{ position: 'absolute', top: 395, left: 0, right: 0, textAlign: 'center', fontSize: 130 }}>🕶️</div>
        <div style={{ position: 'absolute', bottom: 80, left: 60, right: 60, height: 100, borderRadius: 26, background: '#14325A', color: 'white', fontFamily: 'Arial, sans-serif', fontWeight: 800, fontSize: 48, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Waddle in! 🐾</div>
      </div>
    </AbsoluteFill>
  );
};

export const W2L3Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const capIdx = L.findLastIndex((l) => frame >= l.f - 3);
  const cap = capIdx >= 0 && frame < ZOOM + 8 ? capIdx : -1;
  const blink = [70, 200].some((b) => frame >= b && frame < b + 4) ? 1 : 0;
  const asking = frame < 85;
  const annoyed = frame >= 85 && frame < 229;
  const facing = frame >= 362;
  const phoneUp = asking ? interpolate(frame, [4, 14], [0.2, 1.15], { ...clamp, easing: Easing.out(Easing.back(2)) }) : annoyed ? 1.0 : 0.3;
  const wobble = annoyed ? Math.sin(frame * 0.9) * 0.02 : asking ? Math.sin(frame * 0.5) * 0.012 : 0;
  const chRot = facing ? interpolate(frame, [362, 370], [0.4, 0], clamp) : 0.4;
  const dark = interpolate(frame, [ZOOM + 12, L3_HOOK_FRAMES - 1], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: '#9fd8c4' }}>
      <Audio src={staticFile('l3fix/hook.wav')} />
      <ThreeCanvas width={width} height={height} shadows camera={{ fov: 48, near: 0.004, far: 50 }}>
        <CameraRig />
        <hemisphereLight args={['#fff4dc', '#5a3a28', 1.15]} />
        <directionalLight position={[-3.5, 4, -1.0]} intensity={2.2} color="#fff0c8" castShadow shadow-mapSize={[2048, 2048]} />
        <directionalLight position={[-1.5, 2.5, 4]} intensity={1.25} color="#fff2e2" />
        <directionalLight position={[4, 3, -2]} intensity={0.5} color="#ffc9a0" />
        <pointLight position={[0.0, 1.7, 1.2]} intensity={1.0} distance={3.5} color="#ffe3b8" />
        <Kitchen frame={frame} />
        <ChalkBoard position={[0.0, 2.25, -1.4]} frame={frame} />
        <Island />
        <group position={CH_POS} scale={CH_SCALE}>
          <Chikoo3D rotation={chRot} talk={mouth('chikoo', frame)} bob={Math.sin(frame * 0.12) * 0.005}
            look={facing ? 0 : frame >= 229 ? -0.25 : 0.7} tilt={frame >= 229 && !facing ? 0.1 : 0}
            pointer={frame >= 236 && !facing ? interpolate(frame, [236, 244], [0.15, 1], clamp) : 0.15} />
        </group>
        <Chair position={SH_POS} rotation={SH_ROT} />
        <Shaurya3D position={SH_POS} rotation={SH_ROT} talk={mouth('shaurya', frame)} lean={asking ? 0.35 : annoyed ? 0.3 : 0}
          smile={asking ? 0.6 : 0} blink={blink} look={annoyed ? 0.1 : 0.5} tilt={annoyed ? 0.15 + Math.sin(frame * 0.15) * 0.04 : 0}
          browUp={asking ? 0.4 : annoyed ? 1 : -0.6} phone={phoneUp} shake={wobble} phoneGlow="#9fb8ff" />
      </ThreeCanvas>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(20,10,5,0.35) 100%)' }} />
      <PenguinPhone />
      {dark > 0 && <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, rgba(0,0,0,0) ${120 - dark * 115}%, rgba(0,0,0,1) ${125 - dark * 110}%)` }} />}
      {cap >= 0 && <Caption text={L[cap].text} who={L[cap].who} f={L[cap].f - 3} />}
    </AbsoluteFill>
  );
};
