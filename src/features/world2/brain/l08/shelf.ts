import { ALL_CHUNKS, ALL_DOCS, CHUNKS, cosine, exactSearch, findQuery, MIN_SCORE, rank, type Chunk, type ChunkId, type DocId, type FactKey, type Hit } from '../engine/library';

/** The picnic scroll as pieces of text, with places where it can be cut. */
export const SCROLL = ['Report at 7:45 am.', 'The bus departs at 8:00 am.', 'Bring a packed lunch', 'and a water bottle.'];
/** Cut `n` is after SCROLL[n]. The page has its paragraph break after piece 1. */
export const GOOD_CUT = 1;
export const cutProblem = (cut: number): string | null =>
  cut === 0 ? 'Is that when we arrive or leave?' : cut === 2 ? 'A water bottle for what? This piece lost its topic.' : null;
export function piecesOf(cuts: number[]): string[] {
  const out = [''];
  SCROLL.forEach((t, i) => { out[out.length - 1] = `${out[out.length - 1]} ${t}`.trim(); if (cuts.includes(i) && i < SCROLL.length - 1) out.push(''); });
  return out;
}
export const cutIsRight = (cuts: number[]) => cuts.length === 1 && cuts[0] === GOOD_CUT;

/** A chunk can be stored only with its own page and its own number list. */
export function linkProblem(id: ChunkId, page: DocId | null, numbers: ChunkId | null): 'page' | 'numbers' | null {
  return page !== CHUNKS[id].doc ? 'page' : numbers !== id ? 'numbers' : null;
}
export const inOrder = (ids: ChunkId[]) => ALL_CHUNKS.filter(c => ids.includes(c));
/** Adds chunks and the papers they come from. */
export const shelve = (docs: DocId[], chunks: ChunkId[], add: ChunkId[]) => {
  const all = inOrder([...chunks, ...add]);
  return { chunks: all, docs: ALL_DOCS.filter(d => docs.includes(d) || all.some(c => CHUNKS[c].doc === d)) };
};

export type Mode = 'exact' | 'meaning';
export interface Found { mode: Mode; text: string; hits: Hit[]; top: Chunk | null; line: string | null }
/** Runs a real search over the chunks on the shelf. `line` is the sentence that supports the question. */
export function runSearch(text: string, mode: Mode, shelf: ChunkId[]): Found | null {
  if (mode === 'exact') {
    const hits = exactSearch(text, shelf).map(chunk => ({ chunk, score: 1 }));
    return { mode, text, hits, top: hits[0]?.chunk ?? null, line: hits[0]?.chunk.text ?? null };
  }
  const q = findQuery(text);
  if (!q) return null;
  const hits = rank(q.vector, shelf);
  const top = hits[0] && hits[0].score >= MIN_SCORE ? hits[0].chunk : null;
  return { mode, text, hits, top, line: top?.line[q.fact as FactKey] ?? null };
}
/** How near two number lists are, in words. */
export const nearness = (a: number[], b: number[]): 'Close' | 'Far apart' => (cosine(a, b) >= MIN_SCORE ? 'Close' : 'Far apart');
