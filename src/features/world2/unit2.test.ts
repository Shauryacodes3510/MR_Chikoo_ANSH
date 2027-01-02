import { describe, expect, it } from 'vitest';
import { BUDDY, LANGS, NOTE_ASKS, NOTE_FORMS, ROLES, STYLES, aboutYou, replyOf, wordSearch } from './brainBots';
import { heated } from './nextWord';
import { guessNext, trainTiny, winner } from './tinyGpt';

const lessons = Object.entries(import.meta.glob('./lessons/u2l*.json', { eager: true, import: 'default' })).map(([, l]) => l as any);
const screens = lessons.flatMap(l => l.challenges as any[]);
const KNOWN = ['c1_multiple_choice', 'c9_true_false', 'c4_concept_matcher', 'c7_sequence_builder', 'w2_live_edit', 'w2_robot_boot', 'w2_next_word', 'w2_token_cut', 'w2_tiny_gpt', 'w2_verdict', 'w2_key_trap', 'w2_api_flow', 'w2_bot_lab', 'w2_memory', 'w2_library', 'w2_brain_boss'];

describe('Unit 2 lessons', () => {
  it('has 11 lessons of 12 screens, all ids different', () => {
    expect(lessons.length).toBe(11);
    for (const l of lessons) expect(l.challenges.length, l.id).toBe(12);
    expect(new Set(screens.map(c => c.id)).size).toBe(132);
    expect(new Set(lessons.map(l => l.order_index)).size).toBe(11);
  });
  it.each(screens.map(c => [c.id, c]))('%s is short and complete', (_id, c) => {
    expect(KNOWN).toContain(c.type);
    expect(c.question.split(' ').length).toBeLessThanOrEqual(18);
    expect(c.explanation.text.length).toBeGreaterThan(10);
    if (c.type === 'c1_multiple_choice') { expect(c.options).toContain(c.correctAnswer); expect(new Set(c.options).size).toBe(3); }
    for (const i of c.verdict?.items ?? []) { expect([0, 1]).toContain(i.right); expect(i.why && (i.ask || i.say)).toBeTruthy(); }
    for (const r of c.library?.rounds ?? []) { expect(r.note).toBeGreaterThanOrEqual(-1); expect(r.note).toBeLessThan(c.library.notes.length); }
    for (const s of c.apiFlow?.path ?? []) expect(c.apiFlow.stops[s.to]).toBeTruthy();
    if (c.botLab?.rules) expect(c.botLab.rules.filter((r: any) => r.good).length).toBe(1);
  });
  it('the silly lines really win until they are thrown out', () => {
    const c = screens.find(x => x.id === 'w4u2l3_s01').tinyGpt;
    expect(winner(guessNext(trainTiny([...c.lines, ...c.bad]), 'in'))).toBe('trees');
    expect(winner(guessNext(trainTiny(c.lines), 'in'))).toBe('water');
  });
  it('word search misses what meaning search finds', () => {
    const c = screens.find(x => x.library?.mode === 'search').library;
    expect(wordSearch(c.notes, c.ask)).toEqual([]);
    expect(wordSearch(c.notes, 'samosas please')).toEqual([c.closest]);
  });
});

describe('chatbot replies', () => {
  it('has one for every role, language and style', () => {
    for (const r of ROLES) for (const l of LANGS) for (const s of STYLES) r.chats.forEach((_, i) => expect(replyOf({ role: r.id, lang: l.id, style: s.id }, i)).toMatch(/\S/));
    for (const b of BUDDY) expect(new Set(b.a).size).toBe(2);
  });
  it('turns a note around', () => {
    expect(aboutYou('My best game is chess')).toBe('Your best game is chess');
    expect(aboutYou('I feel happy when I dance')).toBe('You feel happy when you dance');
    expect(NOTE_ASKS.length).toBe(NOTE_FORMS.length + 1);
  });
});

describe('temperature', () => {
  const w = [{ word: 'cloud', chance: 70 }, { word: 'plane', chance: 25 }, { word: 'dragon', chance: 5 }];
  it('cold is surer, hot is wilder, and it always adds up to 100', () => {
    for (const t of [0.3, 1, 4]) expect(heated(w, t).reduce((a, x) => a + x.chance, 0)).toBe(100);
    expect(heated(w, 0.3)[0].chance).toBeGreaterThan(90);
    expect(heated(w, 4)[2].chance).toBeGreaterThan(20);
    expect(w[0].chance).toBe(70);
  });
});
