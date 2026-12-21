import React, { useMemo } from 'react';
import * as THREE from 'three';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { Chikoo3D, Shaurya3D } from './Characters';
import { HAND } from './board';

// World 4 · Lesson 5 "Mockup to Real": a kid's bedroom at night (no classroom/whiteboard/books).
// Cork board with sticky notes above the bed = the "board". Shaurya sits on the edge of the bed, Chikoo on the bedside table.
// Camera rule for this set: always far, whole room + what they are doing in view (Ansh, 20 Dec 2026).
const Mat: React.FC<{ c: string; rough?: number; e?: string; ei?: number }> = ({ c, rough = 0.85, e, ei = 0 }) => (
  <meshStandardMaterial color={c} flatShading roughness={rough} emissive={e ?? '#000000'} emissiveIntensity={ei} />
);

export const BED = { x: 0.6, z: -2.2, top: 0.45 }; // bed centre (long side along x), top height
export const SH_SEAT: [number, number, number] = [0.5, 0, -1.72];
export const TABLE_TOP: [number, number, number] = [2.05, 0.62, -2.35];

// ---------- cork board (canvas texture with sticky notes) ----------
const BW = 1024, BH = 640;
export type CorkPaint = (g: CanvasRenderingContext2D) => void;
export const CorkBoard: React.FC<{ position: [number, number, number]; paint: CorkPaint; version: string | number }> = ({ position, paint, version }) => {
  const canvas = useMemo(() => { const c = document.createElement('canvas'); c.width = BW; c.height = BH; return c; }, []);
  const tex = useMemo(() => { const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }, [canvas]);
  useMemo(() => {
    const g = canvas.getContext('2d')!;
    g.fillStyle = '#b9895a'; g.fillRect(0, 0, BW, BH);
    for (let i = 0; i < 900; i++) { g.fillStyle = i % 2 ? 'rgba(90,55,25,0.25)' : 'rgba(240,210,160,0.2)'; g.fillRect((i * 97) % BW, (i * 61) % BH, 4, 4); }
    paint(g);
    tex.needsUpdate = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version, canvas, tex]);
  return (
    <group position={position}>
      <mesh position={[0, 0, -0.02]}><boxGeometry args={[1.9, 1.22, 0.04]} /><Mat c="#6b4423" /></mesh>
      <mesh position={[0, 0, 0.002]}><planeGeometry args={[1.8, 1.125]} /><meshStandardMaterial map={tex} roughness={0.95} /></mesh>
    </group>
  );
};
/** a sticky note with hand-written text on the cork board canvas */
export const sticky = (g: CanvasRenderingContext2D, text: string, x: number, y: number, w: number, h: number, bg: string, color = '#232323', size = 54, rot = 0) => {
  g.save(); g.translate(x, y); g.rotate(rot);
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(-w / 2 + 6, -h / 2 + 8, w, h);
  g.fillStyle = bg; g.fillRect(-w / 2, -h / 2, w, h);
  g.fillStyle = '#d9302a'; g.beginPath(); g.arc(0, -h / 2 + 14, 9, 0, Math.PI * 2); g.fill();
  g.fillStyle = color; g.font = `${size}px ${HAND}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, 0, 8);
  g.restore();
};

// ---------- the room ----------
export const Bedroom: React.FC = () => (
  <group>
    {/* floor + round rug */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[14, 14]} /><Mat c="#8a6142" /></mesh>
    {Array.from({ length: 14 }).map((_, i) => (
      <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-6.5 + i, 0.002, 0]}><planeGeometry args={[0.02, 14]} /><Mat c="#6f4c33" /></mesh>
    ))}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.6, 0.006, -0.7]} receiveShadow><circleGeometry args={[1.1, 24]} /><Mat c="#3f8a5a" /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.6, 0.008, -0.7]}><ringGeometry args={[0.85, 0.93, 24]} /><Mat c="#f4c152" /></mesh>
    {/* walls: navy, night */}
    <mesh position={[0, 2.5, -3]} receiveShadow><boxGeometry args={[14, 5, 0.1]} /><Mat c="#2c3d78" /></mesh>
    <mesh position={[-2.6, 2.5, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow><boxGeometry args={[8, 5, 0.1]} /><Mat c="#26356a" /></mesh>
    <mesh position={[3.6, 2.5, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow><boxGeometry args={[8, 5, 0.1]} /><Mat c="#26356a" /></mesh>
    {/* glow-in-the-dark stars on the upper back wall */}
    {[[-1.9, 3.7], [-0.9, 4.0], [0.2, 3.6], [1.4, 4.05], [2.6, 3.7], [-0.3, 4.3], [3.1, 4.2], [-2.2, 4.4]].map(([x, y], i) => (
      <mesh key={i} position={[x, y, -2.94]} rotation={[0, 0, i]}><circleGeometry args={[0.07 + (i % 3) * 0.02, 5]} /><meshBasicMaterial color="#fff3a0" /></mesh>
    ))}
    {/* window with night sky + moon (left of the bed) */}
    <group position={[-1.5, 2.15, -2.93]}>
      <mesh><planeGeometry args={[1.3, 1.5]} /><meshBasicMaterial color="#0f1a3d" /></mesh>
      <mesh position={[0.3, 0.35, 0.002]}><circleGeometry args={[0.2, 20]} /><meshBasicMaterial color="#fffbe6" /></mesh>
      <mesh position={[0.38, 0.42, 0.003]}><circleGeometry args={[0.17, 20]} /><meshBasicMaterial color="#0f1a3d" /></mesh>
      {[[-0.4, 0.5], [-0.2, 0.1], [0.4, -0.3], [-0.45, -0.4], [0.1, -0.1]].map(([x, y], i) => (
        <mesh key={i} position={[x, y, 0.002]}><circleGeometry args={[0.025, 5]} /><meshBasicMaterial color="#ffffff" /></mesh>
      ))}
      {[[0, 0, 0.06, 1.58], [-0.68, 0, 0.08, 1.58], [0.68, 0, 0.08, 1.58]].map(([x, y, w, h], i) => (
        <mesh key={i} position={[x, y, 0.03]}><boxGeometry args={[w, h, 0.05]} /><Mat c="#e9e4d8" /></mesh>
      ))}
      {[0.78, -0.78].map((y) => <mesh key={y} position={[0, y, 0.03]}><boxGeometry args={[1.44, 0.08, 0.06]} /><Mat c="#e9e4d8" /></mesh>)}
      {/* curtains */}
      <mesh position={[-0.85, 0, 0.06]}><boxGeometry args={[0.25, 1.75, 0.05]} /><Mat c="#e8607d" /></mesh>
      <mesh position={[0.85, 0, 0.06]}><boxGeometry args={[0.25, 1.75, 0.05]} /><Mat c="#e8607d" /></mesh>
    </group>
    {/* cricket poster (right) */}
    <group position={[2.85, 2.2, -2.93]} rotation={[0, 0, -0.04]}>
      <mesh><planeGeometry args={[0.7, 0.95]} /><Mat c="#f4c152" /></mesh>
      <mesh position={[0, 0.08, 0.002]} rotation={[0, 0, 0.6]}><planeGeometry args={[0.08, 0.6]} /><Mat c="#a0703f" /></mesh>
      <mesh position={[0.12, -0.18, 0.003]}><circleGeometry args={[0.07, 12]} /><Mat c="#d9302a" /></mesh>
      <mesh position={[0, -0.36, 0.002]}><planeGeometry args={[0.5, 0.08]} /><Mat c="#26408a" /></mesh>
    </group>
    {/* bed: frame, mattress, messy checked blanket, pillow, headboard against the back wall */}
    <group position={[BED.x, 0, BED.z]}>
      <mesh position={[0, 0.17, 0]} castShadow receiveShadow><boxGeometry args={[2.1, 0.3, 1.35]} /><Mat c="#7a5236" /></mesh>
      <mesh position={[0, 0.36, 0]} receiveShadow><boxGeometry args={[2.0, 0.14, 1.28]} /><Mat c="#f1efe6" /></mesh>
      <mesh position={[0, 0.8, -0.72]}><boxGeometry args={[2.1, 1.1, 0.1]} /><Mat c="#7a5236" /></mesh>
      {Array.from({ length: 10 }).map((_, i) => (
        <mesh key={i} position={[-0.75 + (i % 5) * 0.37, 0.445 + (i % 2) * 0.015, -0.05 + Math.floor(i / 5) * 0.5]} rotation={[0, (i % 3) * 0.12, 0]}>
          <boxGeometry args={[0.37, 0.04, 0.5]} /><Mat c={i % 2 ? '#f4c152' : '#3f6fa8'} />
        </mesh>
      ))}
      <mesh position={[0.55, 0.47, 0.35]} rotation={[0.3, 0.4, 0.2]}><boxGeometry args={[0.6, 0.12, 0.45]} /><Mat c="#3f6fa8" /></mesh>
      <mesh position={[-0.65, 0.5, -0.42]} scale={[1, 0.45, 0.7]}><sphereGeometry args={[0.32, 12, 8]} /><Mat c="#ffffff" /></mesh>
    </group>
    {/* bedside table + lamp + glass of water (Chikoo sits here) */}
    <group position={[TABLE_TOP[0], 0, TABLE_TOP[2]]}>
      <mesh position={[0, 0.3, 0]} castShadow><boxGeometry args={[0.6, 0.6, 0.5]} /><Mat c="#e9e4d8" /></mesh>
      <mesh position={[0, 0.3, 0.255]}><boxGeometry args={[0.4, 0.12, 0.01]} /><Mat c="#c9c2b2" /></mesh>
      <mesh position={[0.17, 0.62, -0.1]}><cylinderGeometry args={[0.08, 0.1, 0.04, 12]} /><Mat c="#3a3a3e" /></mesh>
      <mesh position={[0.17, 0.78, -0.1]}><cylinderGeometry args={[0.015, 0.015, 0.3, 6]} /><Mat c="#3a3a3e" /></mesh>
      <mesh position={[0.17, 0.98, -0.1]}><cylinderGeometry args={[0.1, 0.17, 0.2, 14, 1, true]} /><meshStandardMaterial color="#ffd58a" emissive="#ffb347" emissiveIntensity={1.4} side={THREE.DoubleSide} /></mesh>
      <mesh position={[-0.2, 0.67, 0.12]}><cylinderGeometry args={[0.035, 0.03, 0.1, 10]} /><meshStandardMaterial color="#cfe8ff" transparent opacity={0.6} /></mesh>
    </group>
    {/* wardrobe (left) */}
    <group position={[-2.35, 0, -1.4]}>
      <mesh position={[0, 1.1, 0]} castShadow><boxGeometry args={[0.45, 2.2, 1.2]} /><Mat c="#a0703f" /></mesh>
      <mesh position={[0.23, 1.1, 0]}><boxGeometry args={[0.01, 2.1, 0.01]} /><Mat c="#6b4423" /></mesh>
      {[-0.08, 0.08].map((z) => <mesh key={z} position={[0.24, 1.1, z]}><boxGeometry args={[0.03, 0.2, 0.03]} /><Mat c="#f4c152" /></mesh>)}
    </group>
    {/* mess on the floor: football, school bag, sock */}
    <mesh position={[-0.9, 0.14, -0.1]}><icosahedronGeometry args={[0.14, 1]} /><Mat c="#ffffff" /></mesh>
    <mesh position={[-0.9, 0.14, -0.1]} rotation={[0.4, 0.3, 0]}><icosahedronGeometry args={[0.142, 0]} /><meshStandardMaterial color="#232323" wireframe /></mesh>
    <group position={[-1.6, 0, -0.6]} rotation={[0, 0.5, 0]}>
      <mesh position={[0, 0.22, 0]}><boxGeometry args={[0.42, 0.44, 0.2]} /><Mat c="#d9302a" /></mesh>
      <mesh position={[0, 0.16, 0.11]}><boxGeometry args={[0.3, 0.18, 0.04]} /><Mat c="#b02420" /></mesh>
    </group>
    <mesh position={[1.7, 0.02, -0.5]} rotation={[-Math.PI / 2, 0, 0.7]}><planeGeometry args={[0.1, 0.3]} /><Mat c="#ffffff" /></mesh>
  </group>
);

// ---------- preview (stills only) ----------
const paintPreview: CorkPaint = (g) => {
  sticky(g, 'Prompt:', 300, 170, 330, 150, '#fff27a', '#232323', 64, -0.05);
  sticky(g, '"better"', 700, 190, 330, 150, '#9fe7ff', '#26408a', 70, 0.04);
  sticky(g, '= 🦄✨🌈', 330, 450, 380, 160, '#ffb3d1', '#232323', 64, 0.03);
  sticky(g, 'header bada karo ✅', 720, 460, 420, 160, '#b8f5b0', '#1a5a2a', 46, -0.04);
};
const Cam: React.FC = () => {
  const camera = useThree((s) => s.camera);
  camera.position.set(0.7, 1.75, 4.6);
  camera.lookAt(0.6, 1.3, -1.6);
  return null;
};
export const BedroomPreview: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: '#1b2550' }}>
      <ThreeCanvas width={width} height={height} shadows camera={{ fov: 50, near: 0.01, far: 50 }}>
        <Cam />
        <hemisphereLight args={['#8fa6ff', '#2a1a10', 0.75]} />
        {/* moonlight through the window */}
        <directionalLight position={[-3, 4, 2]} intensity={0.9} color="#a9c0ff" />
        {/* soft fill from the camera side */}
        <directionalLight position={[0.5, 2.5, 5]} intensity={0.8} color="#ffe2c4" />
        {/* the bedside lamp */}
        <pointLight position={[TABLE_TOP[0] + 0.17, 1.0, TABLE_TOP[2] - 0.1]} intensity={6} distance={4.5} decay={1.6} color="#ffb347" castShadow />
        {/* phone glow on Shaurya */}
        <pointLight position={[SH_SEAT[0] + 0.1, 1.15, SH_SEAT[2] + 0.45]} intensity={1.2} distance={1.2} color="#9fb8ff" />
        <Bedroom />
        <CorkBoard position={[0.6, 2.15, -2.92]} paint={paintPreview} version={0} />
        <group position={TABLE_TOP} scale={1.05}><Chikoo3D rotation={-0.45} bob={Math.sin(frame * 0.12) * 0.005} pointer={0.15} /></group>
        <Shaurya3D position={SH_SEAT} rotation={0.25} lean={-0.35} phone={0.9} smile={0.6} look={0.1} phoneGlow="#ff7ad9" phoneTilt={1} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
