import React from 'react';
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig, Easing } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { Chikoo3D, Riya3D } from './Characters';
import { Books, Chair, Desk, Room, Whiteboard } from './Set';
import { INK, prog, stroke, strike, title, write } from './board';
import timing from './eli5_test_timing.json';

// ~20 s test of beats 1-5 of docs/world2-video/W2_U1_L1_ELI5_SCRIPT.md.
// Audio: public/eli5/eli5_test.wav (all Chikoo's Puck voice; Riya's lines pitched up locally).
// Mouths follow per-frame loudness; board drawing follows word cues (eli5_test_timing.json).

export const ELI5_TEST_FRAMES = timing.frames;
const FPS = 30;
const L = timing.lines.map((l) => ({ ...l, f: Math.round(l.start * FPS), e: Math.round((l.start + l.dur) * FPS) }));
const C = timing.cues;
// L[0] Riya hook, L[1] Chikoo jargon, L[2] Riya "das saal", L[3] Chikoo "ek ghar socho"

const STRIKE = L[2].f + 4;
const RIYA_CU = L[2].f + 26;
const CHIKOO_CU = L[3].f - 2;
const WIDE2 = C.walls - 10;

// ---------- positions ----------
const CHIKOO_POS: [number, number, number] = [-0.55, 1.09, 0.0];
const RIYA_POS: [number, number, number] = [0.6, 0, 0.6];
const RIYA_ROT = -1.0;
const RIYA_HEAD: [number, number, number] = [0.6, 1.13, 0.6];

type Shot = { from: number; pos: [number, number, number]; to: [number, number, number]; target: [number, number, number] };
const SHOTS: Shot[] = [
  // hook: tight on Riya, quick push
  { from: 0, pos: [-0.25, 1.22, 1.2], to: [-0.1, 1.19, 1.0], target: RIYA_HEAD },
  // wide: board on top, Chikoo on books, Riya at the desk end
  { from: L[1].f - 4, pos: [0.08, 1.85, 3.25], to: [0.08, 1.82, 2.95], target: [0.08, 1.78, -0.5] },
  // Riya deadpan close-up
  { from: RIYA_CU, pos: [-0.12, 1.2, 1.05], to: [-0.06, 1.18, 0.96], target: RIYA_HEAD },
  // Chikoo close-up, board behind him
  { from: CHIKOO_CU, pos: [-0.38, 1.66, 1.35], to: [-0.4, 1.64, 1.15], target: [-0.5, 1.68, 0.0] },
  // wide on the board as the house is drawn, slow push to the board
  { from: WIDE2, pos: [0.06, 1.9, 3.1], to: [0.04, 1.95, 2.75], target: [0.04, 1.88, -0.5] },
];

const CameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const camera = useThree((s) => s.camera);
  const idx = SHOTS.findLastIndex((s) => frame >= s.from);
  const shot = SHOTS[idx];
  const end = SHOTS[idx + 1]?.from ?? ELI5_TEST_FRAMES;
  const t = interpolate(frame, [shot.from, end], [0, 1], { extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad) });
  camera.position.set(
    shot.pos[0] + (shot.to[0] - shot.pos[0]) * t,
    shot.pos[1] + (shot.to[1] - shot.pos[1]) * t,
    shot.pos[2] + (shot.to[2] - shot.pos[2]) * t,
  );
  camera.lookAt(...shot.target);
  return null;
};

const mouth = (who: 'riya' | 'chikoo', frame: number) => {
  const m = timing.mouth[who];
  return Math.min(1, Math.max(m[frame] ?? 0, (m[frame - 1] ?? 0) * 0.6) * 1.1);
};

// ---------- whiteboard ----------
const paintBoard = (frame: number) => (g: CanvasRenderingContext2D) => {
  title(g, 'HTML kya hai?');
  // jargon row, crossed out when Riya complains
  const jargon: [string, number, number][] = [['markup language', 280, C.markup], ['hypertext tags', 750, C.hypertext]];
  jargon.forEach(([w, x, at], i) => {
    write(g, w, x, 160, prog(frame, at, 14), 50, INK.blue);
    strike(g, w, x, 160, 50, prog(frame, STRIKE + i * 8, 8));
  });
  // house: walls + roof, door, windows, labels
  const B = INK.black;
  stroke(g, [[400, 300], [400, 560], [640, 560], [640, 300], [400, 300]], prog(frame, C.walls, 16), B, 10);
  stroke(g, [[372, 305], [520, 200], [668, 305]], prog(frame, C.walls + 10, 12), B, 10);
  write(g, 'deewarein', 195, 445, prog(frame, C.walls + 8, 12), 52, INK.green);
  stroke(g, [[310, 430], [388, 430]], prog(frame, C.walls + 14, 6), INK.green, 7);
  stroke(g, [[490, 560], [490, 460], [550, 460], [550, 560]], prog(frame, C.door, 12), B, 10);
  write(g, 'darwaza', 520, 628, prog(frame, C.door + 6, 12), 50, INK.green);
  [[425, 485], [555, 615]].forEach(([x0, x1], i) => {
    const p = prog(frame, C.window + i * 6, 10);
    stroke(g, [[x0, 350], [x1, 350], [x1, 410], [x0, 410], [x0, 350]], p, B, 9);
    stroke(g, [[(x0 + x1) / 2, 350], [(x0 + x1) / 2, 410]], p, B, 7);
  });
  write(g, 'khidki', 845, 395, prog(frame, C.window + 8, 12), 52, INK.green);
  stroke(g, [[760, 380], [630, 380]], prog(frame, C.window + 14, 6), INK.green, 7);
  // "ghar mein kya hai" = HTML
  stroke(g, [[355, 188], [690, 188], [690, 585], [355, 585], [355, 188]], prog(frame, C.kya, 18), INK.red, 7);
  write(g, '= HTML', 855, 545, prog(frame, C.html, 12), 78, INK.red);
};

