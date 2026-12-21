import React from 'react';
import * as THREE from 'three';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { Chikoo3D, Shaurya3D } from './Characters';
import { CorkBoard, sticky, CorkPaint } from './Bedroom';

// World 4 · Lesson 7 "Bug Hunter 🐞": a little detective's office. Wooden desk with a green banker's lamp, magnifying glass,
// case files; behind it the evidence pin board (cork + photos + red string) = the board. Venetian-blind window throws
// stripes of warm afternoon light. Shaurya sits on the client chair in front of the desk, Chikoo stands on the desk
// like the detective. Both hook and CTA play here, from different far angles.
// Camera rule for this set: always far, whole room + what they are doing in view (Ansh, 20 Dec 2026).
const Mat: React.FC<{ c: string; rough?: number; metal?: number; e?: string; ei?: number }> = ({ c, rough = 0.85, metal = 0, e, ei = 0 }) => (
  <meshStandardMaterial color={c} flatShading roughness={rough} metalness={metal} emissive={e ?? '#000000'} emissiveIntensity={ei} />
);

export const D_SEAT: [number, number, number] = [-0.55, 0.02, -0.75]; // Shaurya on the client chair
export const D_DESK_TOP: [number, number, number] = [0.85, 0.82, -1.75]; // Chikoo stands here
export const D_BOARD: [number, number, number] = [0.15, 2.2, -2.92];

/** evidence-board helpers: polaroid photo + red string between pins */
export const polaroid = (g: CanvasRenderingContext2D, emoji: string, x: number, y: number, rot = 0) => {
  g.save(); g.translate(x, y); g.rotate(rot);
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(-70 + 6, -80 + 8, 140, 160);
  g.fillStyle = '#ffffff'; g.fillRect(-70, -80, 140, 160);
  g.fillStyle = '#2b2f3a'; g.fillRect(-58, -68, 116, 110);
  g.font = '76px "Segoe UI Emoji", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(emoji, 0, -12);
  g.fillStyle = '#d9302a'; g.beginPath(); g.arc(0, -70, 9, 0, Math.PI * 2); g.fill();
  g.restore();
};
export const redString = (g: CanvasRenderingContext2D, pts: [number, number][], p = 1) => {
  g.strokeStyle = '#d9302a'; g.lineWidth = 5; g.beginPath();
  const n = pts.length - 1, upto = p * n;
  pts.forEach(([x, y], i) => {
    if (i === 0) { g.moveTo(x, y); return; }
    if (i - 1 >= upto) return;
    const t = Math.min(1, upto - (i - 1)), [px, py] = pts[i - 1];
    g.lineTo(px + (x - px) * t, py + (y - py) * t);
  });
  g.stroke();
};

