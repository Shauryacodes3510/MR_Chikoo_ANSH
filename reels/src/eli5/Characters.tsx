import React from 'react';

// Low-poly characters built from simple shapes. Units: metres-ish.
// `talk` 0..1 opens the mouth; `look` turns the head (radians, y axis).

const Mat: React.FC<{ c: string; rough?: number }> = ({ c, rough = 0.8 }) => (
  <meshStandardMaterial color={c} roughness={rough} />
);

// ---------- Chikoo: blue otter, red hoodie, black headphones, brown backpack ----------
const BLUE = '#3f86d4';
const BLUE_LIGHT = '#bfe0f7';
const RED = '#d8352f';
const RED_DARK = '#a8231f';
const BROWN = '#8a5a32';

export type ChikooProps = {
  position?: [number, number, number];
  rotation?: number;
  talk?: number;
  look?: number;
  tilt?: number;
  pointer?: number; // 0 = arm down, 1 = pointing at board
  bob?: number;
};

export const Chikoo3D: React.FC<ChikooProps> = ({
  position = [0, 0, 0], rotation = 0, talk = 0, look = 0, tilt = 0, pointer = 1, bob = 0,
}) => {
  const armAngle = 0.25 + pointer * 1.85; // raise the screen-right arm towards the board
  return (
    <group position={[position[0], position[1] + bob, position[2]]} rotation={[0, rotation, 0]}>
      {/* feet */}
      <mesh position={[-0.07, 0.03, 0.02]} scale={[1, 0.5, 1.4]}><sphereGeometry args={[0.055, 24, 18]} /><Mat c={BLUE} /></mesh>
      <mesh position={[0.07, 0.03, 0.02]} scale={[1, 0.5, 1.4]}><sphereGeometry args={[0.055, 24, 18]} /><Mat c={BLUE} /></mesh>
      {/* tail */}
      <mesh position={[0, 0.1, -0.14]} rotation={[-0.9, 0, 0]}><coneGeometry args={[0.05, 0.22, 7]} /><Mat c={BLUE} /></mesh>
      {/* hoodie body */}
      <mesh position={[0, 0.2, 0]} scale={[1, 1.1, 0.9]}><sphereGeometry args={[0.15, 24, 18]} /><Mat c={RED} /></mesh>
      <mesh position={[0, 0.17, 0.125]} scale={[1, 0.6, 0.3]}><sphereGeometry args={[0.08, 24, 18]} /><Mat c={RED_DARK} /></mesh>
      {/* backpack */}
      <mesh position={[0, 0.22, -0.14]}><boxGeometry args={[0.2, 0.2, 0.09]} /><Mat c={BROWN} /></mesh>
      <mesh position={[0, 0.17, -0.19]}><boxGeometry args={[0.14, 0.08, 0.03]} /><Mat c="#6e4425" /></mesh>
      {/* left arm (down) */}
      <group position={[-0.15, 0.27, 0]} rotation={[0, 0, -0.35]}>
        <mesh position={[0, -0.07, 0]}><capsuleGeometry args={[0.035, 0.1, 8, 16]} /><Mat c={RED} /></mesh>
        <mesh position={[0, -0.15, 0]}><sphereGeometry args={[0.035, 24, 18]} /><Mat c={BLUE} /></mesh>
      </group>
      {/* right arm with pointer */}
      <group position={[0.15, 0.27, 0]} rotation={[0, 0, armAngle]}>
        <mesh position={[0, -0.07, 0]}><capsuleGeometry args={[0.035, 0.1, 8, 16]} /><Mat c={RED} /></mesh>
        <mesh position={[0, -0.15, 0]}><sphereGeometry args={[0.035, 24, 18]} /><Mat c={BLUE} /></mesh>
        <mesh position={[0, -0.15 - 0.45, 0.02]}><cylinderGeometry args={[0.008, 0.012, 0.9, 6]} /><Mat c="#f3ead2" /></mesh>
      </group>
      {/* head */}
      <group position={[0, 0.43, 0]} rotation={[0, look, tilt]}>
        <mesh scale={[1.05, 0.95, 1]}><sphereGeometry args={[0.17, 24, 20]} /><Mat c={BLUE} /></mesh>
        {/* muzzle */}
        <mesh position={[0, -0.05, 0.12]} scale={[1.2, 0.8, 0.8]}><sphereGeometry args={[0.08, 24, 18]} /><Mat c={BLUE_LIGHT} /></mesh>
        <mesh position={[0, -0.02, 0.19]} scale={[1.3, 0.9, 0.8]}><sphereGeometry args={[0.025, 24, 18]} /><Mat c="#1d1d2b" rough={0.3} /></mesh>
        {/* mouth */}
        <mesh position={[0, -0.085, 0.175]} scale={[1, 0.25 + talk * 1.2, 0.5]}><sphereGeometry args={[0.025, 24, 18]} /><Mat c="#5a1620" /></mesh>
        {/* eyes */}
        {[-0.065, 0.065].map((x) => (
          <group key={x} position={[x, 0.035, 0.145]}>
            <mesh scale={[1, 1.15, 0.6]}><sphereGeometry args={[0.032, 24, 18]} /><Mat c="#ffffff" rough={0.4} /></mesh>
            <mesh position={[0, -0.003, 0.016]} scale={[1, 1.2, 0.6]}><sphereGeometry args={[0.019, 24, 18]} /><Mat c="#111" rough={0.2} /></mesh>
          </group>
        ))}
        {/* ears */}
        {[-0.13, 0.13].map((x) => (
          <mesh key={x} position={[x, 0.13, -0.02]} scale={[1, 1, 0.6]}><sphereGeometry args={[0.045, 24, 18]} /><Mat c={BLUE} /></mesh>
        ))}
        {/* headphones: band + cups with a small otter-blue logo dot */}
        <mesh position={[0, 0.02, -0.01]} rotation={[0, 0, 0]}><torusGeometry args={[0.185, 0.018, 6, 20, Math.PI]} /><Mat c="#161616" rough={0.4} /></mesh>
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.18, 0.0, 0]}>
            <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.06, 0.06, 0.05, 12]} /><Mat c="#161616" rough={0.4} /></mesh>
            <mesh position={[s * 0.027, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.025, 0.025, 0.005, 10]} /><Mat c={BLUE_LIGHT} /></mesh>
          </group>
        ))}
      </group>
    </group>
  );
};

