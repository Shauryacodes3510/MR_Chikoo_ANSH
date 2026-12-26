import { examOf, type ExamId } from '../lib/exams';
import type { GoalType } from '../plannerTypes';
import { EXAM_SCENES } from './examScenes';
import { campus, foodBox, shoes } from './heroScenes';

export type Ctx = CanvasRenderingContext2D;
const { sin, PI, abs, max } = Math;

/** Skies and floors run on past the box, for tiles that are wider than high. */
const SIDE = 200;
/** Land from the left edge to the right one: M0 y ... 100 y V101H0z. */
const LAND = /^M0 (-?[\d.]+).*?(?:([\d.]+)V101H0z|H100V101H0z)$/;

/** Small drawing helpers. Every scene is drawn in a 100 x 100 box. */
export function brush(c: Ctx, t: number) {
  const rect = (fill: string, x: number, y: number, w: number, h: number) => {
    c.fillStyle = fill;
    if (x <= 0 && x + w >= 100) c.fillRect(-SIDE, y, SIDE * 2 + 100, h);
    else c.fillRect(x, y, w, h);
  };
  const circle = (fill: string, x: number, y: number, r: number) => {
    c.fillStyle = fill;
    c.beginPath();
    c.arc(x, y, max(0, r), 0, 7);
    c.fill();
  };
  const path = (fill: string, d: string) => {
    c.fillStyle = fill;
    c.fill(new Path2D(d));
    const land = LAND.exec(d);
    if (!land) return;
    const left = Number(land[1]);
    const right = Number(land[2] ?? left);
    c.fillRect(-SIDE, left, SIDE + 0.2, 101 - left);
    c.fillRect(99.8, right, SIDE, 101 - right);
  };
  const sky = (...stops: string[]) => {
    const g = c.createLinearGradient(0, 0, 0, 100);
    stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s));
    c.fillStyle = g;
    c.fillRect(-SIDE, -2, SIDE * 2 + 100, 104);
  };
  const at = (x: number, y: number, rot: number, sx: number, draw: () => void, sy = sx) => {
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.scale(sx, sy);
    draw();
    c.restore();
  };
  const sun = (x: number, y: number, r: number, core: string, rays: string) => {
    at(x, y, t * 0.25, 1, () => {
      for (let i = 0; i < 12; i++) {
        c.rotate(PI / 6);
        path(rays, `M-2.4 ${r + 2}L0 ${r + 9 + sin(t * 3 + i) * 2} 2.4 ${r + 2}z`);
      }
    });
    circle(core, x, y, r);
  };
  const cloud = (x: number, y: number, s: number) => {
    const X = ((((x + t * 3 * s) % 140) + 140) % 140) - 20;
    circle('#fff', X - 6 * s, y, 5 * s);
    circle('#fff', X, y - 3 * s, 7 * s);
    circle('#fff', X + 8 * s, y, 5 * s);
    rect('#fff', X - 6 * s, y, 14 * s, 5 * s);
  };
  const star = (x: number, y: number, r: number, fill: string) =>
    at(x, y, 0, r, () => path(fill, 'M0-1Q.15-.15 1 0 .15 .15 0 1-.15 .15-1 0-.15-.15 0-1z'));
  const word = (fill: string, font: string, s: string, x: number, y: number) => {
    c.fillStyle = fill;
    c.font = font;
    c.textAlign = 'center';
    c.textBaseline = 'alphabetic';
    c.fillText(s, x, y);
  };
  return { rect, circle, path, sky, at, sun, cloud, star, word };
}

const FONT = 'Nunito,"Noto Sans Devanagari","Nirmala UI",sans-serif';

