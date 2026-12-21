import React from 'react';
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig, Easing } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { Chikoo3D, Shaurya3D } from './Characters';
import { Books, Chair, Desk, Room } from './Set';
import { PhoneScreen } from './PhoneScreen';
import timing from './w2l1_open_timing.json';

// Opening (0-15 s) of docs/world2-video/W2_U1_L1_SKIT_MG_SCRIPT.md v5: "Chikoo ne YouTube tod diya".
// Audio: public/eli5/w2l1_open.wav (Chikoo = Puck; Shaurya = Puck pitched down locally).

export const W2L1_OPEN_FRAMES = timing.frames;
const FPS = 30;
const L = timing.lines.map((l) => ({ ...l, f: Math.round(l.start * FPS), e: Math.round((l.start + l.dur) * FPS) }));
const [SNAP1, SNAP2, SNAP3] = timing.snaps;
const ZOOM = timing.zoom;
// L[0] Chikoo "Pata hai…", L[1] "Chalta hai, bas", L[2] "1998", L[3] "Like nahi", L[4] "Mera… YouTube", L[5] "Wapas lagao", L[6] "Deal."

const RAISE = SNAP1 - 14; // Chikoo raises his hand before the first snap
const PHONE_END = SNAP3 + 16; // after the white screen, back to the room
const PLEAD = L[5].f - 4;
const DEAL = L[6].f - 4;

const CHIKOO_POS: [number, number, number] = [-0.55, 1.09, 0.0];
const SH_POS: [number, number, number] = [0.55, 0, 0.55];
const SH_ROT = -1.0;
const SH_HEAD: [number, number, number] = [0.52, 1.17, 0.56];
const CH_HEAD: [number, number, number] = [-0.55, 1.55, 0.0];

type Shot = { from: number; pos: [number, number, number]; to: [number, number, number]; target: [number, number, number] };
const SHOTS: Shot[] = [
  { from: 0, pos: [0.15, 1.6, 3.5], to: [0.15, 1.55, 3.15], target: [0.08, 1.2, 0.1] }, // wide
  { from: L[1].f - 2, pos: [-0.3, 1.25, 1.35], to: [-0.25, 1.22, 1.2], target: SH_HEAD }, // Shaurya CU, ignoring
  { from: RAISE, pos: [-0.35, 1.6, 1.25], to: [-0.4, 1.58, 1.0], target: CH_HEAD }, // Chikoo raises hand
  { from: PHONE_END, pos: [-0.25, 1.22, 1.2], to: [-0.15, 1.2, 1.0], target: SH_HEAD }, // Shaurya CU, heartbroken
  { from: PLEAD, pos: [0.2, 1.5, 3.0], to: [0.2, 1.45, 2.7], target: [0.1, 1.15, 0.15] }, // wide, begging
  { from: DEAL, pos: [-0.35, 1.6, 1.15], to: [-0.4, 1.58, 0.95], target: CH_HEAD }, // Chikoo "Deal."
];

const CameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const camera = useThree((s) => s.camera);
  const idx = SHOTS.findLastIndex((s) => frame >= s.from);
  const shot = SHOTS[idx];
  const end = SHOTS[idx + 1]?.from ?? W2L1_OPEN_FRAMES;
  const t = interpolate(frame, [shot.from, end], [0, 1], { extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad) });
  camera.position.set(
    shot.pos[0] + (shot.to[0] - shot.pos[0]) * t,
    shot.pos[1] + (shot.to[1] - shot.pos[1]) * t,
    shot.pos[2] + (shot.to[2] - shot.pos[2]) * t,
  );
  camera.lookAt(...shot.target);
  return null;
};

const mouth = (who: 'chikoo' | 'shaurya', frame: number) => {
  const m = timing.mouth[who];
  return Math.min(1, Math.max(m[frame] ?? 0, (m[frame - 1] ?? 0) * 0.6) * 1.1);
};

const CAPTIONS = [
  'Pata hai yeh app chalta kaise hai?',
  'Chalta hai, bas.',
  'Yeh 1998 hai kya?!',
  'Like nahi ho raha!',
  'Mera… YouTube…',
  'Wapas lagao! Homework kar lunga!',
  'Deal.',
];

