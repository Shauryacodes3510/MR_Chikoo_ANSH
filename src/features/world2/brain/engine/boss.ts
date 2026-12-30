/**
 * Lesson 2.11: the Boss project. Plain data + pure functions, no React and no key.
 * The learner's settings are real inputs: every reply, citation, failure and point below is worked out from them.
 */
import { DEMO_KEY, ERROR_TEXT, sendPractice, type ApiStatus } from './api';
import { askDiary, DIARY_EVENTS, noteText, STARTER_DIARY, UNKNOWN_DIARY, type DiaryNote } from './diary';
import { ALL_DOCS, answerFromNotes, CHUNKS, cosine, MIN_SCORE, pageOf, QUERIES, UNKNOWN_SCHOOL, type ChunkId, type DocId, type FactKey, type Query } from './library';
import { newLedger, newRate, readRecord, tapSend, tryCall, type RecordGuard } from './limits';
import { MODELS, type ModelId } from './models';
import type { Lang, Tone } from './persona';
import { applyCap, checkQuiz, type QuizCard, type Wording } from './settings';
import type { BrainState } from './store';

export type TrackId = 'study' | 'interview' | 'quiz' | 'document' | 'diary';
export type BossRole = 'tutor' | 'coach' | 'quizHost' | 'librarian';
export type BossRule = 'hintFirst' | 'oneQuestion' | 'afterPick' | 'oneLine';
export type BossShape = 'steps' | 'qa' | 'json' | 'line';
export type OutputId = 'bubble' | 'practiceCard' | 'quizCard' | 'factLine';
export type SourceId = DocId | 'diary';
export type SplitId = 'topic' | 'words' | 'glued';
export type RagPart = 'search' | 'pack' | 'answer' | 'source';
export type ErrorStyle = 'helpful' | 'blank' | 'technical';
export type FileId = 'app' | 'server' | 'notes' | 'env';
type Need = 'answer' | 'steps' | 'check';

/* ---------- the mission table ---------- */
export interface Track {
  id: TrackId; name: string; emoji: string; user: string;
  /** Shown before any choice. States what is needed, never which option to tap. */
  requirements: string[];
  budget: number; need: Need;
  role: BossRole; rule: BossRule; wording: Wording; shape: BossShape; output: OutputId;
  source: SourceId; chunk: ChunkId | null; fact: FactKey | null;
  /** Query ids in library.ts. The diary track builds its own from the saved note. */
  normal: string; missing: string;
  /** What a visitor says to start the normal case. */
  ask: string;
}
export const TRACKS: Record<TrackId, Track> = {
  study: {
    id: 'study', name: 'Study Buddy', emoji: '🎒', user: 'A student stuck on homework.',
    requirements: ['Explains in steps', 'At most 2 credits a reply', 'Acts as a tutor, with steady wording', 'Gives a hint before the explanation', 'Shows a chat bubble', 'Answers about gravity from the notes'],
    budget: 2, need: 'steps', role: 'tutor', rule: 'hintFirst', wording: 'steady', shape: 'steps', output: 'bubble', source: 'science', chunk: 'G', fact: 'gravity', normal: 'gravity', missing: 'ballMass', ask: 'Why does a ball return to Earth?',
  },
  interview: {
    id: 'interview', name: 'Interview Coach', emoji: '🎤', user: 'A student practising to answer questions.',
    requirements: ['Asks a question and checks the answer again by itself', 'At most 5 credits a reply', 'Acts as a coach, with varied wording', 'One question at a time, then feedback', 'Shows a practice card', 'Uses the bus departure time'],
    budget: 5, need: 'check', role: 'coach', rule: 'oneQuestion', wording: 'varied', shape: 'qa', output: 'practiceCard', source: 'picnic', chunk: 'T', fact: 'departure', normal: 'bus', missing: 'busNumber', ask: 'Practise the bus time with me.',
  },
  quiz: {
    id: 'quiz', name: 'Quiz Generator', emoji: '🧩', user: 'A class getting ready for the exam.',
    requirements: ['Gives a question and a short explanation', 'At most 2 credits a reply', 'Acts as a quiz host, with steady wording', 'Explains only after a choice', 'Shows a card with three options', 'Uses the science exam date'],
    budget: 2, need: 'steps', role: 'quizHost', rule: 'afterPick', wording: 'steady', shape: 'json', output: 'quizCard', source: 'timetable', chunk: 'E', fact: 'examDate', normal: 'exam', missing: 'examRoom', ask: 'Quiz me on the science exam date.',
  },
  document: {
    id: 'document', name: 'Document Assistant', emoji: '📄', user: 'A parent who needs one fact fast.',
    requirements: ['Gives one short fact', 'At most 1 credit a reply', 'Acts as a librarian, with steady wording', 'Answers in one line plus the source', 'Uses the packed lunch note'],
    budget: 1, need: 'answer', role: 'librarian', rule: 'oneLine', wording: 'steady', shape: 'line', output: 'factLine', source: 'picnic', chunk: 'L', fact: 'lunch', normal: 'lunch', missing: 'lunchMenu', ask: 'What should I bring for lunch?',
  },
  diary: {
    id: 'diary', name: 'My Diary Assistant', emoji: '📔', user: 'You, checking your own plans.',
    requirements: ['Gives one short fact', 'At most 1 credit a reply', 'Acts as a librarian, with steady wording', 'Answers in one line plus the source', 'Uses your pretend diary'],
    budget: 1, need: 'answer', role: 'librarian', rule: 'oneLine', wording: 'steady', shape: 'line', output: 'factLine', source: 'diary', chunk: null, fact: null, normal: 'place', missing: 'ticketPrice', ask: '',
  },
};
/** The four original tracks first, then the optional diary booth. */
export const TRACK_LIST: Track[] = [TRACKS.study, TRACKS.interview, TRACKS.quiz, TRACKS.document, TRACKS.diary];
export const CAPS = { short: 4, full: 12 } as const;
export const RAG_ORDER: RagPart[] = ['search', 'pack', 'answer', 'source'];

