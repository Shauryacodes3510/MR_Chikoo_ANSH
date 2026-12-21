import React from 'react';

// World 4 · Lesson 4 "Design Studio": art room set (no classroom/whiteboard/books).
// Easel with Shaurya's drawing = the "board". Chikoo sits on top of the easel, Shaurya on a low paint stool.
const Mat: React.FC<{ c: string; rough?: number }> = ({ c, rough = 0.85 }) => <meshStandardMaterial color={c} flatShading roughness={rough} />;

const Paper: React.FC<{ p: [number, number, number]; c: string; r?: number; s?: [number, number] }> = ({ p, c, r = 0, s = [0.5, 0.65] }) => (
  <group position={p} rotation={[0, 0, r]}>
    <mesh><planeGeometry args={s} /><Mat c="#fbf7ee" /></mesh>
    <mesh position={[0, 0.02, 0.003]}><circleGeometry args={[s[0] * 0.28, 7]} /><Mat c={c} /></mesh>
    <mesh position={[0, -s[1] * 0.3, 0.003]}><planeGeometry args={[s[0] * 0.7, 0.04]} /><Mat c={c} /></mesh>
    <mesh position={[0, s[1] / 2 - 0.03, 0.005]}><sphereGeometry args={[0.02, 6, 6]} /><Mat c="#e8332c" /></mesh>
  </group>
);

export const ArtRoom: React.FC = () => (
  <group>
    {/* paint-splattered wooden floor */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[14, 14]} /><Mat c="#c79a64" /></mesh>
    {Array.from({ length: 14 }).map((_, i) => (
      <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-6.5 + i, 0.002, 0]}><planeGeometry args={[0.02, 14]} /><Mat c="#a9804f" /></mesh>
    ))}
    {[[-0.9, 0.6, '#e8332c'], [0.7, 1.2, '#2b55c7'], [1.6, -0.4, '#f4c152'], [-1.8, 1.5, '#2f9a4a']].map(([x, z, c], i) => (
      <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[x as number, 0.004, z as number]}><circleGeometry args={[0.12 + i * 0.03, 9]} /><Mat c={c as string} /></mesh>
    ))}
    {/* walls: back = soft lavender, left = peach, with a big skylight window */}
    <mesh position={[0, 2.5, -3]} receiveShadow><boxGeometry args={[14, 5, 0.1]} /><Mat c="#cbbcf0" /></mesh>
    <mesh position={[-3.6, 2.5, 0]} rotation={[0, Math.PI / 2, 0]}><boxGeometry args={[8, 5, 0.1]} /><Mat c="#ffc9a8" /></mesh>
    <mesh position={[1.9, 2.8, -2.94]}><planeGeometry args={[2.2, 1.6]} /><meshBasicMaterial color="#9ad6ff" /></mesh>
    <mesh position={[1.4, 2.4, -2.93]}><circleGeometry args={[0.5, 10]} /><meshBasicMaterial color="#ffffff" /></mesh>
    <mesh position={[2.3, 3.2, -2.93]}><circleGeometry args={[0.35, 10]} /><meshBasicMaterial color="#ffffff" /></mesh>
    {[0.8, 1.9, 3.0].map((x) => <mesh key={x} position={[x, 2.8, -2.9]}><boxGeometry args={[0.07, 1.7, 0.05]} /><Mat c="#ffffff" /></mesh>)}
    {[2.0, 3.6].map((y) => <mesh key={y} position={[1.9, y, -2.9]}><boxGeometry args={[2.3, 0.07, 0.05]} /><Mat c="#ffffff" /></mesh>)}
    {/* drawings pinned on a string across the back wall */}
    <mesh position={[-1.6, 3.35, -2.92]}><boxGeometry args={[2.6, 0.015, 0.015]} /><Mat c="#6b4b36" /></mesh>
    {[['#e8332c', -0.1], ['#2b55c7', 0.08], ['#2f9a4a', -0.06], ['#f6a43a', 0.1]].map(([c, r], i) => (
      <Paper key={i} p={[-2.6 + i * 0.66, 3.0, -2.9]} c={c as string} r={r as number} />
    ))}
    {/* drawings on the left wall */}
    {[['#8a54a8', 0.05], ['#e8332c', -0.08]].map(([c, r], i) => (
      <group key={i} position={[-3.53, 2.4 - i * 0.05, -1.4 + i * 1.0]} rotation={[0, Math.PI / 2, 0]}><Paper p={[0, 0, 0]} c={c as string} r={r as number} s={[0.7, 0.9]} /></group>
    ))}
    {/* low shelf with paint jars + brushes in a cup */}
    <group position={[-2.0, 0, -2.6]}>
      <mesh position={[0, 0.45, 0]} castShadow><boxGeometry args={[2.2, 0.9, 0.5]} /><Mat c="#ffffff" /></mesh>
      {['#e8332c', '#f4c152', '#2f9a4a', '#2b55c7', '#8a54a8', '#f6a43a'].map((c, i) => (
        <group key={c} position={[-0.85 + i * 0.34, 0.98, 0]}>
          <mesh><cylinderGeometry args={[0.09, 0.09, 0.16, 10]} /><meshStandardMaterial color="#e8f4ff" transparent opacity={0.6} /></mesh>
          <mesh position={[0, -0.02, 0]}><cylinderGeometry args={[0.08, 0.08, 0.1, 10]} /><Mat c={c} /></mesh>
        </group>
      ))}
    </group>
    {/* big rolled paper + a crate of crayons on the right */}
    <mesh position={[2.9, 0.6, -1.9]} rotation={[0, 0, 0.12]}><cylinderGeometry args={[0.12, 0.12, 1.2, 10]} /><Mat c="#fbf7ee" /></mesh>
    <mesh position={[2.5, 0.2, -1.5]}><boxGeometry args={[0.6, 0.4, 0.4]} /><Mat c="#2f6f8f" /></mesh>
    {Array.from({ length: 7 }).map((_, i) => (
      <mesh key={i} position={[2.28 + i * 0.07, 0.48, -1.5]}><cylinderGeometry args={[0.025, 0.025, 0.2, 6]} /><Mat c={['#e8332c', '#f4c152', '#2f9a4a', '#2b55c7', '#8a54a8', '#f6a43a', '#e8607d'][i]} /></mesh>
    ))}
    {/* plant */}
    <group position={[3.0, 0, -2.5]}>
      <mesh position={[0, 0.25, 0]}><cylinderGeometry args={[0.22, 0.17, 0.5, 8]} /><Mat c="#e8607d" /></mesh>
      {Array.from({ length: 7 }).map((_, i) => (
        <mesh key={i} position={[Math.cos(i) * 0.16, 0.75 + (i % 3) * 0.16, Math.sin(i) * 0.16]}><icosahedronGeometry args={[0.2, 0]} /><Mat c="#4f9a46" /></mesh>
      ))}
    </group>
  </group>
);