const Caption: React.FC<{ text: string; who: string }> = ({ text, who }) => (
  <div style={{ position: 'absolute', top: 130, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
    <div style={{
      background: 'rgba(20,28,44,0.9)', color: 'white', fontFamily: 'Arial, sans-serif', fontWeight: 800,
      fontSize: 54, lineHeight: 1.25, padding: '20px 34px', borderRadius: 22, maxWidth: 860, textAlign: 'center',
      borderBottom: `8px solid ${who === 'chikoo' ? '#e8332c' : '#3f6fa8'}`,
    }}>{text}</div>
  </div>
);

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export const W2L1Opening: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const inPhone = frame >= SNAP1 && frame < PHONE_END;
  const phoneState = frame < SNAP2 ? 'nocss' : frame < SNAP3 ? 'nojs' : 'blank';
  const phoneFrom = frame < SNAP2 ? SNAP1 : frame < SNAP3 ? SNAP2 : SNAP3;
  const stamp = frame < SNAP2 ? 'CSS ❌' : frame < SNAP3 ? 'JS ❌' : 'HTML ❌';
  const taps = frame >= SNAP2 && frame < SNAP3 ? [8, 18, 26, 32, 37].map((t) => t) : [];

  const capIdx = L.findLastIndex((l) => frame >= l.f - 3);
  const cap = capIdx >= 0 && frame < L[capIdx].e + 12 ? capIdx : -1;

  // Shaurya acting
  const sad = frame >= SNAP3;
  const shLean = frame < SNAP1 ? -0.8 : frame >= PLEAD ? 0.9 : 0.2;
  const shSmile = frame < SNAP1 ? 0.9 : frame >= PLEAD ? 0 : 0;
  const blink = [50, 112, 300, 350].some((b) => frame >= b && frame < b + 4) ? 1 : 0;

  // Chikoo acting
  const raised = frame >= RAISE && frame < SNAP1 + 6;
  const chLook = frame < L[1].f ? 0.6 : frame >= DEAL ? 0.0 : 0.5;

  const zoomP = interpolate(frame, [ZOOM - 4, ZOOM + 10], [0, 1], clamp);

  return (
    <AbsoluteFill style={{ background: '#5b86c4' }}>
      <Audio src={staticFile('eli5/w2l1_open.wav')} />
      {!inPhone && (
        <ThreeCanvas width={width} height={height} shadows camera={{ fov: 50, near: 0.05, far: 50 }}>
          <CameraRig />
          <hemisphereLight args={['#fff1dc', '#5a3f2e', 1.35]} />
          <directionalLight position={[2.5, 5, 4]} intensity={2.0} color="#fff3e0" castShadow shadow-mapSize={[2048, 2048]} />
          <directionalLight position={[-4, 3, 2]} intensity={0.7} color="#bcd4ff" />
          <pointLight position={[0.2, 1.6, 1.4]} intensity={1.2} distance={4} color="#ffe2b8" />
          <Room />
          <Desk position={[-0.35, 0, 0.0]} />
          <Books position={[CHIKOO_POS[0], 0.77, CHIKOO_POS[2]]} />
          <group position={CHIKOO_POS} scale={1.05}>
            <Chikoo3D
              rotation={0.35}
              talk={mouth('chikoo', frame)}
              bob={Math.sin(frame * 0.12) * 0.006}
              look={chLook}
              tilt={frame >= DEAL ? 0.12 : 0}
              pointer={raised ? 1 : 0.1}
            />
          </group>
          <Chair position={SH_POS} rotation={SH_ROT} />
          <Shaurya3D
            position={SH_POS}
            rotation={SH_ROT}
            talk={mouth('shaurya', frame)}
            lean={shLean}
            smile={shSmile}
            blink={blink}
            look={frame >= PLEAD ? -0.3 : 0}
            browUp={sad ? 0.9 : frame >= L[1].f && frame < SNAP1 ? -0.2 : 0}
            tilt={sad && frame < PLEAD ? 0.15 : 0}
            phone={frame >= PLEAD ? 0.2 : 1}
            plead={interpolate(frame, [PLEAD, PLEAD + 8], [0, 1], clamp)}
            phoneGlow={sad ? '#ffffff' : '#9fb8ff'}
          />
        </ThreeCanvas>
      )}
      {inPhone && (
        <PhoneScreen state={phoneState} local={frame - phoneFrom} stamp={stamp} stampAt={4} taps={taps} />
      )}
      {cap >= 0 && <Caption text={CAPTIONS[cap]} who={L[cap].who} />}
      {/* zoom-in whiteout into the next part (motion graphics) */}
      <AbsoluteFill style={{ background: 'white', opacity: zoomP }} />
    </AbsoluteFill>
  );
};