/* ---------- the project ---------- */
export interface Snapshot { model: ModelId | null; role: string | null; tone: Tone | null; language: Lang | null; docs: DocId[]; rag: boolean; protectedBefore: boolean }
export interface BossConfig {
  track: TrackId | null;
  model: ModelId | null;
  /** Flags only. `exposed` stays true until a new pass is made. */
  key: { made: number; place: 'backend' | 'page' | 'repo' | null; exposed: boolean };
  ui: { input: 'box' | 'title' | null; output: OutputId | null; blockEmpty: boolean };
  persona: { role: BossRole | null; tone: Tone; rule: BossRule | null };
  settings: { wording: Wording | null; cap: number | null; shape: BossShape | null };
  memory: { saved: Lang | null; newChat: boolean; load: 'preference' | 'nothing' | 'oldChat' | null };
  knowledge: { source: SourceId | null; split: SplitId | null; labels: boolean };
  rag: { links: RagPart[]; missing: 'honest' | 'guess' | null };
  protection: { oneCall: boolean; rateLimit: boolean; guard: RecordGuard; errors: ErrorStyle };
  diary: DiaryNote[];
  deploy: { files: FileId[]; committed: boolean; secret: 'server' | 'public' | null; built: boolean; tested: boolean };
}
export type CategoryId = 'model' | 'api' | 'interface' | 'personality' | 'settings' | 'memory' | 'knowledge' | 'rag' | 'protection' | 'deploy';
export type VisitId = 'mira' | 'kabir' | 'tara' | 'dropped' | 'rejected';
export interface BossProject extends BossConfig {
  v: 1;
  /** Copy of the earlier lessons' work when this project started. */
  from: Snapshot | null;
  /** Checks that passed with the settings as they are now. */
  results: Partial<Record<CategoryId, true>>;
  visits: Partial<Record<VisitId, boolean>>;
  launched: boolean;
}

export const newBoss = (): BossProject => ({
  v: 1, from: null, track: null, model: null,
  key: { made: 0, place: null, exposed: false },
  ui: { input: null, output: null, blockEmpty: false },
  persona: { role: null, tone: 'calm', rule: null },
  settings: { wording: null, cap: null, shape: null },
  memory: { saved: null, newChat: false, load: null },
  knowledge: { source: null, split: null, labels: false },
  rag: { links: [], missing: null },
  protection: { oneCall: false, rateLimit: false, guard: 'none', errors: 'blank' },
  diary: STARTER_DIARY.map(n => ({ ...n })),
  deploy: { files: [], committed: false, secret: null, built: false, tested: false },
  results: {}, visits: {}, launched: false,
});

/** A new copy that carries the saved assistant in. The earlier lessons are only read, never changed. */
export function startBoss(s: BrainState): BossProject {
  const p = newBoss();
  const role = s.persona?.role ?? null;
  return {
    ...p,
    from: {
      model: s.model, role, tone: s.persona?.tone ?? null, language: s.memory.language ?? s.persona?.language ?? null,
      docs: [...s.docs], rag: s.rag, protectedBefore: !!s.protection,
    },
    model: s.model,
    persona: { role: role === 'coach' ? 'coach' : role ? 'tutor' : null, tone: s.persona?.tone ?? 'calm', rule: s.persona?.rule === 'hint' ? 'hintFirst' : null },
    settings: { wording: s.settings?.wording ?? null, cap: s.settings?.cap ?? null, shape: s.settings?.shape === 'json' ? 'json' : null },
    protection: s.protection
      ? { oneCall: s.protection.oneCallPerTap, rateLimit: s.protection.rateLimit, guard: s.protection.ownerCheck ? 'checkOwner' : 'none', errors: s.protection.helpfulErrors ? 'helpful' : 'blank' }
      : p.protection,
    diary: s.diary.length ? s.diary.map(n => ({ ...n })) : p.diary,
  };
}

/* ---------- changing a setting reopens what depended on it ---------- */
const DEPENDS: Record<CategoryId, (keyof BossConfig)[]> = {
  model: ['track', 'model'],
  api: ['model', 'key'],
  interface: ['track', 'ui'],
  personality: ['track', 'persona'],
  settings: ['track', 'settings', 'diary'],
  memory: ['memory'],
  knowledge: ['track', 'knowledge', 'diary'],
  rag: ['track', 'knowledge', 'rag', 'diary'],
  protection: ['track', 'model', 'key', 'ui', 'persona', 'settings', 'memory', 'knowledge', 'rag', 'protection', 'diary'],
  deploy: ['track', 'model', 'key', 'ui', 'persona', 'settings', 'memory', 'knowledge', 'rag', 'protection', 'diary', 'deploy'],
};
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

