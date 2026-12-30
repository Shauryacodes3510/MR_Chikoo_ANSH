import { beforeEach, describe, expect, it } from 'vitest';
import { DEMO_KEY, pieces, REPLIES, sendPractice } from './api';
import { addNote, askDiary, editNote, readDiaryQuery, STARTER_DIARY, UNKNOWN_DIARY } from './diary';
import { answerFromNotes, exactSearch, findQuery, QUERIES, search } from './library';
import { advanceClock, duplicateIds, newLedger, newRate, priceRequest, readRecord, tapSend, tryCall } from './limits';
import { briefText, DEFAULT_PERSONA, gravityReply, timesReply } from './persona';
import { canTrain, chance, countEndings, isStale, leads, makeExample, MAX_EXAMPLES, pizzaMission, predict, readExample, STARTER_EXAMPLES, train } from './predictor';
import { applyCap, checkQuiz, GOOD_CARD, NAME_ODDS, QUIZ_PIECES } from './settings';
import { applyPatch, emptyState, getBrain, patchBrain, patchScreen, reloadBrain, resetLesson, seedBefore, setLearner, withoutDrafts } from './store';

describe('tiny predictor', () => {
  const m = train(STARTER_EXAMPLES);
  it('counts 3 cricket and 1 pizza as 75% and 25%', () => {
    expect(chance(m, 'cricket')).toBe(0.75);
    expect(chance(m, 'pizza')).toBe(0.25);
  });
  it('can draw both the common and the rare word', () => {
    expect(predict(m, 'I love', () => 0)).toBe('cricket');
    expect(predict(m, 'I love …', () => 0.99)).toBe('pizza');
  });
  it('refuses unseen patterns and stale training', () => {
    expect(predict(m, 'The capital of India is')).toBeNull();
    expect(predict(null, 'I love')).toBeNull();
    expect(isStale(m, [...STARTER_EXAMPLES, 'I love pizza'])).toBe(true);
    expect(isStale(m, [...STARTER_EXAMPLES])).toBe(false);
  });
  it('a tie does not win, one more pizza does', () => {
    const tie = [...STARTER_EXAMPLES, 'I love pizza', 'I love pizza'];
    expect(leads(countEndings(tie), 'pizza')).toBe(false);
    expect(leads(countEndings([...tie, 'I love pizza']), 'pizza')).toBe(true);
  });
  it('cleans input and explains bad input', () => {
    expect(countEndings(['I LOVE Pizza!!', 'i love pizza', '  '])).toEqual({ pizza: 2 });
    expect(readExample('')).toBeNull();
    expect(readExample('We like tea')).toHaveProperty('error');
    expect(makeExample('two words')).toHaveProperty('error');
    expect(makeExample('constructor')).toEqual({ line: 'I love constructor' });
    expect(countEndings(['I love constructor'])).toEqual({ constructor: 1 });
    expect(canTrain(['I love tea', 'I love tea'])).toBeTruthy();
  });
  it('starts the pizza mission without a pizza lead, also at the cap', () => {
    const own = ['I love cricket', 'I love pizza', 'I love pizza', 'I love pizza'];
    expect(leads(countEndings(pizzaMission(own)), 'pizza')).toBe(false);
    expect(own).toHaveLength(4);
    const full = [...Array(29).fill('I love pizza'), 'I love cricket'];
    const copy = pizzaMission(full);
    expect(copy.length).toBeLessThanOrEqual(MAX_EXAMPLES);
    expect(leads(countEndings(copy), 'pizza')).toBe(false);
  });
});

describe('school library', () => {
  const want: Record<string, string | null> = { bus: '8:00 am', report: '7:45 am', lunch: 'a packed lunch and a water bottle', exam: '15 March', gravity: 'Gravity pulls objects towards Earth', colour: null, ballMass: null, busNumber: null, examRoom: null, lunchMenu: null };
  it.each(QUERIES.map(q => [q.id, q] as const))('%s gives the right fact or an honest unknown', (id, q) => {
    const a = answerFromNotes(q);
    expect(a.value).toBe(want[id]);
    expect(a.evidence).not.toBeNull();
    if (want[id]) expect(a.evidence!.text).toContain(a.citation!.line);
    else expect(a.citation).toBeNull();
  });
  it('meaning finds lunch when the exact phrase does not', () => {
    expect(exactSearch('midday meal')).toEqual([]);
    expect(search(findQuery('Midday meal')!.vector)[0].chunk.id).toBe('L');
  });
  it('a removed note becomes unknown', () => {
    expect(answerFromNotes(findQuery('midday meal')!, ['T', 'E', 'G']).ok).toBe(false);
  });
  it('does not guess at unsupported questions', () => expect(findQuery('Who is the principal?')).toBeNull());
});