// ---------- Riya: kid in school uniform ----------
const SKIN = '#c98b62';
const HAIR = '#1e1512';
const SHIRT = '#f4f4f0';
const NAVY = '#26345e';

export type RiyaProps = {
  position?: [number, number, number];
  rotation?: number;
  talk?: number;
  look?: number;
  tilt?: number;
  blink?: number;
  browUp?: number; // -1 flat/annoyed .. 1 surprised
};

export const Riya3D: React.FC<RiyaProps> = ({
  position = [0, 0, 0], rotation = 0, talk = 0, look = 0, tilt = 0, blink = 0, browUp = 0,
}) => (
  <group position={position} rotation={[0, rotation, 0]}>
    {/* seated: hips at y=0.45 */}
    <mesh position={[0, 0.48, 0]}><boxGeometry args={[0.32, 0.12, 0.3]} /><Mat c={NAVY} /></mesh>
    {/* thighs forward, shins down */}
    {[-0.08, 0.08].map((x) => (
      <group key={x}>
        <mesh position={[x, 0.47, 0.18]}><boxGeometry args={[0.11, 0.1, 0.3]} /><Mat c={NAVY} /></mesh>
        <mesh position={[x, 0.24, 0.32]}><boxGeometry args={[0.08, 0.42, 0.08]} /><Mat c={SKIN} /></mesh>
        <mesh position={[x, 0.03, 0.35]}><boxGeometry args={[0.1, 0.06, 0.16]} /><Mat c="#222" /></mesh>
      </group>
    ))}
    {/* torso */}
    <mesh position={[0, 0.74, -0.01]}><boxGeometry args={[0.34, 0.42, 0.2]} /><Mat c={SHIRT} /></mesh>
    {/* tie */}
    <mesh position={[0, 0.76, 0.095]}><boxGeometry args={[0.05, 0.28, 0.015]} /><Mat c={NAVY} /></mesh>
    {/* arms resting forward on the desk */}
    {[-0.21, 0.21].map((x) => (
      <group key={x}>
        <mesh position={[x, 0.8, 0.04]} rotation={[0.5, 0, 0]}><capsuleGeometry args={[0.05, 0.14, 8, 16]} /><Mat c={SHIRT} /></mesh>
        <mesh position={[x * 0.85, 0.8, 0.2]} rotation={[Math.PI / 2, 0, 0]}><capsuleGeometry args={[0.04, 0.24, 8, 16]} /><Mat c={SKIN} /></mesh>
      </group>
    ))}
    {/* neck */}
    <mesh position={[0, 0.98, 0]}><cylinderGeometry args={[0.05, 0.05, 0.08, 8]} /><Mat c={SKIN} /></mesh>
    {/* head */}
    <group position={[0, 1.13, 0]} rotation={[0, look, tilt]}>
      <mesh scale={[1, 1.08, 0.98]}><sphereGeometry args={[0.15, 24, 20]} /><Mat c={SKIN} /></mesh>
      {/* hair: cap + back + two ponytails */}
      <mesh position={[0, 0.035, -0.015]} scale={[1.07, 1.05, 1.07]}><sphereGeometry args={[0.15, 24, 20, 0, Math.PI * 2, 0, Math.PI * 0.5]} /><Mat c={HAIR} /></mesh>
      <mesh position={[0, -0.02, -0.07]} scale={[1.05, 1, 0.8]}><sphereGeometry args={[0.15, 24, 18]} /><Mat c={HAIR} /></mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.15, -0.08, -0.06]} rotation={[0.3, 0, s * 0.2]}><capsuleGeometry args={[0.04, 0.14, 8, 16]} /><Mat c={HAIR} /></mesh>
      ))}
      {/* fringe */}
      <mesh position={[0, 0.1, 0.1]} rotation={[0.5, 0, 0]} scale={[1.6, 0.5, 0.6]}><sphereGeometry args={[0.07, 24, 18]} /><Mat c={HAIR} /></mesh>
      {/* eyes */}
      {[-0.055, 0.055].map((x) => (
        <group key={x} position={[x, 0.0, 0.135]}>
          <mesh scale={[1, 1.3 * (1 - blink * 0.9), 0.5]}><sphereGeometry args={[0.022, 24, 18]} /><Mat c="#111" rough={0.2} /></mesh>
          <mesh position={[0.008, 0.012 * (1 - blink), 0.008]}><sphereGeometry args={[0.006, 24, 18]} /><Mat c="#fff" rough={0.2} /></mesh>
          {/* brow */}
          <mesh position={[0, 0.045 + browUp * 0.015, 0.0]} rotation={[0, 0, (x > 0 ? 1 : -1) * browUp * -0.15]}><boxGeometry args={[0.05, 0.009, 0.01]} /><Mat c={HAIR} /></mesh>
        </group>
      ))}
      {/* nose + mouth */}
      <mesh position={[0, -0.035, 0.15]}><sphereGeometry args={[0.012, 24, 18]} /><Mat c="#b57650" /></mesh>
      <mesh position={[0, -0.08, 0.135]} scale={[1.4, 0.25 + talk * 1.1, 0.5]}><sphereGeometry args={[0.02, 24, 18]} /><Mat c="#5a1f22" /></mesh>
    </group>
  </group>
);