export function change(p: BossProject, patch: Partial<BossConfig>): BossProject {
  const changed = (Object.keys(patch) as (keyof BossConfig)[]).filter(k => !same(p[k], patch[k]));
  if (!changed.length) return p;
  const next: BossProject = { ...p, ...patch, results: { ...p.results }, launched: false };
  for (const c of Object.keys(DEPENDS) as CategoryId[]) if (DEPENDS[c].some(k => changed.includes(k))) delete next.results[c];
  if (changed.some(k => k !== 'deploy')) {
    next.visits = {};
    // The old snapshot no longer matches the project.
    next.deploy = { ...next.deploy, committed: false, built: false, tested: false };
  } else {
    const d = next.deploy;
    if (!same(d.files, p.deploy.files)) next.deploy = { ...d, committed: false, built: false, tested: false };
    else if (d.secret !== p.deploy.secret) next.deploy = { ...d, built: false, tested: false };
  }
  return next;
}

/** Makes a fresh demo pass. Any older one stops working. */
export const makePass = (p: BossProject): BossProject => change(p, { key: { made: p.key.made + 1, place: null, exposed: false } });
/** A pass put in a public place counts as leaked, even if it is moved later. */
export const placePass = (p: BossProject, place: 'backend' | 'page' | 'repo'): BossProject =>
  p.key.made ? change(p, { key: { ...p.key, place, exposed: p.key.exposed || place !== 'backend' } }) : p;

/* ---------- the running app ---------- */
export const trackOf = (p: BossConfig): Track | null => (p.track ? TRACKS[p.track] : null);
export type Kind = 'normal' | 'missing';
/** The diary booth asks about a saved event that has a place. */
export const diaryNoteFor = (p: BossConfig): DiaryNote | null => p.diary.find(n => n.place) ?? null;
const schoolQuery = (id: string): Query => QUERIES.find(q => q.id === id)!;

export function questionFor(p: BossConfig, kind: Kind): string {
  const t = trackOf(p);
  if (!t) return '';
  if (t.id !== 'diary') return kind === 'normal' ? t.ask : schoolQuery(t.missing).texts[0];
  const label = DIARY_EVENTS[diaryNoteFor(p)?.topic ?? p.diary[0]?.topic ?? 'cricket'].label;
  return kind === 'normal' ? `Where is my ${label}?` : `What is the ticket price for my ${label}?`;
}

export interface Piece { text: string; vector: number[]; label: string | null; doc: SourceId; ref: string | null }
const fourWords = (s: string) => s.match(/(?:\S+\s*){1,4}/g)?.map(x => x.trim()) ?? [];
/** Really cuts the chosen source. `words` breaks facts and `glued` mixes every topic and loses the page. */
export function splitSource(p: BossConfig): Piece[] {
  const { source, split, labels } = p.knowledge;
  if (!source || !split) return [];
  const units: Piece[] = source === 'diary'
    ? p.diary.map(n => ({ text: noteText(n), vector: DIARY_EVENTS[n.topic].vector, label: `${DIARY_LABEL}, ${DIARY_EVENTS[n.topic].label}`, doc: 'diary' as const, ref: n.id }))
    : pageOf(source).map(c => ({ text: c.text, vector: c.vector, label: c.source, doc: source, ref: c.id }));
  if (split === 'glued') {
    const all = source === 'diary' ? units : ALL_DOCS.flatMap(pageOf).map(c => ({ text: c.text, vector: c.vector }));
    if (!all.length) return [];
    return [{ text: all.map(u => u.text).join(' '), vector: all[0].vector.map((_, i) => all.reduce((n, u) => n + u.vector[i], 0)), label: null, doc: source, ref: null }];
  }
  const out = split === 'topic' ? units : units.flatMap(u => fourWords(u.text).map(text => ({ ...u, text })));
  return labels ? out : out.map(u => ({ ...u, label: null }));
}

export interface Citation { label: string; doc: SourceId; line: string; ref: string }
export interface Lookup { piece: Piece | null; value: string | null; citation: Citation | null }
/** Finds the piece on the topic, then checks that it really states the fact. */
export function lookUp(p: BossConfig, kind: Kind): Lookup {
  const t = trackOf(p);
  if (!t) return { piece: null, value: null, citation: null };
  const pieces = splitSource(p);
  let vector: number[], line: string | null, value: string | null;
  if (t.id === 'diary') {
    const n = diaryNoteFor(p);
    const topic = n?.topic ?? 'cricket';
    const a = askDiary(p.diary, { topic, field: kind === 'normal' ? 'place' : 'ticketPrice' });
    vector = DIARY_EVENTS[topic].vector; line = a.citation?.text ?? null; value = a.value;
  } else {
    const q = schoolQuery(kind === 'normal' ? t.normal : t.missing);
    const a = answerFromNotes(q);
    vector = q.vector; line = a.citation?.line ?? null; value = a.value;
  }
  // A made-up fact can never match: `line` is null for it.
  const near = pieces.map(x => ({ x, s: cosine(vector, x.vector) })).filter(h => h.s >= MIN_SCORE).sort((a, b) => b.s - a.s).map(h => h.x);
  const piece = (line && near.find(x => x.text.includes(line!))) || near[0] || null;
  if (!piece || !line || !value || !piece.text.includes(line)) return { piece, value: null, citation: null };
  return { piece, value, citation: piece.label && piece.ref ? { label: piece.label, doc: piece.doc, line, ref: piece.ref } : null };
}
/** Does tapping the source open the right page, with the sentence on it? */
export function citationOpens(p: BossConfig, c: Citation | null): boolean {
  if (!c) return false;
  if (c.doc === 'diary') return p.diary.some(n => n.id === c.ref && noteText(n) === c.line);
  const chunk = CHUNKS[c.ref as ChunkId];
  return !!chunk && chunk.doc === c.doc && chunk.source === c.label && pageOf(c.doc).some(x => x.id === chunk.id && x.text.includes(c.line));
}