/** A little shop with bunting. */
function shop(c: Ctx, t: number) {
  const { rect, circle, path, sky, at, sun, cloud } = brush(c, t);
  sky('#29c5ff', '#ffe36b');
  sun(80, 20, 9, '#fff7c2', '#ffd21f');
  cloud(10, 20, 1);
  cloud(70, 34, 0.6);
  rect('#ff9d2e', 0, 86, 100, 14);
  rect('#ff2e63', 22, 28, 56, 58);
  rect('#d1124a', 70, 28, 8, 58);
  rect('#fff3b8', 27, 32, 46, 9);
  rect('#5a2bea', 32, 35, 36, 3);
  rect('#32e0ff', 28, 60, 25, 18);
  // Glass shine, kept inside the window.
  path('#c9f8ff', `M${32 + ((t * 9) % 16)} 60h5l-4 18h-5z`);
  rect('#5b0a3a', 57, 58, 13, 28);
  circle('#ffd21f', 67, 73, 1.4);
  for (let i = 0; i < 8; i++) {
    const fill = i % 2 ? '#ffd21f' : '#fff';
    const w = sin(t * 2.6 + i * 0.7) * 1.1;
    rect(fill, 18 + i * 8, 45, 8, 8 + w);
    circle(fill, 22 + i * 8, 53 + w, 4);
  }
  for (let i = 0; i < 9; i++)
    at(6 + i * 11, 8 + sin((i / 8) * PI) * 7, sin(t * 3 + i) * 0.25, 1, () =>
      path(['#f5145f', '#5a2bea', '#00c2b2'][i % 3], 'M-4 0h8l-4 8z')
    );
}

/** A desk at night with books and a lamp. */
function desk(c: Ctx, t: number) {
  const { rect, circle, path, sky, star, word } = brush(c, t);
  sky('#1536c9', '#1fa2ff');
  for (let i = 0; i < 9; i++) star(((i * 37) % 96) + 2, ((i * 23) % 44) + 4, 1.6 + sin(t * 3 + i * 2), '#fff');
  c.globalAlpha = 0.5 + sin(t * 2) * 0.08;
  path('#fff3a0', 'M56 34L14 82h78z');
  c.globalAlpha = 1;
  rect('#ff7a2f', 0, 80, 100, 20);
  rect('#ffa14a', 0, 80, 100, 3);
  const books: [string, number, number, number][] = [
    ['#ff2e63', 22, 71, 42],
    ['#ffd21f', 26, 62, 36],
    ['#12d6a3', 20, 53, 40],
  ];
  books.forEach(([fill, x, y, w], i) => {
    const o = sin(t * 1.5 + i);
    rect(fill, x + o, y, w, 9);
    rect('#fff', x + w - 7 + o, y + 2, 7, 5);
  });
  ['A+', 'अ', 'π', '100'].forEach((s, i) => {
    const a = (t * 0.28 + i / 4) % 1;
    c.globalAlpha = sin(a * PI);
    word('#fff', `800 9px ${FONT}`, s, 20 + i * 13 + sin(t + i) * 3, 52 - a * 44);
  });
  c.globalAlpha = 1;
  path('#ff2e63', 'M46 34l8-14h14l8 14z');
  rect('#fff', 72, 24, 2.4, 56);
  rect('#fff', 62, 20, 12, 2.4);
  rect('#fff', 64, 77, 18, 3);
  circle('#fffbd6', 61, 35, 3.4);
}

/** A morning run. */
function run(c: Ctx, t: number) {
  const { rect, circle, path, sky, at, sun, cloud } = brush(c, t);
  sky('#ffb02e', '#ffec8f');
  sun(52, 36, 13, '#fff', '#ffdf3d');
  cloud(30, 16, 0.8);
  cloud(100, 24, 0.6);
  path('#38d67a', 'M0 52Q25 36 52 52T100 48V101H0z');
  path('#0eb56b', 'M0 64Q30 50 60 64T100 60V101H0z');
  path('#ff5a3d', 'M0 78H100V101H0z');
  for (let i = -1; i < 6; i++) rect('#fff', i * 22 - ((t * 30) % 22), 88, 12, 2);
  [[12, 60], [90, 58]].forEach(([x, y], i) =>
    at(x, y + 14, sin(t * 1.6 + i) * 0.06, 1, () => {
      rect('#7a3b12', -1, -14, 2.4, 14);
      circle('#047a52', 0, -18, 8);
    })
  );
  const a = sin(t * 9);
  const y = 66 - abs(a) * 2;
  circle('#5b1a3c', 50, y - 13, 4.4);
  at(50, y, 0.14, 1, () => {
    rect('#5a2bea', -3.6, -9, 7.4, 13);
    c.lineCap = 'round';
    c.lineWidth = 2.8;
    c.strokeStyle = '#5b1a3c';
    const limb = (d: string) => c.stroke(new Path2D(d));
    limb(`M0 4l${a * 7} 8 ${-3 - max(0, -a) * 3} 7`);
    limb(`M0 4l${-a * 7} 8 ${-3 - max(0, a) * 3} 7`);
    limb(`M0-6l${-a * 7} 5 4-3`);
    limb(`M0-6l${a * 7} 5 4-3`);
  });
}

