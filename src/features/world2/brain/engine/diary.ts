import { cosine, MIN_SCORE } from './library';

/** Diary Detective: fictional notes with fixed choices. No personal text. */
export type DiaryTopic = 'cricket' | 'art' | 'robot';
export type DiaryField = 'day' | 'place' | 'ticketPrice';
export const DIARY_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;
export const DIARY_PLACES = ['Blue Ground', 'Red Ground', 'Art Room', 'Science Hall'] as const;
export const DIARY_EVENTS: Record<DiaryTopic, { label: string; emoji: string; vector: number[]; aliases: string[] }> = {
  cricket: { label: 'cricket match', emoji: '🏏', vector: [1, 0, 0], aliases: ['cricket', 'match', 'play cricket'] },
  art: { label: 'art club', emoji: '🎨', vector: [0, 1, 0], aliases: ['art', 'drawing'] },
  robot: { label: 'robot fair', emoji: '🤖', vector: [0, 0, 1], aliases: ['robot', 'robot exhibition'] },
};
export interface DiaryNote { id: string; topic: DiaryTopic; day: string | null; place: string | null; rev: number }

export const STARTER_DIARY: DiaryNote[] = [
  { id: 'note-cricket', topic: 'cricket', day: 'Friday', place: 'Blue Ground', rev: 1 },
  { id: 'note-art', topic: 'art', day: 'Tuesday', place: 'Art Room', rev: 1 },
  { id: 'note-robot', topic: 'robot', day: 'Saturday', place: 'Science Hall', rev: 1 },
];

/** Adds a note, or says why not (same event twice, day or place already used, unknown choice). */
export function addNote(notes: DiaryNote[], topic: DiaryTopic, day: string, place: string): { notes: DiaryNote[] } | { error: string } {
  if (notes.some(n => n.topic === topic)) return { error: 'That event is already in your diary.' };
  if (!(DIARY_DAYS as readonly string[]).includes(day) || !(DIARY_PLACES as readonly string[]).includes(place)) return { error: 'Pick a day and a place.' };
  if (notes.some(n => n.day === day)) return { error: 'Pick a different day for each event.' };
  if (notes.some(n => n.place === place)) return { error: 'Pick a different place for each event.' };
  return { notes: [...notes, { id: `note-${topic}`, topic, day, place, rev: 1 }] };
}
/** Same id, next revision. `null` removes that detail. */
export const editNote = (notes: DiaryNote[], id: string, patch: { day?: string | null; place?: string | null }): DiaryNote[] =>
  notes.map(n => (n.id === id ? { ...n, ...patch, rev: n.rev + 1 } : n));

export function noteText(n: DiaryNote): string {
  return `My ${DIARY_EVENTS[n.topic].label} is${n.day ? ` on ${n.day}` : ''}${n.place ? ` at ${n.place}` : ''}${!n.day && !n.place ? ' in my plan' : ''}.`;
}

export interface DiaryQuery { topic: DiaryTopic; field: DiaryField }
/** Reads “Where is my cricket match?” and the supported aliases. */
export function readDiaryQuery(text: string): DiaryQuery | null {
  const t = text.toLowerCase();
  const topic = (Object.keys(DIARY_EVENTS) as DiaryTopic[]).find(k => DIARY_EVENTS[k].aliases.some(a => new RegExp(`\\b${a}\\b`).test(t)));
  const field: DiaryField | null = /\bwhere\b/.test(t) ? 'place' : /\b(when|which day|what day)\b/.test(t) ? 'day' : /\bticket\b/.test(t) ? 'ticketPrice' : null;
  return topic && field ? { topic, field } : null;
}

export const UNKNOWN_DIARY = 'I don’t know from my diary.';
export interface DiaryAnswer { ok: boolean; answer: string; evidence: DiaryNote | null; value: string | null; citation: { noteId: string; rev: number; text: string } | null }
/** Always reads the notes passed in, so there is no cache that can go stale. */
export function askDiary(notes: DiaryNote[], q: DiaryQuery): DiaryAnswer {
  const evidence = notes.find(n => cosine(DIARY_EVENTS[q.topic].vector, DIARY_EVENTS[n.topic].vector) >= MIN_SCORE) ?? null;
  const value = !evidence || q.field === 'ticketPrice' ? null : evidence[q.field];
  if (!evidence || !value) return { ok: false, answer: UNKNOWN_DIARY, evidence, value: null, citation: null };
  const label = DIARY_EVENTS[q.topic].label;
  return {
    ok: true, evidence, value,
    answer: q.field === 'place' ? `Your ${label} is at ${value}.` : `Your ${label} is on ${value}.`,
    citation: { noteId: evidence.id, rev: evidence.rev, text: noteText(evidence) },
  };
}
