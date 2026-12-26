import { brush, type Ctx } from './scenes';

const { sin, PI, max } = Math;

/** Calm, detailed pictures. They are 100 high and as wide as the tile: `half` units to each side of x = 50. */

const LEAF = ['#2f8f4e', '#3fa65c', '#86c440'];

/** A round, layered tree or bush. */
function tree(c: Ctx, t: number, x: number, y: number, r: number, trunk = true) {
  const { rect, circle } = brush(c, t);
  const o = sin(t * 1.1 + x) * 0.35;
  if (trunk) rect('#7a4b2a', x - r * 0.12, y, r * 0.24, r * 1.5);
  circle('#2f7d45', x + r * 0.35 + o, y + r * 0.2, r * 0.8);
  circle('#5fae3f', x - r * 0.4 + o, y + r * 0.15, r * 0.78);
  circle('#86c440', x + o, y - r * 0.3, r * 0.8);
  circle('#a5d858', x - r * 0.25 + o, y - r * 0.5, r * 0.38);
}

/** A white college with a dome and long wings. */
export function campus(c: Ctx, t: number, half: number) {
  const { rect, circle, path, sky, cloud } = brush(c, t);
  const L = 50 - half;
  const R = 50 + half;
  sky('#8db8f5', '#dcebff');
  cloud(24, 26, 0.55);
  cloud(86, 20, 0.7);
  for (let i = -4; i < 14; i++) circle(LEAF[i & 1], i * 14 - 6, 60 + (i % 3), 11);
  // Wings.
  rect('#e6cfab', -46, 53, 192, 28);
  rect('#f8e9ce', -46, 55, 192, 26);
  rect('#fff6e4', -48, 51.5, 196, 3);
  for (let i = 0; i < 8; i++) for (const x of [15 - i * 8, 82 + i * 8]) {
    rect('#dcc39b', x - 0.6, 62.4, 4.4, 10);
    rect('#0f6b5c', x, 63, 3.2, 8.4);
    rect('#3d9484', x, 63, 3.2, 1.6);
  }
  // Dome.
  rect('#fff6e4', 49.5, 12, 1, 7);
  circle('#fff6e4', 50, 18.5, 1.4);
  rect('#e6cfab', 46.8, 20, 6.4, 6);
  for (const x of [47.6, 49.5, 51.4]) rect('#6d8ea8', x, 21.4, 1, 4.6);
  path('#fff6e4', 'M46 20.400Q50 15.500 54 20.400z');
  path('#f8e9ce', 'M35 41C35 21 65 21 65 41z');
  path('#e6cfab', 'M52 26C61 27 65 33 65 41H57C58 35 56 29 52 26z');
  for (const d of ['M43 28Q40 33 40 41', 'M50 26V41', 'M57 28Q60 33 60 41']) {
    c.strokeStyle = '#d9bf95';
    c.lineWidth = 0.6;
    c.stroke(new Path2D(d));
  }
  rect('#fff6e4', 32, 40, 36, 3);
  // Portico.
  rect('#f8e9ce', 22, 43, 56, 38);
  rect('#fff6e4', 20, 42, 60, 3.4);
  rect('#e6cfab', 20, 45.400, 60, 1.4);
  rect('#d8b98a', 25, 52, 50, 27);
  path('#0f6b5c', 'M46.500 79V63Q50 57 53.500 63V79z');
  for (const x of [33.500, 40, 57.600, 64]) { rect('#0f6b5c', x, 62, 3, 9); }
  for (let i = 0; i < 7; i++) {
    const x = 24 + i * 8;
    rect('#fff6e4', x, 51, 4, 29);
    rect('#e6cfab', x + 2.8, 51, 1.2, 29);
    rect('#fff6e4', x - 0.8, 50, 5.6, 1.8);
  }
  rect('#fff6e4', 20, 47, 60, 3.4);
  // Steps and lawn.
  rect('#d9d3cf', 30, 79, 40, 1.8);
  rect('#c9c1bd', 27, 80.800, 46, 1.800);
  rect('#d9d3cf', 24, 82.600, 52, 1.800);
  for (const [a, b] of [[L - 2, 24], [76, R + 2]]) {
    rect('#2f8f4e', a, 79, b - a, 6);
    for (let x = a + 2; x < b; x += 5) circle('#3fa65c', x, 79.500, 2.900);
  }
  rect('#8ccf4a', 0, 84.400, 100, 17);
  path('#77bd3c', 'M-30 96l34-6-10 6zM100 90l36 5-24 2z');
  for (const x of [18, 82, 6, 94]) {
    path('#d9713a', `M${x - 2.400} 83h4.800l-.8 4h-3.200z`);
    tree(c, t, x, 80, 3.400, false);
  }
  tree(c, t, L + 7, 68, 10);
  tree(c, t, R - 7, 68, 10);
  // Branches look in from the top corners.
  for (const [x, dir] of [[L, 1], [R, -1]]) {
    c.save();
    c.translate(x, 0);
    c.scale(dir, 1);
    c.rotate(sin(t * 0.9 + x) * 0.012);
    c.strokeStyle = '#5b3b28';
    c.lineWidth = 1.400;
    c.lineCap = 'round';
    c.stroke(new Path2D('M-2 24Q12 16 30 6M8 17Q14 18 20 24'));
    for (let i = 0; i < 15; i++) {
      c.save();
      c.translate((i * 7.300) % 31, 2 + ((i * 11.700) % 20) * (1 - ((i * 7.300) % 31) / 44));
      c.rotate(i * 1.300);
      path(LEAF[i % 2], 'M0-5Q3.600 0 0 5-3.600 0 0-5z');
      c.restore();
    }
    c.restore();
  }
}