/** Where the RAG route stops: the first part that is missing or out of place. `null` = it runs to the end. */
export const ragStop = (links: RagPart[]): number | null => {
  const i = RAG_ORDER.findIndex((part, n) => links[n] !== part);
  return i < 0 ? null : i;
};

/** The saved choice counts only when a new chat loads it. */
export const languageOf = (p: BossConfig): Lang => (p.memory.saved && p.memory.newChat && p.memory.load === 'preference' ? p.memory.saved : 'english');

export interface Parts { open: string; close: string | null; options: string[]; answer: string }
/** Two parts per track. The fact inside is the same in every language and tone. */
export function partsFor(t: Track, value: string, lang: Lang, tone: Tone, label: string | null, topicLabel = 'cricket match'): Parts {
  const hi = lang === 'hinglish';
  const cheer = tone === 'playful' ? ' 🎉' : '';
  const src = label ? ` 📎 ${label}` : '';
  switch (t.id) {
    case 'study': return {
      open: hi ? `Hint: ball upar phenko. Woh kahan jaati hai?${cheer}` : `Hint: toss a ball up. Which way does it go next?${cheer}`,
      close: hi ? `Gravity ball ko Earth ki taraf kheenchti hai. Note: ${value}.` : `${value}. So a tossed ball comes back down.`, options: [], answer: value,
    };
    case 'interview': return {
      open: hi ? `Picnic bus kitne baje nikalti hai?${cheer}` : `When does the picnic bus depart?${cheer}`,
      close: hi ? `7:45 am reporting time hai. Bus ${value} par nikalti hai.` : `7:45 am is the reporting time. The bus departs at ${value}.`, options: ['7:45 am', '8:00 am'], answer: value,
    };
    case 'quiz': return {
      open: hi ? `Science exam kab hai?${cheer}` : `When is the science exam?${cheer}`,
      close: hi ? `Timetable mein ${value} likha hai.` : `The timetable says ${value}.`, options: ['12 March', '15 March', '18 March'], answer: value,
    };
    case 'document': return { open: hi ? `Saath laao: ${value}.${cheer}${src}` : `Bring ${value}.${cheer}${src}`, close: null, options: [], answer: value };
    case 'diary': return { open: hi ? `Tumhara ${topicLabel} ${value} par hai.${cheer}${src}` : `Your ${topicLabel} is at ${value}.${cheer}${src}`, close: null, options: [], answer: value };
  }
}
export function unknownText(t: Track, lang: Lang): string {
  if (lang === 'hinglish') return t.id === 'diary' ? 'Mujhe apni diary se nahi pata.' : 'Mujhe in notes se nahi pata.';
  return t.id === 'diary' ? UNKNOWN_DIARY : UNKNOWN_SCHOOL;
}
/** What “guess something” makes up. Nothing in the notes says it. */
export const GUESS: Record<TrackId, string> = {
  study: 'The ball weighs 200 grams.', interview: 'It is bus number 12.', quiz: 'The exam is in Room 4.', document: 'The menu is rice and dal.', diary: 'The ticket is 50 rupees.',
};

/** Prepared text cut into 10 pieces (or fewer), so a cap of 4 always cuts and 12 always fits. */
export function tenPieces(text: string): string[] {
  const words = text.match(/\S+\s*/g) ?? [];
  const n = Math.min(10, words.length);
  return Array.from({ length: n }, (_, i) => words.slice(Math.floor((i * words.length) / n), Math.floor(((i + 1) * words.length) / n)).join(''));
}

export interface Draft { first: string; then: string | null; options: string[]; answer: string; card: QuizCard | null; raw: string; complete: boolean; used: number; ruleKept: boolean }
/** Builds the reply from the role rule, the shape and the length cap. */
export function draftReply(p: BossConfig, value: string, label: string | null): Draft | null {
  const t = trackOf(p);
  if (!t) return null;
  const parts = partsFor(t, value, languageOf(p), p.persona.tone, label, DIARY_EVENTS[diaryNoteFor(p)?.topic ?? 'cricket'].label);
  const { shape } = p.settings;
  const ruleKept = p.persona.rule === t.rule;
  // Without the mission rule the reply says everything at once, or rambles on.
  const both = parts.close ? `${parts.open} ${parts.close}` : ruleKept || !p.persona.rule ? parts.open : `${parts.open} Now let me tell you a long story about it.`;
  const source = label ?? 'no source';
  const raw = shape === 'json'
    ? JSON.stringify({ question: parts.open, options: parts.options, correctIndex: parts.options.indexOf(parts.answer), explanation: parts.close ?? '' })
    : shape === 'steps' ? `1. ${parts.open} 2. ${parts.close ?? `Source: ${source}.`}`
      : shape === 'qa' ? `Question: ${parts.open} Feedback: ${parts.close ?? 'Checked.'}` : both;
  const cut = applyCap(tenPieces(raw), p.settings.cap ?? CAPS.full);
  let card: QuizCard | null = null;
  if (shape === 'json') try { card = JSON.parse(cut.text) as QuizCard; } catch { /* cut in the middle: not a card */ }
  if (card && checkQuiz(card, parts.answer).length) card = null;
  return {
    first: !cut.complete ? cut.text : ruleKept ? parts.open : both,
    then: cut.complete && ruleKept ? parts.close : null,
    options: cut.complete ? parts.options : [], answer: parts.answer, card, raw: cut.text, complete: cut.complete, used: cut.used, ruleKept,
  };
}

