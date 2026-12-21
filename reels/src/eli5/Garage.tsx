import React, { useMemo } from 'react';
import * as THREE from 'three';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { Chikoo3D, Shaurya3D } from './Characters';
import { HAND } from './board';

// World 4 · Lesson 6 "Make it Alive ⚡": a garage workshop. Pegboard of tools, a workbench with a half-built robot
// (the "app that isn't alive yet"), a small chalkboard on the wall = the board. Shaurya sits on an upturned paint bucket
// tapping his phone, Chikoo stands on the workbench next to the robot. Daylight from a roll-up door on the right.
// Camera rule for this set: always far, whole room + what they are doing in view (Ansh, 20 Dec 2026).
const Mat: React.FC<{ c: string; rough?: number; metal?: number; e?: string; ei?: number }> = ({ c, rough = 0.85, metal = 0, e, ei = 0 }) => (
  <meshStandardMaterial color={c} flatShading roughness={rough} metalness={metal} emissive={e ?? '#000000'} emissiveIntensity={ei} />
);

export const G_SEAT: [number, number, number] = [-0.1, 0.02, -0.55]; // Shaurya on the paint bucket
export const G_BENCH_TOP: [number, number, number] = [1.35, 0.92, -2.25]; // Chikoo stands here
export const G_BOARD: [number, number, number] = [-0.95, 2.1, -2.92];

