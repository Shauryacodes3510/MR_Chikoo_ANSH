import type { BoardGoal, BoardLabels } from './boardTypes';
import { getStyle, resolveStyleId, styleFont, type BoardStyle } from './styles';

export interface FittedText { lines: string[]; size: number }
export type Measure = (text: string, font: string, size: number) => number;

export interface BoardTile {
  goal: BoardGoal;
  index: number;
  x: number;
  y: number;
  w: number;
  h: number;
  rot: number;
  caption: FittedText;
  /** Room below the picture for its caption. 0 when the caption is on the picture. */
  below: number;
}

export interface BoardLayout {
  styleId: string;
  style: BoardStyle;
  labels: BoardLabels;
  w: number;
  h: number;
  /** One percent of the width. */
  u: number;
  heading: FittedText & { y: number };
  word: FittedText & { y: number };
  tiles: BoardTile[];
  /** Baseline of the footer and middle of the progress pill. The clean look has the pill under the title, see stickerY. */
  footerY: number;
  pillY: number | null;
  stickerY: number | null;
}

/** Column shares, row by row, for 1 to 6 dreams. */
export const ROWS: Record<number, number[][]> = {
  1: [[1]],
  2: [[1], [1]],
  3: [[1], [0.5, 0.5]],
  4: [[0.57, 0.43], [0.43, 0.57]],
  5: [[0.56, 0.44], [1], [0.44, 0.56]],
  6: [[0.56, 0.44], [0.44, 0.56], [0.56, 0.44]],
};
export const MAX_TILES = 6;
const TILTS = [-0.035, 0.03, 0.018, -0.028, 0.035, -0.02];

let ctx: CanvasRenderingContext2D | null = null;
const canvasMeasure: Measure = (text, font, size) => {
  if (typeof document === 'undefined') return Array.from(text).length * size * 0.56;
  ctx ??= document.createElement('canvas').getContext('2d');
  if (!ctx) return Array.from(text).length * size * 0.56;
  ctx.font = font;
  return ctx.measureText(text).width;
};

/** Shrinks and wraps text until it fits; at the smallest size the rest is cut with "…". */
export function fitText(
  style: BoardStyle, text: string, width: number, size: number, minSize: number, maxLines = 1, measure: Measure = canvasMeasure
): FittedText {
  const words = text.trim().split(/\s+/);
  for (let z = size; ; z = Math.max(minSize, z * 0.94)) {
    const font = styleFont(style, z);
    const wide = (s: string) => measure(s, font, z) > width;
    const lines = [''];
    for (const word of words) {
      const last = lines[lines.length - 1];
      const joined = last ? `${last} ${word}` : word;
      if (!last || !wide(joined)) lines[lines.length - 1] = joined;
      else lines.push(word);
    }
    if (lines.length <= maxLines && !lines.some(wide)) return { lines, size: z };
    if (z <= minSize) {
      const kept = lines.slice(0, maxLines);
      if (lines.length > maxLines) kept[maxLines - 1] += '…';
      return {
        lines: kept.map((line) => {
          if (!wide(line)) return line;
          const chars = Array.from(line.replace(/…$/, ''));
          while (chars.length > 1 && wide(`${chars.join('')}…`)) chars.pop();
          return `${chars.join('').trimEnd()}…`;
        }),
        size: z,
      };
    }
  }
}

/** Height of the live board for a width: more dreams need more room. */
export function boardHeight(width: number, goals: number, styleId = '', sticker = false): number {
  const rows = ROWS[Math.min(MAX_TILES, Math.max(1, goals))];
  if (getStyle(styleId).clean && styleId) return Math.round((width * (sticker ? 33 : 20) + rows.reduce((sum, row) => sum + width * (row.length > 1 ? 65 : 63), 0)) / 100);
  return Math.round(width * ((rows.length === 1 ? 1.08 : rows.length === 2 ? 1.42 : 1.72) + (sticker ? 0.14 : 0)));
}

export interface LayoutOptions {
  goals: BoardGoal[];
  styleId: string;
  labels: BoardLabels;
  w: number;
  h: number;
  /** Empty share of the height at the top (story bars, phone clock). */
  top?: number;
  /** Empty share of the height at the bottom. */
  bottom?: number;
  measure?: Measure;
}

