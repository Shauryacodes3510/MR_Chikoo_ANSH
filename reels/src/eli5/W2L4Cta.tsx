import React, { useMemo } from 'react';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { Chikoo3D, Shaurya3D } from './Characters';
import { ArtRoom, Easel, Stool } from './ArtRoom';
import { HAND, prog, stroke, write } from './board';
import mouthEnv from './l4_mouth.json';

// World 4 · Lesson 4 "Design Studio": 3D CTA rebuilt in the ART ROOM (corrected script, docs/world2-video/W4U1_FIXED_SCRIPTS.md).
// Lines 1-3 reuse the original voice from 4.mp4 (39.07-46.37 s, public/l4fix/orig.wav);
// line 4 is new ("Theek hai, artist sahab! …", audio/w2l4_cta_fix/00.wav -> public/l4fix/l4.wav).
// Camera: ALWAYS FAR (whole room + what they do in view, Ansh 20 Dec 2026); locked-off shots, slow linear zoom ~1.5 %/s alternating in/out.

const FPS = 30;
const ORIG = 219; // frames of original audio (7.3 s)
const L4_LEN = 191; // 6.36 s
export const L4_CTA_FRAMES = ORIG + L4_LEN + 18;
const L = [
  { who: 'shaurya', f: 3, e: 74, text: 'Dekh, maine apna mockup banaya!' },
  { who: 'chikoo', f: 76, e: 160, text: 'Yeh button hai… ya aloo paratha?' },
  { who: 'shaurya', f: 162, e: 219, text: 'Bhai, yeh ART hai!' },
  { who: 'chikoo', f: ORIG + 6, e: ORIG + 182, text: 'Theek hai, artist sahab! Ab tumhari baari: apna logo aur mockup banao!' },
];
const BAARI = ORIG + 84; // "tumhari baari" (~2.8 s into line 4)
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const EASEL_POS: [number, number, number] = [-0.55, 0, -0.4];
const EASEL_ROT = 0.35;
const CH_POS: [number, number, number] = [-0.62, 2.1, -0.35];
const SH_POS: [number, number, number] = [0.7, 0, 0.35];

// ---------- the drawing on the easel (canvas texture) ----------
const CW = 800, CH = 1040;
const paintSheet = (frame: number) => (g: CanvasRenderingContext2D) => {
  g.fillStyle = '#fdfbf4'; g.fillRect(0, 0, CW, CH);
  // wobbly hand-drawn phone screen
  stroke(g, [[230, 120], [560, 112], [575, 520], [568, 860], [240, 872], [222, 500], [230, 120]], 1, '#26408a', 9);
  stroke(g, [[290, 200], [500, 196]], 1, '#26408a', 7);
  stroke(g, [[290, 260], [470, 262]], 1, '#26408a', 7);
  stroke(g, [[290, 320], [520, 316]], 1, '#26408a', 7);
  // the lumpy "button"
  stroke(g, [[330, 620], [360, 560], [430, 575], [470, 545], [520, 600], [500, 670], [450, 700], [400, 680], [345, 690], [330, 620]], 1, '#26408a', 9);
  // label + arrow
  write(g, 'BUTTON?', 190, 470, 1, 54, '#26408a', 'center');
  stroke(g, [[190, 490], [230, 560], [320, 610]], 1, '#26408a', 6);
  write(g, 'ya paratha? 🫓', 400, 790, prog(frame, 120, 14), 60, '#d9302a', 'center');
  write(g, 'TUMHARI BAARI ✏️', 400, 990, prog(frame, BAARI, 14), 72, '#2f8a4a', 'center');
};
const Sheet: React.FC<{ frame: number }> = ({ frame }) => {
  const canvas = useMemo(() => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; return c; }, []);
  const tex = useMemo(() => { const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }, [canvas]);
  useMemo(() => { const g = canvas.getContext('2d')!; g.font = `40px ${HAND}`; paintSheet(frame)(g); tex.needsUpdate = true; }, [frame, canvas, tex]);
  return <mesh position={[0, 0, 0.006]}><planeGeometry args={[1.0, 1.3]} /><meshStandardMaterial map={tex} roughness={0.95} /></mesh>;
};

