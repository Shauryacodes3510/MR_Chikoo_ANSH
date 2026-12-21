import React from 'react';
import {
  AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig,
} from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { Chikoo3D, Shaurya3D } from './Characters';
import { Books, Chair, Desk, Room, Whiteboard } from './Set';
import { INK, prog, strike, title, write } from './board';
import timing from './eli5_hook_timing.json';
import { MG, MG_FRAMES } from './MG';

// ~10 s hook, then a fast fly into Chikoo's eye and the iris opens on the v5 motion graphics.
// After the hook the iris opens on the World 2 motion graphics (./MG.tsx), so this one composition is the full video.
// Hook audio: public/eli5/eli5_hook.wav.

const FPS = 30;
const L = timing.lines.map((l) => ({ ...l, f: Math.round(l.start * FPS), e: Math.round((l.start + l.dur) * FPS) }));
const SKIT_END_RAW = timing.skitEnd;
const ZOOM = SKIT_END_RAW - 26; // fast fly into the eye over the last ~0.9 s
const SKIT_END = SKIT_END_RAW;
export const MG_FROM = 8 * FPS; // v5 "Har website…"
export const IRIS = 20;
export const ELI5_HOOK_FRAMES = SKIT_END + MG_FRAMES;
// L[0] Shaurya "yeh HTML kaise banta hai?", L[1] Chikoo "HTML ek markup language hai…", L[2] Shaurya "das saal ka hoon!", L[3] Chikoo "Arre yaar, toh sun!"

const CH_POS: [number, number, number] = [-0.5, 1.09, 0.0];
const CH_SCALE = 1.1;
const SH_POS: [number, number, number] = [0.45, 0, 0.42];
const SH_ROT = -1.15;
const SH_HEAD: [number, number, number] = [0.4, 1.2, 0.44];
const EYE: [number, number, number] = [CH_POS[0] - 0.065 * CH_SCALE, CH_POS[1] + 0.462 * CH_SCALE, CH_POS[2] + 0.161 * CH_SCALE];

type Shot = { from: number; pos: [number, number, number]; to: [number, number, number]; target: [number, number, number]; ease?: (t: number) => number };
const SHOTS: Shot[] = [
  // Shaurya shows the phone: quick energetic push-in on both
  { from: 0, pos: [0.08, 1.6, 3.6], to: [0.08, 1.5, 3.1], target: [0.0, 1.35, 0.0], ease: Easing.out(Easing.cubic) },
  // Chikoo, smug, board behind him
  { from: L[1].f - 3, pos: [-0.38, 1.42, 1.4], to: [-0.4, 1.45, 1.25], target: [-0.32, 1.8, -0.6] },
  // Shaurya cuts him off
  { from: L[2].f - 3, pos: [-0.25, 1.26, 1.3], to: [-0.18, 1.24, 1.12], target: SH_HEAD },
  // Chikoo "Arre yaar…" facing camera
  { from: L[3].f - 3, pos: [EYE[0], 1.62, 1.1], to: [EYE[0], EYE[1], 0.85], target: [EYE[0], EYE[1], -1] },
  // fast fly into the eye
  { from: ZOOM, pos: [EYE[0], EYE[1], 0.85], to: [EYE[0], EYE[1], EYE[2] + 0.01], target: [EYE[0], EYE[1], -1], ease: Easing.inOut(Easing.quad) },
];

const CameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const camera = useThree((s) => s.camera);
  const idx = SHOTS.findLastIndex((s) => frame >= s.from);
  const shot = SHOTS[idx];
  const end = idx === SHOTS.length - 1 ? SKIT_END - 2 : SHOTS[idx + 1].from;
  const t = interpolate(frame, [shot.from, end], [0, 1], { extrapolateRight: 'clamp', easing: shot.ease ?? Easing.inOut(Easing.quad) });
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

const paintBoard = (frame: number) => (g: CanvasRenderingContext2D) => {
  title(g, 'Lesson 1');
  // written while Shaurya asks
  write(g, 'Instagram = ???', 512, 250, prog(frame, L[0].f + 18, 22), 88, INK.black);
  // Chikoo's jargon, crossed out when Shaurya cuts him off
  write(g, 'markup language', 512, 440, prog(frame, L[1].f + 12, 16), 100, INK.blue);
  strike(g, 'markup language', 512, 440, 100, prog(frame, L[2].f + 6, 8));
};

const CAPTIONS = [
  'Chikoo, yeh Instagram kaise banta hai?',
  'Dekh, HTML ek markup language hai…',
  'Bhai, main bas das saal ka hoon!',
  'Arre yaar, toh sun!',
];