/** A box of fresh cookies on the kitchen table. */
export function foodBox(c: Ctx, t: number) {
  const { rect, circle, path } = brush(c, t);
  rect('#ffe9cf', 0, -2, 100, 104);
  path('#ffd9ad', 'M-150 44L250 14V-4H-150z');
  path('#f7b483', 'M-150 60L250 34V102H-150z');
  path('#d98f60', 'M14 78L42 98 96 78 100 84 44 106 10 82z');
  // Lid.
  path('#c98245', 'M12 46L3 20 58 4 70 28z');
  path('#e6a465', 'M12 46L6 22 58 7 67 28z');
  path('#b87038', 'M12 46L67 28 66 25 11 43z');
  // Inside.
  path('#8a4f2a', 'M12 46L64 30 95 52 40 70z');
  path('#a8653a', 'M12 46L64 30 65 36 17 51z');
  c.save();
  c.clip(new Path2D('M12 46L64 30 95 52 40 70z'));
  const cookie = (x: number, y: number) => {
    c.save();
    c.translate(x, y);
    c.scale(1, 0.620);
    circle('#6d3a1c', 0, 3.400, 13);
    circle('#c67f3d', 0, 1.600, 13);
    circle('#e3a258', 0, 0, 12.600);
    circle('#efb870', -2, -2, 8);
    [[-6, -4], [2, -7], [7, 0], [-2, 1], [-7, 5], [4, 7]].forEach(([a, b]) => { circle('#4a2413', a, b, 2); circle('#7a4426', a - 0.500, b - 0.700, 0.800); });
    c.restore();
  };
  cookie(56, 40);
  cookie(33, 48);
  cookie(75, 51);
  cookie(51, 58);
  c.restore();
  // Front of the box.
  path('#f2a93b', 'M12 46L40 70 42 98 16 72z');
  path('#ffbf57', 'M40 70L95 52 91 78 42 98z');
  path('#ffd58c', 'M40 70L95 52V54L40 72.500z');
  path('#d98d28', 'M12 46L40 70V72.500L12 48z');
  const beat = 1 + max(0, sin(t * 3)) * 0.080;
  c.save();
  c.translate(67, 74);
  c.rotate(-0.300);
  c.scale(0.780 * beat, 0.780 * beat);
  path('#e8503f', 'M0 9C-16-2-9-14 0-6 9-14 16-2 0 9z');
  c.restore();
  // Tea towel.
  path('#fff3e2', 'M-60 66L4 72 30 92 22 104H-60z');
  for (const y of [74, 81, 88, 95]) path('#e8604e', `M-60 ${y - 2}L${y - 66} ${y}l3 2.200L-60 ${y + 0.500}z`);
  for (let i = 0; i < 3; i++) {
    const a = (t * 0.25 + i / 3) % 1;
    c.globalAlpha = sin(a * PI) * 0.5;
    c.strokeStyle = '#fff';
    c.lineWidth = 1.400;
    c.lineCap = 'round';
    const x = 40 + i * 14;
    const y = 36 - a * 16;
    c.stroke(new Path2D(`M${x} ${y}q3-3 0-6t0-6`));
  }
  c.globalAlpha = 1;
}

