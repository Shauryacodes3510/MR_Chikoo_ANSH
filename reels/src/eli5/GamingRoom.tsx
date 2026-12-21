import React, { useMemo } from 'react';
import * as THREE from 'three';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { Chikoo3D, Shaurya3D } from './Characters';

// World 4 · Lesson 9 "Meet the Real Tools 🤖": a gaming setup room at night. RGB strip lights, gaming chair,
// a desk with two monitors; the BIG monitor = the board (agent popup "Delete ALL files? [YES]").
// Shaurya slouches in the boss chair (half asleep, Kumbhkaran), Chikoo stands on the desk. Camera: always far (Ansh, 20 Dec 2026).
const Mat: React.FC<{ c: string; rough?: number; metal?: number; e?: string; ei?: number }> = ({ c, rough = 0.85, metal = 0, e, ei = 0 }) => (
  <meshStandardMaterial color={c} flatShading roughness={rough} metalness={metal} emissive={e ?? '#000000'} emissiveIntensity={ei} />
);
export const GR_SEAT: [number, number, number] = [0.1, 0.02, -0.75]; // Shaurya in the gaming chair (faces the camera, desk behind him)
export const GR_DESK_TOP: [number, number, number] = [1.55, 0.78, -2.15]; // Chikoo on the desk
export const GR_SCREEN: [number, number, number] = [0.1, 2.05, -2.85];

