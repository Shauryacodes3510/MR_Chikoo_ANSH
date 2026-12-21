import React, { useMemo } from 'react';
import * as THREE from 'three';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { Chikoo3D, Shaurya3D } from './Characters';
import { GarageBoard, chalk } from './Garage';

// World 4 · Lesson 8 "Ship It 🚀": an Indian rooftop terrace (chhat) at sunset. City skyline behind the parapet
// ("poori duniya dekh sakti hai"), water tank, clothesline, kite, fairy lights. A blackboard leans on the parapet = the board.
// Shaurya sits on a charpai with his phone; Chikoo stands on the water-tank platform. Camera: always far (Ansh, 20 Dec 2026).
const Mat: React.FC<{ c: string; rough?: number; metal?: number; e?: string; ei?: number }> = ({ c, rough = 0.85, metal = 0, e, ei = 0 }) => (
  <meshStandardMaterial color={c} flatShading roughness={rough} metalness={metal} emissive={e ?? '#000000'} emissiveIntensity={ei} />
);
export const R_SEAT: [number, number, number] = [-0.2, 0.02, -0.5]; // Shaurya on the charpai
export const R_TANK_TOP: [number, number, number] = [1.2, 0.62, -1.8]; // Chikoo on the tank platform
export const R_BOARD: [number, number, number] = [-0.95, 1.65, -2.75];

