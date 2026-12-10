// Chikoo as a code-drawn SVG puppet: every part (eyes, brows, mouth, ears, arms, legs, tail) is posable per frame.
import React, { useId } from 'react';

export type Expr = 'happy' | 'worried' | 'sad' | 'curious' | 'amazed';

export type Pose = {
  /** [shoulder, elbow] degrees. Shoulder + swings the arm outward/up, elbow + bends the forearm back in. */
  la: [number, number];
  ra: [number, number];
  expr: Expr;
  mouth: number; // 0 closed .. 1 wide open (lip-sync)
  blink: number; // 0 open .. 1 shut
  look: { x: number; y: number }; // -1..1 pupil direction
  headTilt: number; // degrees
  headTurn: number; // -1..1 slides the face sideways for a cheap 3/4 turn
  ears: number; // degrees of droop
  bob: number; // px vertical body offset (breathing / walking)
  legs: [number, number]; // leg swing degrees
  tail: number; // degrees
  squash: number; // -0.2..0.2 squash & stretch
  crouch: number; // 0 standing .. 1 kneeling
  lean: number; // whole-body lean degrees
};

export const basePose: Pose = {
  la: [14, 8], ra: [14, 8], expr: 'happy', mouth: 0, blink: 0, look: { x: 0, y: 0 },
  headTilt: 0, headTurn: 0, ears: 0, bob: 0, legs: [0, 0], tail: 0, squash: 0, crouch: 0, lean: 0,
};

const FUR = '#2D6FE3';
const FUR_DARK = '#1C52B5';
const LINE = '#0D2552';
const CREAM = '#F7E8CB';
const HOODIE = '#E33A2F';
const HOODIE_DARK = '#B3261F';
const BAG = '#8A5A2E';
const PAD = '#F4A93C';

const Arm: React.FC<{ shoulder: number; elbow: number }> = ({ shoulder, elbow }) => (
  <g transform={`rotate(${shoulder})`}>
    <rect x={-25} y={-12} width={50} height={84} rx={25} fill={HOODIE} stroke={LINE} strokeWidth={5} />
    <g transform={`translate(0 62) rotate(${-elbow})`}>
      <rect x={-23} y={-14} width={46} height={74} rx={23} fill={HOODIE} stroke={LINE} strokeWidth={5} />
      <rect x={-24} y={44} width={48} height={14} rx={7} fill={HOODIE_DARK} stroke={LINE} strokeWidth={4} />
      <circle cx={0} cy={76} r={27} fill={FUR} stroke={LINE} strokeWidth={5} />
      <circle cx={-9} cy={84} r={5} fill={PAD} />
      <circle cx={7} cy={86} r={5} fill={PAD} />
    </g>
  </g>
);

function mouthPath(open: number, expr: Expr) {
  const cx = 200;
  const y = 270;
  const w = 50;
  if (expr === 'amazed' || expr === 'sad') {
    // round "O" mouth
    const rx = 12 + 8 * open;
    const ry = 9 + 20 * open;
    return { kind: 'o' as const, rx, ry, cx, cy: y + ry * 0.4 };
  }
  const corner = expr === 'happy' || expr === 'curious' ? -9 : 8;
  if (open < 0.08) {
    const dip = expr === 'happy' ? 16 : expr === 'curious' ? 8 : -6;
    return { kind: 'line' as const, d: `M${cx - w / 2},${y + corner} Q${cx},${y + dip} ${cx + w / 2},${y + corner}` };
  }
  const h = 10 + 38 * open;
  return {
    kind: 'open' as const,
    d: `M${cx - w / 2},${y + corner} Q${cx},${y - 2} ${cx + w / 2},${y + corner} Q${cx + w / 2 - 4},${y + h * 1.25} ${cx},${y + h * 1.3} Q${cx - w / 2 + 4},${y + h * 1.25} ${cx - w / 2},${y + corner} Z`,
    tongueY: y + h * 1.05,
    h,
  };
}

function brows(expr: Expr): Array<{ dy: number; rot: number }> {
  switch (expr) {
    case 'worried': return [{ dy: -4, rot: -18 }, { dy: -4, rot: 18 }];
    case 'sad': return [{ dy: -2, rot: -26 }, { dy: -2, rot: 26 }];
    case 'curious': return [{ dy: -16, rot: -6 }, { dy: 2, rot: 4 }];
    case 'amazed': return [{ dy: -20, rot: 0 }, { dy: -20, rot: 0 }];
    default: return [{ dy: 0, rot: 0 }, { dy: 0, rot: 0 }];
  }
}

