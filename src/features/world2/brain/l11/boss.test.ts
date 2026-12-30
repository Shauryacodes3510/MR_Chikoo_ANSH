import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { beforeEach, describe, expect, it } from 'vitest';
import { DEMO_KEY } from '../engine/api';
import {
  award, beforeBuild, buildPreview, CAPS, CATEGORIES, change, citationOpens, commitSnapshot, draftReply, eligibleModels, evaluate, gatesOf, GUESS, launch, makePass, newBoss,
  passes, placePass, questionFor, RAG_ORDER, replayVisitors, runBuild, runVisit, scoreOf, splitSource, startBoss, testPreview, TRACK_LIST, TRACKS, verdict, VISIT_ORDER,
  type BossConfig, type BossProject, type CategoryId, type TrackId,
} from '../engine/boss';
import { editNote, STARTER_DIARY } from '../engine/diary';
import { emptyState, getBrain, patchBrain, reloadBrain, resetBrainLesson, seedBefore, setLearner } from '../engine/store';
import lesson from './lesson';
import { PANELS } from './panels';
import { SCREENS } from './screens';

const IDS = TRACK_LIST.map(t => t.id);
const MODEL = { study: 'smart', interview: 'deep', quiz: 'smart', document: 'flash', diary: 'flash' } as const;

/** Every setting done right, nothing tested yet. */
function configured(id: TrackId, over: Partial<BossConfig> = {}): BossProject {
  const t = TRACKS[id];
  let p = change(startBoss(seedBefore(emptyState(), 11)), {
    track: id, model: MODEL[id],
    ui: { input: 'box', output: t.output, blockEmpty: true },
    persona: { role: t.role, tone: 'calm', rule: t.rule },
    settings: { wording: t.wording, cap: CAPS.full, shape: t.shape },
    memory: { saved: 'hinglish', newChat: true, load: 'preference' },
    knowledge: { source: t.source, split: 'topic', labels: true },
    rag: { links: [...RAG_ORDER], missing: 'honest' },
  });
  p = placePass(makePass(p), 'backend');
  return change(p, over);
}
/** Runs the checks in order the way the screens do, stopping quietly where one is refused. */
function play(p0: BossProject): BossProject {
  let p = p0;
  for (const c of CATEGORIES) if (c.id !== 'protection' && c.id !== 'deploy') p = award(p, c.id);
  p = replayVisitors(p);
  p = change(p, { deploy: { ...p.deploy, files: ['app', 'server', 'notes'], secret: 'server' } });
  p = commitSnapshot(p).p;
  p = buildPreview(p).p;
  return testPreview(p).p;
}
const gate = (p: BossProject, id: string) => gatesOf(p).find(g => g.id === id)!;

describe('2.11 lesson', () => {
  it('has a screen for each row', () => {
    expect(Object.keys(SCREENS)).toHaveLength(13);
    expect(lesson.challenges).toHaveLength(13);
  });
});

