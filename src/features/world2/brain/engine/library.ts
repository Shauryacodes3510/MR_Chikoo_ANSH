/** Fictional school notes with prepared teaching vectors (not real model embeddings). */
export type DocId = 'picnic' | 'timetable' | 'science';
export type ChunkId = 'T' | 'L' | 'E' | 'G';
export type FactKey = 'departure' | 'reporting' | 'lunch' | 'examDate' | 'gravity';

export interface SchoolDoc { id: DocId; title: string; page: number; emoji: string }
export interface Chunk { id: ChunkId; doc: DocId; source: string; page: number; text: string; vector: number[]; facts: Partial<Record<FactKey, string>>; line: Partial<Record<FactKey, string>> }

export const DOCS: Record<DocId, SchoolDoc> = {
  picnic: { id: 'picnic', title: 'Picnic Circular', page: 1, emoji: '🧺' },
  timetable: { id: 'timetable', title: 'Exam Timetable', page: 2, emoji: '🗓️' },
  science: { id: 'science', title: 'Science Notes', page: 3, emoji: '🔭' },
};

export const CHUNKS: Record<ChunkId, Chunk> = {
  T: { id: 'T', doc: 'picnic', source: 'Picnic Circular p.1', page: 1, text: 'Report at 7:45 am. The bus departs at 8:00 am.', vector: [1, 0, 0, 0], facts: { reporting: '7:45 am', departure: '8:00 am' }, line: { reporting: 'Report at 7:45 am.', departure: 'The bus departs at 8:00 am.' } },
  L: { id: 'L', doc: 'picnic', source: 'Picnic Circular p.1', page: 1, text: 'Bring a packed lunch and a water bottle.', vector: [0, 1, 0, 0], facts: { lunch: 'a packed lunch and a water bottle' }, line: { lunch: 'Bring a packed lunch and a water bottle.' } },
  E: { id: 'E', doc: 'timetable', source: 'Exam Timetable p.2', page: 2, text: 'The science exam is on 15 March.', vector: [0, 0, 1, 0], facts: { examDate: '15 March' }, line: { examDate: 'The science exam is on 15 March.' } },
  G: { id: 'G', doc: 'science', source: 'Science Notes p.3', page: 3, text: 'Gravity pulls objects towards Earth. A tossed ball comes back down.', vector: [0, 0, 0, 1], facts: { gravity: 'Gravity pulls objects towards Earth' }, line: { gravity: 'Gravity pulls objects towards Earth.' } },
};
export const ALL_CHUNKS: ChunkId[] = ['T', 'L', 'E', 'G'];
export const ALL_DOCS: DocId[] = ['picnic', 'timetable', 'science'];
/** The page as printed: one paragraph per chunk. */
export const pageOf = (doc: DocId): Chunk[] => ALL_CHUNKS.map(c => CHUNKS[c]).filter(c => c.doc === doc);

/** `fact` is a FactKey, or the name of something the notes don't say (busColour, ballMass…). */
export interface Query { id: string; texts: string[]; vector: number[]; fact: string }
export const QUERIES: Query[] = [
  { id: 'bus', texts: ['When does the picnic bus leave?', 'When does the bus leave?', 'When does it set off?'], vector: [1, 0.1, 0, 0], fact: 'departure' },
  { id: 'report', texts: ['When should we report?'], vector: [1, 0, 0, 0], fact: 'reporting' },
  { id: 'lunch', texts: ['What should I bring for lunch?', 'Midday meal'], vector: [0.1, 1, 0, 0], fact: 'lunch' },
  { id: 'exam', texts: ['When is the science test?', 'Science exam date'], vector: [0, 0, 1, 0.1], fact: 'examDate' },
  { id: 'gravity', texts: ['Why do things fall down?', 'Why does a ball return to Earth?', 'Why do things fall?'], vector: [0, 0, 0.1, 1], fact: 'gravity' },
  { id: 'colour', texts: ['What colour is the bus?'], vector: [1, 0, 0, 0], fact: 'busColour' },
  // Boss: facts the notes don't have. Same topic vector, missing fact.
  { id: 'ballMass', texts: ['How heavy is the ball?'], vector: [0, 0, 0.1, 1], fact: 'ballMass' },
  { id: 'busNumber', texts: ['What is the bus number?'], vector: [1, 0, 0, 0], fact: 'busNumber' },
  { id: 'examRoom', texts: ['Which room is the exam in?'], vector: [0, 0, 1, 0.1], fact: 'examRoom' },
  { id: 'lunchMenu', texts: ['What is on the lunch menu?'], vector: [0.1, 1, 0, 0], fact: 'lunchMenu' },
];

const tidy = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}\s:]/gu, '').replace(/\s+/g, ' ').trim();
/** Only the prepared questions work. `null` = say “Try a practice question” and show the cards. */
export const findQuery = (text: string): Query | null => QUERIES.find(q => q.texts.some(t => tidy(t) === tidy(text))) ?? null;

export function cosine(a: number[], b: number[]): number {
  const dot = a.reduce((s, x, i) => s + x * (b[i] ?? 0), 0);
  const len = Math.hypot(...a) * Math.hypot(...b);
  return len ? dot / len : 0;
}

export const MIN_SCORE = 0.75;
export interface Hit { chunk: Chunk; score: number }
/** Every stored chunk, best first (for showing the ranking). */
export const rank = (vector: number[], stored: ChunkId[] = ALL_CHUNKS): Hit[] =>
  stored.map(id => ({ chunk: CHUNKS[id], score: cosine(vector, CHUNKS[id].vector) })).sort((a, b) => b.score - a.score);
export const search = (vector: number[], stored: ChunkId[] = ALL_CHUNKS): Hit[] => rank(vector, stored).filter(h => h.score >= MIN_SCORE);
export const exactSearch = (phrase: string, stored: ChunkId[] = ALL_CHUNKS): Chunk[] =>
  phrase.trim() ? stored.map(id => CHUNKS[id]).filter(c => c.text.toLowerCase().includes(phrase.trim().toLowerCase())) : [];

export const UNKNOWN_SCHOOL = 'I don’t know from these notes.';
export interface Grounded { ok: boolean; answer: string; evidence: Chunk | null; value: string | null; citation: { chunk: ChunkId; source: string; line: string } | null }
const SENTENCE: Record<FactKey, (v: string) => string> = {
  departure: v => `The bus leaves at ${v}.`,
  reporting: v => `Report at ${v}.`,
  lunch: v => `Bring ${v}.`,
  examDate: v => `The science exam is on ${v}.`,
  gravity: v => `${v}, so things fall down.`,
};
/** Answers only from a stated fact in a stored chunk. A close match alone is never enough. */
export function answerFromNotes(q: Query, stored: ChunkId[] = ALL_CHUNKS): Grounded {
  const evidence = search(q.vector, stored)[0]?.chunk ?? null;
  const key = q.fact as FactKey;
  const value = evidence?.facts[key] ?? null;
  if (!evidence || !value) return { ok: false, answer: UNKNOWN_SCHOOL, evidence, value: null, citation: null };
  return { ok: true, answer: SENTENCE[key](value), evidence, value, citation: { chunk: evidence.id, source: evidence.source, line: evidence.line[key] ?? evidence.text } };
}