// ---------- the room ----------
export const DetectiveOffice: React.FC<{ lamp?: number }> = ({ lamp = 1 }) => (
  <group>
    {/* dark wood floor + oval rug */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[14, 14]} /><Mat c="#5a3a26" /></mesh>
    {Array.from({ length: 20 }).map((_, i) => (
      <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-7 + i * 0.7, 0.002, 0]}><planeGeometry args={[0.02, 14]} /><Mat c="#432a1a" /></mesh>
    ))}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.2, 0.006, -0.7]} scale={[1.5, 1, 1]} receiveShadow><circleGeometry args={[1.05, 28]} /><Mat c="#7a2f35" /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.2, 0.008, -0.7]} scale={[1.5, 1, 1]}><ringGeometry args={[0.85, 0.92, 28]} /><Mat c="#d9b45a" /></mesh>
    {/* walls: deep teal with wood wainscoting */}
    <mesh position={[0, 2.5, -3]} receiveShadow><boxGeometry args={[14, 5, 0.1]} /><Mat c="#2f5d5a" /></mesh>
    <mesh position={[0, 0.55, -2.94]}><boxGeometry args={[14, 1.1, 0.03]} /><Mat c="#6b4423" /></mesh>
    <mesh position={[0, 1.12, -2.92]}><boxGeometry args={[14, 0.06, 0.06]} /><Mat c="#8a5a33" /></mesh>
    <mesh position={[-2.6, 2.5, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow><boxGeometry args={[8, 5, 0.1]} /><Mat c="#28504d" /></mesh>
    <mesh position={[-2.54, 0.55, 0]} rotation={[0, Math.PI / 2, 0]}><boxGeometry args={[8, 1.1, 0.03]} /><Mat c="#6b4423" /></mesh>
    <mesh position={[3.6, 2.5, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow><boxGeometry args={[8, 5, 0.1]} /><Mat c="#28504d" /></mesh>
    <mesh position={[3.54, 0.55, 0]} rotation={[0, Math.PI / 2, 0]}><boxGeometry args={[8, 1.1, 0.03]} /><Mat c="#6b4423" /></mesh>
    {/* window with venetian blinds on the right of the back wall */}
    <group position={[2.35, 2.25, -2.93]}>
      <mesh><planeGeometry args={[1.2, 1.5]} /><meshBasicMaterial color="#ffe0a8" /></mesh>
      {Array.from({ length: 12 }).map((_, i) => (
        <mesh key={i} position={[0, -0.66 + i * 0.12, 0.03]} rotation={[0.9, 0, 0]}><boxGeometry args={[1.22, 0.07, 0.01]} /><Mat c="#e9dcc0" /></mesh>
      ))}
      {[[0, 0.79, 1.36, 0.08], [0, -0.79, 1.36, 0.08], [-0.65, 0, 0.08, 1.66], [0.65, 0, 0.08, 1.66]].map(([x, y, w, h], i) => (
        <mesh key={i} position={[x, y, 0.04]}><boxGeometry args={[w, h, 0.06]} /><Mat c="#4a2e1c" /></mesh>
      ))}
    </group>
    {/* blind-stripe light on the floor */}
    {Array.from({ length: 6 }).map((_, i) => (
      <mesh key={i} rotation={[-Math.PI / 2, 0, -0.5]} position={[1.6 - i * 0.12, 0.01, -0.2 + i * 0.25]}><planeGeometry args={[1.4, 0.1]} /><meshBasicMaterial color="#ffd88a" transparent opacity={0.28} /></mesh>
    ))}
    {/* framed "DETECTIVE CHIKOO" diploma + coat rack with detective hat (left) */}
    <group position={[-1.75, 2.35, -2.93]}>
      <mesh><boxGeometry args={[0.6, 0.45, 0.03]} /><Mat c="#d9b45a" metal={0.3} rough={0.5} /></mesh>
      <mesh position={[0, 0, 0.02]}><planeGeometry args={[0.5, 0.35]} /><Mat c="#f5efdc" /></mesh>
      <mesh position={[0, 0.06, 0.025]}><planeGeometry args={[0.36, 0.04]} /><Mat c="#4a2e1c" /></mesh>
      <mesh position={[0, -0.05, 0.025]}><circleGeometry args={[0.05, 12]} /><Mat c="#d9302a" /></mesh>
    </group>
    <group position={[-2.15, 0, -2.3]}>
      <mesh position={[0, 0.9, 0]}><cylinderGeometry args={[0.025, 0.025, 1.8, 8]} /><Mat c="#4a2e1c" /></mesh>
      <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.25, 0.25, 0.04, 12]} /><Mat c="#4a2e1c" /></mesh>
      {/* trench coat */}
      <mesh position={[0.1, 1.25, 0.05]} rotation={[0, 0, -0.05]}><coneGeometry args={[0.26, 0.9, 10, 1, true]} /><meshStandardMaterial color="#b9925a" flatShading roughness={0.9} side={THREE.DoubleSide} /></mesh>
      {/* deerstalker-ish hat on top */}
      <mesh position={[0, 1.86, 0]} scale={[1, 0.6, 1]}><sphereGeometry args={[0.15, 12, 8]} /><Mat c="#8a6a42" /></mesh>
      <mesh position={[0, 1.82, 0]}><cylinderGeometry args={[0.22, 0.22, 0.02, 14]} /><Mat c="#8a6a42" /></mesh>
    </group>
    {/* filing cabinet (right) with a plant on top */}
    <group position={[3.0, 0, -2.3]}>
      <mesh position={[0, 0.65, 0]} castShadow><boxGeometry args={[0.6, 1.3, 0.6]} /><Mat c="#6f7a82" metal={0.35} rough={0.5} /></mesh>
      {[0.3, 0.72, 1.12].map((y) => (
        <group key={y}>
          <mesh position={[0, y, 0.305]}><boxGeometry args={[0.52, 0.36, 0.01]} /><Mat c="#7d8891" metal={0.35} rough={0.5} /></mesh>
          <mesh position={[0, y + 0.08, 0.32]}><boxGeometry args={[0.16, 0.03, 0.03]} /><Mat c="#c9d1d8" metal={0.6} /></mesh>
        </group>
      ))}
      <mesh position={[0, 1.42, 0]}><cylinderGeometry args={[0.12, 0.09, 0.2, 10]} /><Mat c="#c8693f" /></mesh>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} position={[Math.cos(i * 1.3) * 0.08, 1.62, Math.sin(i * 1.3) * 0.08]} rotation={[Math.cos(i * 1.3) * 0.5, 0, Math.sin(i * 1.3) * 0.5]}><coneGeometry args={[0.05, 0.36, 5]} /><Mat c="#3f8a5a" /></mesh>
      ))}
    </group>
    {/* the detective's desk (Chikoo stands on it) */}
    <group position={[0.85, 0, -1.75]}>
      <mesh position={[0, 0.78, 0]} castShadow receiveShadow><boxGeometry args={[1.9, 0.08, 0.9]} /><Mat c="#7a4a2a" /></mesh>
      <mesh position={[0, 0.8, 0]}><boxGeometry args={[1.2, 0.01, 0.6]} /><Mat c="#2f6b47" /></mesh>
      <mesh position={[-0.68, 0.38, 0]}><boxGeometry args={[0.5, 0.74, 0.85]} /><Mat c="#6b4423" /></mesh>
      <mesh position={[0.68, 0.38, 0]}><boxGeometry args={[0.5, 0.74, 0.85]} /><Mat c="#6b4423" /></mesh>
      {[0.2, 0.5].map((y) => <mesh key={y} position={[-0.68, y, 0.43]}><boxGeometry args={[0.08, 0.03, 0.03]} /><Mat c="#d9b45a" metal={0.5} /></mesh>)}
      {/* banker's lamp, green shade, glowing */}
      <group position={[-0.65, 0.82, -0.2]}>
        <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.08, 0.1, 0.04, 12]} /><Mat c="#d9b45a" metal={0.5} rough={0.4} /></mesh>
        <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.012, 0.012, 0.36, 6]} /><Mat c="#d9b45a" metal={0.5} /></mesh>
        <mesh position={[0, 0.38, 0.05]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.6]}><cylinderGeometry args={[0.1, 0.1, 0.36, 14, 1, false, 0, Math.PI]} /><meshStandardMaterial color="#1f7a4a" emissive="#2fae6a" emissiveIntensity={0.25 * lamp} side={THREE.DoubleSide} /></mesh>
        <mesh position={[0, 0.34, 0.05]}><boxGeometry args={[0.3, 0.02, 0.08]} /><meshBasicMaterial color={lamp > 0.5 ? '#fff1c4' : '#6a6450'} /></mesh>
      </group>
      {/* case files + magnifying glass + coffee mug */}
      <mesh position={[0.15, 0.83, 0.1]} rotation={[0, 0.2, 0]}><boxGeometry args={[0.36, 0.03, 0.26]} /><Mat c="#e0b96a" /></mesh>
      <mesh position={[0.18, 0.86, 0.12]} rotation={[0, -0.1, 0]}><boxGeometry args={[0.34, 0.03, 0.24]} /><Mat c="#d9a24a" /></mesh>
      <mesh position={[0.18, 0.878, 0.12]} rotation={[-Math.PI / 2, 0, -0.1]}><planeGeometry args={[0.2, 0.04]} /><Mat c="#d9302a" /></mesh>
      <group position={[-0.25, 0.83, 0.25]} rotation={[-Math.PI / 2, 0, 0.6]}>
        <mesh><torusGeometry args={[0.09, 0.015, 8, 20]} /><Mat c="#d9b45a" metal={0.5} rough={0.4} /></mesh>
        <mesh><circleGeometry args={[0.085, 20]} /><meshStandardMaterial color="#cfeaff" transparent opacity={0.5} /></mesh>
        <mesh position={[0, -0.18, 0]}><boxGeometry args={[0.035, 0.2, 0.03]} /><Mat c="#4a2e1c" /></mesh>
      </group>
      <mesh position={[0.72, 0.88, -0.15]}><cylinderGeometry args={[0.06, 0.055, 0.12, 12]} /><Mat c="#ffffff" /></mesh>
      <mesh position={[0.79, 0.88, -0.15]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.035, 0.01, 6, 12]} /><Mat c="#ffffff" /></mesh>
      {/* old-school phone */}
      <mesh position={[0.45, 0.86, -0.28]}><boxGeometry args={[0.22, 0.08, 0.16]} /><Mat c="#232323" /></mesh>
      <mesh position={[0.45, 0.93, -0.28]} rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[0.025, 0.18, 4, 8]} /><Mat c="#232323" /></mesh>
    </group>
    {/* the client chair (Shaurya sits here) */}
    <group position={[D_SEAT[0], 0, D_SEAT[2] - 0.08]}>
      <mesh position={[0, 0.42, 0]}><boxGeometry args={[0.55, 0.08, 0.5]} /><Mat c="#8a2f35" /></mesh>
      <mesh position={[0, 0.72, -0.25]}><boxGeometry args={[0.55, 0.62, 0.08]} /><Mat c="#8a2f35" /></mesh>
      {[[-0.24, -0.2], [0.24, -0.2], [-0.24, 0.2], [0.24, 0.2]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.2, z]}><boxGeometry args={[0.05, 0.4, 0.05]} /><Mat c="#4a2e1c" /></mesh>
      ))}
    </group>
    {/* ceiling fan-ish hanging lamp */}
    <mesh position={[0.4, 3.9, -1.0]}><cylinderGeometry args={[0.005, 0.005, 1.2, 4]} /><Mat c="#232323" /></mesh>
    <mesh position={[0.4, 3.28, -1.0]}><coneGeometry args={[0.22, 0.16, 16, 1, true]} /><meshStandardMaterial color="#2f6b47" side={THREE.DoubleSide} /></mesh>
  </group>
);