/** Coins falling on a money plant. */
function moneyPlant(c: Ctx, t: number) {
  const { rect, circle, path, sky, at, word } = brush(c, t);
  sky('#7b2bff', '#ff4fa0');
  for (let i = 0; i < 7; i++) {
    const a = (t * 0.35 + i / 7) % 1;
    at(8 + i * 14, a * 110 - 6, 0, max(0.12, abs(sin(t * 3 + i))), () => {
      circle('#ff9d00', 0, 0, 4.4);
      circle('#ffe14a', 0, 0, 3);
    }, 1);
  }
  path('#3a0d9e', 'M0 86H100V101H0z');
  rect('#0fae5b', 48.8, 32, 2.6, 36);
  at(50, 50, sin(t * 1.6) * 0.1, 1, () => {
    path('#7dff6a', 'M0 0Q-17 0-19-15-2-15 0 0z');
    path('#3fe06a', 'M0-7Q17-7 20-23 2-23 0-7z');
  });
  at(50, 24 + sin(t * 2), 0, 1, () => {
    circle('#ff9d00', 0, 1, 10);
    circle('#ffe14a', 0, 0, 9);
    word('#c25a00', `800 12px ${FONT}`, '₹', 0, 4.4);
  });
  path('#ff7a2f', 'M34 66h32l-4 20H38z');
  rect('#ffa14a', 31, 62, 38, 7);
  [[14, 4], [74, 6]].forEach(([x, n]) => {
    for (let i = 0; i < n; i++) {
      rect('#ff9d00', x, 83 - i * 5, 14, 4.4);
      rect('#ffe14a', x, 82 - i * 5, 14, 3);
    }
  });
}

/** A big mic, lights and a crowd. */
function stage(c: Ctx, t: number) {
  const { rect, circle, path, sky, at, star } = brush(c, t);
  sky('#4310c4', '#f5147a');
  const lights: [number, number, string][] = [
    [26, 0, '#ffe14a'],
    [74, 2, '#4dffe0'],
    [50, 4, '#ff9cf0'],
  ];
  c.globalAlpha = 0.42;
  lights.forEach(([x, o, fill]) => at(x, -4, sin(t * 1.1 + o) * 0.38, 1, () => path(fill, 'M-4 0h8l22 110h-52z')));
  c.globalAlpha = 1;
  rect('#22075e', 0, 86, 100, 16);
  at(50, 85, sin(t * 2) * 0.03, 1, () => {
    circle('#1a0636', 0, -51, 13);
    rect('#fff', -12, -62, 24, 22);
    circle('#fff', 0, -62, 12);
    circle('#e0d6ff', 0, -41, 12);
    for (let i = 0; i < 4; i++) rect('#9f8fd6', -11, -64 + i * 7, 22, 2.2);
    rect('#ffd21f', -13, -38, 26, 3.6);
    rect('#fff', -1.6, -30, 3.2, 30);
    rect('#fff', -13, -1, 26, 3);
  });
  for (let i = 0; i < 4; i++) {
    const a = (t * 0.4 + i / 4) % 1;
    c.globalAlpha = sin(a * PI);
    star(14 + i * 24, 64 - a * 50, 3.4, '#fff');
  }
  c.globalAlpha = 1;
  for (let i = 0; i < 9; i++) {
    const y = 98 - abs(sin(t * 4 + i * 1.3)) * 4;
    circle('#12032b', 6 + i * 11, y, 6.4);
    if (i % 3 === 1) rect('#12032b', 9 + i * 11, y - 14, 2.6, 14);
  }
}

