import { answerFromNotes, CHUNKS, DOCS, findQuery, search, UNKNOWN_SCHOOL, type ChunkId, type DocId, type Grounded, type Query } from '../engine/library';
import { askDiary, DIARY_PLACES, readDiaryQuery, UNKNOWN_DIARY, type DiaryAnswer, type DiaryNote } from '../engine/diary';

export const BUS_ASK = 'When does the picnic bus leave?';
export const EXAM_ASK = 'When is the science test?';
export const COLOUR_ASK = 'What colour is the bus?';
export const RULE = 'Use only these notes. Say when a fact is missing.';
export const query = (text: string): Query => findQuery(text)!;

/* ---------- the prompt ---------- */
export type Part = 'question' | 'rule' | ChunkId;
/** A note may go in only when the search really brought it back for this question. */
export const fits = (p: Part, question: string, stored: ChunkId[]): boolean =>
  p === 'question' || p === 'rule' || search(query(question).vector, stored).some(h => h.chunk.id === p);
export const isPacked = (parts: Part[], question: string, stored: ChunkId[]): boolean =>
  parts.includes('question') && parts.includes('rule') && parts.some(p => p in CHUNKS) && parts.every(p => fits(p, question, stored));

/* ---------- repair ---------- */
export interface Repair { time: string; gate: boolean; source: DocId }
export const BROKEN: Repair = { time: '7:45 am', gate: true, source: 'timetable' };
export const repairText = (r: Repair) => `The bus leaves at ${r.time}${r.gate ? ' from Gate 2' : ''}.`;
/** Checks every claim by itself against the notes. */
export function repairProblems(r: Repair, stored: ChunkId[]): ('time' | 'gate' | 'source')[] {
  const truth = answerFromNotes(query(BUS_ASK), stored);
  const out: ('time' | 'gate' | 'source')[] = [];
  if (r.time !== truth.value) out.push('time');
  if (r.gate && !truth.evidence?.text.includes('Gate 2')) out.push('gate');
  if (r.source !== truth.evidence?.doc) out.push('source');
  return out;
}

/* ---------- tests ---------- */
export interface TestRow { q: string; answer: string; source: string | null; ok: boolean }
const row = (q: string, a: Grounded, ok: boolean): TestRow => ({ q, answer: a.answer, source: a.citation?.source ?? null, ok });
export function schoolTests(stored: ChunkId[]): (TestRow & { chunk: ChunkId | null; line: string | null })[] {
  const run = (q: string, pass: (a: Grounded) => boolean) => {
    const a = answerFromNotes(query(q), stored);
    return { ...row(q, a, pass(a)), chunk: a.citation?.chunk ?? null, line: a.citation?.line ?? null };
  };
  return [
    run(EXAM_ASK, a => a.value === '15 March' && a.citation?.source === `${DOCS.timetable.title} p.2`),
    run('What should I bring for lunch?', a => !!a.value?.includes('lunch') && a.citation?.source === `${DOCS.picnic.title} p.1`),
    run(COLOUR_ASK, a => !a.ok && a.answer === UNKNOWN_SCHOOL && !a.citation),
  ];
}

/* ---------- My Diary ---------- */
export const WHERE_ASK = 'Where is my cricket match?';
export const DAY_ASK = 'Which day is my cricket match?';
export const askMyDiary = (notes: DiaryNote[], text: string): DiaryAnswer => askDiary(notes, readDiaryQuery(text)!);
export const cricketOf = (notes: DiaryNote[]) => notes.find(n => n.topic === 'cricket');
/** Places no note uses now, without `except` (the place that was just wrong or old). */
export const freePlaces = (notes: DiaryNote[], except?: string | null): string[] =>
  DIARY_PLACES.filter(p => p !== except && !notes.some(n => n.place === p));
export function diaryTests(notes: DiaryNote[]): TestRow[] {
  const note = cricketOf(notes);
  const run = (q: string, want: string | null | undefined): TestRow => {
    const a = askMyDiary(notes, q);
    return { q, answer: a.answer, source: a.citation ? `My Diary, version ${a.citation.rev}` : null, ok: want ? a.value === want && a.citation?.noteId === note?.id : false };
  };
  const price = askDiary(notes, { topic: 'cricket', field: 'ticketPrice' });
  return [
    run(WHERE_ASK, note?.place), run(DAY_ASK, note?.day),
    { q: 'What is the ticket price for my cricket match?', answer: price.answer, source: null, ok: !price.ok && price.answer === UNKNOWN_DIARY && !price.citation },
  ];
}