// wooden A-frame easel; children = what is on the canvas (a 1.0 x 1.3 board at the easel's face)
export const Easel: React.FC<{ position: [number, number, number]; rotation?: number; children?: React.ReactNode }> = ({ position, rotation = 0, children }) => (
  <group position={position} rotation={[0, rotation, 0]}>
    {[-0.45, 0.45].map((x) => (
      <mesh key={x} position={[x, 0.95, 0]} rotation={[0.08, 0, x > 0 ? -0.12 : 0.12]} castShadow><boxGeometry args={[0.07, 1.95, 0.07]} /><Mat c="#a0703f" /></mesh>
    ))}
    <mesh position={[0, 0.9, -0.38]} rotation={[-0.35, 0, 0]}><boxGeometry args={[0.07, 1.9, 0.07]} /><Mat c="#a0703f" /></mesh>
    <mesh position={[0, 0.62, 0.04]}><boxGeometry args={[1.05, 0.06, 0.14]} /><Mat c="#8a5a34" /></mesh>
    <group position={[0, 1.33, 0.07]} rotation={[-0.08, 0, 0]}>
      <mesh position={[0, 0, -0.02]}><boxGeometry args={[1.08, 1.38, 0.03]} /><Mat c="#ffffff" /></mesh>
      {children}
    </group>
    <mesh position={[0, 2.06, 0.02]}><boxGeometry args={[0.5, 0.06, 0.12]} /><Mat c="#8a5a34" /></mesh>
  </group>
);

// low round paint stool
export const Stool: React.FC<{ position: [number, number, number] }> = ({ position }) => (
  <group position={position}>
    <mesh position={[0, 0.42, 0]}><cylinderGeometry args={[0.24, 0.24, 0.06, 14]} /><Mat c="#f4c152" /></mesh>
    <mesh position={[0.06, 0.453, 0.05]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.05, 8]} /><Mat c="#e8332c" /></mesh>
    {[0, 2.1, 4.2].map((a) => (
      <mesh key={a} position={[Math.cos(a) * 0.16, 0.2, Math.sin(a) * 0.16]}><cylinderGeometry args={[0.025, 0.025, 0.4, 6]} /><Mat c="#8a5a34" /></mesh>
    ))}
  </group>
);