const CAPTIONS = [
  'Chikoo! Instagram kaise banta hai? Simple mein batao.',
  'Easy! HTML ek markup language hai, jo hypertext tags se…',
  'Chikoo. Main das saal ki hoon.',
  '…Theek hai. Ek ghar socho.',
  'Deewarein, darwaza, khidki.',
  'Ghar mein kya hai, yeh hai HTML!',
];

const Caption: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ position: 'absolute', top: 120, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
    <div style={{
      background: 'rgba(28,40,56,0.9)', color: 'white', fontFamily: 'Arial, sans-serif', fontWeight: 700,
      fontSize: 50, lineHeight: 1.3, padding: '20px 32px', borderRadius: 20, maxWidth: 820, textAlign: 'center',
    }}>{text}</div>
  </div>
);

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export const Eli5Test: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const cap = frame >= C.kya - 3 ? 5 : frame >= C.walls - 6 ? 4 : Math.max(0, L.findLastIndex((l) => frame >= l.f - 3));
  const blink = [70, 200, 330, 470, 560].some((b) => frame >= b && frame < b + 4) ? 1 : 0;

  const hurt = frame >= CHIKOO_CU && frame < CHIKOO_CU + 22;
  const chikooLook = frame >= L[2].f && frame < L[3].f ? -0.55 : hurt ? -0.15 : frame >= WIDE2 ? 0.45 : frame >= L[1].f ? 0.25 : -0.5;
  const pointer = frame < L[1].f ? 0.15 : hurt ? 0.2 : interpolate(frame, [L[1].f, L[1].f + 15], [0.2, 1], clamp);

  return (
    <AbsoluteFill style={{ background: '#5b86c4' }}>
      <Audio src={staticFile('eli5/eli5_test.wav')} />
      <ThreeCanvas width={width} height={height} shadows camera={{ fov: 50, near: 0.05, far: 50 }}>
        <CameraRig />
        <hemisphereLight args={['#fff1dc', '#5a3f2e', 1.35]} />
        <directionalLight position={[2.5, 5, 4]} intensity={2.0} color="#fff3e0" castShadow shadow-mapSize={[2048, 2048]} />
        <directionalLight position={[-4, 3, 2]} intensity={0.7} color="#bcd4ff" />
        <pointLight position={[0.2, 1.6, 1.4]} intensity={1.2} distance={4} color="#ffe2b8" />
        <Room />
        <Whiteboard position={[0.0, 2.2, -1.1]} paint={paintBoard(frame)} version={frame} />
        <Desk position={[-0.2, 0, 0.1]} />
        <Books position={[CHIKOO_POS[0], 0.77, CHIKOO_POS[2]]} />
        <group position={CHIKOO_POS} scale={1.05}>
          <Chikoo3D
            rotation={0.25}
            talk={mouth('chikoo', frame)}
            bob={Math.sin(frame * 0.12) * 0.006 + (hurt ? -0.01 : 0)}
            look={chikooLook}
            tilt={hurt ? -0.18 : frame >= L[2].f && frame < L[3].f ? 0.12 : 0}
            pointer={pointer}
          />
        </group>
        <Chair position={RIYA_POS} rotation={RIYA_ROT} />
        <Riya3D
          position={RIYA_POS}
          rotation={RIYA_ROT}
          talk={mouth('riya', frame)}
          blink={blink}
          look={frame < L[1].f ? 0.55 : frame >= L[2].f && frame < L[3].f ? 0.5 : -0.1}
          tilt={frame < L[1].f ? -0.08 : 0}
          browUp={frame >= L[2].f && frame < L[3].f ? -1 : frame < L[1].f ? 0.7 : 0}
        />
      </ThreeCanvas>
      {/* soft vignette */}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(10,15,30,0.45) 100%)' }} />
      <Caption text={CAPTIONS[cap]} />
    </AbsoluteFill>
  );
};