// ---------- chalkboard (canvas texture) ----------
const BW = 1024, BH = 640;
export type GaragePaint = (g: CanvasRenderingContext2D) => void;
export const GarageBoard: React.FC<{ paint: GaragePaint; version: string | number; position?: [number, number, number] }> = ({ paint, version, position = G_BOARD }) => {
  const canvas = useMemo(() => { const c = document.createElement('canvas'); c.width = BW; c.height = BH; return c; }, []);
  const tex = useMemo(() => { const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }, [canvas]);
  useMemo(() => {
    const g = canvas.getContext('2d')!;
    g.fillStyle = '#2f4a3a'; g.fillRect(0, 0, BW, BH);
    for (let i = 0; i < 500; i++) { g.fillStyle = 'rgba(255,255,255,0.025)'; g.fillRect((i * 131) % BW, (i * 47) % BH, 30, 2); }
    paint(g);
    tex.needsUpdate = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version, canvas, tex]);
  return (
    <group position={position}>
      <mesh position={[0, 0, -0.02]}><boxGeometry args={[1.75, 1.13, 0.05]} /><Mat c="#a0703f" /></mesh>
      <mesh position={[0, 0, 0.006]}><planeGeometry args={[1.62, 1.0125]} /><meshStandardMaterial map={tex} roughness={0.95} /></mesh>
      <mesh position={[0, -0.6, 0.05]}><boxGeometry args={[1.6, 0.04, 0.1]} /><Mat c="#a0703f" /></mesh>
    </group>
  );
};
/** chalk text on the garage board */
export const chalk = (g: CanvasRenderingContext2D, text: string, x: number, y: number, size = 64, color = '#f4f1e6') => {
  g.fillStyle = color; g.font = `${size}px ${HAND}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, x, y);
};

// ---------- the half-built robot on the bench (lit eyes off until it's "alive") ----------
export const Robot: React.FC<{ alive?: number }> = ({ alive = 0 }) => (
  <group>
    <mesh position={[0, 0.2, 0]} castShadow><boxGeometry args={[0.38, 0.4, 0.28]} /><Mat c="#9aa6b2" metal={0.3} rough={0.5} /></mesh>
    <mesh position={[0, 0.2, 0.142]}><boxGeometry args={[0.18, 0.14, 0.01]} /><meshStandardMaterial color="#222831" emissive="#3fd1ff" emissiveIntensity={alive * 1.5} /></mesh>
    <mesh position={[0, 0.55, 0]} castShadow><boxGeometry args={[0.32, 0.26, 0.26]} /><Mat c="#b9c3cc" metal={0.3} rough={0.5} /></mesh>
    {[-0.08, 0.08].map((x) => (
      <mesh key={x} position={[x, 0.57, 0.132]}><circleGeometry args={[0.04, 14]} /><meshStandardMaterial color={alive > 0.5 ? '#9ff0ff' : '#3a3f46'} emissive="#3fd1ff" emissiveIntensity={alive * 2} /></mesh>
    ))}
    <mesh position={[0, 0.74, 0]}><cylinderGeometry args={[0.01, 0.01, 0.14, 6]} /><Mat c="#3a3f46" /></mesh>
    <mesh position={[0, 0.82, 0]}><sphereGeometry args={[0.03, 10, 8]} /><meshStandardMaterial color="#d9302a" emissive="#ff4040" emissiveIntensity={0.3 + alive} /></mesh>
    {/* one arm on, the other lying on the bench, loose wires */}
    <mesh position={[-0.24, 0.22, 0]} rotation={[0, 0, 0.25]}><boxGeometry args={[0.08, 0.32, 0.08]} /><Mat c="#9aa6b2" metal={0.3} rough={0.5} /></mesh>
    <mesh position={[0.42, 0.03, 0.12]} rotation={[0, 0.6, Math.PI / 2]}><boxGeometry args={[0.08, 0.32, 0.08]} /><Mat c="#9aa6b2" metal={0.3} rough={0.5} /></mesh>
    <mesh position={[0.22, 0.2, 0.02]} rotation={[0.3, 0, 1.1]}><torusGeometry args={[0.07, 0.008, 6, 14, Math.PI * 1.3]} /><Mat c="#d9302a" /></mesh>
    <mesh position={[0.24, 0.16, -0.04]} rotation={[0.8, 0.2, 0.6]}><torusGeometry args={[0.06, 0.008, 6, 14, Math.PI * 1.2]} /><Mat c="#f4c152" /></mesh>
  </group>
);

const Tool: React.FC<{ p: [number, number]; kind: number }> = ({ p, kind }) => {
  const [x, y] = p;
  if (kind === 0) return ( // hammer
    <group position={[x, y, 0.04]} rotation={[0, 0, 0.1]}>
      <mesh><boxGeometry args={[0.04, 0.34, 0.03]} /><Mat c="#a0703f" /></mesh>
      <mesh position={[0, 0.17, 0]}><boxGeometry args={[0.16, 0.06, 0.05]} /><Mat c="#4a4f57" metal={0.5} rough={0.4} /></mesh>
    </group>
  );
  if (kind === 1) return ( // wrench
    <group position={[x, y, 0.04]} rotation={[0, 0, -0.2]}>
      <mesh><boxGeometry args={[0.04, 0.36, 0.02]} /><Mat c="#b9c3cc" metal={0.6} rough={0.35} /></mesh>
      <mesh position={[0, 0.19, 0]}><torusGeometry args={[0.045, 0.018, 6, 12, Math.PI * 1.5]} /><Mat c="#b9c3cc" metal={0.6} rough={0.35} /></mesh>
    </group>
  );
  if (kind === 2) return ( // screwdriver
    <group position={[x, y, 0.04]}>
      <mesh position={[0, 0.06, 0]}><cylinderGeometry args={[0.03, 0.03, 0.14, 8]} /><Mat c="#d9302a" /></mesh>
      <mesh position={[0, -0.08, 0]}><cylinderGeometry args={[0.008, 0.008, 0.16, 6]} /><Mat c="#b9c3cc" metal={0.6} /></mesh>
    </group>
  );
  return ( // saw
    <group position={[x, y, 0.04]} rotation={[0, 0, 0.05]}>
      <mesh><boxGeometry args={[0.42, 0.13, 0.01]} /><Mat c="#c9d1d8" metal={0.6} rough={0.35} /></mesh>
      <mesh position={[-0.25, 0.01, 0]}><boxGeometry args={[0.1, 0.13, 0.03]} /><Mat c="#f4c152" /></mesh>
    </group>
  );
};

// ---------- the room ----------
export const Garage: React.FC<{ benchGlow?: number }> = ({ benchGlow = 0 }) => (
  <group>
    {/* concrete floor with an oil stain + yellow safety line */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[14, 14]} /><Mat c="#9a9a96" /></mesh>
    {Array.from({ length: 6 }).map((_, i) => (
      <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-4 + i * 1.6, 0.002, 0]}><planeGeometry args={[0.015, 14]} /><Mat c="#83837f" /></mesh>
    ))}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-1.4, 0.004, 0.4]}><circleGeometry args={[0.35, 16]} /><Mat c="#6e6e6a" /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.4, 0.005, -1.55]}><planeGeometry args={[5.5, 0.08]} /><Mat c="#f4c152" /></mesh>
    {/* walls: back = painted brick red-orange, left = grey block, right = open roll-up door with daylight */}
    <mesh position={[0, 2.5, -3]} receiveShadow><boxGeometry args={[14, 5, 0.1]} /><Mat c="#c8693f" /></mesh>
    {Array.from({ length: 16 }).map((_, i) => (
      <mesh key={i} position={[0, 0.15 + i * 0.3, -2.945]}><planeGeometry args={[14, 0.02]} /><Mat c="#a9532f" /></mesh>
    ))}
    <mesh position={[-2.6, 2.5, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow><boxGeometry args={[8, 5, 0.1]} /><Mat c="#8d9399" /></mesh>
    <group position={[3.6, 0, 0]}>
      <mesh position={[0, 3.6, -0.6]} rotation={[0, Math.PI / 2, 0]}><boxGeometry args={[3.2, 2.8, 0.1]} /><Mat c="#8d9399" /></mesh>
      <mesh position={[0, 2.5, -2.6]} rotation={[0, Math.PI / 2, 0]}><boxGeometry args={[0.8, 5, 0.1]} /><Mat c="#8d9399" /></mesh>
      <mesh position={[0, 2.5, 1.4]} rotation={[0, Math.PI / 2, 0]}><boxGeometry args={[0.8, 5, 0.1]} /><Mat c="#8d9399" /></mesh>
      {/* daylight opening + rolled-up door */}
      <mesh position={[0.05, 1.1, -0.6]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[3.2, 2.2]} /><meshBasicMaterial color="#cfeaff" /></mesh>
      <mesh position={[-0.05, 2.3, -0.6]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.16, 0.16, 3.3, 14]} /><Mat c="#d0d4d8" metal={0.4} rough={0.5} /></mesh>
    </group>
    {/* pegboard with tools (centre-right of the back wall) */}
    <group position={[1.2, 2.2, -2.93]}>
      <mesh><boxGeometry args={[2.1, 1.15, 0.03]} /><Mat c="#d9b98a" /></mesh>
      {Array.from({ length: 11 * 6 }).map((_, i) => (
        <mesh key={i} position={[-0.95 + (i % 11) * 0.19, -0.48 + Math.floor(i / 11) * 0.19, 0.017]}><circleGeometry args={[0.012, 6]} /><Mat c="#8a6a42" /></mesh>
      ))}
      {([[-0.75, 0.05, 0], [-0.4, 0.05, 1], [-0.1, 0.12, 2], [0.12, 0.12, 2], [0.5, 0.2, 3], [0.8, -0.1, 1]] as [number, number, number][]).map(([x, y, k], i) => <Tool key={i} p={[x, y]} kind={k} />)}
      {/* tape roll + spray can on a little shelf */}
      <mesh position={[0, -0.42, 0.1]}><boxGeometry args={[1.8, 0.04, 0.18]} /><Mat c="#6b4423" /></mesh>
      <mesh position={[-0.5, -0.34, 0.1]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.06, 0.03, 8, 16]} /><Mat c="#c0c0c0" /></mesh>
      <mesh position={[0.3, -0.29, 0.1]}><cylinderGeometry args={[0.04, 0.04, 0.2, 10]} /><Mat c="#3f8a5a" /></mesh>
      <mesh position={[0.45, -0.31, 0.1]}><cylinderGeometry args={[0.05, 0.05, 0.16, 10]} /><Mat c="#3f6fa8" /></mesh>
    </group>
    {/* workbench along the back wall (Chikoo stands on it, robot on it) */}
    <group position={[0.75, 0, -2.3]}>
      <mesh position={[0, 0.88, 0]} castShadow receiveShadow><boxGeometry args={[2.6, 0.08, 0.85]} /><Mat c="#a0703f" /></mesh>
      {[[-1.2, -0.35], [1.2, -0.35], [-1.2, 0.35], [1.2, 0.35]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.42, z]}><boxGeometry args={[0.08, 0.84, 0.08]} /><Mat c="#6b4423" /></mesh>
      ))}
      <mesh position={[0, 0.25, 0]}><boxGeometry args={[2.4, 0.04, 0.75]} /><Mat c="#6b4423" /></mesh>
      {/* toolbox + paint tins under the bench */}
      <mesh position={[-0.7, 0.38, 0.05]}><boxGeometry args={[0.5, 0.22, 0.28]} /><Mat c="#d9302a" /></mesh>
      <mesh position={[-0.7, 0.51, 0.05]}><boxGeometry args={[0.3, 0.03, 0.04]} /><Mat c="#232323" /></mesh>
      {[0.3, 0.55].map((x, i) => <mesh key={x} position={[x, 0.37, 0]}><cylinderGeometry args={[0.1, 0.1, 0.2, 12]} /><Mat c={i ? '#3f6fa8' : '#f4c152'} /></mesh>)}
      {/* bench lamp with glow */}
      <mesh position={[-1.05, 0.93, -0.25]}><cylinderGeometry args={[0.08, 0.1, 0.03, 12]} /><Mat c="#232323" /></mesh>
      <mesh position={[-1.05, 1.15, -0.2]} rotation={[0.3, 0, 0]}><cylinderGeometry args={[0.012, 0.012, 0.45, 6]} /><Mat c="#232323" /></mesh>
      <mesh position={[-0.95, 1.33, -0.05]} rotation={[0.9, 0, -0.4]}><coneGeometry args={[0.1, 0.16, 12, 1, true]} /><meshStandardMaterial color="#f4c152" emissive="#ffcf6a" emissiveIntensity={0.6} side={THREE.DoubleSide} /></mesh>
      {/* the bench top lights up when the robot comes alive */}
      <mesh position={[0, 0.925, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[2.5, 0.75]} /><meshBasicMaterial color="#7fe4ff" transparent opacity={0.35 * benchGlow} /></mesh>
      <group position={[-0.4, 0.92, 0.05]} rotation={[0, 0.35, 0]}><Robot alive={benchGlow} /></group>
    </group>
    {/* shelving unit on the left wall with boxes */}
    <group position={[-2.3, 0, -1.3]}>
      {[0.05, 0.75, 1.45, 2.15].map((y) => <mesh key={y} position={[0, y + 0.02, 0]}><boxGeometry args={[0.5, 0.04, 1.4]} /><Mat c="#4a4f57" metal={0.3} /></mesh>)}
      {[[-0.68], [0.68]].map(([z]) => <mesh key={z} position={[0, 1.1, z]}><boxGeometry args={[0.5, 2.2, 0.04]} /><Mat c="#4a4f57" metal={0.3} /></mesh>)}
      {([[0.25, -0.35, '#c9a66b'], [0.25, 0.3, '#3f6fa8'], [0.95, -0.2, '#c9a66b'], [0.95, 0.4, '#d9302a'], [1.65, 0, '#c9a66b']] as [number, number, string][]).map(([y, z, c], i) => (
        <mesh key={i} position={[0, y + 0.2, z]}><boxGeometry args={[0.4, 0.36, 0.5]} /><Mat c={c} /></mesh>
      ))}
    </group>
    {/* bicycle leaning on the right wall + tyre on the floor */}
    <group position={[2.9, 0, -2.4]} rotation={[0, -0.4, 0]}>
      {[-0.42, 0.42].map((x) => <mesh key={x} position={[x, 0.33, 0]}><torusGeometry args={[0.3, 0.035, 8, 22]} /><Mat c="#232323" /></mesh>)}
      <mesh position={[0, 0.5, 0]} rotation={[0, 0, 0.9]}><boxGeometry args={[0.04, 0.6, 0.04]} /><Mat c="#3fb6e8" /></mesh>
      <mesh position={[0.08, 0.48, 0]} rotation={[0, 0, -0.7]}><boxGeometry args={[0.04, 0.6, 0.04]} /><Mat c="#3fb6e8" /></mesh>
      <mesh position={[-0.12, 0.76, 0]}><boxGeometry args={[0.2, 0.04, 0.08]} /><Mat c="#232323" /></mesh>
    </group>
    <mesh position={[2.2, 0.08, 0.3]} rotation={[-Math.PI / 2, 0, 0]}><torusGeometry args={[0.28, 0.08, 8, 20]} /><Mat c="#2a2a2a" /></mesh>
    {/* the upturned paint bucket Shaurya sits on */}
    <mesh position={[G_SEAT[0], 0.22, G_SEAT[2] - 0.05]}><cylinderGeometry args={[0.24, 0.2, 0.44, 16]} /><Mat c="#3f6fa8" /></mesh>
    <mesh position={[G_SEAT[0], 0.3, G_SEAT[2] + 0.2]}><boxGeometry args={[0.2, 0.06, 0.01]} /><Mat c="#ffffff" /></mesh>
    {/* traffic cone + extension cable reel for colour */}
    <mesh position={[-1.85, 0.25, 0.8]}><coneGeometry args={[0.18, 0.5, 14]} /><Mat c="#ff7a2a" /></mesh>
    <mesh position={[-1.85, 0.27, 0.8]}><cylinderGeometry args={[0.12, 0.14, 0.07, 14]} /><Mat c="#ffffff" /></mesh>
    <mesh position={[-1.85, 0.02, 0.8]}><boxGeometry args={[0.42, 0.04, 0.42]} /><Mat c="#ff7a2a" /></mesh>
    {/* hanging bulb */}
    <mesh position={[0.4, 3.9, -1.2]}><cylinderGeometry args={[0.005, 0.005, 1.2, 4]} /><Mat c="#232323" /></mesh>
    <mesh position={[0.4, 3.25, -1.2]}><sphereGeometry args={[0.09, 12, 10]} /><meshStandardMaterial color="#fff3c4" emissive="#ffd57a" emissiveIntensity={1.6} /></mesh>
  </group>
);

export const GarageLights: React.FC = () => (
  <>
    <hemisphereLight args={['#fff4e0', '#5a4a3a', 0.8]} />
    {/* daylight from the open door (right) */}
    <directionalLight position={[6, 3, 0]} intensity={1.3} color="#e6f3ff" castShadow />
    {/* soft fill from the camera side */}
    <directionalLight position={[0, 2.5, 5]} intensity={0.7} color="#ffe2c4" />
    {/* hanging bulb */}
    <pointLight position={[0.4, 3.1, -1.2]} intensity={5} distance={5} decay={1.6} color="#ffd57a" />
  </>
);

// ---------- preview (stills only) ----------
const paintPreview: GaragePaint = (g) => {
  chalk(g, 'Mera app:', 512, 150, 84);
  chalk(g, 'tap! tap! tap! 😤', 512, 320, 96, '#f4c152');
  chalk(g, '= photo 📸', 512, 500, 84, '#9fe7ff');
};
const Cam: React.FC<{ pos: [number, number, number]; at: [number, number, number] }> = ({ pos, at }) => {
  const camera = useThree((s) => s.camera);
  camera.position.set(...pos);
  camera.lookAt(...at);
  return null;
};
export const GaragePreview: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const shots: [number, number, number][][] = [[[0.4, 1.8, 4.6], [0.3, 1.3, -1.6]], [[-2.0, 1.9, 2.9], [0.5, 1.2, -1.6]], [[2.5, 1.75, 2.9], [-0.1, 1.2, -1.6]]];
  const [pos, at] = shots[Math.min(2, Math.floor(frame / 10))];
  return (
    <AbsoluteFill style={{ background: '#cfeaff' }}>
      <ThreeCanvas width={width} height={height} shadows camera={{ fov: 50, near: 0.01, far: 50 }}>
        <Cam pos={pos} at={at} />
        <GarageLights />
        <Garage benchGlow={frame >= 20 ? 1 : 0} />
        <GarageBoard paint={paintPreview} version={0} />
        <group position={G_BENCH_TOP} scale={1.05}><Chikoo3D rotation={-0.35} pointer={0.15} /></group>
        <Shaurya3D position={G_SEAT} rotation={0.35} lean={0.1} phone={0.9} smile={0} browUp={0.6} phoneGlow="#ffffff" phoneTilt={1} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