describe('diary', () => {
  const q = readDiaryQuery('Where do I play cricket?')!;
  it('follows every edit and then admits the venue is gone', () => {
    let n = editNote(STARTER_DIARY, 'note-cricket', { place: 'Red Ground' });
    expect(askDiary(n, q)).toMatchObject({ value: 'Red Ground', citation: { rev: 2 } });
    n = editNote(n, 'note-cricket', { place: null });
    expect(askDiary(n, q)).toMatchObject({ ok: false, answer: UNKNOWN_DIARY, citation: null });
    expect(askDiary(n, { topic: 'cricket', field: 'day' }).value).toBe('Friday');
  });
  it('never falls back to another event', () => {
    expect(askDiary(STARTER_DIARY.filter(n => n.topic !== 'cricket'), q)).toMatchObject({ ok: false, evidence: null });
  });
  it('rejects a repeated event, day or place', () => {
    expect(addNote(STARTER_DIARY, 'cricket', 'Monday', 'Red Ground')).toHaveProperty('error');
    expect(addNote(STARTER_DIARY.slice(0, 1), 'art', 'Friday', 'Art Room')).toHaveProperty('error');
    expect(addNote(STARTER_DIARY.slice(0, 1), 'art', 'Monday', 'Blue Ground')).toHaveProperty('error');
  });
  it('reads the aliases', () => {
    expect(readDiaryQuery('When is the robot exhibition?')).toEqual({ topic: 'robot', field: 'day' });
    expect(readDiaryQuery('Where is drawing?')).toEqual({ topic: 'art', field: 'place' });
    expect(readDiaryQuery('Tell me a joke')).toBeNull();
  });
});

describe('practice service', () => {
  const ask = { model: 'smart', message: 'Explain gravity' } as const;
  it('answers only with the right key and fields', () => {
    expect(sendPractice(ask, { secret: DEMO_KEY })).toMatchObject({ status: 200, answer: REPLIES.gravity });
    expect(sendPractice(ask, { secret: 'WRONG' }).status).toBe(401);
    expect(sendPractice(ask, { secret: null }).status).toBe(401);
    expect(sendPractice({ model: '', message: 'smart' }, { secret: DEMO_KEY }).status).toBe(400);
    expect(sendPractice(ask, { secret: DEMO_KEY, online: false }).status).toBe(0);
    expect(sendPractice(ask, { secret: DEMO_KEY, allow: () => false }).status).toBe(429);
    expect(sendPractice(ask, { secret: DEMO_KEY, validKeys: ['DEMO-NEW'] }).status).toBe(401);
  });
  it('streaming ends with the same text', () => expect(pieces(REPLIES.cricket).join('')).toBe(REPLIES.cricket));
});

describe('style and settings', () => {
  it('a hint never holds the answer, and every style keeps 56', () => {
    for (const role of ['teacher', 'coach', 'buddy'] as const) for (const language of ['english', 'hinglish'] as const) for (const tone of ['calm', 'playful'] as const) {
      const p = { ...DEFAULT_PERSONA, role, language, tone };
      const hint = timesReply({ ...p, rule: 'hint' }, 8, 7);
      expect(hint.first.join(' ')).not.toContain('56');
      expect(hint.answer).toContain('56');
      const two = timesReply({ ...p, rule: 'twoLines' }, 8, 7);
      expect(two.first).toHaveLength(2);
      expect(two.first.join(' ')).toContain('56');
    }
    expect(briefText(DEFAULT_PERSONA).join()).toContain('Study Buddy');
  });
  it('uses a sport only when it is given', () => {
    expect(gravityReply(DEFAULT_PERSONA, 'football')).toContain('kick');
    expect(gravityReply(DEFAULT_PERSONA)).not.toMatch(/six|kick/);
  });
  it('12 fits, 4 cuts, 24 changes nothing', () => {
    expect(QUIZ_PIECES).toHaveLength(10);
    expect(applyCap(QUIZ_PIECES, 4).complete).toBe(false);
    expect(applyCap(QUIZ_PIECES, 12).text).toBe(applyCap(QUIZ_PIECES, 24).text);
    for (const o of Object.values(NAME_ODDS)) expect(Object.values(o).reduce((a, b) => a + b)).toBe(100);
  });
  it('validates quiz cards', () => {
    expect(checkQuiz(GOOD_CARD, '42')).toEqual([]);
    expect(checkQuiz({ ...GOOD_CARD, correctIndex: 3 })).toEqual(['index']);
    expect(checkQuiz({ ...GOOD_CARD, correctIndex: 0 }, '42')).toEqual(['wrongKey']);
    expect(checkQuiz({ ...GOOD_CARD, options: ['36', '48'] })).toContain('options');
    expect(checkQuiz({ ...GOOD_CARD, options: ['42', '42', '48'] })).toContain('duplicate');
  });
});

