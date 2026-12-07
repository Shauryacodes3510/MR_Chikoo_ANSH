import { describe, it, expect } from 'vitest';
import { buildSummary, extractScreenChanges, restoreScreenChanges } from '../../../features/admin/curriculum/copilot/changeLog';
import { applyOnLists } from '../applyToLists';
import { makeMcq, makeModules } from './fixtures';

describe('changeLog (C2)', () => {
  const scope = { kind: 'lesson' as const, lessonId: 'lessonA' };

  it('buildSummary formats single-screen and multi-screen edits without AI calls', () => {
    const space = makeModules();
    const res1 = applyOnLists(
      space,
      [],
      [{ action: 'updateMcq', lessonId: 'lessonA', screenId: 'scr_mcq_1', fields: { question: 'New Q?', correctOptionIndex: 0 } }],
      scope,
    );
    const s1 = buildSummary(res1.results);
    expect(s1).toContain('Changed 2 field(s) (question, correctAnswer)');
    expect(s1).toContain('scr_mcq_1');
    expect(s1).toContain('lessonA');

    const res2 = applyOnLists(
      space,
      [],
      [
        { action: 'updateMcq', lessonId: 'lessonA', screenId: 'scr_mcq_1', fields: { question: 'New Q?' } },
        { action: 'updateMcq', lessonId: 'lessonA', screenId: 'scr_tf_1', fields: { question: 'New TF?' } },
      ],
      scope,
    );
    const s2 = buildSummary(res2.results);
    expect(s2).toContain('2 screen(s)');
    expect(s2).toContain('1 lesson(s)');
  });

  it('extractScreenChanges + restoreScreenChanges restores audio fields exactly', () => {
    const space = makeModules();
    const originalAudio = JSON.parse(JSON.stringify(space[0].lessons![0].challenges![0].audioNarrations));
    const applied = applyOnLists(
      space,
      [],
      [{ action: 'updateMcq', lessonId: 'lessonA', screenId: 'scr_mcq_1', fields: { question: 'Updated Q?' } }],
      scope,
    );
    expect(applied.nextSpace[0].lessons![0].challenges![0].audioNarrations.en.status).toBe('stale');

    const entries = extractScreenChanges(applied.results, applied.changes);
    expect(entries).toHaveLength(1);
    expect(entries[0].before.audioNarrations.en.status).toBe('ready');

    const restored = restoreScreenChanges(applied.nextSpace, applied.nextPrac, entries);
    expect(restored.restoredLessonIds).toEqual(['lessonA']);
    expect(restored.conflictLessonIds).toEqual([]);
    expect(restored.nextSpace[0].lessons![0].challenges![0].audioNarrations).toEqual(originalAudio);
    expect(restored.nextSpace[0].lessons![0].challenges![0].question).toBe(space[0].lessons![0].challenges![0].question);
  });

  it('restoreScreenChanges refuses when the lesson screen was edited again after Apply', () => {
    const space = makeModules();
    const applied = applyOnLists(
      space,
      [],
      [{ action: 'updateMcq', lessonId: 'lessonA', screenId: 'scr_mcq_1', fields: { question: 'Updated Q?' } }],
      scope,
    );
    const entries = extractScreenChanges(applied.results, applied.changes);

    // Simulate another edit after Apply
    const editedAgain = JSON.parse(JSON.stringify(applied.nextSpace));
    editedAgain[0].lessons[0].challenges[0] = makeMcq({ id: 'scr_mcq_1', question: 'Edited manually later!' });

    const restored = restoreScreenChanges(editedAgain, [], entries);
    expect(restored.restoredLessonIds).toEqual([]);
    expect(restored.conflictLessonIds).toEqual(['lessonA']);
    expect(restored.nextSpace[0].lessons![0].challenges![0].question).toBe('Edited manually later!');
  });
});
