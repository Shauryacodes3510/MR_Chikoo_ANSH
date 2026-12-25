import type { GoalType } from '../plannerTypes';
import { clamp01 } from './boardTypes';
import type { BoardLayout } from './layout';
import type { PhotoMap } from './photos';
import { drawScene } from './scenes';
import { plainFont, styleFont, type BoardStyle } from './styles';

type Ctx = CanvasRenderingContext2D;
const { sin, cos, PI, min, max } = Math;

/** The moment used for every still picture. */
export const STILL_TIME = 2.35;
/** Pass as `intro` when the entrance is over. */
export const INTRO_DONE = 99;

/** 0..1 with a small overshoot. */
export const pop = (x: number): number => {
  const k = clamp01(x);
  return k === 0 ? 0 : 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2;
};

/** One dream, centred on 0,0. Colour is full below the wave line and soft above it. */
export function drawPicture(
  c: Ctx, type: GoalType, w: number, h: number, t: number, level: number, photo?: HTMLImageElement | null, captionH = 0
): void {
  const X = -w / 2;
  const Y = -h / 2;
  const p = clamp01(level);
  c.save();
  if (photo) {
    const z = max(w / photo.naturalWidth, h / photo.naturalHeight) * (1.06 + sin(t * 0.5) * 0.05);
    const pw = photo.naturalWidth * z;
    const ph = photo.naturalHeight * z;
    c.drawImage(photo, -pw / 2 + sin(t * 0.4) * w * 0.015, -ph / 2, pw, ph);
  } else {
    const free = h - captionH * 0.6;
    const z = max(w, free) / 100;
    c.translate(0, -captionH * 0.3);
    c.scale(z, z);
    c.translate(-50, -50 - (w > free * 1.15 ? 6 * (1 - free / w) : 0));
    drawScene(c, type, t);
  }
  c.restore();
  if (p >= 0.999) return;

  const N = 18;
  const usable = h - captionH;
  const lineY = Y + usable * (1 - p);
  const started = p > 0.001;
  const wave = (x: number) => lineY + (started ? sin(x * 7 + t * 2.6) * h * 0.016 + sin(x * 13 - t * 3.3) * h * 0.009 : captionH + 5);
  c.save();
  c.beginPath();
  c.moveTo(X - 3, Y - 3);
  c.lineTo(X + w + 3, Y - 3);
  for (let i = N; i >= 0; i--) c.lineTo(X + (w * i) / N + (i === N ? 3 : i === 0 ? -3 : 0), wave(i / N));
  c.closePath();
  // Not a dead grey: some colour stays, under a light lilac veil.
  c.globalCompositeOperation = 'saturation';
  c.globalAlpha = 0.45;
  c.fillStyle = '#808080';
  c.fill();
  c.globalCompositeOperation = 'source-over';
  c.globalAlpha = 1;
  c.fillStyle = 'rgba(243,236,255,0.46)';
  c.fill();
  if (started) {
    c.beginPath();
    for (let i = 0; i <= N; i++) c.lineTo(X + (w * i) / N, wave(i / N));
    c.strokeStyle = '#fff';
    c.lineWidth = max(1.5, min(w, h) * 0.014);
    c.stroke();
  }
  c.restore();
}

function tilePath(c: Ctx, s: BoardStyle, X: number, Y: number, w: number, h: number) {
  c.beginPath();
  if (s.arch) {
    const a = min(h * 0.34, w / 2);
    c.moveTo(X, Y + h);
    c.lineTo(X, Y + a);
    c.quadraticCurveTo(X, Y + a * 0.3, X + w * 0.3, Y + a * 0.2);
    c.quadraticCurveTo(X + w * 0.45, Y + a * 0.12, X + w / 2, Y);
    c.quadraticCurveTo(X + w * 0.55, Y + a * 0.12, X + w * 0.7, Y + a * 0.2);
    c.quadraticCurveTo(X + w, Y + a * 0.3, X + w, Y + a);
    c.lineTo(X + w, Y + h);
  } else {
    roundedPath(c, X, Y, w, h, min(w, h) * s.radius);
  }
  c.closePath();
}