// ---------- the big monitor: a canvas texture (the board) ----------
const SW = 1024, SH = 576;
export type ScreenPaint = (g: CanvasRenderingContext2D) => void;
export const Monitor: React.FC<{ paint: ScreenPaint; version: string | number; position?: [number, number, number] }> = ({ paint, version, position = GR_SCREEN }) => {
  const canvas = useMemo(() => { const c = document.createElement('canvas'); c.width = SW; c.height = SH; return c; }, []);
  const tex = useMemo(() => { const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }, [canvas]);
  useMemo(() => {
    const g = canvas.getContext('2d')!;
    const gr = g.createLinearGradient(0, 0, SW, SH); gr.addColorStop(0, '#141a3a'); gr.addColorStop(1, '#2a1450');
    g.fillStyle = gr; g.fillRect(0, 0, SW, SH);
    paint(g); tex.needsUpdate = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version, canvas, tex]);
  return (
    <group position={position}>
      <mesh position={[0, 0, -0.03]}><boxGeometry args={[1.86, 1.08, 0.05]} /><Mat c="#111216" rough={0.4} /></mesh>
      <mesh position={[0, 0, 0.0]}><planeGeometry args={[1.76, 0.99]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
      
    </group>
  );
};
/** popup helpers for the screen */
export const popup = (g: CanvasRenderingContext2D, title: string, body: string, btn: string, btnColor = '#e5484d') => {
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(150, 110, 740, 380);
  g.fillStyle = '#ffffff'; g.fillRect(140, 100, 740, 380);
  g.fillStyle = '#5a2fc9'; g.fillRect(140, 100, 740, 70);
  g.fillStyle = '#ffffff'; g.font = 'bold 40px Arial'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(title, 170, 136);
  g.fillStyle = '#141414'; g.font = 'bold 54px Arial'; g.textAlign = 'center'; g.fillText(body, 510, 270);
  g.fillStyle = btnColor; g.fillRect(380, 350, 260, 90);
  g.fillStyle = '#ffffff'; g.font = 'bold 52px Arial'; g.fillText(btn, 510, 397);
};

export const GamingRoom: React.FC<{ alarm?: number; t?: number }> = ({ alarm = 0, t = 0 }) => {
  const rgb = new THREE.Color().setHSL((t * 0.004) % 1, 0.9, 0.55);
  const strip = alarm > 0.5 ? '#ff2a2a' : `#${rgb.getHexString()}`;
  return (
    <group>
      {/* dark floor + fluffy round rug */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[14, 14]} /><Mat c="#2a2638" /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.1, 0.005, -0.7]} receiveShadow><circleGeometry args={[1.25, 28]} /><Mat c="#5a3f8a" /></mesh>
      {/* walls: deep purple-blue */}
      <mesh position={[0, 2.5, -3]} receiveShadow><boxGeometry args={[14, 5, 0.1]} /><Mat c="#24204a" /></mesh>
      <mesh position={[-2.6, 2.5, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow><boxGeometry args={[8, 5, 0.1]} /><Mat c="#1e1b40" /></mesh>
      <mesh position={[3.6, 2.5, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow><boxGeometry args={[8, 5, 0.1]} /><Mat c="#1e1b40" /></mesh>
      {/* RGB light strips: along the ceiling edge and behind the desk */}
      <mesh position={[0, 3.4, -2.93]}><boxGeometry args={[6.2, 0.04, 0.02]} /><meshBasicMaterial color={strip} toneMapped={false} /></mesh>
      <mesh position={[0.1, 0.95, -2.93]}><boxGeometry args={[3.0, 0.03, 0.02]} /><meshBasicMaterial color={strip} toneMapped={false} /></mesh>
      <mesh position={[-2.53, 3.3, 0]} rotation={[0, Math.PI / 2, 0]}><boxGeometry args={[6, 0.04, 0.02]} /><meshBasicMaterial color={strip} toneMapped={false} /></mesh>
      {/* hexagon wall light panels (left) */}
      {([[-1.9, 2.6], [-1.6, 2.8], [-1.6, 2.4], [-1.3, 2.6], [-1.0, 2.8]] as [number, number][]).map(([x, y], i) => (
        <mesh key={i} position={[x, y, -2.93]} rotation={[0, 0, Math.PI / 6]}><circleGeometry args={[0.17, 6]} /><meshBasicMaterial color={['#ff4fd8', '#4fd8ff', '#8a4fff', '#4fffb0', '#ff9a4f'][i]} toneMapped={false} /></mesh>
      ))}
      {/* posters (right): game controller + rocket */}
      <group position={[2.4, 2.4, -2.93]}>
        <mesh><planeGeometry args={[0.75, 1.0]} /><Mat c="#ff4f6a" /></mesh>
        <mesh position={[0, 0.05, 0.002]}><boxGeometry args={[0.45, 0.22, 0.01]} /><Mat c="#1e1b40" /></mesh>
        <mesh position={[-0.12, 0.05, 0.01]}><circleGeometry args={[0.04, 10]} /><Mat c="#4fffb0" /></mesh>
        <mesh position={[0.12, 0.05, 0.01]}><circleGeometry args={[0.04, 10]} /><Mat c="#f4c152" /></mesh>
        <mesh position={[0, -0.33, 0.002]}><planeGeometry args={[0.5, 0.08]} /><Mat c="#ffffff" /></mesh>
      </group>
      {/* the desk (L-ish), monitors, keyboard, mouse, headphones stand, energy drink */}
      <group position={[0.5, 0, -2.35]}>
        <mesh position={[0, 0.74, 0]} castShadow receiveShadow><boxGeometry args={[3.0, 0.06, 0.9]} /><Mat c="#1b1b22" rough={0.5} /></mesh>
        <mesh position={[0, 0.745, 0.44]}><boxGeometry args={[3.0, 0.02, 0.02]} /><meshBasicMaterial color={strip} toneMapped={false} /></mesh>
        {[[-1.4, 0], [1.4, 0]].map(([x], i) => <mesh key={i} position={[x, 0.36, 0]}><boxGeometry args={[0.08, 0.72, 0.8]} /><Mat c="#111216" /></mesh>)}
        {/* side monitor (right, angled) */}
        <group position={[1.05, 1.2, -0.1]} rotation={[0, -0.45, 0]}>
          <mesh><boxGeometry args={[0.8, 0.5, 0.04]} /><Mat c="#111216" /></mesh>
          <mesh position={[0, 0, 0.021]}><planeGeometry args={[0.74, 0.44]} /><meshBasicMaterial color="#1a3a2a" /></mesh>
          {Array.from({ length: 5 }).map((_, i) => <mesh key={i} position={[-0.2 + (i % 2) * 0.05, 0.15 - i * 0.07, 0.022]}><planeGeometry args={[0.3 + (i % 3) * 0.08, 0.025]} /><meshBasicMaterial color="#4fffb0" /></mesh>)}
          <mesh position={[0, -0.35, -0.05]}><boxGeometry args={[0.06, 0.25, 0.04]} /><Mat c="#111216" /></mesh>
        </group>
        <mesh position={[-0.4, 0.785, 0.2]}><boxGeometry args={[0.85, 0.03, 0.26]} /><Mat c="#24242c" /></mesh>
        {Array.from({ length: 12 }).map((_, i) => <mesh key={i} position={[-0.78 + i * 0.07, 0.803, 0.2]}><boxGeometry args={[0.05, 0.01, 0.2]} /><meshBasicMaterial color={['#ff4fd8', '#4fd8ff', '#8a4fff'][i % 3]} toneMapped={false} /></mesh>)}
        <mesh position={[0.25, 0.79, 0.22]} scale={[1, 0.5, 1.4]}><sphereGeometry args={[0.05, 10, 8]} /><Mat c="#24242c" /></mesh>
        <mesh position={[-1.1, 0.86, 0.1]}><cylinderGeometry args={[0.04, 0.04, 0.16, 10]} /><Mat c="#4fffb0" /></mesh>
        {/* PC tower with glass side glowing */}
        <group position={[-1.15, 0, 0.1]}>
          <mesh position={[0, 0.3, 0]}><boxGeometry args={[0.28, 0.58, 0.55]} /><Mat c="#111216" /></mesh>
          <mesh position={[0.141, 0.3, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[0.5, 0.5]} /><meshBasicMaterial color={strip} transparent opacity={0.55} toneMapped={false} /></mesh>
        </group>
      </group>
      {/* gaming chair: Shaurya's throne (seat + tall back with red stripes) */}
      <group position={[GR_SEAT[0], 0, GR_SEAT[2] - 0.08]}>
        <mesh position={[0, 0.42, 0]}><boxGeometry args={[0.6, 0.1, 0.55]} /><Mat c="#141418" /></mesh>
        <mesh position={[0, 0.85, -0.3]} rotation={[-0.12, 0, 0]}><boxGeometry args={[0.6, 0.8, 0.1]} /><Mat c="#141418" /></mesh>
        {[-0.18, 0.18].map((x) => <mesh key={x} position={[x, 0.85, -0.24]} rotation={[-0.12, 0, 0]}><boxGeometry args={[0.07, 0.75, 0.01]} /><Mat c="#e5484d" /></mesh>)}
        <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.04, 0.04, 0.35, 8]} /><Mat c="#3a3a44" metal={0.5} /></mesh>
        {[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[Math.cos(i * 1.256) * 0.28, 0.04, Math.sin(i * 1.256) * 0.28]} rotation={[0, -i * 1.256, 0]}><boxGeometry args={[0.3, 0.04, 0.05]} /><Mat c="#3a3a44" metal={0.5} /></mesh>)}
        {[-0.34, 0.34].map((x) => <mesh key={x} position={[x, 0.62, 0]}><boxGeometry args={[0.06, 0.05, 0.4]} /><Mat c="#141418" /></mesh>)}
      </group>
      {/* bean bag + pizza box + snacks on the floor (mess) */}
      <mesh position={[-1.85, 0.3, -0.5]} scale={[1, 0.65, 1]}><sphereGeometry args={[0.5, 14, 10]} /><Mat c="#3fb6e8" /></mesh>
      <mesh position={[1.6, 0.03, -0.3]} rotation={[0, 0.4, 0]}><boxGeometry args={[0.45, 0.05, 0.45]} /><Mat c="#d9a24a" /></mesh>
      <mesh position={[-1.2, 0.06, 0.4]} rotation={[Math.PI / 2, 0, 0.5]}><cylinderGeometry args={[0.06, 0.06, 0.2, 10]} /><Mat c="#e5484d" /></mesh>
    </group>
  );
};

export const GamingLights: React.FC<{ alarm?: number; t?: number }> = ({ alarm = 0, t = 0 }) => {
  const c = new THREE.Color().setHSL((t * 0.004) % 1, 0.9, 0.55);
  return (
    <>
      <hemisphereLight args={['#8a7aff', '#1a1028', 0.7]} />
      <directionalLight position={[0, 2.5, 5]} intensity={0.85} color="#e6deff" />
      {/* monitor glow on Shaurya */}
      <pointLight position={[0.1, 1.5, -1.9]} intensity={3} distance={3.5} color="#9fb8ff" />
      {/* RGB spill (turns red on the alarm) */}
      <pointLight position={[-1.6, 2.8, -2.3]} intensity={4} distance={5} color={alarm > 0.5 ? '#ff2a2a' : c} />
      <pointLight position={[2.2, 2.6, -1.5]} intensity={3} distance={5} color={alarm > 0.5 ? '#ff2a2a' : '#ff4fd8'} />
    </>
  );
};

// ---------- preview ----------
const paint = (g: CanvasRenderingContext2D) => {
  popup(g, '🤖 Agent', '🗑️ Delete ALL files?', 'YES');
};
const Cam: React.FC<{ pos: [number, number, number]; at: [number, number, number] }> = ({ pos, at }) => {
  const camera = useThree((s) => s.camera); camera.position.set(...pos); camera.lookAt(...at); return null;
};
export const GamingPreview: React.FC = () => {
  const { width, height } = useVideoConfig();
  const frame = useCurrentFrame();
  const shots: [number, number, number][][] = [[[0.3, 1.8, 4.6], [0.2, 1.3, -1.6]], [[-2.1, 1.9, 2.9], [0.6, 1.25, -1.8]], [[2.5, 1.7, 2.9], [-0.1, 1.3, -1.8]]];
  const [pos, at] = shots[Math.min(2, Math.floor(frame / 10))];
  const alarm = frame >= 20 ? 1 : 0;
  return (
    <AbsoluteFill style={{ background: '#24204a' }}>
      <ThreeCanvas width={width} height={height} shadows camera={{ fov: 50, near: 0.01, far: 50 }}>
        <Cam pos={pos} at={at} />
        <GamingLights alarm={alarm} t={frame * 10} />
        <GamingRoom alarm={alarm} t={frame * 10} />
        <Monitor paint={paint} version={0} />
        <group position={GR_DESK_TOP} scale={1.15}><Chikoo3D rotation={-0.5} pointer={0.75} /></group>
        <Shaurya3D position={GR_SEAT} rotation={0.15} lean={-0.4} phone={0.6} smile={0.3} blink={0.6} phoneGlow="#9fb8ff" />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