// ---------- camera: locked-off shots with a slow linear zoom, alternating in/out ----------
type V3 = [number, number, number];
const SHOTS: { from: number; pos: V3; target: V3; zoom: 1 | -1 }[] = [
  // wide from the front-right: Shaurya on the paint stool proudly next to his drawing, Chikoo on top of the easel
  { from: 0, pos: [1.9, 1.6, 4.3], target: [0.0, 1.25, -0.2], zoom: 1 },
  // low angle up at Chikoo on the easel, the drawing below him
  { from: 76, pos: [-1.2, 1.4, 3.9], target: [0.15, 1.35, -0.1], zoom: -1 },
  // high angle from the front, down on offended Shaurya (reaction)
  { from: 162, pos: [2.6, 2.5, 3.0], target: [0.2, 1.0, 0.0], zoom: 1 },
  // from the left, past the drawings on the wall: "Tumhari baari" written on the sheet
  { from: ORIG, pos: [-2.6, 1.6, 3.3], target: [0.3, 1.25, -0.1], zoom: -1 },
  // Chikoo to camera
  { from: ORIG + 110, pos: [0.45, 1.7, 4.5], target: [0.1, 1.3, -0.1], zoom: 1 },
];
const RATE = 0.015;
const BASE_FOV = 48;
const CameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  let idx = 0;
  SHOTS.forEach((s, i) => { if (frame >= s.from) idx = i; });
  const shot = SHOTS[idx];
  const end = idx === SHOTS.length - 1 ? L4_CTA_FRAMES : SHOTS[idx + 1].from;
  const t = (frame - shot.from) / FPS;
  const D = (end - shot.from) / FPS;
  const z = shot.zoom > 0 ? 1 + RATE * t : 1 + RATE * (D - t);
  camera.fov = (2 * Math.atan(Math.tan((BASE_FOV * Math.PI) / 360) / z) * 180) / Math.PI;
  camera.updateProjectionMatrix();
  camera.position.set(...shot.pos);
  camera.lookAt(...shot.target);
  return null;
};

const env = mouthEnv as { orig: number[]; l4: number[] };
const mouth = (who: string, frame: number) => {
  const l = L.find((x) => frame >= x.f - 2 && frame < x.e);
  if (!l || l.who !== who) return 0;
  const e = frame < ORIG ? env.orig : env.l4;
  const i = frame < ORIG ? frame : frame - ORIG;
  return Math.min(1, Math.max(e[i] ?? 0, (e[i - 1] ?? 0) * 0.6) * 1.1);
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

export const W2L4Cta: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  let cap = -1;
  L.forEach((l, i) => { if (frame >= l.f - 3) cap = i; });
  const blink = [50, 140, 260, 370].some((b) => frame >= b && frame < b + 4) ? 1 : 0;
  const proud = frame < 76;
  const offended = frame >= 160 && frame < ORIG + 30;
  const cheer = frame >= ORIG;
  const fade = interpolate(frame, [L4_CTA_FRAMES - 12, L4_CTA_FRAMES - 1], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: '#cbbcf0' }}>
      <Audio src={staticFile('l4fix/orig.wav')} />
      <Sequence from={ORIG}><Audio src={staticFile('l4fix/l4.wav')} /></Sequence>
      <ThreeCanvas width={width} height={height} shadows camera={{ fov: BASE_FOV, near: 0.01, far: 50 }}>
        <CameraRig />
        <hemisphereLight args={['#fff4e6', '#6a4a30', 1.2]} />
        <directionalLight position={[2.5, 4.5, -1]} intensity={2.0} color="#fff6e0" castShadow shadow-mapSize={[2048, 2048]} />
        <directionalLight position={[-1.5, 2.5, 4]} intensity={1.2} color="#fff2e2" />
        <directionalLight position={[-3, 3, 2]} intensity={0.5} color="#ffd2b8" />
        <ArtRoom />
        <Easel position={EASEL_POS} rotation={EASEL_ROT}><Sheet frame={frame} /></Easel>
        <group position={CH_POS} scale={0.9}>
          <Chikoo3D
            rotation={cheer ? 0.55 : 0.5}
            talk={mouth('chikoo', frame)}
            bob={Math.sin(frame * 0.12) * 0.006 + (cheer && frame > BAARI ? Math.abs(Math.sin(frame * 0.35)) * 0.03 : 0)}
            look={frame >= 76 && frame < 162 ? -0.35 : 0}
            tilt={frame >= 76 && frame < 162 ? 0.22 : 0}
            pointer={0.15}
          />
        </group>
        <Stool position={SH_POS} />
        <Shaurya3D
          position={SH_POS}
          rotation={-1.0}
          talk={mouth('shaurya', frame)}
          lean={proud ? 0.25 : offended ? -0.45 : 0.1}
          smile={proud ? 1 : offended ? 0 : 0.6}
          blink={blink}
          look={proud ? 0.4 : offended ? 0.55 : 0.2}
          tilt={offended ? -0.12 : proud ? 0.08 : 0}
          browUp={proud ? 0.5 : offended ? -1 : 0.3}
          phone={0}
          plead={offended ? 0 : proud ? 0.35 : 0}
        />
      </ThreeCanvas>
      {cap >= 0 && <Caption text={L[cap].text} who={L[cap].who} f={L[cap].f - 3} />}
      {fade > 0 && <AbsoluteFill style={{ background: `rgba(0,0,0,${fade})` }} />}
    </AbsoluteFill>
  );
};
