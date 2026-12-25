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
  /** Baseline of the footer and middle of the progress pill. */
  footerY: number;
  pillY: number | null;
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
export function boardHeight(width: number, goals: number): number {
  const rows = ROWS[Math.min(MAX_TILES, Math.max(1, goals))].length;
  return Math.round(width * (rows === 1 ? 1.08 : rows === 2 ? 1.42 : 1.72));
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

export function layoutBoard({ goals, styleId, labels, w, h, top = 0.03, bottom = 0, measure }: LayoutOptions): BoardLayout {
  const id = resolveStyleId(styleId);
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
          caption: fitText(style, goal.title, tw * 0.88, u * 5.4, u * 3.5, 2, measure),
        });
        x += tw + gap;
        n++;
      });
    });
  }
  return {
    styleId: id, style, labels, w, h, u,
    heading: { ...heading, y: headingY }, word: { ...word, y: wordY },
    tiles, footerY, pillY,
  };
}