/** A phone filming a little star. */
function studio(c: Ctx, t: number) {
  const { rect, circle, path, sky, at, star } = brush(c, t);
  sky('#00b8a9', '#8ff5d2');
  for (let i = 0; i < 6; i++) circle('#ffffff44', (i * 37 + t * 4) % 110 - 5, 12 + ((i * 23) % 50), 2 + (i % 3) * 1.6);
  rect('#0b7d77', 0, 86, 100, 16);
  // Ring light on its stand.
  rect('#22075e', 20.8, 40, 2.4, 47);
  c.strokeStyle = '#fff';
  c.lineWidth = 4;
  c.beginPath();
  c.arc(22, 34, 13, 0, 7);
  c.stroke();
  c.strokeStyle = `rgba(255,225,74,${0.45 + sin(t * 3) * 0.2})`;
  c.lineWidth = 2;
  c.beginPath();
  c.arc(22, 34, 17, 0, 7);
  c.stroke();
  at(62, 50, sin(t * 1.3) * 0.03, 1, () => {
    rect('#22075e', -19, -34, 38, 68);
    rect('#ffcf5c', -16, -29, 32, 58);
    circle('#ff7a2f', 0, 6, 9);
    path('#5a2bea', 'M-14 29Q-13 14 0 14T14 29z');
    circle('#2b0620', -3, 5, 1.2);
    circle('#2b0620', 3, 5, 1.2);
    path('#2b0620', 'M-3.500 9Q0 13 3.500 9z');
    if (sin(t * 4) > -0.2) circle('#ff2e63', -11, -23, 2.4);
    rect('#ffffff', -6, -24.500, 16, 3);
  });
  for (let i = 0; i < 4; i++) {
    const a = (t * 0.35 + i / 4) % 1;
    c.globalAlpha = sin(a * PI);
    at(86 + sin(t * 2 + i * 2) * 4, 78 - a * 62, 0, 0.34, () => path('#ff2e63', 'M0 9C-16-2-9-14 0-6 9-14 16-2 0 9z'));
  }
  c.globalAlpha = 1;
  star(40, 14, 3 + sin(t * 4), '#fff');
}

/** Climbing the steps to a star above the city. */
function climb(c: Ctx, t: number) {
  const { rect, circle, path, sky, at, sun } = brush(c, t);
  sky('#ff3d81', '#ff8a3d', '#ffd84a');
  sun(74, 26, 11 + sin(t * 2), '#fffbe0', '#ffe98a');
  [[0, 48, 16], [15, 40, 12], [27, 54, 12], [84, 46, 18]].forEach(([x, y, w], i) => {
    rect('#b0186f', x, y, w, 60);
    for (let j = 0; j < 6; j++)
      if ((i * 3 + j + Math.floor(t * 1.2)) % 4) rect('#ffd84a', x + 3 + (j % 2) * 5, y + 5 + (j >> 1) * 8, 2.6, 4);
  });
  for (let i = 0; i < 6; i++) {
    rect('#4a14c9', 8 + i * 13, 88 - i * 9, 299, 120);
    rect('#7c4dff', 8 + i * 13, 88 - i * 9, i < 5 ? 13 : 299, 2.4);
  }
  const q = (t * 0.9) % 6;
  const n = Math.floor(q);
  const f = Math.min(1, (q - n) * 2);
  const x = 14 + (n + f) * 13;
  const y = 88 - (n + f) * 9 - sin(f * PI) * 7;
  if (x < 84) {
    circle('#2b0620', x, y - 14, 3.6);
    path('#fff', `M${x - 4} ${y - 10}h8v7h-8z`);
    path('#2b0620', `M${x - 4} ${y - 3}h3v3h-3zM${x + 1} ${y - 3}h3v3h-3z`);
  }
  at(74, 26, 0, 0.6 + sin(t * 4) * 0.05, () => path('#ff3d81', 'M0-10l3 7 8 0-6 5 2 8-7-5-7 5 2-8-6-5 8 0z'));
}

