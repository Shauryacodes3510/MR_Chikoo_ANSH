import { describe, it, expect, vi } from 'vitest';
import {
  buildAutoPathNodes,
  buildPackQuestions,
  buildAutoRevisionLesson,
  loadAutoRevisionLesson,
  getAutoNodeState,
  isAutoRevisionNodeId,
  parseAutoRevisionNodeId,
  makeAutoNodeId,
  moduleHasConfiguredRevisionNodes,
  isPackQuestion,
  shuffleQuestionOptions,
  seededRandom,
  findAutoRevisionNode,
  type AutoRevisionPathItem,
} from '../autoRevisionNodes';
import type { Challenge, Lesson, Module } from '../curriculumTypes';

const mcq = (id: string, q: string, extra: Partial<Challenge> = {}): Challenge => ({
  id,
  type: 'c1_multiple_choice',
  question: q,
  options: ['Alpha ' + id, 'Beta ' + id, 'Gamma ' + id, 'Delta ' + id],
  correctAnswer: 'Beta ' + id,
  ...extra,
});
const tf = (id: string, q: string): Challenge => ({ id, type: 'c9_true_false', question: q, options: [], correctAnswer: 'true' });
const matcher = (id: string): Challenge => ({
  id, type: 'c4_concept_matcher', question: 'Match ' + id,
  pairs: [{ left: 'a', right: '1' }, { left: 'b', right: '2' }, { left: 'c', right: '3' }],
});
const content = (id: string): Challenge => ({ id, type: 'content_screen', question: '', contentScreen: { heading: 'Story' } });

function lesson(i: number, challenges?: Challenge[]): Lesson {
  return {
    id: `les_${i}`,
    title: `Lesson ${i}`,
    description: '',
    difficulty: 'Easy',
    xpReward: 100,
    order_index: i,
    challenges: challenges ?? [
      content(`l${i}_c0`),
      mcq(`l${i}_q1`, `L${i} question one?`),
      tf(`l${i}_q2`, `L${i} statement two.`),
      mcq(`l${i}_q3`, `L${i} question three?`, { difficulty: 'hard' }),
      matcher(`l${i}_q4`),
      content(`l${i}_c5`),
    ],
  };
}

function unit(n: number, id = 'mod_1', extra: Partial<Module> = {}): Module {
  // Deliberately unsorted to check the path uses order_index.
  const lessons = Array.from({ length: n }, (_, i) => lesson(i + 1)).reverse();
  return { id, title: 'Unit One', difficulty: 'Easy', sort_order: 1, lessons, ...extra };
}

describe('ids', () => {
  it('builds and parses stable ids, including module ids with underscores and dashes', () => {
    const id = makeAutoNodeId('challenge', 'mod_abc-123_x', 3);
    expect(id).toBe('challenge_auto_mod_abc-123_x_3');
    expect(isAutoRevisionNodeId(id)).toBe(true);
    expect(parseAutoRevisionNodeId(id)).toEqual({ type: 'challenge', moduleId: 'mod_abc-123_x', n: 3 });
    expect(parseAutoRevisionNodeId('treasure_auto_m1_2')).toEqual({ type: 'treasure', moduleId: 'm1', n: 2 });
    expect(isAutoRevisionNodeId('challenge_pack_1')).toBe(false);
    expect(isAutoRevisionNodeId('les_806168')).toBe(false);
    expect(isAutoRevisionNodeId(undefined)).toBe(false);
  });
});