const Eye: React.FC<{ cx: number; pose: Pose; id: string }> = ({ cx, pose, id }) => {
  const rx = 31;
  const ry = pose.expr === 'amazed' ? 41 : 37;
  const cy = 182;
  const ix = pose.look.x * 11;
  const iy = pose.look.y * 9;
  const lid = Math.min(1, pose.blink + (pose.expr === 'sad' ? 0.18 : 0));
  return (
    <g>
      <clipPath id={id}>
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} />
      </clipPath>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#fff" stroke={LINE} strokeWidth={5} />
      <g clipPath={`url(#${id})`}>
        <ellipse cx={cx + ix} cy={cy + 4 + iy} rx={21} ry={25} fill="#3A2418" />
        <circle cx={cx + ix} cy={cy + 6 + iy} r={12} fill="#0B0B12" />
        <circle cx={cx + ix - 7} cy={cy - 6 + iy} r={7} fill="#fff" />
        <circle cx={cx + ix + 7} cy={cy + 12 + iy} r={3} fill="#fff" opacity={0.8} />
        <rect x={cx - rx - 2} y={cy - ry - 2} width={rx * 2 + 4} height={(ry * 2 + 4) * lid} fill={FUR} />
      </g>
    </g>
  );
};

export const Chikoo: React.FC<{ pose: Pose; width?: number; style?: React.CSSProperties }> = ({ pose, width = 400, style }) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const b = brows(pose.expr);
  const m = mouthPath(pose.mouth, pose.expr);
  const turn = pose.headTurn * 20;
  const crouchY = pose.crouch * 70;
  const sx = 1 + pose.squash;
  const sy = 1 - pose.squash;
  return (
    <svg viewBox="0 0 400 600" width={width} height={width * 1.5} style={{ overflow: 'visible', ...style }}>
      <g transform={`translate(200 590) rotate(${pose.lean}) scale(${sx} ${sy}) translate(-200 -590)`}>
        {/* shadow */}
        <ellipse cx={200} cy={588} rx={130} ry={16} fill="rgba(0,0,0,0.25)" />
        <g transform={`translate(0 ${pose.bob + crouchY})`}>
          {/* tail */}
          <g transform={`rotate(${pose.tail} 285 470)`}>
            <path d="M270,478 C360,500 395,430 362,372" stroke={LINE} strokeWidth={50} fill="none" strokeLinecap="round" />
            <path d="M270,478 C360,500 395,430 362,372" stroke={FUR} strokeWidth={40} fill="none" strokeLinecap="round" />
          </g>
          {/* legs (fold away when kneeling) */}
          {[{ x: 152, a: pose.legs[0] }, { x: 248, a: pose.legs[1] }].map((l, i) => (
            <g key={i} transform={`rotate(${l.a} ${l.x} 460) translate(0 ${-crouchY * 0.9})`}>
              <rect x={l.x - 30} y={440} width={60} height={115} rx={28} fill={FUR} stroke={LINE} strokeWidth={5} />
              <ellipse cx={l.x + (i ? 6 : -6)} cy={556} rx={40} ry={22} fill={FUR} stroke={LINE} strokeWidth={5} />
              <ellipse cx={l.x + (i ? 6 : -6)} cy={562} rx={20} ry={9} fill={PAD} />
            </g>
          ))}
          {/* backpack peeking out behind */}
          <rect x={92} y={330} width={216} height={130} rx={40} fill="#6E4522" stroke={LINE} strokeWidth={5} />
          {/* hoodie body */}
          <path d="M112,300 Q200,272 288,300 Q318,390 312,470 Q200,500 88,470 Q82,390 112,300 Z" fill={HOODIE} stroke={LINE} strokeWidth={5} />
          <path d="M120,462 Q200,486 280,462" stroke={HOODIE_DARK} strokeWidth={14} fill="none" strokeLinecap="round" />
          <path d="M150,410 Q200,398 250,410 L244,452 Q200,460 156,452 Z" fill={HOODIE_DARK} opacity={0.7} />
          {/* backpack straps */}
          <path d="M126,302 Q118,380 132,452" stroke={BAG} strokeWidth={20} fill="none" strokeLinecap="round" />
          <path d="M274,302 Q282,380 268,452" stroke={BAG} strokeWidth={20} fill="none" strokeLinecap="round" />
          {/* hood collar + drawstrings */}
          <path d="M140,296 Q200,336 260,296 Q200,318 140,296 Z" fill={HOODIE_DARK} stroke={LINE} strokeWidth={4} />
          <path d="M184,318 L180,382" stroke="#20242e" strokeWidth={6} strokeLinecap="round" />
          <path d="M216,318 L220,382" stroke="#20242e" strokeWidth={6} strokeLinecap="round" />
          <rect x={174} y={378} width={12} height={18} rx={4} fill="#20242e" />
          <rect x={214} y={378} width={12} height={18} rx={4} fill="#20242e" />

          {/* head */}
          <g transform={`rotate(${pose.headTilt} 200 290) translate(200 300) scale(1.14) translate(-200 -300)`}>
            {/* headphone band behind the head */}
            <path d="M78,196 C66,22 334,22 322,196" stroke="#1B1F2A" strokeWidth={20} fill="none" strokeLinecap="round" />
            {/* ears */}
            <g transform={`translate(${-turn * 0.4} 0)`}>
              <g transform={`rotate(${-pose.ears} 105 120)`}>
                <circle cx={98} cy={102} r={36} fill={FUR} stroke={LINE} strokeWidth={5} />
                <circle cx={98} cy={104} r={19} fill={FUR_DARK} />
              </g>
              <g transform={`rotate(${pose.ears} 295 120)`}>
                <circle cx={302} cy={102} r={36} fill={FUR} stroke={LINE} strokeWidth={5} />
                <circle cx={302} cy={104} r={19} fill={FUR_DARK} />
              </g>
            </g>
            <ellipse cx={200} cy={196} rx={128} ry={114} fill={FUR} stroke={LINE} strokeWidth={6} />
            {/* hair tuft */}
            <path d="M160,96 Q170,52 186,84 Q196,40 210,82 Q230,46 236,94 Q200,84 160,96 Z" fill={FUR} stroke={LINE} strokeWidth={5} strokeLinejoin="round" />
            {/* face (slides for head turn) */}
            <g transform={`translate(${turn} 0)`}>
              <path d="M112,250 Q120,214 168,222 Q200,204 232,222 Q280,214 288,250 Q290,306 200,312 Q110,306 112,250 Z" fill={CREAM} stroke={LINE} strokeWidth={5} />
              <ellipse cx={118} cy={232} rx={17} ry={10} fill="#FF8FA3" opacity={0.5} />
              <ellipse cx={282} cy={232} rx={17} ry={10} fill="#FF8FA3" opacity={0.5} />
              <Eye cx={150} pose={pose} id={`el${uid}`} />
              <Eye cx={250} pose={pose} id={`er${uid}`} />
              {/* brows */}
              <path d="M124,132 Q150,120 176,132" transform={`translate(0 ${b[0].dy}) rotate(${b[0].rot} 150 128)`} stroke={LINE} strokeWidth={8} fill="none" strokeLinecap="round" />
              <path d="M224,132 Q250,120 276,132" transform={`translate(0 ${b[1].dy}) rotate(${b[1].rot} 250 128)`} stroke={LINE} strokeWidth={8} fill="none" strokeLinecap="round" />
              {/* nose */}
              <path d="M178,226 Q200,214 222,226 Q218,248 200,252 Q182,248 178,226 Z" fill="#141821" />
              <ellipse cx={193} cy={226} rx={7} ry={4} fill="#fff" opacity={0.7} />
              <path d="M200,252 L200,266" stroke={LINE} strokeWidth={4} />
              {/* mouth */}
              {m.kind === 'line' && <path d={m.d} stroke={LINE} strokeWidth={6} fill="none" strokeLinecap="round" />}
              {m.kind === 'open' && (
                <g>
                  <clipPath id={`m${uid}`}><path d={m.d} /></clipPath>
                  <path d={m.d} fill="#6E1426" />
                  <ellipse cx={200} cy={m.tongueY} rx={18} ry={m.h * 0.45} fill="#FF7E8E" clipPath={`url(#m${uid})`} />
                  <path d={m.d} fill="none" stroke={LINE} strokeWidth={5} strokeLinejoin="round" />
                </g>
              )}
              {m.kind === 'o' && <ellipse cx={m.cx} cy={m.cy} rx={m.rx} ry={m.ry} fill="#6E1426" stroke={LINE} strokeWidth={5} />}
              {/* whiskers */}
              <g stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity={0.9}>
                <path d="M140,252 L86,244" /><path d="M140,262 L84,266" />
                <path d="M260,252 L314,244" /><path d="M260,262 L316,266" />
              </g>
            </g>
            {/* ear cups sit over the head edge */}
            {[80, 320].map((x, i) => (
              <g key={i} transform={`translate(${-turn * 0.3} 0)`}>
                <ellipse cx={x} cy={196} rx={30} ry={46} fill="#1B1F2A" stroke={LINE} strokeWidth={4} />
                <ellipse cx={x} cy={196} rx={20} ry={33} fill="none" stroke="#2BC6EA" strokeWidth={5} />
                <circle cx={x} cy={196} r={9} fill={FUR} />
              </g>
            ))}
          </g>

          {/* arms in front */}
          <g transform="translate(112 318)">
            <Arm shoulder={pose.la[0]} elbow={pose.la[1]} />
          </g>
          <g transform="translate(288 318) scale(-1 1)">
            <Arm shoulder={pose.ra[0]} elbow={pose.ra[1]} />
          </g>
        </g>
      </g>
    </svg>
  );
};
