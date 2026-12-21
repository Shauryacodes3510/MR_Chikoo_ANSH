import React from 'react';
import {
  AbsoluteFill, Audio, Easing, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig,
} from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { Chikoo3D, Shaurya3D } from './Characters';
import { Books, Chair, Desk, Room, Whiteboard } from './Set';
import { INK, prog, strike, title, write } from './board';
import timing from './eli5_boy_timing.json';

// The ELI5 skit with Shaurya (boy) in place of Riya. After "Theek hai baba. Dekho." the camera flies into
// Chikoo's eye, and the World 2 motion graphics (v5, from "Har website…") play.
// Skit audio: public/eli5/eli5_boy.wav. MG: public/eli5/w2l1_v5.mp4 from 0:08 to 0:31.

const FPS = 30;
const L = timing.lines.map((l) => ({ ...l, f: Math.round(l.start * FPS), e: Math.round((l.start + l.dur) * FPS) }));
const C = timing.cues;
const ZOOM = timing.zoom; // camera starts flying into the eye
const SKIT_END = timing.skitEnd;
const MG_FROM = 8 * FPS;
const MG_TO = 31 * FPS;
export const ELI5_BOY_FRAMES = SKIT_END + (MG_TO - MG_FROM);
// L[0] Shaurya "Instagram kaise banta hai?", L[1] Chikoo jargon, L[2] Shaurya "das saal ka hoon", L[3] Chikoo "Theek hai baba. Dekho."

const STRIKE = L[2].f + 4;
const SH_CU = L[2].f + 24;
const CH_CU = L[3].f - 3;

// ---------- layout ----------
const CH_POS: [number, number, number] = [-0.5, 1.09, 0.0];
const CH_SCALE = 1.1;
const SH_POS: [number, number, number] = [0.45, 0, 0.42];
const SH_ROT = -1.15;
const SH_HEAD: [number, number, number] = [0.4, 1.2, 0.44];
// Chikoo's (screen-left) eye when he faces the camera (rotation 0, look 0)
const EYE: [number, number, number] = [CH_POS[0] - 0.065 * CH_SCALE, CH_POS[1] + 0.465 * CH_SCALE, CH_POS[2] + 0.161 * CH_SCALE];

type Shot = { from: number; pos: [number, number, number]; to: [number, number, number]; target: [number, number, number]; ease?: (t: number) => number };
const SHOTS: Shot[] = [
  { from: 0, pos: [0.08, 1.55, 3.35], to: [0.08, 1.52, 3.0], target: [0.02, 1.45, -0.4] },
  { from: SH_CU, pos: [-0.25, 1.26, 1.3], to: [-0.2, 1.24, 1.15], target: SH_HEAD },
  { from: CH_CU, pos: [-0.5, 1.62, 1.05], to: [EYE[0], EYE[1], 0.75], target: [CH_POS[0] - 0.03, 1.6, 0] },
  { from: ZOOM, pos: [EYE[0], EYE[1], 0.75], to: [EYE[0], EYE[1], EYE[2] + 0.012], target: [EYE[0], EYE[1], -1], ease: Easing.in(Easing.cubic) },
];

const CameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const camera = useThree((s) => s.camera);
  const idx = SHOTS.findLastIndex((s) => frame >= s.from);
  const shot = SHOTS[idx];
  const end = idx === SHOTS.length - 1 ? SKIT_END - 6 : SHOTS[idx + 1].from;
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
  title(g, 'HTML kya hai?');
  const words: [string, number, number][] = [['markup language', 290, C.markup], ['hypertext tags', 450, C.hypertext]];
  words.forEach(([w, y, at], i) => {
    write(g, w, 512, y, prog(frame, at, 14), 92, INK.blue);
    strike(g, w, 512, y, 92, prog(frame, STRIKE + i * 7, 8));
  });
};

const CAPTIONS = [
  'Chikoo! Instagram kaise banta hai? Simple mein batao.',
  'Easy! HTML ek markup language hai, jo hypertext tags se…',
  'Chikoo. Main das saal ka hoon.',
  '…Theek hai baba. Dekho.',
];