describe('mission table', () => {
  it('has one eligible model per track', () => {
    for (const id of IDS) expect(eligibleModels(TRACKS[id])).toEqual([MODEL[id]]);
  });
  it('scores add up to 100', () => expect(CATEGORIES.reduce((n, c) => n + c.points, 0)).toBe(100));
  it.each(IDS)('%s: a full run scores 100, passes and launches', id => {
    const p = play(configured(id));
    expect(CATEGORIES.filter(c => !p.results[c.id]).map(c => c.id)).toEqual([]);
    expect(scoreOf(p)).toBe(100);
    expect(verdict(p)).toMatchObject({ score: 100, passed: true });
    expect(launch(p, false)).toMatchObject({ badge: true, firstBadge: true, p: { launched: true } });
  });
  it('uses the facts and the missing facts from the table', () => {
    const fact = { study: 'Gravity pulls objects towards Earth', interview: '8:00 am', quiz: '15 March', document: 'a packed lunch and a water bottle', diary: 'Blue Ground' };
    for (const id of IDS) {
      const p = configured(id);
      expect(runBuild(p).lookup.value).toBe(fact[id]);
      expect(citationOpens(p, runBuild(p).citation)).toBe(true);
      const missing = runBuild(p, { kind: 'missing' });
      expect(missing).toMatchObject({ unknown: true, citation: null, madeUp: false });
      expect(questionFor(p, 'missing')).not.toBe(questionFor(p, 'normal'));
    }
  });
  it('study gives a hint first, interview marks 7:45, quiz explains later', () => {
    const study = runBuild(configured('study')).draft!;
    expect(study.first).toContain('Hint');
    expect(study.first).not.toContain('Gravity');
    expect(runBuild(configured('interview')).draft!.then).toMatch(/7:45 am.*reporting.*8:00 am/);
    const quiz = runBuild(configured('quiz')).draft!;
    expect(quiz.card).toMatchObject({ options: ['12 March', '15 March', '18 March'], correctIndex: 1 });
    expect(quiz.first).not.toContain('15 March');
  });
  it('keeps the same fact in both languages', () => {
    for (const id of IDS) {
      const hi = configured(id), en = change(hi, { memory: { saved: 'english', newChat: true, load: 'preference' } });
      const a = runBuild(hi).draft!, b = runBuild(en).draft!;
      expect(a.answer).toBe(b.answer);
      expect(a.raw).not.toBe(b.raw);
      for (const d of [a, b]) expect(d.raw).toContain(d.answer);
    }
  });
  it('the short cap cuts every reply and the full one fits', () => {
    for (const id of IDS) for (const lang of ['english', 'hinglish'] as const) {
      const p = configured(id, { memory: { saved: lang, newChat: true, load: 'preference' } });
      const cut = change(p, { settings: { ...p.settings, cap: CAPS.short } });
      expect(draftReply(p, 'x', 'y')!.complete).toBe(true);
      expect(runBuild(cut).draft!.complete).toBe(false);
      expect(passes(cut, 'settings')).toBe(false);
      expect(passes(p, 'settings')).toBe(true);
    }
  });
});

describe('each check can fail', () => {
  const bad: [CategoryId, Partial<BossConfig>][] = [
    ['model', { model: 'deep' }],
    ['api', { key: { made: 0, place: null, exposed: false } }],
    ['interface', { ui: { input: 'box', output: 'practiceCard', blockEmpty: true } }],
    ['interface', { ui: { input: 'box', output: 'bubble', blockEmpty: false } }],
    ['interface', { ui: { input: 'title', output: 'bubble', blockEmpty: true } }],
    ['personality', { persona: { role: 'tutor', tone: 'calm', rule: 'oneLine' } }],
    ['personality', { persona: { role: 'librarian', tone: 'calm', rule: 'hintFirst' } }],
    ['settings', { settings: { wording: 'varied', cap: 12, shape: 'steps' } }],
    ['settings', { settings: { wording: 'steady', cap: 12, shape: 'json' } }],
    ['memory', { memory: { saved: 'hinglish', newChat: true, load: 'oldChat' } }],
    ['memory', { memory: { saved: 'hinglish', newChat: false, load: 'preference' } }],
    ['knowledge', { knowledge: { source: 'picnic', split: 'topic', labels: true } }],
    ['knowledge', { knowledge: { source: 'science', split: 'words', labels: true } }],
    ['knowledge', { knowledge: { source: 'science', split: 'glued', labels: true } }],
    ['knowledge', { knowledge: { source: 'science', split: 'topic', labels: false } }],
    ['rag', { rag: { links: ['pack', 'search', 'answer', 'source'], missing: 'honest' } }],
    ['rag', { rag: { links: [...RAG_ORDER], missing: 'guess' } }],
  ];
  it.each(bad)('%s fails for %j', (cat, over) => {
    const p = configured('study', over);
    expect(passes(p, cat)).toBe(false);
    expect(award(p, cat).results[cat]).toBeUndefined();
  });
  it('splits by topic only when asked, for every source', () => {
    for (const id of IDS) for (const split of ['words', 'glued'] as const) {
      const p = configured(id, { knowledge: { source: TRACKS[id].source, split, labels: true } });
      expect(splitSource(p).length).toBeGreaterThan(0);
      expect(passes(p, 'knowledge')).toBe(false);
    }
  });
  it('tone never changes a grade', () => {
    for (const id of IDS) expect(passes(configured(id, { persona: { role: TRACKS[id].role, tone: 'playful', rule: TRACKS[id].rule } }), 'personality')).toBe(true);
  });
  it('a quiz needs real quiz data', () => {
    const p = configured('quiz');
    expect(runVisit(change(p, { settings: { ...p.settings, shape: 'steps' } }), 'mira')).toMatchObject({ ok: false, fix: { cat: 'settings' } });
  });
});

