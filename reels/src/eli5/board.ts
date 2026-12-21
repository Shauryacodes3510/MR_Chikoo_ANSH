// Whiteboard drawings for the ELI5 videos: hand-drawn lines that draw themselves.
import { BOARD_W } from './Set';

export const HAND = '"Comic Sans MS", "Segoe Print", sans-serif';
export const INK = { black: '#232323', blue: '#26408a', green: '#2f8a4a', red: '#d9302a' };

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
/** 0..1 progress of a stroke that starts at frame `from` and takes `len` frames */
export const prog = (frame: number, from: number, len = 12) => clamp01((frame - from) / len);

/** draw a polyline up to `p` (0..1) of its total length */
export const stroke = (g: CanvasRenderingContext2D, pts: [number, number][], p: number, color = INK.black, width = 7) => {
  if (p <= 0) return;
  const segs = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]));
  let left = segs.reduce((a, b) => a + b, 0) * clamp01(p);
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(...pts[0]);
  for (let i = 0; i < segs.length && left > 0; i++) {
    const t = Math.min(1, left / segs[i]);
    g.lineTo(pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t);
    left -= segs[i];
  }
  g.stroke();
};

/** text that writes itself left to right (clipped reveal) */
export const write = (g: CanvasRenderingContext2D, text: string, x: number, y: number, p: number, size: number, color: string, align: CanvasTextAlign = 'center') => {
  if (p <= 0) return;
  g.font = `${size}px ${HAND}`;
  g.textAlign = align;
  const w = g.measureText(text).width;
  const x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  g.save();
  g.beginPath();
  g.rect(x0 - 4, y - size, (w + 8) * clamp01(p), size * 1.4);
  g.clip();
  g.fillStyle = color;
  g.fillText(text, x, y);
  g.restore();
};

/** red strike-through over a word written at (x, y) */
export const strike = (g: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, p: number) => {
  g.font = `${size}px ${HAND}`;
  const w = g.measureText(text).width + 16;
  stroke(g, [[x - w / 2, y - size * 0.3], [x + w / 2, y - size * 0.3 + 4]], p, INK.red, 7);
};

export const title = (g: CanvasRenderingContext2D, text: string) => {
  write(g, text, BOARD_W / 2, 78, 1, 58, INK.black);
  g.fillStyle = INK.black;
  g.fillRect(BOARD_W / 2 - 230, 96, 460, 5);
};