const Caption: React.FC<{ text: string; who: string; f: number }> = ({ text, who, f }) => {
  const frame = useCurrentFrame();
  const s = interpolate(frame - f, [0, 5], [0.85, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.back(2)) });
  return (
    <div style={{ position: 'absolute', top: 1480, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
      <div style={{
        transform: `scale(${s})`,
        background: 'rgba(22,28,40,0.9)', color: 'white', fontFamily: 'Arial, sans-serif', fontWeight: 800,
        fontSize: 56, lineHeight: 1.25, padding: '20px 34px', borderRadius: 20, maxWidth: 880, textAlign: 'center',
        borderBottom: `8px solid ${who === 'chikoo' ? '#e8332c' : '#3f6fa8'}`,
      }}>{text}</div>
    </div>
  );
};

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const Skit: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const capIdx = L.findLastIndex((l) => frame >= l.f - 3);
  const cap = capIdx >= 0 && frame < ZOOM + 8 ? capIdx : -1;
  const blink = [70, 200].some((b) => frame >= b && frame < b + 4) ? 1 : 0;

  const asking = frame < L[1].f;
  const annoyed = frame >= L[2].f - 3;
  const facing = frame >= L[3].f - 3;
  // Shaurya: lifts the phone towards Chikoo, wobbles it, head tilted, confused
  const phoneUp = asking ? interpolate(frame, [4, 14], [0.2, 1.15], { ...clamp, easing: Easing.out(Easing.back(2)) }) : annoyed ? 0.3 : 0.9;
  const wobble = asking ? Math.sin(frame * 0.5) * 0.012 : 0;
  const shTilt = asking ? 0.18 + Math.sin(frame * 0.15) * 0.04 : annoyed ? -0.05 : 0;
  // Chikoo leans in to look at the phone, then smug, then faces camera
  const chRot = facing ? interpolate(frame, [L[3].f - 3, L[3].f + 5], [0.4, 0], clamp) : 0.4;
  const chLook = facing ? 0 : asking ? 0.75 : frame >= L[2].f ? 0.7 : -0.25;
  const chTilt = asking ? 0.12 : facing ? interpolate(frame, [L[3].f, L[3].f + 10], [-0.15, 0], clamp) : 0;
  const dark = interpolate(frame, [ZOOM + 12, SKIT_END - 1], [0, 1], clamp);
  // quick shake on "Arre yaar"
  const shake = facing && frame < ZOOM ? Math.sin(frame * 3) * 3 * interpolate(frame, [L[3].f, L[3].f + 8], [1, 0], clamp) : 0;

  return (
    <AbsoluteFill style={{ background: '#2c4a7c', transform: `translateX(${shake}px)` }}>
      <ThreeCanvas width={width} height={height} shadows camera={{ fov: 48, near: 0.004, far: 50 }}>
        <CameraRig />
        <hemisphereLight args={['#ffe6c4', '#3e2a20', 1.05]} />
        <directionalLight position={[3.5, 4, -1.5]} intensity={2.4} color="#ffc27a" castShadow shadow-mapSize={[2048, 2048]} />
        <directionalLight position={[-1.5, 2.5, 4]} intensity={1.25} color="#fff2e2" />
        <directionalLight position={[-4, 3, -2]} intensity={0.6} color="#9dbcff" />
        <pointLight position={[0.0, 1.7, 1.2]} intensity={1.0} distance={3.5} color="#ffd9a6" />
        <Room />
        <Whiteboard position={[0.0, 2.2, -1.0]} paint={paintBoard(frame)} version={frame} />
        <Desk position={[-0.3, 0, -0.02]} />
        <Books position={[CH_POS[0], 0.77, CH_POS[2]]} />
        <group position={CH_POS} scale={CH_SCALE}>
          <Chikoo3D
            rotation={chRot}
            talk={mouth('chikoo', frame)}
            bob={Math.sin(frame * 0.12) * 0.005}
            look={chLook}
            tilt={chTilt}
            pointer={facing ? 0 : frame >= L[1].f ? interpolate(frame, [L[1].f, L[1].f + 8], [0.15, 1], clamp) : 0.15}
          />
        </group>
        <Chair position={SH_POS} rotation={SH_ROT} />
        <Shaurya3D
          position={SH_POS}
          rotation={SH_ROT}
          talk={mouth('shaurya', frame)}
          lean={asking ? 0.35 : annoyed ? 0.15 : 0}
          smile={0}
          blink={blink}
          look={asking ? 0.1 : 0.5}
          tilt={shTilt}
          browUp={asking ? 0.9 : annoyed ? -0.8 : 0}
          phone={phoneUp}
          shake={wobble}
          phoneGlow="#9fb8ff"
        />
      </ThreeCanvas>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 50%, rgba(20,10,5,0.45) 100%)' }} />
      {dark > 0 && (
        <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, rgba(0,0,0,0) ${120 - dark * 115}%, rgba(0,0,0,1) ${125 - dark * 110}%)` }} />
      )}
      {cap >= 0 && <Caption text={CAPTIONS[cap]} who={L[cap].who} f={L[cap].f - 3} />}
    </AbsoluteFill>
  );
};

export const Eli5Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const iris = interpolate(frame - SKIT_END, [0, 14], [0, 120], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ background: 'black' }}>
      <Audio src={staticFile('eli5/eli5_hook.wav')} />
      {frame < SKIT_END && <Skit />}
      <Sequence from={SKIT_END}>
        <AbsoluteFill style={{ clipPath: `circle(${iris}% at 50% 50%)` }}>
          <MG />
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};