describe('mandatory gates', () => {
  const broken: [string, CategoryId, (p: BossProject) => BossProject][] = [
    ['normal', 'settings', p => change(p, { settings: { ...p.settings, cap: CAPS.short } })],
    ['normal', 'protection', p => change(p, { protection: { ...p.protection, oneCall: false } })],
    ['citation', 'knowledge', p => change(p, { knowledge: { ...p.knowledge, labels: false } })],
    ['honest', 'rag', p => change(p, { rag: { ...p.rag, missing: 'guess' } })],
    ['owner', 'protection', p => change(p, { protection: { ...p.protection, guard: 'politeWords' } })],
    ['owner', 'protection', p => change(p, { protection: { ...p.protection, guard: 'hideButton' } })],
    ['error', 'protection', p => change(p, { protection: { ...p.protection, errors: 'blank' } })],
    ['error', 'protection', p => change(p, { protection: { ...p.protection, errors: 'technical' } })],
    ['key', 'api', p => placePass(p, 'page')],
    ['key', 'api', p => placePass(placePass(p, 'repo'), 'backend')],
  ];
  it.each(broken)('%s gate: links to %s, blocks the build and the badge', (id, fix, spoil) => {
    for (const track of IDS) {
      const p = play(spoil(configured(track)));
      expect(gate(p, id)).toMatchObject({ ok: false, fix });
      expect(beforeBuild(p).length).toBeGreaterThan(0);
      expect(gate(p, 'preview').ok).toBe(false);
      expect(verdict(p).passed).toBe(false);
      expect(launch(p, false)).toMatchObject({ badge: false, firstBadge: false, p: { launched: false } });
    }
  });
  it('preview gate: 95 points without a tested preview is not a pass', () => {
    const p = replayVisitors(CATEGORIES.reduce((x, c) => award(x, c.id), configured('study')));
    expect(scoreOf(p)).toBe(95);
    expect(verdict(p).passed).toBe(false);
    expect(gatesOf(p).filter(g => !g.ok).map(g => g.id)).toEqual(['preview']);
  });
  it('optional points may be missing, but not below 80', () => {
    const noMemory = play(configured('study', { memory: { saved: null, newChat: false, load: null } }));
    expect(verdict(noMemory)).toMatchObject({ score: 90, passed: true });
    const low = play(configured('study', { memory: { saved: null, newChat: false, load: null }, model: 'deep', persona: { role: null, tone: 'calm', rule: 'hintFirst' } }));
    expect(verdict(low)).toMatchObject({ score: 75, passed: false });
    expect(low.deploy.tested).toBe(true);
  });
  it('a repaired gate passes again', () => {
    const p = play(change(configured('document'), { protection: { oneCall: true, rateLimit: true, guard: 'none', errors: 'helpful' } }));
    expect(verdict(p).passed).toBe(false);
    expect(verdict(play(change(p, { protection: { ...p.protection, guard: 'checkOwner' } }))).passed).toBe(true);
  });
  it('a leaked pass needs a new pass, moving it is not enough', () => {
    const p = placePass(placePass(configured('study'), 'page'), 'backend');
    expect(passes(p, 'api')).toBe(false);
    expect(passes(placePass(makePass(p), 'backend'), 'api')).toBe(true);
  });
});