const Caption: React.FC<{ text: string; who: string }> = ({ text, who }) => (
  <div style={{ position: 'absolute', top: 120, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
    <div style={{
      background: 'rgba(22,28,40,0.88)', color: 'white', fontFamily: 'Arial, sans-serif', fontWeight: 700,
      fontSize: 52, lineHeight: 1.28, padding: '20px 34px', borderRadius: 20, maxWidth: 860, textAlign: 'center',
      borderBottom: `7px solid ${who === 'chikoo' ? '#e8332c' : '#3f6fa8'}`,
    }}>{text}</div>
  </div>
);

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const Skit: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const capIdx = L.findLastIndex((l) => frame >= l.f - 3);
  const cap = capIdx >= 0 && frame < Math.min(L[capIdx].e + 15, ZOOM) ? capIdx : -1;
  const blink = [60, 150, 290].some((b) => frame >= b && frame < b + 4) ? 1 : 0;

  const deadpan = frame >= L[2].f && frame < L[3].f;
  const facing = frame >= CH_CU; // Chikoo turns to the camera for the eye zoom
  const chRot = facing ? interpolate(frame, [CH_CU, CH_CU + 8], [0.4, 0], clamp) : 0.4;
  const chLook = facing ? 0 : deadpan ? 0.7 : frame >= L[1].f ? -0.3 : 0.6;
  const hurt = frame >= CH_CU && frame < CH_CU + 20;
  // vignette closes in during the eye zoom
  const dark = interpolate(frame, [ZOOM + 8, SKIT_END - 6], [0, 1], clamp);

  return (
    <AbsoluteFill style={{ background: '#2c4a7c' }}>
      <ThreeCanvas width={width} height={height} shadows camera={{ fov: 48, near: 0.004, far: 50 }}>
        <CameraRig />
        <hemisphereLight args={['#ffe6c4', '#3e2a20', 1.05]} />
        {/* warm late-afternoon key from the window side, cool fill from the front */}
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
            tilt={hurt ? -0.15 : deadpan ? 0.1 : 0}
            pointer={facing ? 0 : interpolate(frame, [L[1].f, L[1].f + 14], [0.15, 1], clamp)}
          />
        </group>
        <Chair position={SH_POS} rotation={SH_ROT} />
        <Shaurya3D
          position={SH_POS}
          rotation={SH_ROT}
          talk={mouth('shaurya', frame)}
          lean={frame < L[1].f ? 0.1 : -0.15}
          smile={deadpan ? 0 : frame < L[1].f ? 0.45 : 0.1}
          blink={blink}
          look={deadpan ? 0.55 : 0.15}
          browUp={deadpan ? -0.6 : frame < L[1].f ? 0.5 : 0}
          phone={frame < L[1].f ? 0.55 : 0.1}
          phoneGlow="#9fb8ff"
        />
      </ThreeCanvas>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 50%, rgba(20,10,5,0.45) 100%)' }} />
      {dark > 0 && (
        <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, rgba(0,0,0,0) ${120 - dark * 115}%, rgba(0,0,0,1) ${125 - dark * 110}%)` }} />
      )}
      {cap >= 0 && <Caption text={CAPTIONS[cap]} who={L[cap].who} />}
    </AbsoluteFill>
  );
};

export const Eli5Boy: React.FC = () => {
  const frame = useCurrentFrame();
  const local = frame - SKIT_END;
  // iris opens from the pupil onto the motion graphics
  const iris = interpolate(local, [0, 14], [0, 120], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ background: 'black' }}>
      <Audio src={staticFile('eli5/eli5_boy.wav')} />
      {frame < SKIT_END && <Skit />}
      <Sequence from={SKIT_END}>
        <AbsoluteFill style={{ clipPath: `circle(${iris}% at 50% 50%)` }}>
          <OffthreadVideo src={staticFile('eli5/w2l1_v5.mp4')} startFrom={MG_FROM} endAt={MG_TO} />
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};
