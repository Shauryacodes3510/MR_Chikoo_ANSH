import React, { useMemo } from 'react';
import * as THREE from 'three';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { Chikoo3D, Shaurya3D } from './Characters';
import { HAND } from './board';

// World 4 · Lesson 10 "BOSS: Chikoo's Home 🏠" (finale): a riverbank. River across the back, rocks, reeds, a small wooden
// jetty, Chikoo's tiny otter hut, trees. A wooden signboard on two posts = the board. Shaurya sits on a rock, Chikoo
// stands on the jetty. `sunset` switches day (hook) → sunset with lanterns + confetti (CTA). Camera: always far (Ansh, 20 Dec 2026).
const Mat: React.FC<{ c: string; rough?: number; metal?: number; e?: string; ei?: number }> = ({ c, rough = 0.85, metal = 0, e, ei = 0 }) => (
  <meshStandardMaterial color={c} flatShading roughness={rough} metalness={metal} emissive={e ?? '#000000'} emissiveIntensity={ei} />
);
export const RV_SEAT: [number, number, number] = [-0.35, 0.18, -0.45]; // Shaurya on the flat rock
export const RV_JETTY_TOP: [number, number, number] = [1.45, 0.32, -1.75]; // Chikoo on the jetty
export const RV_SIGN: [number, number, number] = [-0.85, 1.75, -2.2];