/** roundRect() is missing in older Android WebViews. */
function roundedPath(c: Ctx, X: number, Y: number, w: number, h: number, r: number) {
  c.moveTo(X + r, Y);
  c.arcTo(X + w, Y, X + w, Y + h, r);
  c.arcTo(X + w, Y + h, X, Y + h, r);
  c.arcTo(X, Y + h, X, Y, r);
  c.arcTo(X, Y, X + w, Y, r);
}

function dot(c: Ctx, fill: string, x: number, y: number, r: number) {
  c.fillStyle = fill;
  c.beginPath();
  c.arc(x, y, max(0, r), 0, 7);
  c.fill();
}

function drawBackground(c: Ctx, L: BoardLayout, t: number) {
  const { w, h, u, style, styleId } = L;
  c.fillStyle = style.bg;
  c.fillRect(0, 0, w, h);
  if (styleId === 'chikoo') {
    const blobs: [string, number, number, number][] = [
      ['#9b4df0', 4, 0.06, 26], ['#7a26d6', 98, 0.2, 30], ['#a35cf5', 92, 0.66, 24], ['#7a26d6', 2, 0.84, 34],
    ];
    blobs.forEach(([fill, x, y, r], i) => dot(c, fill, (x + sin(t * 0.6 + i) * 3) * u, (y + sin(t * 0.8 + i * 2) * 0.012) * h, r * u));
    // Soft light rays turn slowly behind the word.
    c.fillStyle = 'rgba(255,255,255,0.07)';
    c.beginPath();
    for (let i = 0; i < 12; i++) {
      const a = (i * PI) / 6 + t * 0.09;
      const q = h * 1.2;
      c.moveTo(w / 2, h * 0.14);
      c.lineTo(w / 2 + cos(a) * q, h * 0.14 + sin(a) * q);
      c.lineTo(w / 2 + cos(a + PI / 12) * q, h * 0.14 + sin(a + PI / 12) * q);
    }
    c.fill();
    for (let i = 0; i < 14; i++) {
      c.globalAlpha = 0.35 + 0.3 * sin(t * 2 + i * 1.7);
      dot(c, i % 3 ? '#ffffff' : '#ffd84a', (i % 2 ? 84 + ((i * 7.3) % 15) : 1 + ((i * 5.7) % 15)) * u, (((i * 23.7 + 3) % 100) * h) / 100, u * (0.45 + (i % 3) * 0.2));
    }
    c.globalAlpha = 1;
  } else if (styleId === 'poster') {
    c.fillStyle = '#ff4a86';
    c.beginPath();
    for (let i = 0; i < 12; i++) {
      const a = (i * PI) / 6 + t * 0.09;
      const b = a + PI / 12;
      const q = h * 1.2;
      c.moveTo(w / 2, h * 0.14);
      c.lineTo(w / 2 + cos(a) * q, h * 0.14 + sin(a) * q);
      c.lineTo(w / 2 + cos(b) * q, h * 0.14 + sin(b) * q);
    }
    c.fill();
  } else if (styleId === 'monsoon') {
    c.strokeStyle = '#7ff2e055';
    c.lineWidth = u * 0.45;
    c.beginPath();
    for (let i = 0; i < 90; i++) {
      const y = ((((i * 61.3 + t * (34 + (i % 5) * 6)) % 112) - 6) * h) / 100;
      const x = ((i * 37.7) % 112) * u - y * 0.05;
      c.moveTo(x, y);
      c.lineTo(x - u * 1.6, y + u * 7);
    }
    c.stroke();
  } else if (styleId === 'galaxy') {
    for (let i = 0; i < 80; i++)
      dot(c, ['#fff', '#4dffe0', '#ff9cf0'][i % 3], ((i * 47.3) % 100) * u, (((i * 29.7) % 100) * h) / 100, (1 + (i % 3) * 0.5) * u * (0.45 + 0.35 * sin(t * 3 + i * 1.9)));
  } else if (styleId === 'candy') {
    const sweets: [string, number, number, number][] = [
      ['#ff7ab3', 10, 0.1, 30], ['#ffe14a', 96, 0.3, 22], ['#a98bff', 90, 0.9, 34], ['#4de8d4', 2, 0.7, 20], ['#ffe14a', 60, 0.03, 12],
    ];
    sweets.forEach(([fill, x, y, r], i) => dot(c, fill, (x + sin(t * 0.7 + i) * 5) * u, (y + sin(t * 0.9 + i * 2) * 0.02) * h, r * u));
  } else if (styleId === 'scrap') {
    c.strokeStyle = '#ffffff77';
    c.lineWidth = u * 0.25;
    c.beginPath();
    for (let i = 0; i < h / u; i += 5) {
      c.moveTo(0, i * u);
      c.lineTo(w, i * u);
      if (i < 100) {
        c.moveTo(i * u, 0);
        c.lineTo(i * u, h);
      }
    }
    c.stroke();
    const x = (((t * 11) % 140) - 20) * u;
    c.fillStyle = '#fff';
    c.beginPath();
    c.moveTo(x, h * 0.06 + sin(t * 2) * u);
    c.lineTo(x - u * 11, h * 0.06 - u * 3);
    c.lineTo(x - u * 8, h * 0.06 + u * 0.6);
    c.lineTo(x - u * 9, h * 0.06 + u * 4);
    c.fill();
  } else if (styleId === 'mela') {
    for (let i = 0; i < 34; i++) {
      c.save();
      c.translate(((i * 41.7 + sin(t + i) * 4) % 104) * u, ((((i * 31.1 + t * (5 + (i % 4) * 2)) % 110) - 5) * h) / 100);
      c.rotate(t + i);
      c.fillStyle = ['#ffd21f', '#ff3d81', '#fff3b0'][i % 3];
      c.beginPath();
      c.ellipse(0, 0, u * 1.9, u * 0.95, 0, 0, 7);
      c.fill();
      c.restore();
    }
    for (let i = 0; i < 13; i++) {
      const x = ((i + 0.5) * w) / 13;
      const y = u * (3 + sin((i / 12) * PI) * 4) + sin(t * 2 + i) * u * 0.4;
      dot(c, ['#ffd21f', '#f5145f'][i % 2], x, y, u * 3.4);
      dot(c, '#00000022', x, y, u * 1.5);
    }
  }
}