/** The clean look: everything on one left edge, the picture first and its words below. */
function layoutClean({ goals, labels, w, h, top = 0.01, bottom = 0, measure }: LayoutOptions, id: string, style: BoardStyle): BoardLayout {
  const u = w / 100;
  const pad = u * 4.5;
  const free = w - 2 * pad;
  const shown = goals.slice(0, MAX_TILES);
  let y = h * top + u * 5;
  const word = fitText(style, labels.kicker.toLocaleUpperCase(), free, u * 3.9, u * 3, 1, measure);
  const wordY = y;
  const heading = fitText(style, labels.title, free, u * 8, u * 4.6, 1, measure);
  y += u * 1.6 + heading.size;
  const headingY = y;
  let stickerY: number | null = null;
  if (labels.progress) {
    stickerY = y + u * 9.5;
    y = stickerY + u * 4.5;
  }
  y += u * 5;
  // On the live board there is no footer line, so the button below comes sooner.
  const footerY = labels.footer ? h * (1 - bottom) - u * 2.8 : h * (1 - bottom) + u * 4;

  const rows = shown.length ? ROWS[shown.length] : [];
  const gap = u * 4;
  const widths = rows.flatMap((row) => row.map((share) => (free - gap * (row.length - 1)) * share));
  // One size for every caption, so no dream looks less important.
  let size = u * 4.8;
  const fit = () => shown.map((g, i) => fitText(style, g.title, widths[i], size, Math.min(size, u * 4), 3, measure));
  let captions = fit();
  size = Math.min(size, ...captions.map((f) => f.size));
  captions = fit();
  const below = (n: number, count: number) => u * 3.4 + size * 1.28 * Math.max(...captions.slice(n, n + count).map((f) => f.lines.length));

  const tiles: BoardTile[] = [];
  let first = 0;
  const under = rows.map((row) => {
    const b = below(first, row.length);
    first += row.length;
    return b;
  });
  const rowH = Math.max(1, (footerY - u * 5 - y - gap * (rows.length - 1) - under.reduce((a, b) => a + b, 0)) / (rows.length || 1));
  rows.forEach((row, r) => {
    let x = pad;
    row.forEach(() => {
      const n = tiles.length;
      tiles.push({ goal: shown[n], index: n, x, y, w: widths[n], h: rowH, rot: 0, caption: captions[n], below: under[r] });
      x += widths[n] + gap;
    });
    y += rowH + under[r] + gap;
  });
  return { styleId: id, style, labels, w, h, u, heading: { ...heading, y: headingY }, word: { ...word, y: wordY }, tiles, footerY, pillY: null, stickerY };
}

export function layoutBoard(options: LayoutOptions): BoardLayout {
  const cleanId = resolveStyleId(options.styleId);
  if (getStyle(cleanId).clean) return layoutClean(options, cleanId, getStyle(cleanId));
  const { goals, labels, w, h, top = 0.03, bottom = 0, measure } = options;
  const id = cleanId;
  const style = getStyle(id);
  const u = w / 100;
  const shown = goals.slice(0, MAX_TILES);

  let y = h * top;
  const heading = fitText(style, labels.heading, w * 0.86, u * 5.6, u * 3.4, 1, measure);
  y += u * (id === 'mela' ? 13 : 6);
  const headingY = y;
  const word = fitText(style, labels.word?.trim() || '2027', w * 0.9, u * 17.5, u * 7, 1, measure);
  y += word.size * 0.88;
  const wordY = y;
  y += u * 5;

  const footerY = h * (1 - bottom) - u * 2.8;
  let end = footerY - u * 5.2;
  let pillY: number | null = null;
  if (labels.progress) {
    pillY = end - u * 5;
    end = pillY - u * 8.5;
  }

  const tiles: BoardTile[] = [];
  if (shown.length) {
    const rows = ROWS[shown.length];
    const gap = u * (style.tilt ? 5 : 4);
    const pad = u * 5.5;
    const rowH = Math.max(1, (end - y - gap * (rows.length - 1)) / rows.length);
    let n = 0;
    rows.forEach((row, r) => {
      let x = pad;
      const free = w - 2 * pad - gap * (row.length - 1);
      row.forEach((share) => {
        const goal = shown[n];
        const tw = free * share;
        tiles.push({
          goal, index: n, x, y: y + r * (rowH + gap), w: tw, h: rowH,
          rot: style.tilt ? TILTS[n] : 0,
          caption: fitText(style, goal.title, tw * 0.88, u * 5.4, u * 3.5, 2, measure), below: 0,
        });
        x += tw + gap;
        n++;
      });
    });
  }
  return {
    styleId: id, style, labels, w, h, u,
    heading: { ...heading, y: headingY }, word: { ...word, y: wordY },
    tiles, footerY, pillY, stickerY: null,
  };
}
