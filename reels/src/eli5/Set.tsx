import React, { useMemo } from 'react';
import * as THREE from 'three';

const Mat: React.FC<{ c: string; rough?: number; emissive?: string }> = ({ c, rough = 0.85, emissive }) => (
  <meshStandardMaterial color={c} flatShading roughness={rough} emissive={emissive ?? '#000'} />
);

// ---------- Whiteboard: a canvas texture repainted every frame by `paint` ----------
export const BOARD_W = 1024;
export const BOARD_H = 666;
export type BoardPaint = (g: CanvasRenderingContext2D) => void;

export const Whiteboard: React.FC<{ position: [number, number, number]; paint: BoardPaint; version: string | number }> = ({ position, paint, version }) => {
  const canvas = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = BOARD_W;
    c.height = BOARD_H;
    return c;
  }, []);
  const texture = useMemo(() => {
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, [canvas]);

  // draw synchronously so the frame being rendered already has the right board
  useMemo(() => {
    const g = canvas.getContext('2d')!;
    g.fillStyle = '#f7f7f2';
    g.fillRect(0, 0, BOARD_W, BOARD_H);
    paint(g);
    texture.needsUpdate = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version, canvas, texture]);

  return (
    <group position={position}>
      {/* frame */}
      <mesh position={[0, 0, -0.03]}><boxGeometry args={[2.1, 1.42, 0.05]} /><Mat c="#9aa3ad" rough={0.5} /></mesh>
      <mesh>
        <planeGeometry args={[2.0, 1.3]} />
        <meshStandardMaterial map={texture} roughness={0.6} />
      </mesh>
      {/* tray + markers */}
      <mesh position={[0, -0.7, 0.05]}><boxGeometry args={[2.0, 0.04, 0.1]} /><Mat c="#9aa3ad" /></mesh>
      {['#2b55c7', '#d9302a', '#2f9a4a'].map((c, i) => (
        <mesh key={c} position={[-0.3 + i * 0.2, -0.66, 0.06]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.015, 0.015, 0.14, 6]} /><Mat c={c} /></mesh>
      ))}
      {/* stand legs */}
      {[-0.9, 0.9].map((x) => (
        <mesh key={x} position={[x, -1.25, -0.05]}><boxGeometry args={[0.05, 1.1, 0.05]} /><Mat c="#7d858e" /></mesh>
      ))}
    </group>
  );
};