describe('buildAutoPathNodes', () => {
  it('puts a challenge pack after lessons 2/4/6/8 and a chest after 4/8 (pack first)', () => {
    const items = buildAutoPathNodes(unit(8));
    const labels = items.map(it => (it.kind === 'lesson' ? it.lesson.id : it.id));
    expect(labels).toEqual([
      'les_1', 'les_2', 'challenge_auto_mod_1_1',
      'les_3', 'les_4', 'challenge_auto_mod_1_2', 'treasure_auto_mod_1_1',
      'les_5', 'les_6', 'challenge_auto_mod_1_3',
      'les_7', 'les_8', 'challenge_auto_mod_1_4', 'treasure_auto_mod_1_2',
    ]);
    const lessonIdxs = items.filter(it => it.kind === 'lesson').map(it => (it as any).lessonIdx);
    expect(lessonIdxs).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
  });

  it('records covered and required ids', () => {
    const items = buildAutoPathNodes(unit(8)).filter(it => it.kind !== 'lesson') as AutoRevisionPathItem[];
    const pack2 = items.find(i => i.id === 'challenge_auto_mod_1_2')!;
    expect(pack2.coveredLessonIds).toEqual(['les_3', 'les_4']);
    expect(pack2.requiredIds).toEqual(['les_3', 'les_4']);
    const chest2 = items.find(i => i.id === 'treasure_auto_mod_1_2')!;
    expect(chest2.coveredLessonIds).toEqual(['les_5', 'les_6', 'les_7', 'les_8']);
    expect(chest2.requiredIds).toEqual(['les_5', 'les_6', 'les_7', 'les_8', 'challenge_auto_mod_1_4']);
  });

  it('only adds nodes after full groups', () => {
    const kinds = buildAutoPathNodes(unit(5)).map(i => i.kind);
    expect(kinds).toEqual(['lesson', 'lesson', 'challenge', 'lesson', 'lesson', 'challenge', 'treasure', 'lesson']);
    expect(buildAutoPathNodes(unit(1)).map(i => i.kind)).toEqual(['lesson']);
    expect(buildAutoPathNodes(unit(0))).toEqual([]);
  });

  it('respects admin-configured challenge/treasure nodes (no double insert)', () => {
    const m = unit(4);
    m.lessons.push({ ...lesson(9, []), id: 'challenge_pack_xyz', isChallenge: true });
    expect(moduleHasConfiguredRevisionNodes(m)).toBe(true);
    const items = buildAutoPathNodes(m);
    expect(items.every(i => i.kind === 'lesson')).toBe(true);
    expect(items).toHaveLength(5);

    const chestFlag = unit(4, 'mod_2');
    chestFlag.lessons.push({ ...lesson(9, []), id: 'some_chest', isChest: true });
    expect(buildAutoPathNodes(chestFlag).every(i => i.kind === 'lesson')).toBe(true);
    expect(moduleHasConfiguredRevisionNodes(unit(4))).toBe(false);
  });
});

describe('getAutoNodeState', () => {
  const items = buildAutoPathNodes(unit(4)).filter(i => i.kind !== 'lesson') as AutoRevisionPathItem[];
  const pack = items[0];
  const chest = items.find(i => i.kind === 'treasure')!;

  it('locks until the covered lessons are done', () => {
    expect(getAutoNodeState(pack, [])).toBe('locked');
    expect(getAutoNodeState(pack, ['les_1'])).toBe('locked');
    expect(getAutoNodeState(pack, ['les_1', 'les_2'])).toBe('unlocked');
    expect(getAutoNodeState(pack, new Set(['les_1', 'les_2', pack.id]))).toBe('done');
  });

  it('chest also needs the pack before it', () => {
    const all4 = ['les_1', 'les_2', 'les_3', 'les_4'];
    expect(getAutoNodeState(chest, all4)).toBe('locked');
    expect(getAutoNodeState(chest, [...all4, 'challenge_auto_mod_1_2'])).toBe('unlocked');
    expect(getAutoNodeState(chest, [...all4, 'challenge_auto_mod_1_2', chest.id])).toBe('done');
  });
});

describe('isPackQuestion', () => {
  it('skips story, content and video screens and broken questions', () => {
    expect(isPackQuestion(content('x'))).toBe(false);
    expect(isPackQuestion({ id: 'v', type: 'story_scene', question: 'Watch' })).toBe(false);
    expect(isPackQuestion({ ...mcq('v', 'Q?'), storyVideo: { url: 'x.mp4' } })).toBe(false);
    expect(isPackQuestion({ id: 'o', type: 'open_response', question: 'Tell me' })).toBe(false);
    expect(isPackQuestion({ ...mcq('e', ''), question: '' })).toBe(false);
    expect(isPackQuestion({ id: 't', type: 'c9_true_false', question: 'Q', options: [] })).toBe(false);
    expect(isPackQuestion(mcq('a', 'Q?'))).toBe(true);
    expect(isPackQuestion(tf('b', 'Q.'))).toBe(true);
    expect(isPackQuestion(matcher('c'))).toBe(true);
  });
});