/** Mountains, a lake, a boat and a plane. */
function mountains(c: Ctx, t: number) {
  const { rect, path, sky, at, sun, cloud } = brush(c, t);
  sky('#0aa5ff', '#b8f4ff');
  sun(24, 22, 8, '#fff6b0', '#ffd21f');
  cloud(60, 14, 0.9);
  cloud(0, 30, 0.7);
  path('#8c7bff', 'M0 66L24 34 44 60 62 28 100 68V101H0z');
  path('#fff', 'M24 34l-8 11 5-2 3 4 4-3 5 3zM62 28l-10 14 5-2 5 5 5-4 6 3z');
  path('#3b52e0', 'M0 72L34 48 60 74 82 54 100 70V101H0z');
  rect('#00cfc0', 0, 74, 100, 28);
  for (let i = 0; i < 6; i++) rect('#a8fff4', ((i * 29 + t * (4 + (i % 3) * 2)) % 120) - 16, 79 + i * 3.6, 14, 1.4);
  at(64 + sin(t * 0.5) * 8, 82 + sin(t * 2) * 1.2, sin(t * 1.7) * 0.07, 1, () => {
    path('#f5145f', 'M-13 0h26l-5 8h-16z');
    path('#fff', 'M0-22v20h-12z');
    path('#ffd21f', 'M2-18v16h9z');
  });
  const x = ((t * 16) % 150) - 25;
  at(x, 18 - x * 0.06, -0.08, 1, () => {
    rect('#ffffffaa', -34, -0.6, 26, 1.6);
    path('#fff', 'M-9-2h15q6 1 6 2.4T6 3H-9z');
    path('#f5145f', 'M-9-2l-3-6h4l4 6zM-1 1l-6 8h4l8-8z');
  });
}

/** A cosy house at night. */
function house(c: Ctx, t: number) {
  const { rect, circle, path, sky, star } = brush(c, t);
  sky('#2b18a8', '#c42bd6', '#ff8a5c');
  for (let i = 0; i < 10; i++) star((i * 41) % 98, ((i * 17) % 38) + 3, 1.5 + sin(t * 3 + i * 1.7), '#fff');
  circle('#fff3b0', 80, 18, 7);
  path('#5a14ab', 'M0 70Q30 58 60 70T100 66V101H0z');
  for (let i = 0; i < 4; i++) {
    const a = (t * 0.3 + i / 4) % 1;
    c.globalAlpha = (1 - a) * 0.7;
    circle('#fff', 66 + sin(t + i) * 3 + a * 8, 30 - a * 26, 2 + a * 5);
  }
  c.globalAlpha = 1;
  rect('#a30d4f', 62, 30, 7, 14);
  rect('#ffe3b0', 28, 48, 44, 36);
  rect('#ffbf80', 62, 48, 10, 36);
  path('#ff2e63', 'M20 50L50 23 80 50z');
  rect(sin(t * 2.2) > -0.6 ? '#ffe14a' : '#ff9d2e', 34, 56, 10, 10);
  rect('#ffe14a', 56, 56, 10, 10);
  rect('#ff2e63', 38.4, 56, 1.4, 10);
  rect('#ff2e63', 60.4, 56, 1.4, 10);
  rect('#5b0a3a', 45, 67, 9.6, 17);
  path('#12b886', 'M0 84H100V101H0z');
  circle('#0a8f66', 14, 78, 9);
  circle('#0a8f66', 88, 79, 8);
  for (let i = 0; i < 10; i++)
    circle(['#ffd21f', '#19e0cc', '#ff7ac6'][(i + Math.floor(t * 2)) % 3], 22 + i * 6.2, 51 + abs(sin(i * 0.95)) * 2, 1.3);
}