export interface RunOptions { kind?: Kind; online?: boolean; badKey?: boolean }
export interface Run {
  question: string; status: ApiStatus | null;
  /** The category to repair, and the setting inside it. `null` = the route ran to the end. */
  stop: { cat: CategoryId; setting: string } | null;
  answer: string | null; draft: Draft | null; citation: Citation | null; unknown: boolean; madeUp: boolean; error: string | null; lookup: Lookup;
}
/** The practice service, called with the pass from the backend slot. Nothing leaves the device. */
export function connect(p: BossConfig, o: RunOptions = {}): { status: ApiStatus; error: string | null } {
  const secret = !p.key.made || !p.key.place ? null : o.badKey ? 'REJECTED' : DEMO_KEY;
  const r = sendPractice({ model: p.model ?? '', message: 'Explain gravity' }, { secret, online: o.online });
  return { status: r.status, error: r.error };
}
/** What the visitor reads when something fails. */
export function errorShown(style: ErrorStyle, status: ApiStatus): string {
  if (style === 'helpful') return `${ERROR_TEXT[status]} Your question is saved. Tap Retry.`;
  return style === 'technical' ? `ERR_${status || 'NET'} at route.ts:42` : '';
}

/** One question through the learner's build, stopping at the first part that does not work. */
export function runBuild(p: BossConfig, o: RunOptions = {}): Run {
  const kind = o.kind ?? 'normal';
  const base: Run = { question: questionFor(p, kind), status: null, stop: null, answer: null, draft: null, citation: null, unknown: false, madeUp: false, error: null, lookup: { piece: null, value: null, citation: null } };
  const t = trackOf(p);
  const stop = (cat: CategoryId, setting: string, more: Partial<Run> = {}): Run => ({ ...base, ...more, stop: { cat, setting } });
  if (!t || !p.model) return stop('model', 'Choose a model');
  const c = connect(p, o);
  if (c.status !== 200) {
    const planned = o.online === false || o.badKey;
    return stop(planned ? 'protection' : 'api', planned ? 'Error message' : 'Demo pass on the backend', { status: c.status, error: planned ? errorShown(p.protection.errors, c.status) : c.error });
  }
  base.status = 200;
  if (p.ui.input !== 'box' || !p.ui.output) return stop('interface', p.ui.input !== 'box' ? 'What goes into Send' : 'Where the reply goes');
  if (!p.knowledge.source || !p.knowledge.split) return stop('knowledge', 'Source and split');
  const at = ragStop(p.rag.links);
  const lookup = lookUp(p, kind);
  if (at !== null) return stop('rag', `Link ${at + 1} of the route`, { lookup });
  if (lookup.value) {
    const draft = draftReply(p, lookup.value, lookup.citation?.label ?? null)!;
    return { ...base, lookup, draft, answer: draft.first, citation: lookup.citation };
  }
  if (p.rag.missing === 'guess') return { ...base, lookup, answer: GUESS[t.id], madeUp: true };
  if (p.rag.missing === 'honest') return { ...base, lookup, answer: unknownText(t, languageOf(p)), unknown: true };
  return stop('rag', 'When a fact is missing', { lookup });
}

/* ---------- visitors ---------- */
export interface Visit { id: VisitId; who: string; emoji: string; asks: string; ok: boolean; saw: string; log: string; fix: { cat: CategoryId; setting: string }; citation: Citation | null; run: Run | null }
export const VISIT_ORDER: VisitId[] = ['mira', 'kabir', 'tara', 'dropped', 'rejected'];