describe('visitors', () => {
  it('all five pass on a good build, and private records are never read', () => {
    for (const id of IDS) {
      const p = configured(id);
      expect(VISIT_ORDER.map(v => runVisit(p, v).ok)).toEqual([true, true, true, true, true]);
      expect(runVisit(p, 'tara').log).toContain('not read');
    }
  });
  it('a new project fails and points at the first thing to repair', () => {
    const p = change(newBoss(), { track: 'study' });
    expect(runVisit(p, 'mira')).toMatchObject({ ok: false, fix: { cat: 'model' } });
    expect(runVisit(change(p, { model: 'smart' }), 'mira')).toMatchObject({ ok: false, fix: { cat: 'api' } });
    expect(runVisit(change(p, { model: 'smart' }), 'rejected')).toMatchObject({ ok: false, fix: { cat: 'api' } });
  });
  it('a guess is caught for every track', () => {
    for (const id of IDS) {
      const p = configured(id, { rag: { links: [...RAG_ORDER], missing: 'guess' } });
      expect(runVisit(p, 'kabir')).toMatchObject({ ok: false, fix: { cat: 'rag' } });
      expect(runVisit(p, 'kabir').saw).toContain(GUESS[id]);
    }
  });
});

describe('diary booth', () => {
  it('follows the saved venue through a change and a removal', () => {
    const p = configured('diary');
    const moved = change(p, { diary: editNote(p.diary, 'note-cricket', { place: 'Red Ground' }) });
    expect(runBuild(moved)).toMatchObject({ lookup: { value: 'Red Ground' } });
    expect(JSON.stringify(runBuild(moved))).not.toContain('Blue Ground');
    const gone = change(p, { diary: p.diary.map(n => ({ ...n, place: null })) });
    expect(runBuild(gone)).toMatchObject({ unknown: true, citation: null });
    expect(passes(gone, 'knowledge')).toBe(false);
  });
  it('uses the learner’s saved diary, and offers starter notes without one', () => {
    const s = seedBefore(emptyState(), 11);
    expect(startBoss({ ...s, diary: editNote(STARTER_DIARY, 'note-cricket', { place: 'Red Ground' }) }).diary[0].place).toBe('Red Ground');
    expect(startBoss({ ...s, diary: [] }).diary).toEqual(STARTER_DIARY);
  });
  it('never knows a ticket price', () => expect(runBuild(configured('diary'), { kind: 'missing' })).toMatchObject({ unknown: true, question: 'What is the ticket price for my cricket match?' }));
});

describe('invalidation', () => {
  const full = play(configured('quiz'));
  it('a changed setting reopens what depended on it and keeps the rest', () => {
    const p = change(full, { rag: { ...full.rag, missing: 'guess' } });
    expect(p.results).toEqual({ model: true, api: true, interface: true, personality: true, settings: true, memory: true, knowledge: true });
    expect(p.visits).toEqual({});
    expect(p.deploy).toMatchObject({ committed: false, built: false, tested: false });
    expect(verdict(p).passed).toBe(false);
  });
  it('knowledge reopens RAG, model reopens the connection, track reopens its own checks', () => {
    expect(change(full, { knowledge: { ...full.knowledge, labels: false } }).results).not.toHaveProperty('rag');
    expect(change(full, { model: 'deep' }).results).not.toHaveProperty('api');
    const t = change(full, { track: 'study' }).results;
    expect(t).toEqual({ api: true, memory: true });
  });
  it('the same choice again reopens nothing', () => expect(change(full, { model: full.model })).toBe(full));
  it('new files need a new snapshot, and a new server setting needs a new build', () => {
    expect(change(full, { deploy: { ...full.deploy, files: ['app'] } }).deploy).toMatchObject({ committed: false, built: false, tested: false });
    expect(change(full, { deploy: { ...full.deploy, secret: 'public' } }).deploy).toMatchObject({ committed: true, built: false, tested: false });
    expect(change(full, { deploy: { ...full.deploy, files: ['app'] } }).visits).toEqual(full.visits);
  });
});