/** Running shoes, ready on the track. */
export function shoes(c: Ctx, t: number, half: number) {
  const { rect, circle, path } = brush(c, t);
  const L = 50 - half;
  const R = 50 + half;
  const g = c.createLinearGradient(0, 0, 0, 50);
  g.addColorStop(0, '#9fc9ff');
  g.addColorStop(1, '#ffe6c4');
  c.fillStyle = g;
  c.fillRect(L - 2, -2, half * 2 + 4, 60);
  circle('#fff1c7', 32, 24, 11 + sin(t * 1.500) * 0.500);
  circle('#ffd257', 32, 24, 8);
  path('#8fc79a', 'M-60 50Q-10 28 30 40T100 32 170 42V60H-60z');
  for (let i = -5; i < 16; i++) circle(LEAF[(i + 20) % 2], i * 10 + 2, 48 + ((i * i) % 4), 7 + ((i * i) % 3));
  rect('#6fb548', 0, 50, 100, 8);
  rect('#ef6351', 0, 56, 100, 46);
  rect('#d9503f', 0, 56, 100, 1.500);
  c.strokeStyle = '#fff4ea';
  c.lineWidth = 1.300;
  c.stroke(new Path2D('M-60 74Q20 58 170 62'));
  c.lineWidth = 2;
  c.stroke(new Path2D('M-60 66Q0 78 54 104M-90 84Q-40 92 0 106'));
  const shoe = (x: number, y: number, s: number, far: boolean) => {
    c.save();
    c.translate(x, y);
    path('#b8402f', 'M-30 13Q0 18 36 12 34 18 0 19-28 18-30 13z');
    c.scale(s, s);
    // Collar, body, toe, heel.
    path('#0b5f55', 'M4-16Q12-20 26-17L27-9 8-6z');
    path(far ? '#eadfce' : '#fff8ec', 'M-29 6Q-30-1-20-4-8-7 0-14 3-17 6-15 14-7 24-16 28-17 29-12 28-4 31 8L-28 9z');
    path(far ? '#0d7367' : '#0f8a7b', 'M-29 6Q-30-1-20-4-15 0-14 8L-28 9z');
    path(far ? '#0d7367' : '#0f8a7b', 'M24-16Q28-17 29-12 28-4 31 8L21 8Q26-2 24-16z');
    path('#0f8a7b', 'M-8 7Q6 4 13-6L18-5Q12 6-2 8z');
    // Sole.
    path('#ffffff', 'M-31 7Q-20 9 0 8T31 6Q34 7 33 11 32 14 26 14H-24Q-32 13-31 7z');
    path('#f0b35e', 'M-30 12Q-28 14-24 14H26Q31 14 32.500 12 20 13-30 12z');
    c.strokeStyle = far ? '#c9bba5' : '#d8cbb6';
    c.lineWidth = 1.300;
    c.lineCap = 'round';
    for (let i = 0; i < 4; i++) c.stroke(new Path2D(`M${-13 + i * 4.500} ${-5 - i * 2.300}l5.500 3.200`));
    c.strokeStyle = '#ffffff';
    c.lineWidth = 1.100;
    c.stroke(new Path2D('M1-13q-7-5-8 0t8 1q5-7 9-3'));
    c.restore();
  };
  shoe(62, 67, 0.860, true);
  shoe(46, 79, 1, false);
}