// ---------- wooden signboard (canvas) ----------
const BW = 1024, BH = 560;
export type SignPaint = (g: CanvasRenderingContext2D) => void;
export const Signboard: React.FC<{ paint: SignPaint; version: string | number; position?: [number, number, number] }> = ({ paint, version, position = RV_SIGN }) => {
  const canvas = useMemo(() => { const c = document.createElement('canvas'); c.width = BW; c.height = BH; return c; }, []);
  const tex = useMemo(() => { const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }, [canvas]);
  useMemo(() => {
    const g = canvas.getContext('2d')!;
    g.fillStyle = '#c9925a'; g.fillRect(0, 0, BW, BH);
    for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? '#b98250' : '#d29c64'; g.fillRect(0, i * (BH / 5), BW, BH / 5 - 4); g.fillStyle = '#8a5a33'; g.fillRect(0, (i + 1) * (BH / 5) - 4, BW, 4); }
    paint(g); tex.needsUpdate = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version, canvas, tex]);
  return (
    <group position={position}>
      <mesh position={[0, 0, -0.03]}><boxGeometry args={[1.72, 0.98, 0.06]} /><Mat c="#6b4423" /></mesh>
      <mesh position={[0, 0, 0.002]}><planeGeometry args={[1.62, 0.886]} /><meshStandardMaterial map={tex} roughness={0.95} /></mesh>
      {[-0.7, 0.7].map((x) => <mesh key={x} position={[x, -0.9, -0.06]}><boxGeometry args={[0.09, 1.9, 0.09]} /><Mat c="#6b4423" /></mesh>)}
    </group>
  );
};
export const paintText = (g: CanvasRenderingContext2D, text: string, x: number, y: number, size = 70, color = '#3a2414') => {
  g.fillStyle = color; g.font = `bold ${size}px ${HAND}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, x, y);
};

const Tree: React.FC<{ p: [number, number, number]; s?: number; c?: string }> = ({ p, s = 1, c = '#3f8a5a' }) => (
  <group position={p} scale={s}>
    <mesh position={[0, 0.7, 0]}><cylinderGeometry args={[0.1, 0.14, 1.4, 7]} /><Mat c="#6b4423" /></mesh>
    <mesh position={[0, 1.7, 0]}><icosahedronGeometry args={[0.75, 0]} /><Mat c={c} /></mesh>
    <mesh position={[0.35, 1.4, 0.2]}><icosahedronGeometry args={[0.5, 0]} /><Mat c={c} /></mesh>
  </group>
);

export const Riverside: React.FC<{ sunset?: number; t?: number }> = ({ sunset = 0, t = 0 }) => {
  const sky = new THREE.Color('#8fd0ff').lerp(new THREE.Color('#ff9a6a'), sunset);
  const water = new THREE.Color('#3f9ad0').lerp(new THREE.Color('#c86a7a'), sunset * 0.7);
  return (
    <group>
      {/* sky + far hills */}
      <mesh position={[0, 4, -16]}><planeGeometry args={[60, 16]} /><meshBasicMaterial color={sky} /></mesh>
      {[[-6, -12, 3.2, '#5aa06a'], [0, -13, 4.2, '#4a9060'], [7, -12, 3.5, '#5aa06a']].map(([x, z, r, c], i) => (
        <mesh key={i} position={[x as number, -0.6, z as number]} scale={[1.6, 0.6, 1]}><sphereGeometry args={[r as number, 16, 10]} /><Mat c={c as string} /></mesh>
      ))}
      {sunset > 0.3 && <mesh position={[3, 2.2, -15]}><circleGeometry args={[1.1, 24]} /><meshBasicMaterial color="#ffd08a" /></mesh>}
      {/* the river (back), far bank */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, -5.2]}><planeGeometry args={[40, 6]} /><meshStandardMaterial color={water} roughness={0.15} metalness={0.2} /></mesh>
      {Array.from({ length: 14 }).map((_, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-6 + ((i * 1.3 + t * 0.01) % 12), -0.04, -3.4 - (i % 4) * 0.9]}><planeGeometry args={[0.6, 0.03]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.5} /></mesh>
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -9]}><planeGeometry args={[40, 3]} /><Mat c="#5aa06a" /></mesh>
      {/* our bank: grass + sandy edge */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 1.0]} receiveShadow><planeGeometry args={[40, 8]} /><Mat c="#7cc46a" /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, -2.7]}><planeGeometry args={[40, 0.9]} /><Mat c="#e0c890" /></mesh>
      {/* jetty into the river */}
      <group position={[1.45, 0, -2.5]}>
        <mesh position={[0, 0.27, 0.35]} castShadow receiveShadow><boxGeometry args={[1.1, 0.08, 2.4]} /><Mat c="#a0703f" /></mesh>
        {Array.from({ length: 8 }).map((_, i) => <mesh key={i} position={[0, 0.315, -0.75 + i * 0.3]}><boxGeometry args={[1.1, 0.005, 0.02]} /><Mat c="#6b4423" /></mesh>)}
        {[[-0.5, -0.8], [0.5, -0.8], [-0.5, 0.4], [0.5, 0.4]].map(([x, z], i) => <mesh key={i} position={[x, 0.1, z]}><cylinderGeometry args={[0.05, 0.05, 0.5, 6]} /><Mat c="#6b4423" /></mesh>)}
      </group>
      {/* Chikoo's tiny otter hut on the jetty end (round door, leaf roof, fish sign) */}
      <group position={[2.35, 0, -2.6]}>
        <mesh position={[0, 0.5, 0]} castShadow><cylinderGeometry args={[0.45, 0.5, 0.9, 10]} /><Mat c="#c9925a" /></mesh>
        <mesh position={[0, 1.15, 0]}><coneGeometry args={[0.65, 0.6, 10]} /><Mat c="#3f8a5a" /></mesh>
        <mesh position={[-0.2, 0.42, 0.4]} rotation={[0, -0.4, 0]}><circleGeometry args={[0.2, 14]} /><Mat c="#4a2e1c" /></mesh>
        <mesh position={[0.25, 0.75, 0.42]} rotation={[0, 0.4, 0]}><circleGeometry args={[0.09, 12]} /><meshStandardMaterial color="#ffe6a8" emissive="#ffcf6a" emissiveIntensity={0.3 + sunset} /></mesh>
      </group>
      {/* rocks (Shaurya sits on the flat one), reeds, trees, flowers */}
      <mesh position={[RV_SEAT[0], 0.2, RV_SEAT[2] - 0.08]} scale={[1.2, 0.5, 1]}><icosahedronGeometry args={[0.42, 1]} /><Mat c="#9a9a96" /></mesh>
      {([[-1.8, 0.2, -2.6, 0.35], [0.4, 0.12, -2.7, 0.22], [3.0, 0.15, -1.2, 0.3], [-2.4, 0.1, 0.2, 0.2]] as number[][]).map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]} scale={[1.3, 0.7, 1]}><icosahedronGeometry args={[r, 0]} /><Mat c={i % 2 ? '#8a8a86' : '#a8a8a2'} /></mesh>
      ))}
      {Array.from({ length: 16 }).map((_, i) => (
        <mesh key={i} position={[-2.6 + (i % 8) * 0.12 + (i > 7 ? 4.9 : 0), 0.3, -2.95 + (i % 3) * 0.08]} rotation={[0, 0, Math.sin(i + t * 0.05) * 0.12]}><cylinderGeometry args={[0.012, 0.02, 0.6, 4]} /><Mat c="#5a8a3a" /></mesh>
      ))}
      <Tree p={[-2.9, 0, -1.6]} s={1.3} />
      <Tree p={[3.6, 0, -2.2]} s={1.1} c="#4a9a5a" />
      <Tree p={[-3.8, 0, 0.6]} s={1.0} c="#5aa86a" />
      {([[0.6, 0.4, '#ff7ad9'], [-1.0, 0.9, '#f4c152'], [2.1, 0.6, '#ffffff'], [-1.6, -0.6, '#ff7ad9']] as [number, number, string][]).map(([x, z, c], i) => (
        <mesh key={i} position={[x, 0.06, z]}><sphereGeometry args={[0.05, 6, 5]} /><Mat c={c} /></mesh>
      ))}
      {/* sunset only: string of lanterns between the sign and the hut */}
      {sunset > 0.3 && Array.from({ length: 9 }).map((_, i) => {
        const x = -0.8 + i * 0.4, y = 2.25 - Math.sin((i / 8) * Math.PI) * 0.3;
        return <mesh key={i} position={[x, y, -2.3]}><sphereGeometry args={[0.07, 8, 6]} /><meshBasicMaterial color={['#ffcf6a', '#ff7ad9', '#7fe4ff'][i % 3]} /></mesh>;
      })}
      {sunset > 0.3 && <mesh position={[0.8, 2.1, -2.3]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.004, 0.004, 3.3, 4]} /><Mat c="#333" /></mesh>}
    </group>
  );
};

export const RiverLights: React.FC<{ sunset?: number }> = ({ sunset = 0 }) => (
  <>
    <hemisphereLight args={[sunset > 0.5 ? '#ffc0a0' : '#cfeaff', '#4a6a3a', 0.9]} />
    <directionalLight position={sunset > 0.5 ? [5, 2, -6] : [3, 6, 3]} intensity={sunset > 0.5 ? 1.3 : 1.4} color={sunset > 0.5 ? '#ffa070' : '#fff6e0'} castShadow />
    <directionalLight position={[0, 2.5, 5]} intensity={0.7} color="#ffffff" />
    {sunset > 0.5 && <pointLight position={[0.6, 2.0, -2.0]} intensity={3} distance={4} color="#ffcf6a" />}
  </>
);

// ---------- preview ----------
const paintDay = (g: CanvasRenderingContext2D) => {
  paintText(g, "Chikoo's Home 🏠", 512, 150, 84);
  paintText(g, '= ❌ nahi mila 😢', 512, 360, 80, '#b02420');
};
const paintSunset = (g: CanvasRenderingContext2D) => {
  paintText(g, "Chikoo's Home 🏠 ✅ LIVE", 512, 130, 66);
  paintText(g, '🏆 BUILDER', 512, 290, 80, '#26408a');
  paintText(g, 'Next: REVISION 🔁', 512, 440, 64, '#1a5a2a');
};
const Cam: React.FC<{ pos: [number, number, number]; at: [number, number, number] }> = ({ pos, at }) => {
  const camera = useThree((s) => s.camera); camera.position.set(...pos); camera.lookAt(...at); return null;
};
export const RiversidePreview: React.FC = () => {
  const { width, height } = useVideoConfig();
  const frame = useCurrentFrame();
  const shots: [number, number, number][][] = [[[0.3, 1.8, 4.6], [0.2, 1.1, -1.6]], [[-2.2, 1.9, 3.0], [0.6, 1.0, -1.8]], [[2.3, 1.75, 3.7], [0.3, 1.05, -1.6]]];
  const [pos, at] = shots[Math.min(2, Math.floor(frame / 10))];
  const sunset = frame >= 20 ? 1 : 0;
  return (
    <AbsoluteFill style={{ background: '#8fd0ff' }}>
      <ThreeCanvas width={width} height={height} shadows camera={{ fov: 50, near: 0.01, far: 80 }}>
        <Cam pos={pos} at={at} />
        <RiverLights sunset={sunset} />
        <Riverside sunset={sunset} t={frame} />
        <Signboard paint={sunset ? paintSunset : paintDay} version={sunset} />
        <group position={RV_JETTY_TOP} scale={1.15}><Chikoo3D rotation={-0.5} pointer={0.75} /></group>
        <Shaurya3D position={RV_SEAT} rotation={0.3} lean={0} phone={0.9} smile={0.5} phoneGlow="#ffffff" phoneTilt={1} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