export interface PaintOptions {
  /** Colour level shown for each tile. */
  levels: number[];
  photos?: PhotoMap;
  /** Seconds since the board appeared, for the entrance. */
  intro?: number;
  /** Small "42%" badge on each picture that has started. */
  badges?: boolean;
}

/** Draws the whole board in layout pixels. */
export function paintBoard(c: Ctx, L: BoardLayout, t: number, { levels, photos, intro = INTRO_DONE, badges }: PaintOptions): void {
  const { u, w, style: s } = L;
  drawBackground(c, L, t);
  c.textAlign = 'center';
  c.textBaseline = 'alphabetic';

  const text = (line: string, x: number, y: number, size: number, fill: string, k: number, wobble = 0) => {
    if (k <= 0) return;
    c.save();
    c.translate(x, y);
    c.scale(k, k);
    c.rotate(wobble);
    c.font = styleFont(s, size);
    c.fillStyle = fill;
    c.fillText(line, 0, 0);
    c.restore();
  };
  const wordPop = pop(intro * 2 - 0.3);
  const wobble = sin(t * 1.5) * 0.012;
  c.globalAlpha = 0.22;
  text(L.word.lines[0], w / 2 + u * 0.8, L.word.y + u * 0.9, L.word.size, '#2b0620', wordPop, wobble);
  c.globalAlpha = 1;
  text(L.word.lines[0], w / 2, L.word.y, L.word.size, s.word, wordPop, wobble);
  text(L.heading.lines[0], w / 2, L.heading.y, L.heading.size, s.ink, pop(intro * 2));

  L.tiles.forEach((q, n) => {
    const k = pop((intro - 0.55 - n * 0.17) * 1.8);
    if (k <= 0) return;
    const { w: bw, h: bh } = q;
    const X = -bw / 2;
    const Y = -bh / 2;
    // Hindi and Marathi letters stand taller than Latin ones.
    const tall = q.caption.lines.some((line) => /[\u0900-\u097f]/.test(line));
    const lineH = q.caption.size * (tall ? 1.32 : 1.14);
    const capH = q.caption.lines.length * lineH + u * 2.8;
    c.save();
    c.translate(q.x + bw / 2, q.y + bh / 2 + sin(t * 1.4 + n * 1.3) * u * 0.35);
    c.rotate(q.rot + (s.tilt ? sin(t * 1.3 + n) * 0.012 : 0) + (1 - clamp01(k)) * 0.5);
    c.scale(k, k);
    if (s.tilt) {
      c.fillStyle = '#14246e33';
      c.fillRect(X - u * 0.3, Y, bw + u * 2.4, bh + u * 2.4);
      c.fillStyle = s.frame;
      c.fillRect(X - u * 1.2, Y - u * 1.2, bw + u * 2.4, bh + u * 2.4);
    } else {
      c.save();
      c.translate(0, u * 1.3);
      tilePath(c, s, X - u * 0.9, Y - u * 0.9, bw + u * 1.8, bh + u * 1.8);
      c.fillStyle = '#0000002e';
      c.fill();
      c.restore();
      tilePath(c, s, X - u * 0.9, Y - u * 0.9, bw + u * 1.8, bh + u * 1.8);
      c.fillStyle = s.frame;
      c.fill();
    }

    c.save();
    tilePath(c, s, X, Y, bw, bh);
    c.clip();
    // The picture stops at the caption, so its colours can't shine through at the edges.
    c.save();
    c.beginPath();
    c.rect(X - 1, Y - 1, bw + 2, bh - capH + 2);
    c.clip();
    const photo = q.goal.photoUrl ? photos?.get(q.goal.photoUrl) : null;
    drawPicture(c, q.goal.type, bw, bh, t + n * 1.7, levels[n] ?? 0, photo, capH);
    // A slow shine across the picture.
    const g = ((t * 0.45 + n * 0.13) % 2.6) - 0.4;
    if (g < 1.4 && intro !== INTRO_DONE) {
      const a = X + bw * g * 1.3;
      c.fillStyle = '#ffffff38';
      c.beginPath();
      c.moveTo(a, Y);
      c.lineTo(a + bw * 0.13, Y);
      c.lineTo(a - bw * 0.1, Y + bh);
      c.lineTo(a - bw * 0.23, Y + bh);
      c.fill();
    }
    c.restore();
    c.fillStyle = s.caps[n % s.caps.length];
    c.fillRect(X - 1, Y + bh - capH, bw + 2, capH + 1);
    c.fillStyle = s.capInk;
    c.font = styleFont(s, q.caption.size);
    q.caption.lines.forEach((line, i) => c.fillText(line, 0, Y + bh - capH + u * 1.1 + lineH * (i + (tall ? 0.76 : 0.8))));
    c.restore();

    const percent = Math.round(clamp01(levels[n] ?? 0) * 100);
    if (badges && percent > 0) {
      const r = u * 5;
      const by = s.arch ? Y + bh - capH - r * 1.3 : Y + r * 1.35;
      dot(c, '#ffffff', X + bw - r * 1.35, by, r);
      c.fillStyle = '#6a1fc0';
      c.font = plainFont(900, u * 3.4);
      c.fillText(`${percent}%`, X + bw - r * 1.35, by + u * 1.2);
    }
    if (s.tilt) {
      c.fillStyle = ['#ff7ab3dd', '#ffe14add', '#5ff0c8dd'][n % 3];
      c.save();
      c.translate(0, Y - u);
      c.rotate(-0.05);
      c.fillRect(-u * 7, -u * 2, u * 14, u * 4);
      c.restore();
    }
    c.restore();
  });

  if (L.pillY !== null && L.labels.progress) {
    let size = u * 4.8;
    c.font = plainFont(900, size);
    const wide = c.measureText(L.labels.progress).width;
    size *= min(1, (w * 0.8) / wide);
    c.font = plainFont(900, size);
    const pw = min(wide, w * 0.8) + u * 9;
    c.beginPath();
    roundedPath(c, w / 2 - pw / 2, L.pillY - u * 5, pw, u * 10, u * 5);
    c.fillStyle = '#ffffff';
    c.fill();
    c.fillStyle = '#6a1fc0';
    c.fillText(L.labels.progress, w / 2, L.pillY + size * 0.35);
  }
  c.fillStyle = s.ink;
  c.font = plainFont(800, u * 3);
  c.fillText(L.labels.footer, w / 2, L.footerY, w * 0.92);
}
