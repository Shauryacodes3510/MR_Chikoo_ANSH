import { describe, expect, it } from 'vitest';
import { correctAnswerFor, liveEditSolution } from './correctAnswer';

const lessons = Object.values(import.meta.glob('./lessons/*.json', { eager: true, import: 'default' })) as any[];
const all = lessons.flatMap(l => l.challenges.map((c: any) => ({ at: `${l.id} ${c.id}`, c })));

/** Question types where the kid can end on a wrong answer. */
const canFail = ({ c }: any) =>
  ['c1_multiple_choice', 'c9_true_false', 'c7_sequence_builder', 'c4_concept_matcher', 'w2_code_fix', 'w2_prompt_fix', 'w2_spot_problems', 'w2_bug_hunt'].includes(c.type)
  || (c.type === 'w2_live_edit' && c.liveEdit.goals?.length)
  || (c.type === 'w2_page_builder' && c.pageBuilder?.mode === 'match')
  || (c.type === 'w2_code_peek' && c.codePeek?.lines?.length)
  || (c.type === 'w2_mockup_match' && !c.mockupMatch?.useMine)
  || (c.type === 'w2_agent_sim' && c.agentSim?.mode === 'safety');

describe('World 2 right answers', () => {
  it('finds the lessons', () => expect(lessons.length).toBe(10));

  it.each(all.filter(canFail).map(x => [x.at, x.c]))('%s shows a right answer', (_at, c) => {
    const a = correctAnswerFor(c);
    expect(a?.lines.length).toBeGreaterThan(0);
    expect(a!.lines.join(' ')).not.toMatch(/undefined|null/);
    if (c.type === 'c7_sequence_builder') expect(a!.lines.length).toBe(c.correctOrder.length);
    if (c.type === 'w2_code_fix') expect(a!.lines[0]).toBe(c.codeFix.correct.trim());
  });

  it.each(all.filter(x => x.c.type === 'w2_live_edit' && x.c.liveEdit.goals).map(x => [x.at, x.c]))('%s solution reaches every goal', (_at, c) => {
    const v = liveEditSolution(c.liveEdit);
    for (const g of c.liveEdit.goals) {
      if (g.edit !== undefined) {
        const n = parseFloat(v[g.edit]);
        if (g.min !== undefined) expect(n).toBeGreaterThanOrEqual(g.min);
        if (g.max !== undefined) expect(n).toBeLessThanOrEqual(g.max);
      } else {
        expect(g.anyOf).toContain(v[c.liveEdit.edits.findIndex((e: any) => e.line === g.line)]);
      }
    }
  });
});
