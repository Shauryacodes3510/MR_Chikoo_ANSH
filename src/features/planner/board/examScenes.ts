import type { ExamId } from '../lib/exams';
import { brush, type Ctx } from './scenes';

const { sin, PI } = Math;

/** The tricolour on a pole. x, y: top of the pole. */
function flag(c: Ctx, t: number, x: number, y: number) {
  const { rect, circle } = brush(c, t);
  rect('#8a93a8', x, y, 1.2, 16);
  for (let i = 0; i < 12; i++) {
    const w = sin(t * 4 + i * 0.6) * 0.7;
    rect('#ff9933', x + 1.2 + i, y + w, 1.1, 2.8);
    rect('#ffffff', x + 1.2 + i, y + 2.8 + w, 1.1, 2.8);
    rect('#138808', x + 1.2 + i, y + 5.6 + w, 1.1, 2.8);
  }
  circle('#1a3fb0', x + 7.2, y + 4.2 + sin(t * 4 + 3.6) * 0.7, 1);
}

/** A stethoscope on a pile of books. */
function doctor(c: Ctx, t: number) {
  const { rect, circle, path, sky, at } = brush(c, t);
  sky('#17b3ff', '#b5f0ff');
  for (let i = 0; i < 5; i++) {
    const a = (t * 0.12 + i / 5) % 1;
    c.globalAlpha = 0.5 * sin(a * PI);
    at(12 + i * 19, 74 - a * 62, 0, 1, () => { rect('#fff', -1.3, -4, 2.6, 8); rect('#fff', -4, -1.3, 8, 2.6); });
  }
  c.globalAlpha = 1;
  rect('#0f8f86', 0, 90, 100, 11);
  rect('#0fb5a6', 16, 80, 68, 10); rect('#fff', 74, 82, 10, 6);
  rect('#ffc23d', 22, 70, 58, 10); rect('#fff', 70, 72, 10, 6);
  rect('#ff7a45', 18, 60, 62, 10); rect('#fff', 70, 62, 10, 6);
  c.lineCap = 'round';
  c.lineJoin = 'round';
  const tube = (color: string, w: number, d: string) => { c.strokeStyle = color; c.lineWidth = w; c.stroke(new Path2D(d)); };
  const s = sin(t * 1.8) * 1.2;
  tube('#1f3a8a', 4, `M30 24C26 50 52 52 48 24M39 44C39 66 ${68 + s} 66 ${68 + s} 46`);
  tube('#e2e8f0', 3.4, 'M30 24q1-9 7-10M48 24q-1-9-7-10');
  circle('#1f3a8a', 36, 14, 2.6); circle('#1f3a8a', 42, 14, 2.6);
  circle('#1f3a8a', 68 + s, 40, 8.4); circle('#e2e8f0', 68 + s, 40, 6); circle('#60a5fa', 68 + s, 40, 3 + sin(t * 5) * 0.6);
  path('#ff3b6b', 'M56 72h12v12H56z'); rect('#fff', 60.7, 74, 2.6, 8); rect('#fff', 58, 76.7, 8, 2.6);
}

/** A cap flies over the college gate. */
function gate(c: Ctx, t: number) {
  const { rect, circle, path, sky, at, cloud, star } = brush(c, t);
  sky('#7c4dff', '#ff9fd0', '#ffe2b0');
  cloud(20, 24, 0.7);
  rect('#38b26a', 0, 82, 100, 20);
  path('#f7e3c0', 'M40 82h20l14 20H26z');
  for (const x of [16, 70]) { rect('#c2410c', x, 46, 14, 38); rect('#fde3c0', x - 2, 43, 18, 4); circle('#ffd21f', x + 7, 39, 4); }
  c.strokeStyle = '#c2410c'; c.lineWidth = 7; c.stroke(new Path2D('M24 46Q50 16 76 46'));
  for (let i = 0; i < 6; i++) { rect('#5b2130', 32 + i * 7, 54, 2, 28); }
  rect('#5b2130', 30, 60, 40, 2); rect('#5b2130', 30, 74, 40, 2);
  at(50, 26 + sin(t * 1.8) * 4, sin(t * 1.2) * 0.16, 1, () => {
    path('#1b2560', 'M-11 1v8q11 6 22 0V1z'); path('#2f3fa8', 'M0-8L22 0 0 8-22 0z');
    c.strokeStyle = '#ffd21f'; c.lineWidth = 1.6; c.stroke(new Path2D('M0 0L15 3v10')); circle('#ffd21f', 15, 14, 2.2);
  });
  for (let i = 0; i < 6; i++) star(8 + i * 17, 10 + ((i * 13) % 20), 1.8 + sin(t * 3 + i) * 0.8, '#fff');
}

