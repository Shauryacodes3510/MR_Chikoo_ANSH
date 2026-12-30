import { useEffect, useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { useMs, type TileItem } from '../kit';
import { ALL_DOCS, CHUNKS, DOCS, MIN_SCORE, type ChunkId, type DocId, type Hit } from '../engine/library';

/** Picture and short name of every piece and paper. Used by lessons 2.8 and 2.9. */
export const TOPIC: Record<ChunkId, { emoji: string; label: string }> = {
  T: { emoji: '🚌', label: 'Bus times' }, L: { emoji: '🍱', label: 'Lunch' }, E: { emoji: '📝', label: 'Exam' }, G: { emoji: '🍎', label: 'Gravity' },
};
const SHORT: Record<DocId, string> = { picnic: 'Picnic', timetable: 'Exams', science: 'Science' };
export const DOC_TILES: TileItem[] = ALL_DOCS.map(d => ({ id: d, emoji: DOCS[d].emoji, label: SHORT[d], sub: `Page ${DOCS[d].page}` }));

/** One cut-out piece of paper. `mark` highlights one exact sentence, `stamp` shows where it came from. */
export function Piece({ id, mark, stamp = true }: { id: ChunkId; mark?: string | null; stamp?: boolean }) {
  const c = CHUNKS[id];
  const [before, after] = mark && c.text.includes(mark) ? c.text.split(mark) : [c.text, ''];
  return (
    <div className="rounded-2xl border border-amber-200 bg-[#fffdf5] px-4 py-5 text-center text-slate-800 shadow-sm">
      <p className="text-[17px] font-extrabold leading-relaxed">{before}{mark && c.text.includes(mark) && <mark className="rounded bg-yellow-300 px-1 text-slate-900">{mark}</mark>}{after}</p>
      {stamp && <p className="mt-2 text-[13px] font-bold text-slate-500">{DOCS[c.doc].emoji} {c.source}</p>}
    </div>
  );
}

export const SearchBar = ({ children }: { children: ReactNode }) => (
  <p className="flex min-h-[54px] items-center gap-2.5 rounded-full border-2 border-slate-200 bg-white px-5 text-[15.5px] font-extrabold text-slate-800 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"><span aria-hidden>🔎</span>{children}</p>
);

/** Search results, best first. The bar shows how close the meaning is. */
export function Results({ hits, onOpen, wrong }: { hits: Hit[]; onOpen?: (id: ChunkId) => void; wrong?: ChunkId | null }) {
  const ms = useMs(450);
  const [grow, setGrow] = useState(!ms);
  useEffect(() => { const t = window.setTimeout(() => setGrow(true), 30); return () => window.clearTimeout(t); }, []);
  return (
    <ol aria-label="Search results, best first" className="grid gap-2.5">
      {hits.map(h => {
        const near = Math.round(h.score * 100);
        const strong = h.score >= MIN_SCORE;
        const body = <>
          <span aria-hidden className="text-[26px] leading-none">{TOPIC[h.chunk.id].emoji}</span>
          <span className="w-[84px] text-left">{TOPIC[h.chunk.id].label}</span>
          <span aria-hidden className="h-3 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
            <motion.span className={`block h-full rounded-full ${strong ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-500'}`} initial={false} animate={{ width: grow ? `${Math.max(near, 4)}%` : '0%' }} transition={{ duration: ms / 1000 }} />
          </span>
          <span className="sr-only">{strong ? 'close in meaning' : 'not close'}</span>
        </>;
        const box = `flex min-h-[56px] w-full items-center gap-3 rounded-2xl border-2 bg-white px-4 text-[15px] font-extrabold text-slate-700 dark:bg-slate-800 dark:text-slate-100 ${wrong === h.chunk.id ? 'border-amber-400 !bg-amber-50 dark:!bg-amber-950' : 'border-slate-200 dark:border-slate-700'}`;
        return (
          <li key={h.chunk.id}>
            {onOpen ? <button type="button" onClick={() => onOpen(h.chunk.id)} className={`${box} shadow-[0_3px_0_#e2e8f0] active:translate-y-[2px] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-sky-500 dark:shadow-[0_3px_0_#0f172a]`}>{body}</button>
              : <div className={box}>{body}</div>}
          </li>
        );
      })}
    </ol>
  );
}