/** Three people flying kites. */
function kites(c: Ctx, t: number) {
  const { rect, circle, path, sky, at, cloud } = brush(c, t);
  sky('#0fb4ff', '#fff0a8');
  cloud(20, 60, 1.1);
  cloud(90, 14, 0.8);
  const kite = (x: number, y: number, s: number, a: string, b: string, o: number, hand: number) => {
    const X = x + sin(t * 1.2 + o) * 5;
    const Y = y + sin(t * 1.7 + o) * 3;
    c.strokeStyle = '#fff';
    c.lineWidth = 0.6;
    c.stroke(new Path2D(`M${X} ${Y}Q${X - 4} ${(Y + 82) / 2 + 8} ${hand} 82`));
    at(X, Y, sin(t * 1.5 + o) * 0.2, 1, () => {
      path(a, `M0 ${-s}L${s * 0.8} 0 0 ${s} ${-s * 0.8} 0z`);
      path(b, `M0 ${-s}L${s * 0.8} 0 0 ${s}z`);
      path(b, `M0 ${s}l4 8h-8z`);
    });
  };
  kite(30, 32, 16, '#ff5a9d', '#f5145f', 0, 46);
  kite(68, 22, 13, '#ffe14a', '#ff9d00', 2, 54);
  kite(62, 52, 10, '#3df5c0', '#00a884', 4, 54);
  path('#0fae5b', 'M0 88Q50 76 100 88V101H0z');
  const people: [number, string, number][] = [[40, '#f5145f', 5], [50, '#5a2bea', 4], [59, '#ff7a2f', 3.6]];
  people.forEach(([x, fill, r], i) => {
    const y = 80 - abs(sin(t * 3 + i)) * 2;
    circle('#5b1a3c', x, y, r * 0.75);
    rect(fill, x - r * 0.7, y + r * 0.6, r * 1.4, 10);
  });
}

/** A bright diya. */
function diya(c: Ctx, t: number) {
  const { circle, path, sky, at } = brush(c, t);
  sky('#a1003f', '#ff4b2e');
  [36, 27, 18].forEach((r, i) => circle(['#ff9d2e44', '#ffc43d66', '#ffe98a99'][i], 50, 42, r + sin(t * 3 + i) * 2));
  for (let i = 0; i < 8; i++) {
    const a = (t * 0.35 + i / 8) % 1;
    c.globalAlpha = 1 - a;
    circle('#ffe14a', 50 + sin(i * 2.4 + t) * (8 + a * 24), 40 - a * 42, 1.6);
  }
  c.globalAlpha = 1;
  at(50, 60, sin(t * 5) * 0.05, 1, () => {
    path('#ff7a00', 'M0-42Q17-20 9-8 0 0-9-8-17-20 0-42z');
    path('#ffe14a', 'M0-30Q9-16 5-8 0-3-5-8-9-16 0-30z');
  }, 1 + sin(t * 7) * 0.06);
  path('#ff8f3d', 'M18 56Q50 66 82 56 78 82 50 82T18 56z');
  path('#ffc07a', 'M18 56Q50 45 82 56 50 67 18 56z');
  path('#8a1f12', 'M28 57Q50 50 72 57 50 63 28 57z');
  for (let i = 0; i < 7; i++) circle(['#19e0cc', '#ffe14a'][i % 2], 28 + i * 7.3, 69 + sin((i / 6) * PI) * 5, 1.8);
  path('#5e0030', 'M0 84H100V101H0z');
}

/** A scooter on the city road. */
function scooter(c: Ctx, t: number) {
  const { rect, circle, path, sky, at, sun, cloud } = brush(c, t);
  sky('#ff5fa2', '#ffcf5c');
  sun(76, 26, 10, '#fff7c2', '#ffe14a');
  cloud(20, 18, 0.8);
  for (let i = 0; i < 9; i++) rect(['#8d3bff', '#b04dff'][i % 2], ((i * 17 - ((t * 7) % 153) + 306) % 153) - 24, 38 + ((i * 7) % 16), 15, 50);
  rect('#2b0b5e', 0, 78, 100, 24);
  for (let i = -1; i < 6; i++) rect('#ffe14a', i * 24 - ((t * 46) % 24), 89, 13, 2.4);
  at(50, 74 + sin(t * 13) * 0.6, 0, 1, () => {
    [-20, 21].forEach((x) => at(x, 6, t * 9, 1, () => {
      circle('#15042e', 0, 0, 9);
      circle('#e8e3f0', 0, 0, 5);
      rect('#15042e', -5, -0.7, 10, 1.4);
      rect('#15042e', -0.7, -5, 1.4, 10);
    }));
    path('#00d1c0', 'M-28-6Q-26-17-12-15L4-15 8-6 15-6 11-27 16-28 23-2 19-1 14 3H-12Q-14-6-28-6z');
    path('#5b0a3a', 'M-24-18Q-10-22 4-18V-14H-24z');
    rect('#2b0620', 9, -30, 9, 2.4);
    circle('#fff6b0', 18, -23, 2.6);
    path('#ffffff66', 'M20-24l26-5v13z');
  });
  for (let i = 0; i < 3; i++) rect('#ffffffcc', 100 - ((t * 70 + i * 40) % 130), 54 + i * 9, 14, 1.2);
}