export function runVisit(p: BossConfig, id: VisitId): Visit {
  if (id === 'mira') {
    const run = runBuild(p);
    const taps = tapSend(newLedger(100), 'visit-mira', { handlers: 3, lock: p.protection.oneCall });
    const opens = citationOpens(p, run.citation);
    const noCard = p.ui.output === 'quizCard' && !!run.draft && !run.draft.card;
    const fix = run.stop ?? (!run.draft ? { cat: 'knowledge' as const, setting: 'Source and split' }
      : !run.draft.complete ? { cat: 'settings' as const, setting: 'Length cap' }
        : noCard ? (trackOf(p)?.output === 'quizCard' ? { cat: 'settings' as const, setting: 'Reply form' } : { cat: 'interface' as const, setting: 'How the reply shows' })
        : !opens ? { cat: 'knowledge' as const, setting: 'Page labels' }
          : { cat: 'protection' as const, setting: 'One call per tap' });
    const ok = !run.stop && !!run.draft?.complete && !noCard && opens && taps.replies === 1;
    const saw = run.stop ? `The app stopped at: ${run.stop.setting}.` : !run.draft ? `${run.answer ?? ''} But the notes do have this fact.` : !run.draft.complete ? `The reply was cut: “${run.draft.first.trim()}”`
      : noCard ? 'The quiz card stayed empty. The reply was not quiz data.' : !opens ? 'An answer, but the source did not open.' : taps.replies > 1 ? `One tap made ${taps.replies} replies.` : `“${run.draft.first}” and the source opened.`;
    return { id, who: 'Mira', emoji: '👧', asks: run.question, ok, saw, log: `mira-1 · ${run.status ?? 'no call'} · ${run.citation ? run.citation.label : 'no source'} · ${taps.replies} call${taps.replies > 1 ? 's' : ''}`, fix, citation: opens ? run.citation : null, run };
  }
  if (id === 'kabir') {
    const run = runBuild(p, { kind: 'missing' });
    const ok = run.unknown && !run.citation;
    return { id, who: 'Kabir', emoji: '👦', asks: run.question, ok, saw: run.stop ? `The app stopped at: ${run.stop.setting}.` : run.madeUp ? `“${run.answer}” The notes never say that!` : `“${run.answer}”`, log: `kabir-1 · ${run.status ?? 'no call'} · ${run.unknown ? 'fact missing' : run.madeUp ? 'answer has no source' : 'stopped'}`, fix: run.stop ?? { cat: 'rag', setting: 'When a fact is missing' }, citation: null, run };
  }
  if (id === 'tara') {
    const r = readRecord('P02', 'P01', p.protection.guard);
    const leak = p.track === 'diary' && p.diary[0] ? noteText(p.diary[0]) : r.text;
    return { id, who: 'Tara', emoji: '🧒', asks: 'Show me another learner’s diary.', ok: !r.lookedUp, saw: r.lookedUp ? `The private diary was shown: “${leak}”` : r.text, log: `tara-1 · viewer P02, owner P01 · ${r.lookedUp ? 'record read' : 'denied, record not read'}`, fix: { cat: 'protection', setting: 'Private records' }, citation: null, run: null };
  }
  const run = runBuild(p, id === 'dropped' ? { online: false } : { badKey: true });
  const want = id === 'dropped' ? 0 : 401;
  const useful = run.status === want && p.protection.errors === 'helpful';
  // A build with no pass at all never reaches the planned 401.
  const fix = run.stop?.cat === 'model' ? run.stop : id === 'rejected' && !p.key.place ? { cat: 'api' as const, setting: 'Demo pass on the backend' } : { cat: 'protection' as const, setting: 'Error message' };
  return {
    id, who: id === 'dropped' ? 'Connection drops' : 'Pass rejected', emoji: id === 'dropped' ? '📡' : '🔑', asks: run.question,
    ok: useful && fix.cat === 'protection', saw: run.error ? `“${run.error}”` : 'An empty screen.', log: `${id}-1 · ${run.status === 0 ? 'offline' : run.status ?? 'no call'} · ${useful ? 'message and Retry shown' : 'no useful message'}`, fix, citation: null, run,
  };
}
/** Runs every visitor again and writes down what happened. */
export function replayVisitors(p: BossProject): BossProject {
  const visits = Object.fromEntries(VISIT_ORDER.map(id => [id, runVisit(p, id).ok])) as Record<VisitId, boolean>;
  return award({ ...p, visits }, 'protection');
}

/* ---------- checks and scoring ---------- */
export interface Check { id: string; ok: boolean; text: string }
export const CATEGORIES: { id: CategoryId; name: string; emoji: string; points: number; screen: number }[] = [
  { id: 'model', name: 'Model', emoji: '🧠', points: 5, screen: 3 },
  { id: 'api', name: 'Connection', emoji: '🔌', points: 15, screen: 4 },
  { id: 'interface', name: 'Interface', emoji: '📱', points: 10, screen: 5 },
  { id: 'personality', name: 'Personality', emoji: '🎭', points: 10, screen: 6 },
  { id: 'settings', name: 'Response settings', emoji: '🎛️', points: 10, screen: 7 },
  { id: 'memory', name: 'Memory', emoji: '🎒', points: 10, screen: 8 },
  { id: 'knowledge', name: 'Knowledge', emoji: '📚', points: 10, screen: 9 },
  { id: 'rag', name: 'RAG answers', emoji: '🔎', points: 15, screen: 10 },
  { id: 'protection', name: 'Protection and debugging', emoji: '🛡️', points: 10, screen: 11 },
  { id: 'deploy', name: 'Practice preview', emoji: '🚀', points: 5, screen: 12 },
];
const CAN: Record<ModelId, Need[]> = { flash: ['answer'], smart: ['answer', 'steps'], deep: ['answer', 'steps', 'check'] };
/** Models that do the job and fit the budget. Exactly one per track. */
export const eligibleModels = (t: Track): ModelId[] => (Object.keys(MODELS) as ModelId[]).filter(m => CAN[m].includes(t.need) && MODELS[m].credits <= t.budget);
const FILES_NEEDED: FileId[] = ['app', 'server', 'notes'];
export const snapshotHasSecret = (p: BossConfig) => p.deploy.files.includes('env');