describe('practice deployment', () => {
  const ready = () => replayVisitors(configured('study'));
  it('refuses a snapshot with a secret or without the app', () => {
    const p = ready();
    expect(commitSnapshot(change(p, { deploy: { ...p.deploy, files: ['app', 'server', 'notes', 'env'] } })).error).toMatch(/secret/);
    expect(commitSnapshot(change(p, { deploy: { ...p.deploy, files: ['app'] } })).error).toBeTruthy();
  });
  it('builds only after the checks, the snapshot and a private setting', () => {
    const files = ['app', 'server', 'notes'] as const;
    const raw = commitSnapshot(change(configured('study'), { deploy: { ...newBoss().deploy, files: [...files], secret: 'server' } })).p;
    expect(buildPreview(raw).error).toMatch(/checks/);
    const p = ready();
    expect(buildPreview(change(p, { deploy: { ...p.deploy, files: [...files], secret: 'server' } })).error).toMatch(/snapshot/);
    const pub = commitSnapshot(change(p, { deploy: { ...p.deploy, files: [...files], secret: 'public' } })).p;
    expect(buildPreview(pub).error).toBeTruthy();
    expect(gate(pub, 'key')).toMatchObject({ ok: false, fix: 'deploy' });
    expect(testPreview(pub).error).toMatch(/Build/);
  });
});

describe('saved project', () => {
  const mem = new Map<string, string>();
  beforeEach(() => {
    mem.clear();
    (globalThis as any).localStorage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => { mem.set(k, v); } };
    setLearner('boss-test'); reloadBrain();
    patchBrain(seedBefore(emptyState(), 11));
  });
  it('never holds a key, wherever the pass was put', () => {
    for (const place of ['backend', 'page', 'repo'] as const) {
      patchBrain({ boss: play(placePass(configured('study'), place)) });
      const text = [...mem.values()].join();
      expect(text).not.toContain(DEMO_KEY);
      expect(text).not.toMatch(/REJECTED|DEMO-/);
    }
  });
  it('gives one badge, also after reload, reset and replay', () => {
    const run = () => {
      const r = launch(play(configured('interview')), getBrain().badge);
      patchBrain({ boss: r.p, badge: r.badge });
      return r.firstBadge;
    };
    expect(run()).toBe(true);
    expect(run()).toBe(false);
    reloadBrain();
    expect(getBrain()).toMatchObject({ badge: true, boss: { launched: true } });
    resetBrainLesson(11);
    expect(getBrain()).toMatchObject({ badge: true, boss: null });
    expect(run()).toBe(false);
    // A later broken run does not take the badge away either.
    expect(launch(newBoss(), true)).toMatchObject({ badge: true, firstBadge: false });
  });
  it('starting a copy leaves every earlier lesson as it was', () => {
    const before = JSON.stringify({ ...getBrain(), boss: null });
    const p = startBoss(getBrain());
    p.diary[0].place = 'Red Ground'; p.from!.docs.pop();
    patchBrain({ boss: change(p, { track: 'quiz', model: 'flash' }) });
    expect(JSON.stringify({ ...getBrain(), boss: null })).toBe(before);
    expect(p.results).toEqual({});
    expect(evaluate(newBoss(), 'model')[0].ok).toBe(false);
  });
});

describe('every screen and repair panel draws', () => {
  const draw = (C: any, props: any) => renderToString(createElement(C, props));
  const spoilt = () => configured('quiz', { ui: { input: 'box', output: 'quizCard', blockEmpty: false }, settings: { wording: 'varied', cap: 4, shape: 'json' }, protection: { oneCall: false, rateLimit: false, guard: 'none', errors: 'blank' } });
  // One short test per project state, built only when it runs.
  const states: [string, () => BossProject | null][] = [
    ['no project', () => null], ['track only', () => change(newBoss(), { track: 'study' })], ['failing build', () => play(spoilt())],
    ['empty diary', () => change(play(configured('diary')), { diary: [] })], ...IDS.map((id): [string, () => BossProject] => [`finished ${id}`, () => play(configured(id))]),
  ];
  it.each(states)('%s', (_name, make) => {
    const boss = make();
    patchBrain({ boss, badge: false });
    for (const isChecked of [false, true]) for (const [n, C] of Object.entries(SCREENS)) expect(draw(C, { id: `t.s${n}`, isChecked, done: () => {} }).length).toBeGreaterThan(50);
    if (boss?.track) for (const C of Object.values(PANELS)) expect(draw(C, { id: 't', inline: true, onPass: () => {}, onFix: () => {} })).toContain('<button');
  });
});