/** A rocket among the planets, for a dream only one person has. */
function rocket(c: Ctx, t: number) {
  const { circle, path, sky, at, star } = brush(c, t);
  sky('#1d1596', '#e02bb5');
  for (let i = 0; i < 16; i++)
    star((i * 37) % 98, (i * 29 + t * (10 + (i % 4) * 5)) % 104, 1.4 + (i % 3) * 0.5 + sin(t * 4 + i) * 0.4, '#fff');
  circle('#ff9d2e', 14, 82, 16);
  at(14, 82, -0.3, 1, () => path('#ffe14a', 'M-26-2Q0 10 26-2 0 4-26-2z'));
  circle('#4dffe0', 88, 18, 6);
  at(52 + sin(t * 1.4) * 3, 46 + sin(t * 2.1) * 3, 0.22 + sin(t * 1.4) * 0.06, 1, () => {
    const f = 1 + sin(t * 22) * 0.2;
    path('#ff7a00', `M-7 20L0 ${20 + 22 * f} 7 20z`);
    path('#ffe14a', `M-4 20L0 ${20 + 12 * f} 4 20z`);
    path('#f5145f', 'M-11 6l-9 16 10-3zM11 6l9 16-10-3z');
    path('#fff', 'M0-34Q16-14 10 20H-10Q-16-14 0-34z');
    path('#d9d3ff', 'M0-34Q16-14 10 20H3Q8-14 0-34z');
    path('#f5145f', 'M0-34Q7-26 9.6-17H-9.6Q-7-26 0-34z');
    circle('#1d1596', 0, -5, 6);
    circle('#4dffe0', 0, -5, 4.2);
  });
}

type Scene = (c: Ctx, t: number, half: number) => void;
const SCENES: Record<GoalType, Scene> = {
  startup: shop,
  studies: desk,
  content: studio,
  fitness: shoes,
  money: moneyPlant,
  career: climb,
  travel: mountains,
  stage,
  home: house,
  family: kites,
  give: diya,
  ride: scooter,
  custom: rocket,
};

/** examOf for every frame would be a waste: the same few titles come back again and again. */
const known = new Map<string, ExamId | null>();
export function examIn(type: GoalType, title: string): ExamId | null {
  const key = `${type} ${title}`;
  let id = known.get(key);
  if (id === undefined) {
    if (known.size > 200) known.clear();
    id = examOf(type, title)?.id ?? null;
    known.set(key, id);
  }
  return id;
}

const FOOD = /\b(food|tiffin|bak(e|es|ing|ery)|cakes?|cook(ie|ies|ing)?|snacks?|restaurant|caf[eé]|kitchen)\b|खाने|खाना|खाण्या|टिफिन|बेकरी|केक/i;
const RUN = /\b(run|running|marathon|jog|jogging|\d+ ?km)\b|दौड़|धाव/i;

/**
 * Draws one goal's moving picture at time t (seconds), 100 high. `half` = how far it is seen to each side of the middle.
 * An exam, food or a run in the title gets its own picture.
 */
export function drawScene(c: Ctx, type: GoalType, t: number, title = '', half = 50): void {
  const exam = title ? examIn(type, title) : null;
  const scene: Scene = exam === 'jee' ? campus : exam ? EXAM_SCENES[exam]
    : (type === 'startup' || type === 'custom') && FOOD.test(title) ? foodBox
      : type === 'fitness' && RUN.test(title) ? run : SCENES[type] ?? rocket;
  scene(c, t, half);
}