export const OfficeLights: React.FC<{ lamp?: number }> = ({ lamp = 1 }) => (
  <>
    <hemisphereLight args={['#ffe9c8', '#3a2418', 0.7]} />
    {/* warm afternoon sun through the blinds */}
    <directionalLight position={[4, 3.5, -1]} intensity={1.1} color="#ffcf8a" castShadow />
    {/* soft fill from the camera side */}
    <directionalLight position={[0, 2.5, 5]} intensity={0.75} color="#fff0dc" />
    {/* banker's lamp pool on the desk */}
    <pointLight position={[0.2, 1.2, -1.85]} intensity={3.5 * lamp} distance={2.6} decay={1.6} color="#ffe6a8" />
  </>
);

// ---------- preview (stills only) ----------
const paintPreview: CorkPaint = (g) => {
  polaroid(g, '📱', 200, 190, -0.06);
  polaroid(g, '🐞', 820, 180, 0.07);
  sticky(g, '🐞 ???', 520, 150, 300, 140, '#fff27a', '#232323', 60, 0.03);
  sticky(g, 'Bug report: "vibes kharab"', 500, 470, 620, 150, '#ffb3d1', '#232323', 48, -0.03);
  redString(g, [[200, 120], [520, 90], [820, 110], [700, 400], [300, 400], [200, 120]]);
};
const Cam: React.FC<{ pos: [number, number, number]; at: [number, number, number] }> = ({ pos, at }) => {
  const camera = useThree((s) => s.camera);
  camera.position.set(...pos);
  camera.lookAt(...at);
  return null;
};
export const OfficePreview: React.FC = () => {
  const { width, height } = useVideoConfig();
  const frame = useCurrentFrame();
  const shots: [number, number, number][][] = [[[0.3, 1.8, 4.6], [0.2, 1.4, -1.6]], [[-2.1, 1.9, 2.8], [0.5, 1.3, -1.6]], [[2.4, 1.7, 2.9], [-0.1, 1.3, -1.6]]];
  const [pos, at] = shots[Math.min(2, Math.floor(frame / 10))];
  return (
    <AbsoluteFill style={{ background: '#2f5d5a' }}>
      <ThreeCanvas width={width} height={height} shadows camera={{ fov: 50, near: 0.01, far: 50 }}>
        <Cam pos={pos} at={at} />
        <OfficeLights />
        <DetectiveOffice />
        <CorkBoard position={D_BOARD} paint={paintPreview} version={0} />
        <group position={D_DESK_TOP} scale={1.05}><Chikoo3D rotation={-0.25} pointer={0.15} /></group>
        <Shaurya3D position={D_SEAT} rotation={0.45} lean={0.1} phone={0.9} shake={0.02} browUp={0.8} phoneGlow="#ff5a5a" phoneTilt={1} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
