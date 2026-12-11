import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { Word } from '../types';

type Page = { words: Word[]; start: number; end: number };

/** Groups words into short caption pages: at most 3 words, breaking after punctuation. */
function paginate(words: Word[]): Page[] {
  const pages: Page[] = [];
  let cur: Word[] = [];
  const flush = () => {
    if (!cur.length) return;
    pages.push({ words: cur, start: cur[0].startMs, end: cur[cur.length - 1].endMs });
    cur = [];
  };
  for (const w of words) {
    cur.push(w);
    if (cur.length >= 3 || /[.!?,…]$/.test(w.text)) flush();
  }
  flush();
  // Each page stays up until the next one starts.
  pages.forEach((p, i) => (p.end = i + 1 < pages.length ? pages[i + 1].start : p.end + 500));
  return pages;
}

export const Captions: React.FC<{ words: Word[]; offset: number }> = ({ words, offset }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ms = ((frame - offset) / fps) * 1000;
  const page = paginate(words).find((p) => ms >= p.start && ms < p.end);
  if (!page) return null;
  const pageFrame = Math.round((page.start / 1000) * fps) + offset;
  const pop = spring({ frame: frame - pageFrame, fps, config: { damping: 12, stiffness: 220 } });

  return (
    <div
      style={{
        position: 'absolute',
        left: 60,
        right: 60,
        top: 1290,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: '0 36px',
        transform: `scale(${0.7 + 0.3 * pop})`,
      }}
    >
      {page.words.map((w, i) => {
        // Only the latest word that has started is highlighted (whisper timings can overlap).
        const activeIdx = page.words.reduce((a, x, k) => (ms >= x.startMs ? k : a), -1);
        const active = i === activeIdx;
        return (
          <span
            key={i}
            style={{
              fontSize: 86,
              fontWeight: 700,
              lineHeight: 1.15,
              color: active ? '#FFD23F' : '#FFFFFF',
              WebkitTextStroke: '14px #10202e',
              paintOrder: 'stroke fill',
              textShadow: '0 8px 18px rgba(0,0,0,0.45)',
              transform: `scale(${active ? 1.1 : 1}) rotate(${active ? -2 : 0}deg)`,
              display: 'inline-block',
            }}
          >
            {w.text.replace(/[,]$/, '')}
          </span>
        );
      })}
    </div>
  );
};
