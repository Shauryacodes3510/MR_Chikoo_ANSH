import { describe, expect, it } from 'vitest';
import { GOAL_TYPES } from '../plannerTypes';
import { CONTEST, buildStoryCaption, contestOpen, istToday } from '../contest';
import { BOARD_STYLES, clamp01, defaultLabels, safeFirstName, type BoardGoal } from './boardTypes';
import { ROWS, boardHeight, fitText, layoutBoard, type Measure } from './layout';
import { boardWords } from './boardWords';
import { pop } from './paint';
import { jpegToA4Pdf } from './pdf';
import { getStyle, resolveStyleId } from './styles';

const measure: Measure = (text, _font, size) => Array.from(text).length * size * 0.56;
const goals = (n: number): BoardGoal[] =>
  Array.from({ length: n }, (_, i) => ({ id: `g${i}`, type: GOAL_TYPES[i % 5], title: `Dream number ${i}`, level: 0.5 }));

describe('board layout', () => {
  it('fills each row', () => {
    for (const rows of Object.values(ROWS)) rows.forEach((r) => expect(r.reduce((a, b) => a + b)).toBeCloseTo(1));
  });

  it('keeps every tile inside the picture without overlaps, in every look and size', () => {
    const sizes = [
      { w: 328, h: 0, top: 0.03, bottom: 0 },
      { w: 1080, h: 1920, top: 0.1, bottom: 0.11, progress: '12 tasks done' },
      { w: 1080, h: 2340, top: 0.2, bottom: 0.05 },
      { w: 1654, h: 2339, top: 0.015, bottom: 0 },
    ];
    for (const style of BOARD_STYLES)
      for (let n = 1; n <= 6; n++)
        for (const { progress, ...size } of sizes) {
          const h = size.h || boardHeight(size.w, n, style.id, !!progress);
          const L = layoutBoard({ goals: goals(n), styleId: style.id, labels: { ...defaultLabels('Asha'), progress }, ...size, h, measure });
          expect(L.tiles).toHaveLength(n);
          L.tiles.forEach((a, i) => {
            expect(a.x).toBeGreaterThanOrEqual(0);
            expect(a.x + a.w).toBeLessThanOrEqual(size.w);
            expect(a.y).toBeGreaterThan(L.word.y);
            expect(a.y + a.h + a.below).toBeLessThan(L.pillY ?? L.footerY);
            expect(a.y).toBeGreaterThan(L.stickerY ?? 0);
            expect(Math.min(a.w, a.h)).toBeGreaterThan(size.w * (L.style.clean && n > 4 ? 0.2 : 0.25)); // the app shows 3 dreams at most
            L.tiles.slice(i + 1).forEach((b) => {
              expect(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h + a.below <= b.y || b.y + b.h + b.below <= a.y).toBe(true);
            });
          });
        }
  });

  it('gives every caption the same size in the clean look', () => {
    const list = goals(3).map((g, i) => ({ ...g, title: ['Fit', 'Start a small food business from home this year', 'Top 5,000 in JEE Advanced'][i] }));
    const L = layoutBoard({ goals: list, styleId: 'chikoo', labels: defaultLabels('Asha'), w: 390, h: boardHeight(390, 3, 'chikoo'), measure });
    expect(new Set(L.tiles.map((x) => x.caption.size)).size).toBe(1);
    expect(L.tiles[1].caption.lines.join(' ')).toBe(list[1].title);
  });

  it('writes the sticker for today', () => {
    const t = ((text: string, vars?: Record<string, unknown>) => text.replace(/\{(\w+)\}/g, (all, k) => String(vars?.[k] ?? all))) as Parameters<typeof boardWords>[0];
    expect(boardWords(t, 'Asha', '', { done: 0, total: 3 })).toMatchObject({ progress: '0/3 tasks today', allDone: false, kicker: 'My 2027', title: "Asha's dream board" });
    expect(boardWords(t, 'Asha', 'Shine', { done: 3, total: 3 })).toMatchObject({ progress: 'All done today · 3/3 tasks', allDone: true, kicker: 'Shine 2027' });
    expect(boardWords(t, '', '', { done: 0, total: 0 }).progress).toBeUndefined();
    expect(boardWords(t, '', '').overall).toBe('{percent}% overall');
  });

  it('shows at most 6 dreams and survives none', () => {
    const labels = defaultLabels('');
    expect(layoutBoard({ goals: goals(9), styleId: 'chikoo', labels, w: 300, h: 500, measure }).tiles).toHaveLength(6);
    expect(layoutBoard({ goals: [], styleId: 'chikoo', labels, w: 300, h: 500, measure }).tiles).toHaveLength(0);
  });

  it('wraps, shrinks and cuts text to the width', () => {
    const s = getStyle('chikoo');
    expect(fitText(s, 'Hi', 100, 20, 10, 1, measure)).toEqual({ lines: ['Hi'], size: 20 });
    for (const text of ['Start a small shop and get ten happy customers this year', 'x'.repeat(80), 'मुझे अपनी खुद की दुकान खोलनी है और दस ग्राहक पाने हैं']) {
      const f = fitText(s, text, 120, 18, 12, 2, measure);
      expect(f.lines.length).toBeLessThanOrEqual(2);
      f.lines.forEach((l) => expect(measure(l, '', f.size)).toBeLessThanOrEqual(120));
      expect(f.lines.at(-1)).toMatch(/…$/);
    }
  });
});