describe('shuffleQuestionOptions', () => {
  it('keeps a string answer pointing at the same option', () => {
    const q = mcq('s', 'Q?');
    for (let s = 0; s < 10; s++) {
      const out = shuffleQuestionOptions(q, seededRandom('seed' + s));
      expect([...out.options].sort()).toEqual([...q.options].sort());
      expect(out.correctAnswer).toBe('Beta s');
    }
  });

  it('remaps a numeric index answer', () => {
    const q: Challenge = { id: 'n', type: 'mcq', question: 'Q?', options: ['w', 'x', 'y', 'z'], correctAnswer: 2 };
    for (let s = 0; s < 10; s++) {
      const out = shuffleQuestionOptions(q, seededRandom('n' + s));
      expect(out.options[out.correctAnswer]).toBe('y');
    }
    const qs: Challenge = { ...q, correctAnswer: '1' };
    const out = shuffleQuestionOptions(qs, seededRandom('k'));
    expect(out.options[parseInt(out.correctAnswer, 10)]).toBe('x');
  });

  it('does not shuffle positional options or true/false', () => {
    const q: Challenge = { id: 'p', type: 'mcq', question: 'Q?', options: ['a', 'b', 'All of the above'], correctAnswer: 'All of the above' };
    expect(shuffleQuestionOptions(q, seededRandom('z')).options).toEqual(q.options);
    const t = tf('t', 'Q');
    expect(shuffleQuestionOptions(t, seededRandom('z'))).toEqual(t);
  });

  it('does not mutate the source question', () => {
    const q = mcq('m', 'Q?');
    const before = JSON.stringify(q);
    shuffleQuestionOptions(q, seededRandom('m'));
    expect(JSON.stringify(q)).toBe(before);
  });
});

describe('buildPackQuestions', () => {
  const l1 = lesson(1);
  const l2 = lesson(2);

  it('picks the requested count from question screens only, spread across lessons', () => {
    const qs = buildPackQuestions([l1, l2], 5, { seed: 'challenge_auto_mod_1_1' });
    expect(qs).toHaveLength(5);
    expect(qs.every(q => q.type !== 'content_screen')).toBe(true);
    const fromL1 = qs.filter(q => q.id.includes('__l1_')).length;
    const fromL2 = qs.filter(q => q.id.includes('__l2_')).length;
    expect(Math.abs(fromL1 - fromL2)).toBeLessThanOrEqual(1);
  });

  it('is deterministic per seed and differs between seeds', () => {
    const a = buildPackQuestions([l1, l2], 5, { seed: 'node_a' });
    const b = buildPackQuestions([l1, l2], 5, { seed: 'node_a' });
    expect(a).toEqual(b);
    const others = ['node_b', 'node_c', 'node_d'].map(s => JSON.stringify(buildPackQuestions([l1, l2], 5, { seed: s })));
    expect(others.some(o => o !== JSON.stringify(a))).toBe(true);
  });

  it('gives unique ids and never touches the source lessons', () => {
    const before = JSON.stringify([l1, l2]);
    const qs = buildPackQuestions([l1, l2], 6, { seed: 's', idPrefix: 'challenge_auto_m_1' });
    expect(new Set(qs.map(q => q.id)).size).toBe(qs.length);
    expect(qs.every(q => q.id.startsWith('challenge_auto_m_1__'))).toBe(true);
    expect(JSON.stringify([l1, l2])).toBe(before);
  });

  it('returns fewer when not enough questions exist, and none for story-only lessons', () => {
    expect(buildPackQuestions([lesson(1, [mcq('only', 'Q?'), content('c')])], 5, { seed: 's' })).toHaveLength(1);
    expect(buildPackQuestions([lesson(1, [content('c')])], 5, { seed: 's' })).toEqual([]);
    expect(buildPackQuestions([], 5, { seed: 's' })).toEqual([]);
  });

  it('drops duplicate questions across lessons', () => {
    const dupA = lesson(1, [mcq('a', 'Same question?')]);
    const dupB = lesson(2, [mcq('b', 'Same question?')]);
    expect(buildPackQuestions([dupA, dupB], 5, { seed: 's' })).toHaveLength(1);
  });

  it('harder mode prefers harder types over true/false', () => {
    const lessons = [1, 2, 3, 4].map(i => lesson(i));
    const qs = buildPackQuestions(lessons, 4, { seed: 'treasure', harder: true });
    expect(qs).toHaveLength(4);
    expect(qs.some(q => q.type === 'c9_true_false')).toBe(false);
  });
});