// sunset sky as a big gradient plane far behind
const Sky: React.FC = () => {
  const tex = useMemo(() => {
    const c = document.createElement('canvas'); c.width = 16; c.height = 256;
    const g = c.getContext('2d')!; const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#3a3f8f'); gr.addColorStop(0.45, '#e0708a'); gr.addColorStop(0.75, '#ffb35a'); gr.addColorStop(1, '#ffe0a0');
    g.fillStyle = gr; g.fillRect(0, 0, 16, 256);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, []);
  return <mesh position={[0, 4, -14]}><planeGeometry args={[60, 16]} /><meshBasicMaterial map={tex} /></mesh>;
};
const City: React.FC = () => {
  const b = useMemo(() => Array.from({ length: 34 }, (_, i) => {
    const r = (n: number) => (Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1;
    return { x: -16 + i * 1.0 + Math.abs(r(1)) * 0.4, h: 1.2 + Math.abs(r(2)) * 4.2, w: 0.7 + Math.abs(r(3)) * 0.5, z: -9 - Math.abs(r(4)) * 3, c: ['#5a4a7a', '#6a5285', '#4a3f6a', '#7a5a88'][i % 4], win: i % 3 };
  }), []);
  return (
    <group>
      {b.map((x, i) => (
        <group key={i} position={[x.x, x.h / 2 - 1.2, x.z]}>
          <mesh><boxGeometry args={[x.w, x.h, 0.8]} /><meshBasicMaterial color={x.c} /></mesh>
          {Array.from({ length: Math.floor(x.h / 0.5) }).map((_, j) => (j + i) % (x.win + 2) === 0 && (
            <mesh key={j} position={[(j % 2 ? 0.15 : -0.15), -x.h / 2 + 0.4 + j * 0.45, 0.41]}><planeGeometry args={[0.14, 0.16]} /><meshBasicMaterial color="#ffd88a" /></mesh>
          ))}
        </group>
      ))}
      {/* a temple dome + mobile tower for an Indian skyline */}
      <mesh position={[-5, 0.4, -10]}><sphereGeometry args={[0.8, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshBasicMaterial color="#8a5a6a" /></mesh>
      <mesh position={[6, 1.8, -11]}><cylinderGeometry args={[0.04, 0.12, 6, 4]} /><meshBasicMaterial color="#3a2f4a" /></mesh>
    </group>
  );
};

export const Rooftop: React.FC = () => (
  <group>
    <Sky />
    <City />
    {/* terrace floor: square tiles */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[9, 7]} /><Mat c="#c9a98a" /></mesh>
    {Array.from({ length: 10 }).map((_, i) => <mesh key={'a' + i} rotation={[-Math.PI / 2, 0, 0]} position={[-4.5 + i, 0.002, 0]}><planeGeometry args={[0.02, 7]} /><Mat c="#a98a6a" /></mesh>)}
    {Array.from({ length: 8 }).map((_, i) => <mesh key={'b' + i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, -3.5 + i]}><planeGeometry args={[9, 0.02]} /><Mat c="#a98a6a" /></mesh>)}
    {/* parapet walls: back + sides (low, so the city shows) */}
    <mesh position={[0, 0.5, -3.0]} receiveShadow><boxGeometry args={[9, 1.0, 0.2]} /><Mat c="#e8d8c0" /></mesh>
    <mesh position={[0, 1.02, -3.0]}><boxGeometry args={[9.1, 0.06, 0.3]} /><Mat c="#d0bfa5" /></mesh>
    <mesh position={[-3.2, 0.5, 0]} rotation={[0, Math.PI / 2, 0]}><boxGeometry args={[7, 1.0, 0.2]} /><Mat c="#e0cfb5" /></mesh>
    <mesh position={[3.6, 0.5, 0]} rotation={[0, Math.PI / 2, 0]}><boxGeometry args={[7, 1.0, 0.2]} /><Mat c="#e0cfb5" /></mesh>
    {/* staircase room (mumty) on the left with a door */}
    <group position={[-2.5, 0, -1.6]}>
      <mesh position={[0, 1.3, 0]} castShadow><boxGeometry args={[1.2, 2.6, 1.6]} /><Mat c="#e8b86a" /></mesh>
      <mesh position={[0.61, 1.0, 0.2]}><boxGeometry args={[0.02, 2.0, 0.8]} /><Mat c="#3f6fa8" /></mesh>
      <mesh position={[0, 2.65, 0]}><boxGeometry args={[1.35, 0.1, 1.75]} /><Mat c="#d0a050" /></mesh>
    </group>
    {/* water tank on a brick platform (right) */}
    <group position={[1.55, 0, -2.0]}>
      <mesh position={[0, 0.3, 0]} castShadow><boxGeometry args={[1.3, 0.6, 1.0]} /><Mat c="#b8563a" /></mesh>
      <mesh position={[0.35, 1.1, -0.2]} castShadow><cylinderGeometry args={[0.34, 0.34, 1.0, 18]} /><Mat c="#2a2a2a" rough={0.6} /></mesh>
      {[0.85, 1.25, 1.55].map((y) => <mesh key={y} position={[0.35, y, -0.2]}><torusGeometry args={[0.345, 0.015, 6, 24]} /><Mat c="#3a3a3a" /></mesh>)}
      <mesh position={[0.35, 1.62, -0.2]}><cylinderGeometry args={[0.16, 0.16, 0.06, 14]} /><Mat c="#2a2a2a" /></mesh>
    </group>
    {/* clothesline with clothes */}
    <mesh position={[1.6, 2.05, -2.7]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.006, 0.006, 2.6, 4]} /><Mat c="#444" /></mesh>
    {[0.3, 2.9].map((x) => <mesh key={x} position={[x, 1.03, -2.75]}><cylinderGeometry args={[0.025, 0.025, 2.1, 6]} /><Mat c="#6b4423" /></mesh>)}
    {([[0.6, '#d9302a', 0.5], [1.05, '#3fb6e8', 0.35], [1.5, '#f4c152', 0.45], [2.0, '#3f8a5a', 0.3], [2.5, '#ffffff', 0.4]] as [number, string, number][]).map(([x, c, h], i) => (
      <mesh key={i} position={[x, 2.04 - h / 2, -2.7]} rotation={[0, 0, Math.sin(i) * 0.05]}><boxGeometry args={[0.38, h, 0.02]} /><Mat c={c} /></mesh>
    ))}
    {/* fairy lights draped along the parapet */}
    {Array.from({ length: 30 }).map((_, i) => {
      const x = -3.0 + i * 0.22, y = 1.25 - Math.abs(Math.sin(i * 0.52)) * 0.12;
      return <mesh key={i} position={[x, y, -2.88]}><sphereGeometry args={[0.03, 6, 5]} /><meshBasicMaterial color={['#ffd88a', '#ff9ad0', '#9fe7ff'][i % 3]} /></mesh>;
    })}
    {/* kite stuck on the clothesline post + flowerpots */}
    <group position={[2.9, 2.25, -2.75]} rotation={[0, 0, 0.785]}>
      <mesh><planeGeometry args={[0.45, 0.45]} /><meshStandardMaterial color="#e8336a" side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, 0, 0.003]}><planeGeometry args={[0.03, 0.62]} /><meshBasicMaterial color="#ffffff" /></mesh>
    </group>
    {[[-2.75, 0.6], [-2.75, 1.4], [3.2, 0.4]].map(([x, z], i) => (
      <group key={i} position={[x, 0, z]}>
        <mesh position={[0, 0.15, 0]}><cylinderGeometry args={[0.18, 0.13, 0.3, 12]} /><Mat c="#c8693f" /></mesh>
        <mesh position={[0, 0.42, 0]}><icosahedronGeometry args={[0.22, 0]} /><Mat c={i === 1 ? '#e8336a' : '#3f8a5a'} /></mesh>
      </group>
    ))}
    {/* charpai (woven cot) Shaurya sits on */}
    <group position={[R_SEAT[0], 0, R_SEAT[2] - 0.15]}>
      <mesh position={[0, 0.42, 0]}><boxGeometry args={[1.7, 0.06, 0.85]} /><Mat c="#8a5a33" /></mesh>
      <mesh position={[0, 0.455, 0]}><boxGeometry args={[1.6, 0.02, 0.75]} /><Mat c="#e8d29a" /></mesh>
      {Array.from({ length: 8 }).map((_, i) => <mesh key={i} position={[-0.7 + i * 0.2, 0.467, 0]}><boxGeometry args={[0.02, 0.005, 0.75]} /><Mat c="#c9a860" /></mesh>)}
      {[[-0.8, -0.38], [0.8, -0.38], [-0.8, 0.38], [0.8, 0.38]].map(([x, z], i) => <mesh key={i} position={[x, 0.2, z]}><cylinderGeometry args={[0.04, 0.035, 0.42, 6]} /><Mat c="#6b4423" /></mesh>)}
      {/* pillow + glass of chai */}
      <mesh position={[-0.6, 0.53, -0.1]} scale={[1, 0.4, 0.7]}><sphereGeometry args={[0.2, 10, 8]} /><Mat c="#f4c152" /></mesh>
      <mesh position={[0.7, 0.52, 0.2]}><cylinderGeometry args={[0.035, 0.028, 0.1, 10]} /><meshStandardMaterial color="#c07a3a" transparent opacity={0.85} /></mesh>
    </group>
    {/* blackboard leaning on the parapet (left) on a little easel */}
    <mesh position={[R_BOARD[0], 0.6, R_BOARD[2] + 0.15]} rotation={[0.25, 0, 0]}><boxGeometry args={[0.06, 1.2, 0.06]} /><Mat c="#6b4423" /></mesh>
  </group>
);