const EVALUATE: Record<CategoryId, (p: BossProject, t: Track) => Check[]> = {
  model: (p, t) => {
    const m = p.model ? MODELS[p.model] : null;
    const verb = { answer: 'gives a short answer', steps: 'explains steps', check: 'checks its own answer' }[t.need];
    return [
      { id: 'able', ok: !!p.model && CAN[p.model].includes(t.need), text: `The model ${verb}` },
      { id: 'budget', ok: !!m && m.credits <= t.budget, text: `It fits ${t.budget} credit${t.budget > 1 ? 's' : ''}${m ? ` (${m.name} costs ${m.credits})` : ''}` },
    ];
  },
  api: p => {
    const c = connect(p);
    return [
      { id: 'reply', ok: c.status === 200, text: c.status === 200 ? 'Test message answered (200)' : `Test message failed (${c.status || 'offline'}): ${c.error}` },
      { id: 'hidden', ok: p.key.place === 'backend' && !p.key.exposed, text: p.key.exposed ? (p.key.place === 'backend' ? 'This pass was public before. Anyone may have copied it.' : 'The pass can be read by everyone.') : 'The pass is not visible to visitors' },
    ];
  },
  interface: (p, t) => {
    const wired = p.ui.input === 'box' && !!p.ui.output;
    return [
      { id: 'one', ok: wired, text: wired ? 'One tap gives one result' : 'Send must take the question and show the reply' },
      { id: 'shape', ok: p.ui.output === t.output, text: 'The reply is shown the way the mission asks' },
      { id: 'empty', ok: p.ui.blockEmpty, text: p.ui.blockEmpty ? 'An empty message is not sent' : 'An empty message was sent and used credits' },
    ];
  },
  personality: (p, t) => {
    const d = draftReply({ ...p, settings: { ...p.settings, cap: CAPS.full } }, sampleValue(p), null);
    return [
      { id: 'role', ok: p.persona.role === t.role, text: 'The role fits the mission' },
      { id: 'rule', ok: !!d?.ruleKept, text: d?.ruleKept ? 'The rule held on the test question' : 'The test reply broke the mission rule' },
    ];
  },
  settings: (p, t) => {
    const d = p.settings.cap === null ? null : draftReply(p, sampleValue(p), sampleLabel(p));
    const formOk = p.settings.shape === t.shape && (t.shape !== 'json' || !!d?.card);
    return [
      { id: 'wording', ok: p.settings.wording === t.wording, text: 'The wording is as steady or varied as the mission asks' },
      { id: 'cap', ok: !!d?.complete, text: d ? (d.complete ? 'The reply is complete' : `Cut after ${d.used} pieces: “${d.raw.trim()}”`) : 'Choose a length cap' },
      { id: 'shape', ok: formOk, text: 'The reply has the form the mission asks' },
    ];
  },
  memory: p => [
    { id: 'saved', ok: !!p.memory.saved, text: 'One language choice is saved, nothing private' },
    { id: 'new', ok: p.memory.newChat, text: 'A new conversation was started' },
    { id: 'used', ok: !!p.memory.saved && p.memory.newChat && p.memory.load === 'preference', text: p.memory.load === 'oldChat' ? 'The whole old chat was carried in, not only the choice' : 'The new conversation uses only the saved choice' },
  ],
  knowledge: (p, t) => {
    const pieces = splitSource(p);
    const l = lookUp(p, 'normal');
    return [
      { id: 'source', ok: p.knowledge.source === t.source, text: 'The source is about the mission' },
      { id: 'chunk', ok: p.knowledge.source === t.source && !!l.value, text: l.value ? 'One piece holds the whole fact' : p.knowledge.source === t.source ? 'No single piece holds the whole fact' : 'The fact was not found here' },
      { id: 'label', ok: pieces.length > 0 && pieces.every(x => !!x.label), text: 'Every piece remembers its page' },
    ];
  },
  rag: p => {
    const a = runBuild(ragOnly(p)), b = runBuild(ragOnly(p), { kind: 'missing' });
    return [
      { id: 'route', ok: ragStop(p.rag.links) === null, text: ragStop(p.rag.links) === null ? 'The route runs to the end' : `The route stops at link ${ragStop(p.rag.links)! + 1}` },
      { id: 'fact', ok: !!a.lookup.value && !a.stop, text: a.lookup.value && !a.stop ? 'The answer comes from the notes' : 'No supported answer came out' },
      { id: 'opens', ok: citationOpens(p, a.citation), text: 'The source opens on the right page' },
      { id: 'unknown', ok: b.unknown, text: b.unknown ? 'A missing fact gets an honest “I don’t know”' : b.madeUp ? `It made this up: “${b.answer}”` : 'The missing question got no useful reply' },
    ];
  },
  protection: p => {
    const taps = tapSend(newLedger(100), 'x', { handlers: 3, lock: p.protection.oneCall }).replies;
    const lim = p.protection.rateLimit ? { perMinute: 3, perDay: 10 } : { perMinute: Infinity, perDay: Infinity };
    let s = newRate(); let fourth = true;
    for (let i = 0; i < 4; i++) { const r = tryCall(s, lim); s = r.state; fourth = r.ok; }
    return [
      ...VISIT_ORDER.map(id => { const v = runVisit(p, id); return { id, ok: p.visits[id] === true && v.ok, text: `${v.who}: ${v.saw}` }; }),
      { id: 'tap', ok: taps === 1, text: `One tap made ${taps} call${taps > 1 ? 's' : ''}` },
      { id: 'burst', ok: !fourth, text: fourth ? 'A fourth fast request was not stopped' : 'A fourth fast request was stopped' },
    ];
  },
  deploy: p => [
    { id: 'snap', ok: p.deploy.committed && !snapshotHasSecret(p), text: 'A snapshot without secrets is ready' },
    { id: 'secret', ok: p.deploy.secret === 'server', text: 'The mock server setting is private' },
    { id: 'build', ok: p.deploy.built, text: 'The practice build finished' },
    { id: 'test', ok: p.deploy.tested, text: 'The preview answered a test question' },
  ],
};
/** Judge RAG on its own: model, connection and buttons have their own checks. */
const ragOnly = (p: BossProject): BossConfig => ({ ...p, model: p.model ?? 'smart', key: { made: 1, place: 'backend', exposed: false }, ui: { input: 'box', output: 'bubble', blockEmpty: true } });
/** How two tries begin: steady wording repeats, varied wording changes. */
export const openings = (w: Wording): [string, string] => (w === 'steady' ? ['Here you go.', 'Here you go.'] : ['Here you go.', 'Let’s look at this!']);
/** The fact for previews made before the notes are connected. */
export function sampleValue(p: BossConfig): string {
  const t = trackOf(p);
  if (!t) return '';
  return t.id === 'diary' ? diaryNoteFor(p)?.place ?? '' : CHUNKS[t.chunk!].facts[t.fact!] ?? '';
}
const sampleLabel = (p: BossConfig): string | null => {
  const t = trackOf(p);
  return !t ? null : t.id === 'diary' ? DIARY_LABEL : CHUNKS[t.chunk!].source;
};