describe('buildAutoRevisionLesson / loadAutoRevisionLesson', () => {
  it('builds a playable challenge lesson', () => {
    const m = unit(8);
    const node = findAutoRevisionNode([m], 'challenge_auto_mod_1_1')!.node;
    const les = buildAutoRevisionLesson(node, [lesson(1), lesson(2)]);
    expect(les.id).toBe('challenge_auto_mod_1_1');
    expect(les.isChallenge).toBe(true);
    expect(les.isLight).toBe(false);
    expect(les.challenges).toHaveLength(5);
    expect(les.xpReward).toBeGreaterThan(0);
  });

  it('treasure is the harder round', () => {
    const m = unit(8);
    const node = findAutoRevisionNode([m], 'treasure_auto_mod_1_1')!.node;
    const les = buildAutoRevisionLesson(node, [1, 2, 3, 4].map(i => lesson(i)));
    expect(les.difficulty).toBe('Hard');
    expect(les.challenges).toHaveLength(5);
    expect(les.isChallenge).toBe(true);
  });

  it('fetches light lessons and uses the covered lessons only', async () => {
    const m = unit(4);
    m.lessons = m.lessons.map(l => ({ ...l, challenges: [], isLight: true }));
    const fetcher = vi.fn(async (id: string) => lesson(parseInt(id.split('_')[1], 10)));
    const les = await loadAutoRevisionLesson([m], 'challenge_auto_mod_1_2', fetcher);
    expect(fetcher.mock.calls.map(c => c[0]).sort()).toEqual(['les_3', 'les_4']);
    expect(les!.challenges.every(q => /__l[34]_/.test(q.id))).toBe(true);
  });

  it('returns null for unknown ids or no questions', async () => {
    const m = unit(2);
    expect(await loadAutoRevisionLesson([m], 'les_1', async () => null)).toBeNull();
    expect(await loadAutoRevisionLesson([m], 'challenge_auto_other_1', async () => null)).toBeNull();
    const storyOnly = unit(2);
    storyOnly.lessons = storyOnly.lessons.map(l => ({ ...l, challenges: [content('c')] }));
    expect(await loadAutoRevisionLesson([storyOnly], 'challenge_auto_mod_1_1', async () => null)).toBeNull();
  });

  it('salt gives a fresh set (used for replays)', () => {
    const node = findAutoRevisionNode([unit(8)], 'treasure_auto_mod_1_2')!.node;
    const src = [5, 6, 7, 8].map(i => lesson(i));
    const a = buildAutoRevisionLesson(node, src);
    const variants = ['r1', 'r2', 'r3'].map(s => JSON.stringify(buildAutoRevisionLesson(node, src, { salt: s }).challenges));
    expect(variants.some(v => v !== JSON.stringify(a.challenges))).toBe(true);
  });
});

describe('real World 1 Unit 1 content', () => {
  it('every auto node gets a full set of questions from the real lessons', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const raw = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../../world1-fix/unit1.json'), 'utf8'));
    const m: Module = { id: 'unit_1', title: 'Unit 1', difficulty: 'Easy', sort_order: 1, lessons: raw.lessons };
    const nodes = buildAutoPathNodes(m).filter(i => i.kind !== 'lesson') as AutoRevisionPathItem[];
    expect(nodes.map(n => n.kind)).toEqual(['challenge', 'challenge', 'treasure', 'challenge', 'challenge', 'treasure']);
    for (const node of nodes) {
      const les = await loadAutoRevisionLesson([m], node.id, async () => null);
      expect(les!.challenges).toHaveLength(5);
      expect(les!.challenges.every(isPackQuestion)).toBe(true);
      for (const q of les!.challenges) {
        if (q.type === 'c1_multiple_choice' && typeof q.correctAnswer === 'string' && Array.isArray(q.options) && q.options.length && typeof q.options[0] === 'string') {
          expect(q.options).toContain(q.correctAnswer);
        }
      }
    }
  });
});