describe('board helpers', () => {
  it('has Chikoo first, and only that one free', () => {
    expect(BOARD_STYLES[0].id).toBe('chikoo');
    expect(BOARD_STYLES.filter((s) => s.free).map((s) => s.id)).toEqual(['chikoo']);
    expect(BOARD_STYLES).toHaveLength(7);
    BOARD_STYLES.forEach((s) => expect(resolveStyleId(s.id)).toBe(s.id));
    expect(resolveStyleId('nope')).toBe('chikoo');
    expect(resolveStyleId('constructor')).toBe('chikoo');
  });

  it('shows a first name only', () => {
    expect(safeFirstName('  Asha Verma ')).toBe('Asha');
    expect(safeFirstName('asha@mail.com')).toBe('');
    expect(safeFirstName('9876543210')).toBe('');
    expect(safeFirstName('')).toBe('');
  });

  it('clamps levels and ends the entrance at full size', () => {
    expect([clamp01(-1), clamp01(2), clamp01(NaN), clamp01(0.4)]).toEqual([0, 1, 0, 0.4]);
    expect([pop(0), pop(1), pop(99)]).toEqual([0, 1, 1]);
  });

  it('writes a PDF whose offsets point at the objects', async () => {
    const jpeg = new Uint8Array([0xff, 0xd8, 1, 2, 3, 0xff, 0xd9]);
    const bytes = new Uint8Array(await jpegToA4Pdf(jpeg, 10, 14).arrayBuffer());
    const text = new TextDecoder('latin1').decode(bytes);
    const xref = Number(/startxref\n(\d+)/.exec(text)?.[1]);
    expect(text.slice(xref, xref + 4)).toBe('xref');
    [...text.slice(xref).matchAll(/(\d{10}) 00000 n/g)].forEach((m, i) =>
      expect(text.slice(Number(m[1]), Number(m[1]) + 7)).toBe(`${i + 1} 0 obj`)
    );
    expect(text).toContain(`/Length ${jpeg.length}>>`);
  });
});

describe('contest', () => {
  it('is open until 5 January 2027, included', () => {
    expect(contestOpen('2026-12-26')).toBe(true);
    expect(contestOpen('2027-01-05')).toBe(true);
    expect(contestOpen('2027-01-06')).toBe(false);
    expect(contestOpen('')).toBe(false);
  });

  it('uses the India day', () => {
    expect(istToday(new Date('2027-01-05T18:29:59Z'))).toBe('2027-01-05');
    expect(istToday(new Date('2027-01-05T18:30:00Z'))).toBe('2027-01-06');
  });

  it('promises a chance only, and the caption has the handle', () => {
    expect(CONTEST.title).toContain('a chance');
    expect(CONTEST.rules).toContain('not likes');
    expect(CONTEST.under18).toContain('parent');
    expect(buildStoryCaption({ tasksDone: 3 })).toContain('3 tasks done');
    expect(buildStoryCaption({ tasksDone: 0 })).toContain('@shauryahelps');
  });
});