export const RooftopLights: React.FC = () => (
  <>
    <hemisphereLight args={['#ffc8a0', '#4a3a5a', 0.85]} />
    {/* low sunset sun from the back-right */}
    <directionalLight position={[5, 2.2, -6]} intensity={1.4} color="#ffb070" castShadow />
    <directionalLight position={[0, 2.5, 5]} intensity={0.75} color="#ffe6d0" />
    <pointLight position={[0, 1.4, -2.6]} intensity={1.5} distance={3} color="#ffd88a" />
  </>
);

// ---------- preview ----------
const paint = (g: CanvasRenderingContext2D) => {
  chalk(g, 'About me:', 512, 130, 84);
  chalk(g, 'Shaurya, 98…', 512, 270, 84, '#f4c152');
  chalk(g, '📵 phone ❌ email ❌', 512, 420, 60, '#ffb3b3');
  chalk(g, 'naam ✅ umar ✅ sapna ✅', 512, 550, 56, '#b8f5b0');
};
const Cam: React.FC<{ pos: [number, number, number]; at: [number, number, number] }> = ({ pos, at }) => {
  const camera = useThree((s) => s.camera); camera.position.set(...pos); camera.lookAt(...at); return null;
};
export const RooftopPreview: React.FC = () => {
  const { width, height } = useVideoConfig();
  const frame = useCurrentFrame();
  const shots: [number, number, number][][] = [[[0.2, 1.7, 4.6], [0.1, 1.3, -1.6]], [[-2.2, 1.9, 3.0], [0.6, 1.2, -1.8]], [[2.4, 1.7, 3.6], [0.35, 1.25, -1.8]]];
  const [pos, at] = shots[Math.min(2, Math.floor(frame / 10))];
  return (
    <AbsoluteFill style={{ background: '#e0708a' }}>
      <ThreeCanvas width={width} height={height} shadows camera={{ fov: 50, near: 0.01, far: 80 }}>
        <Cam pos={pos} at={at} />
        <RooftopLights />
        <Rooftop />
        <GarageBoard paint={paint} version={0} position={R_BOARD} />
        <group position={R_TANK_TOP} scale={1.15}><Chikoo3D rotation={-0.5} pointer={0.75} /></group>
        <Shaurya3D position={R_SEAT} rotation={0.3} lean={0.1} phone={0.9} smile={0.6} phoneGlow="#ffffff" phoneTilt={1} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