// ---------- Room ----------
export const Room: React.FC = () => (
  <group>
    {/* floor */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[14, 14]} /><Mat c="#6b4b36" /></mesh>
    {/* back wall with a big window */}
    <mesh position={[0, 2.5, -3]} receiveShadow><boxGeometry args={[14, 5, 0.1]} /><Mat c="#e9dcc7" /></mesh>
    <mesh position={[0.6, 2.2, -2.94]}><planeGeometry args={[4.6, 2.6]} /><meshBasicMaterial color="#5b86c4" /></mesh>
    {/* city blocks outside */}
    {[[-1.0, 1.5, 0.9], [-0.1, 1.75, 1.2], [0.9, 1.4, 0.7], [1.7, 1.9, 1.0], [2.5, 1.55, 0.8]].map(([x, h, w], i) => (
      <mesh key={i} position={[x, 0.9 + h / 2, -2.93]}><planeGeometry args={[w, h]} /><meshBasicMaterial color={i % 2 ? '#3d5a86' : '#4a6a98'} /></mesh>
    ))}
    {/* window frame bars */}
    {[-1.7, 0.6, 2.9].map((x) => (
      <mesh key={x} position={[x, 2.2, -2.9]}><boxGeometry args={[0.08, 2.7, 0.06]} /><Mat c="#2b2b2f" /></mesh>
    ))}
    {[0.9, 3.5].map((y) => (
      <mesh key={y} position={[0.6, y, -2.9]}><boxGeometry args={[4.7, 0.08, 0.06]} /><Mat c="#2b2b2f" /></mesh>
    ))}
    {/* bookshelf on the right */}
    <group position={[3.2, 0, -2.6]}>
      <mesh position={[0, 1.1, 0]}><boxGeometry args={[1.1, 2.2, 0.4]} /><Mat c="#7a5236" /></mesh>
      {[0.5, 1.15, 1.8].map((y, r) => (
        <group key={y}>
          {Array.from({ length: 7 }).map((_, i) => (
            <mesh key={i} position={[-0.42 + i * 0.13, y + 0.15, 0.12]}>
              <boxGeometry args={[0.1, 0.3 + ((i * 7 + r * 3) % 4) * 0.03, 0.25]} />
              <Mat c={['#e2b33c', '#3e8d58', '#c9463d', '#3c6ab0', '#e07c32', '#8a54a8', '#e2b33c'][(i + r) % 7]} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
    {/* plant */}
    <group position={[-2.7, 0, -2.4]}>
      <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.2, 0.15, 0.4, 8]} /><Mat c="#c0663c" /></mesh>
      {Array.from({ length: 6 }).map((_, i) => (
        <mesh key={i} position={[Math.cos(i) * 0.15, 0.6 + (i % 3) * 0.15, Math.sin(i) * 0.15]}><icosahedronGeometry args={[0.18, 0]} /><Mat c="#4f9a46" /></mesh>
      ))}
    </group>
  </group>
);

// ---------- Desk, chair, books, mug, phone ----------
export const Desk: React.FC<{ position: [number, number, number] }> = ({ position }) => (
  <group position={position}>
    <mesh position={[0, 0.74, 0]} castShadow receiveShadow><boxGeometry args={[1.5, 0.06, 0.9]} /><Mat c="#b07a4a" /></mesh>
    {[[-0.68, -0.38], [0.68, -0.38], [-0.68, 0.38], [0.68, 0.38]].map(([x, z], i) => (
      <mesh key={i} position={[x, 0.36, z]}><boxGeometry args={[0.06, 0.72, 0.06]} /><Mat c="#7a5236" /></mesh>
    ))}
    {/* mug + pencil cup + notebook */}
    <mesh position={[0.35, 0.82, 0.1]}><cylinderGeometry args={[0.05, 0.05, 0.1, 10]} /><Mat c="#f5f5f5" /></mesh>
    <mesh position={[-0.25, 0.82, 0.05]}><cylinderGeometry args={[0.045, 0.045, 0.11, 8]} /><Mat c="#2d4d5c" /></mesh>
    <mesh position={[0.0, 0.785, 0.15]} rotation={[0, 0.2, 0]}><boxGeometry args={[0.3, 0.03, 0.2]} /><Mat c="#e8607d" /></mesh>
  </group>
);

export const Books: React.FC<{ position: [number, number, number] }> = ({ position }) => (
  <group position={position}>
    {['#3e7d4f', '#7b4a9a', '#e2b33c', '#b8552f'].map((c, i) => (
      <mesh key={c} position={[(i % 2) * 0.02, 0.04 + i * 0.08, 0]} rotation={[0, (i % 2 ? 0.08 : -0.06), 0]} castShadow>
        <boxGeometry args={[0.42, 0.08, 0.3]} /><Mat c={c} />
      </mesh>
    ))}
  </group>
);

export const Chair: React.FC<{ position: [number, number, number]; rotation?: number }> = ({ position, rotation = 0 }) => (
  <group position={position} rotation={[0, rotation, 0]}>
    <mesh position={[0, 0.42, 0]}><boxGeometry args={[0.45, 0.05, 0.45]} /><Mat c="#2f5560" /></mesh>
    <mesh position={[0, 0.75, -0.22]}><boxGeometry args={[0.45, 0.6, 0.05]} /><Mat c="#2f5560" /></mesh>
    {[[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].map(([x, z], i) => (
      <mesh key={i} position={[x, 0.2, z]}><boxGeometry args={[0.04, 0.4, 0.04]} /><Mat c="#1f3a42" /></mesh>
    ))}
  </group>
);