/** A gold medal with shapes flying around it. */
function medal(c: Ctx, t: number) {
  const { circle, path, sky, at, star, word } = brush(c, t);
  sky('#5a1bea', '#ff4fa0');
  at(50, 58, t * 0.12, 1, () => { for (let i = 0; i < 10; i++) { c.rotate(PI / 5); path('#ffffff22', 'M0 0L-9-80H9z'); } });
  ['+', 'π', '√', '∞'].forEach((s, i) => {
    const a = t * 0.35 + (i * PI) / 2;
    word('#ffffff', '800 13px Nunito,sans-serif', s, 50 + Math.cos(a) * 39, 60 + sin(a) * 33);
  });
  at(50, 8, sin(t * 1.4) * 0.07, 1, () => {
    path('#1fa2ff', 'M-20-12h14L6 32H-6z'); path('#ff3d5a', 'M20-12H6L-6 32H6z');
    circle('#d98200', 0, 50, 22); circle('#ffc72e', 0, 49, 21); circle('#ffe27a', 0, 49, 16);
    path('#e59400', 'M0 37l3.6 8 8.7.900-6.5 5.8 1.9 8.500L0 55.8-7.7 60.2-5.8 51.7-12.3 45.9-3.6 45z');
  });
  for (let i = 0; i < 6; i++) star(10 + ((i * 41) % 84), 12 + ((i * 29) % 76), 1.8 + sin(t * 3.4 + i * 2), '#fff6b0');
}

/** The round house of the people, with the flag. */
function parliament(c: Ctx, t: number) {
  const { rect, circle, path, sky, sun, cloud } = brush(c, t);
  sky('#ff8a3d', '#ffd98a', '#fff3d6');
  sun(76, 26, 8, '#fff8d6', '#ffc23d');
  cloud(8, 20, 0.7);
  flag(c, t, 49.4, 14);
  path('#b86b3a', 'M36 46a14 14 0 0 1 28 0z');
  rect('#d98a50', 32, 44, 36, 5);
  path('#f0c08a', 'M8 52q42-12 84 0v5H8z');
  rect('#c97a45', 10, 57, 80, 23);
  for (let i = 0; i < 11; i++) rect('#fff0d8', 11.5 + i * 7.3, 57, 3.6, 22);
  path('#e3a56c', 'M5 79h90v5H5z');
  rect('#58b368', 0, 84, 100, 18);
  path('#f7e3c0', 'M42 84h16l10 18H32z');
  for (let i = 0; i < 7; i++) circle(i % 2 ? '#ff5a7a' : '#ffd21f', 6 + i * 14.5, 90 + sin(t * 2 + i) * 0.7, 2);
}

/** A bank with a coin. */
function bank(c: Ctx, t: number) {
  const { rect, circle, path, sky, at, word, cloud } = brush(c, t);
  sky('#00a99d', '#b9f7e4');
  cloud(30, 16, 0.8);
  path('#1d4ed8', 'M50 22L90 44H10z');
  rect('#e8efff', 12, 44, 76, 5);
  rect('#c9d8ff', 16, 49, 68, 29);
  for (let i = 0; i < 5; i++) rect('#fff', 18 + i * 14.5, 49, 6, 29);
  rect('#8ea9ee', 10, 78, 80, 4); rect('#6f8ddc', 6, 82, 88, 4);
  rect('#2f9e5b', 0, 86, 100, 16);
  at(50, 36, 0, 1, () => { circle('#ffd21f', 0, 0, 6.4); word('#8a4b00', '800 9px sans-serif', '₹', 0, 3.3); });
  at(74, 74 - Math.abs(sin(t * 2.2)) * 10, 0, 1, () => {
    circle('#d98200', 0, 1.4, 11); circle('#ffd21f', 0, 0, 11); circle('#ffe98a', 0, 0, 8); word('#8a4b00', '800 13px sans-serif', '₹', 0, 4.8);
  });
}

/** The answer sheet, with the class on it. */
const sheet = (no: string, top: string, low: string, pen: string) => (c: Ctx, t: number) => {
  const { rect, path, sky, at, star, word } = brush(c, t);
  sky(top, low);
  for (let i = 0; i < 6; i++) star(8 + i * 17, 12 + ((i * 31) % 70), 2 + sin(t * 3 + i * 2) * 0.9, '#ffffffcc');
  rect('#00000022', 0, 88, 100, 14);
  at(46, 52, -0.07 + sin(t * 1.1) * 0.02, 1, () => {
    rect('#0000002a', -25, -33, 54, 72); rect('#fff', -28, -36, 54, 72); rect(pen, -28, -36, 54, 20);
    word('#fff', '800 17px Nunito,sans-serif', no, -1, -20);
    for (let i = 0; i < 4; i++) {
      rect('#cfd6e6', -14, -8 + i * 10, 34, 3);
      c.strokeStyle = '#10b981'; c.lineWidth = 2.6; c.lineCap = 'round';
      if ((t * 0.9) % 6 > i) c.stroke(new Path2D(`M-23 ${-7 + i * 10}l2.5 2.6 4.5-5`));
    }
  });
  at(78 + sin(t * 3) * 1.5, 62, 0.5, 1, () => {
    rect('#ffc23d', -4, -30, 8, 44); rect('#ff5a7a', -4, -36, 8, 7); rect('#dfe5f2', -4, -30, 8, 3);
    path('#ffe3b8', 'M-4 14h8l-4 10z'); path('#33302e', 'M-1.6 20h3.200l-1.6 4z');
  });
};

/** JEE has the campus in heroScenes.ts. */
export const EXAM_SCENES: Record<Exclude<ExamId, 'jee'>, (c: Ctx, t: number) => void> = {
  neet: doctor,
  cuet: gate,
  olympiad: medal,
  upsc: parliament,
  govt: bank,
  class12: sheet('12', '#ff5a3d', '#ffc56b', '#7c3aed'),
  class10: sheet('10', '#0ea5e9', '#a7f3d0', '#e11d74'),
};