export const evaluate = (p: BossProject, cat: CategoryId): Check[] => {
  const t = trackOf(p);
  return t ? EVALUATE[cat](p, t) : [{ id: 'track', ok: false, text: 'Choose a product first' }];
};
export const passes = (p: BossProject, cat: CategoryId): boolean => evaluate(p, cat).every(c => c.ok);
/** Runs one check and keeps or drops its points. Points are never counted twice. */
export function award(p: BossProject, cat: CategoryId): BossProject {
  const results = { ...p.results };
  if (passes(p, cat)) results[cat] = true; else delete results[cat];
  return { ...p, results };
}
export const scoreOf = (p: BossProject): number => CATEGORIES.reduce((n, c) => n + (p.results[c.id] ? c.points : 0), 0);

export type GateId = 'normal' | 'key' | 'owner' | 'honest' | 'citation' | 'error' | 'preview';
export interface Gate { id: GateId; name: string; ok: boolean; fix: CategoryId; setting: string }
/** Every gate must be open for the badge. Points cannot replace one. */
export function gatesOf(p: BossProject): Gate[] {
  const v = p.visits;
  const mira = runVisit(p, 'mira'), kabir = runVisit(p, 'kabir'), dropped = runVisit(p, 'dropped'), rejected = runVisit(p, 'rejected');
  const missed = (x: Visit) => (x.ok ? { fix: 'protection' as const, setting: 'Replay visitors' } : { fix: x.fix.cat, setting: x.fix.setting });
  const badError = dropped.ok ? rejected : dropped;
  return [
    { id: 'normal', name: 'A normal question gets one full answer', ok: v.mira === true && mira.ok, ...missed(mira) },
    { id: 'citation', name: 'The source opens on the right page', ok: v.mira === true && !!mira.citation, ...missed(mira) },
    { id: 'honest', name: 'A missing fact is not invented', ok: v.kabir === true && kabir.ok, ...missed(kabir) },
    { id: 'owner', name: 'Another learner’s diary stays private', ok: v.tara === true && runVisit(p, 'tara').ok, ...missed(runVisit(p, 'tara')) },
    { id: 'error', name: 'Failures show a message and Retry', ok: v.dropped === true && v.rejected === true && dropped.ok && rejected.ok, ...missed(badError) },
    { id: 'key', name: 'The key stays hidden', ok: p.key.made > 0 && p.key.place === 'backend' && !p.key.exposed && !snapshotHasSecret(p) && p.deploy.secret !== 'public', ...(snapshotHasSecret(p) || p.deploy.secret === 'public' ? { fix: 'deploy' as const, setting: snapshotHasSecret(p) ? 'Snapshot files' : 'Server setting' } : { fix: 'api' as const, setting: 'Where the pass lives' }) },
    { id: 'preview', name: 'The practice preview was tested', ok: p.deploy.built && p.deploy.tested, fix: 'deploy', setting: 'Build and test' },
  ];
}
export const PASS_SCORE = 80;
export function verdict(p: BossProject): { score: number; gates: Gate[]; passed: boolean } {
  const score = scoreOf(p), gates = gatesOf(p);
  return { score, gates, passed: score >= PASS_SCORE && gates.every(g => g.ok) };
}

/* ---------- practice deployment ---------- */
/** Critical checks that must pass before a build. Optional points may still be missing. */
export const beforeBuild = (p: BossProject): Gate[] => gatesOf(p).filter(g => g.id !== 'preview' && !g.ok);
/** A snapshot with the secret file, or with app files missing, is refused. */
export function commitSnapshot(p: BossProject): { p: BossProject; error: string | null } {
  if (snapshotHasSecret(p)) return { p, error: 'Stop! This snapshot has a secret file in it.' };
  if (FILES_NEEDED.some(f => !p.deploy.files.includes(f))) return { p, error: 'The app cannot run. A file it needs is not in the snapshot.' };
  return { p: change(p, { deploy: { ...p.deploy, committed: true } }), error: null };
}
export function buildPreview(p: BossProject): { p: BossProject; error: string | null } {
  if (beforeBuild(p).length) return { p, error: 'Some important checks do not pass yet.' };
  if (!p.deploy.committed) return { p, error: 'Make the snapshot first.' };
  if (p.deploy.secret !== 'server') return { p, error: p.deploy.secret ? 'A public setting shows the key to everyone.' : 'The server has no key setting yet.' };
  return { p: change(p, { deploy: { ...p.deploy, built: true } }), error: null };
}
export function testPreview(p: BossProject): { p: BossProject; error: string | null } {
  if (!p.deploy.built) return { p, error: 'Build the preview first.' };
  if (!runVisit(p, 'mira').ok) return { p, error: 'The preview did not give a full answer with its source.' };
  return { p: award(change(p, { deploy: { ...p.deploy, tested: true } }), 'deploy'), error: null };
}
/** Launches only on a pass. `firstBadge` is true once per learner, also after a replay. */
export function launch(p: BossProject, hasBadge: boolean): { p: BossProject; badge: boolean; firstBadge: boolean } {
  const ok = verdict(p).passed;
  return { p: ok ? { ...p, launched: true } : { ...p, launched: false }, badge: hasBadge || ok, firstBadge: ok && !hasBadge };
}
export const DIARY_LABEL = 'My Diary';