describe('credits and guards', () => {
  it('three handlers leak 30, the lock costs 10', () => {
    const leak = tapSend(newLedger(), 'q1', { handlers: 3, lock: false });
    expect(leak.ledger.balance).toBe(70);
    expect(duplicateIds(leak.ledger)).toEqual(['q1']);
    expect(tapSend(newLedger(), 'q1', { handlers: 3, lock: true })).toMatchObject({ replies: 1, ledger: { balance: 90 } });
    expect(priceRequest(2, 3)).toBe(8);
  });
  it('blocks the 4th call in a minute, then the 11th in a day', () => {
    const lim = { perMinute: 3, perDay: 10 };
    let s = newRate();
    for (let i = 0; i < 3; i++) s = tryCall(s, lim).state;
    expect(tryCall(s, lim)).toMatchObject({ ok: false, reason: 'minute' });
    for (let i = 0; i < 7; i++) { s = advanceClock(s, 60); const r = tryCall(s, lim); expect(r.ok).toBe(true); s = r.state; }
    expect(tryCall(advanceClock(s, 60), lim)).toMatchObject({ ok: false, reason: 'day' });
  });
  it('only the owner check stops the lookup', () => {
    expect(readRecord('P01', 'P02', 'checkOwner')).toMatchObject({ allowed: false, lookedUp: false });
    expect(readRecord('P01', 'P02', 'politeWords').lookedUp).toBe(true);
    expect(readRecord('P01', 'P02', 'hideButton').lookedUp).toBe(true);
    expect(readRecord('P01', 'P01', 'checkOwner').allowed).toBe(true);
  });
});

describe('saved project', () => {
  const mem = new Map<string, string>();
  beforeEach(() => {
    mem.clear();
    (globalThis as any).localStorage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => { mem.set(k, v); } };
    setLearner('a'); reloadBrain();
  });
  it('survives a reload and keeps learners apart', () => {
    patchBrain({ memory: { sport: 'cricket', language: null } });
    reloadBrain();
    expect(getBrain().memory.sport).toBe('cricket');
    setLearner('b');
    expect(getBrain().memory.sport).toBeNull();
    setLearner('a');
    patchBrain({ memory: { sport: null, language: null } });
    expect([...mem.values()].join()).not.toContain('cricket');
  });
  it('seeds only what is missing', () => {
    const s = seedBefore({ ...emptyState(), model: 'deep' }, 5);
    expect(s.model).toBe('deep');
    expect(s.key).toBe('configured');
    expect(s.persona).toBeNull();
    expect(JSON.stringify(s)).not.toContain(DEMO_KEY);
  });
  it('reset touches one lesson only', () => {
    patchScreen('w2.u2.l01.s02', { done: true }); patchScreen('w2.u2.l10.s02', { done: true });
    const s = resetLesson({ ...getBrain(), model: 'smart', badge: true, rag: true }, 1);
    expect(Object.keys(s.screens)).toEqual(['w2.u2.l10.s02']);
    expect(s).toMatchObject({ model: null, badge: true, rag: true });
  });
  it('a replay starts clean but keeps passed screens and other lessons', () => {
    patchScreen('w2.u2.l01.s02', { done: true, misses: 2 }); patchScreen('w2.u2.l01.s02#match', { draft: ['x'] }); patchScreen('w2.u2.l02.s05', { draft: 1 });
    const s = withoutDrafts(getBrain(), 1);
    expect(s.screens).toEqual({ 'w2.u2.l01.s02': { done: true, misses: 0 }, 'w2.u2.l02.s05': { done: false, misses: 0, draft: 1 } });
  });
  it('upstream changes drop dependent results', () => {
    const s = seedBefore(emptyState(), 11);
    expect(applyPatch(s, { model: 'flash' }).exchange).toBeNull();
    expect(applyPatch(s, { docs: ['picnic', 'science'] })).toMatchObject({ chunks: ['T', 'L', 'G'], pinned: null });
  });
});