// ---------- Shaurya: teen, short black quiff, denim varsity jacket, white tee ----------
const S_SKIN = '#8a5636';
const S_HAIR = '#141010';
const DENIM = '#3f6fa8';
const DENIM_DARK = '#2c5282';
const TEE = '#f3f3f0';
const JEANS = '#2a3346';

export type ShauryaProps = {
  position?: [number, number, number];
  rotation?: number;
  talk?: number;
  look?: number;
  tilt?: number;
  lean?: number; // -1 lying back .. 1 leaning forward
  smile?: number; // 0 neutral .. 1 big grin
  blink?: number;
  browUp?: number;
  phone?: number; // 0 phone down on lap .. 1 phone held up in front of face
  plead?: number; // 0..1 both hands up, begging
  shake?: number; // phone shake offset
  phoneGlow?: string;
  phoneTilt?: number; // 0 = screen faces Shaurya (default, unchanged); ~1 = hand tilted so the camera can see the screen
  phoneMap?: import('three').Texture; // optional picture on the phone screen
};

export const Shaurya3D: React.FC<ShauryaProps> = ({
  position = [0, 0, 0], rotation = 0, talk = 0, look = 0, tilt = 0, lean = 0, smile = 0.5,
  blink = 0, browUp = 0, phone = 1, plead = 0, shake = 0, phoneGlow = '#dfe8ff', phoneTilt = 0, phoneMap,
}) => {
  const torsoTilt = lean * 0.35;
  // right arm: holds the phone
  const armX = -0.6 - phone * 0.9 - plead * 0.4;
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {/* legs (seated) */}
      <mesh position={[0, 0.48, 0]}><boxGeometry args={[0.34, 0.12, 0.3]} /><Mat c={JEANS} /></mesh>
      {[-0.09, 0.09].map((x) => (
        <group key={x}>
          <mesh position={[x, 0.47, 0.19]}><boxGeometry args={[0.13, 0.12, 0.34]} /><Mat c={JEANS} /></mesh>
          <mesh position={[x, 0.24, 0.35]}><boxGeometry args={[0.11, 0.44, 0.11]} /><Mat c={JEANS} /></mesh>
          <mesh position={[x, 0.03, 0.39]}><boxGeometry args={[0.12, 0.07, 0.2]} /><Mat c="#f2f2f2" /></mesh>
        </group>
      ))}
      {/* upper body pivots at the hips */}
      <group position={[0, 0.52, -0.02]} rotation={[torsoTilt, 0, 0]}>
        {/* jacket torso + open front showing tee */}
        <mesh position={[0, 0.24, 0]} scale={[1, 1.15, 0.72]}><sphereGeometry args={[0.2, 24, 18]} /><Mat c={DENIM} /></mesh>
        <mesh position={[0, 0.26, 0.125]} scale={[0.5, 1.0, 0.25]}><sphereGeometry args={[0.16, 20, 14]} /><Mat c={TEE} /></mesh>
        {/* white collar trim */}
        <mesh position={[0, 0.44, 0.02]} rotation={[Math.PI / 2 + 0.25, 0, 0]}><torusGeometry args={[0.085, 0.022, 8, 20]} /><Mat c="#f5f5f5" /></mesh>
        <mesh position={[0, 0.44, 0.02]} rotation={[Math.PI / 2 + 0.25, 0, 0]}><torusGeometry args={[0.105, 0.012, 8, 20]} /><Mat c={DENIM_DARK} /></mesh>
        {/* left arm: resting, or up when pleading */}
        <group position={[0.2, 0.36, 0]} rotation={[-0.3 - plead * 1.5, 0, 0.15 + plead * 0.2]}>
          <mesh position={[0, -0.13, 0]}><capsuleGeometry args={[0.055, 0.18, 8, 16]} /><Mat c={DENIM} /></mesh>
          <mesh position={[0, -0.25, 0]}><torusGeometry args={[0.05, 0.012, 6, 14]} /><Mat c="#f5f5f5" /></mesh>
          <mesh position={[0, -0.3, 0.02]}><sphereGeometry args={[0.045, 16, 12]} /><Mat c={S_SKIN} /></mesh>
        </group>
        {/* right arm: holding the phone */}
        <group position={[-0.2, 0.36, 0]} rotation={[armX, 0, -0.25 - plead * 0.0]}>
          <mesh position={[0, -0.13, 0]}><capsuleGeometry args={[0.055, 0.18, 8, 16]} /><Mat c={DENIM} /></mesh>
          <mesh position={[0, -0.25, 0]}><torusGeometry args={[0.05, 0.012, 6, 14]} /><Mat c="#f5f5f5" /></mesh>
          <mesh position={[0, -0.3, 0.02]}><sphereGeometry args={[0.045, 16, 12]} /><Mat c={S_SKIN} /></mesh>
          {/* phone */}
          <group position={[shake, -0.34, 0.05]} rotation={[-armX - Math.PI / 2 + 0.2 + phoneTilt * 1.45, phoneTilt * 0.35, 0]}>
            <mesh><boxGeometry args={[0.09, 0.17, 0.012]} /><Mat c="#1b1b1f" rough={0.3} /></mesh>
            <mesh position={[0, 0, 0.007]}><planeGeometry args={[0.08, 0.155]} /><meshBasicMaterial color={phoneMap ? '#ffffff' : phoneGlow} map={phoneMap ?? null} /></mesh>
          </group>
        </group>
        {/* neck + head */}
        <mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.055, 0.06, 0.1, 16]} /><Mat c={S_SKIN} /></mesh>
        <group position={[0, 0.67, 0.01]} rotation={[0, look, tilt]}>
          <mesh scale={[0.95, 1.12, 1]}><sphereGeometry args={[0.15, 28, 22]} /><Mat c={S_SKIN} /></mesh>
          {/* jaw / chin */}
          <mesh position={[0, -0.08, 0.04]} scale={[0.8, 0.6, 0.8]}><sphereGeometry args={[0.12, 20, 14]} /><Mat c={S_SKIN} /></mesh>
          {/* ears */}
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.142, 0, -0.005]} scale={[0.4, 1, 0.7]}><sphereGeometry args={[0.04, 12, 10]} /><Mat c={S_SKIN} /></mesh>
          ))}
          {/* hair: short sides, swept-up quiff on top */}
          <mesh position={[0, 0.05, -0.02]} scale={[1.02, 0.95, 1.02]}><sphereGeometry args={[0.152, 28, 22, 0, Math.PI * 2, 0, Math.PI * 0.52]} /><Mat c={S_HAIR} /></mesh>
          <mesh position={[0.01, 0.16, 0.06]} rotation={[-0.5, 0, 0.15]} scale={[1.25, 0.55, 0.9]}><sphereGeometry args={[0.09, 20, 14]} /><Mat c={S_HAIR} /></mesh>
          <mesh position={[-0.04, 0.17, 0.0]} rotation={[-0.2, 0, 0.3]} scale={[1.1, 0.55, 1]}><sphereGeometry args={[0.09, 20, 14]} /><Mat c={S_HAIR} /></mesh>
          {/* eyes + brows */}
          {[-0.052, 0.052].map((x) => (
            <group key={x} position={[x, 0.01, 0.135]}>
              <mesh scale={[1.15, 1.0 * (1 - blink * 0.9) * (1 - smile * 0.25), 0.5]}><sphereGeometry args={[0.02, 14, 10]} /><Mat c="#0e0b0a" rough={0.2} /></mesh>
              <mesh position={[0.007, 0.008, 0.008]}><sphereGeometry args={[0.005, 8, 6]} /><Mat c="#fff" rough={0.2} /></mesh>
              <mesh position={[0, 0.042 + browUp * 0.014, -0.004]} rotation={[0, 0, (x > 0 ? 1 : -1) * browUp * -0.18]}><boxGeometry args={[0.055, 0.013, 0.012]} /><Mat c={S_HAIR} /></mesh>
            </group>
          ))}
          {/* nose */}
          <mesh position={[0, -0.03, 0.15]} scale={[1.2, 1, 1]}><sphereGeometry args={[0.018, 12, 10]} /><Mat c="#774527" /></mesh>
          {/* mouth: wide grin with teeth when smiling, opens when talking */}
          <mesh position={[0, -0.085, 0.128]} scale={[1.6 + smile * 1.2, 0.3 + talk * 1.1 + smile * 0.5, 0.5]}><sphereGeometry args={[0.02, 14, 10]} /><Mat c="#4a1518" /></mesh>
          {smile > 0.3 && (
            <mesh position={[0, -0.078, 0.137]} scale={[1.4 + smile * 1.0, 0.35, 0.3]}><sphereGeometry args={[0.02, 14, 10]} /><Mat c="#f7f3ea" rough={0.3} /></mesh>
          )}
        </group>
      </group>
    </group>
  );
};
