import { describe, it, expect } from 'vitest';
import { applyLessonOp } from '../handlers/lessonOps';
import { deepFreeze, makeMcq, makeModules } from './fixtures';

describe('lessonOps (C5)', () => {
  it('addLesson creates a new lesson with code-generated id and appends to metadata.learningPath', () => {
    const modules = deepFreeze([
      {
        id: 'unit1',
        title: 'Unit 1',
        metadata: { learningPath: [{ id: 'lessonA', type: 'lesson', lane: 'left', sort_order: 0 }] },
        lessons: [{ id: 'lessonA', title: 'Lesson A', challenges: [makeMcq()] }],
      },
    ]);

    const res = applyLessonOp(
      modules,
      { action: 'addLesson', lessonId: 'new', screenId: 'new', fields: { unitId: 'unit1', title: 'Intro to Vision', difficulty: 'Medium', xpReward: 150 } },
      0,
      { kind: 'unit', unitId: 'unit1' },
    );

    expect(res.result.status).toBe('ok');
    const nextMod = res.nextModules[0];
    expect(nextMod.lessons).toHaveLength(2);
    const created = nextMod.lessons![1];
    expect(created.id).toMatch(/^lesson_/);
    expect(created.title).toBe('Intro to Vision');
    expect(nextMod.metadata.learningPath).toHaveLength(2);
    expect(nextMod.metadata.learningPath[1].id).toBe(created.id);
  });

  it('addScreen builds from template, validates fields, and generates scr_* id', () => {
    const modules = deepFreeze(makeModules());
    const res = applyLessonOp(
      modules,
      {
        action: 'addScreen',
        lessonId: 'lessonA',
        screenId: 'new',
        fields: { type: 'c1_multiple_choice', question: 'What is NLP?', options: ['Language AI', 'Cooking', 'Driving', 'Painting'], correctOptionIndex: 0 },
      },
      0,
      { kind: 'lesson', lessonId: 'lessonA' },
    );
    expect(res.result.status).toBe('ok');
    const challenges = res.nextModules[0].lessons![0].challenges!;
    expect(challenges).toHaveLength(4);
    const added = challenges[3];
    expect(added.id).toMatch(/^scr_/);
    expect(added.question).toBe('What is NLP?');
    expect(added.correctAnswer).toBe('Language AI');

    const csRes = applyLessonOp(
      modules,
      { action: 'addScreen', lessonId: 'lessonA', screenId: 'new', fields: { type: 'content_screen', heading: 'Meet Chikoo', contentBody: 'AI is everywhere.' } },
      1,
      { kind: 'lesson', lessonId: 'lessonA' },
    );
    expect(csRes.result.status).toBe('ok');
    const csAdded = csRes.nextModules[0].lessons![0].challenges![3];
    expect(csAdded.contentScreen.heading).toBe('Meet Chikoo');
    expect(csAdded.visualLessonScreen.heading).toBe('Meet Chikoo');
    expect(csAdded.explanation.text).toBe('AI is everywhere.');
    expect(csAdded.explanation_concept).toBe('AI is everywhere.');
  });

  it('updateLesson updates title and xpReward', () => {
    const modules = deepFreeze(makeModules());
    const res = applyLessonOp(
      modules,
      { action: 'updateLesson', lessonId: 'lessonA', screenId: 'lesson', fields: { title: 'Updated Lesson A', xpReward: 250 } },
      0,
      { kind: 'lesson', lessonId: 'lessonA' },
    );
    expect(res.result.status).toBe('ok');
    expect(res.nextModules[0].lessons![0].title).toBe('Updated Lesson A');
    expect(res.nextModules[0].lessons![0].xpReward).toBe(250);
  });

  it('reorderScreens validates exact permutation and reorders challenges', () => {
    const modules = deepFreeze(makeModules());
    const ids = modules[0].lessons![0].challenges!.map((c: any) => c.id);
    const reversed = [...ids].reverse();
    const ok = applyLessonOp(
      modules,
      { action: 'reorderScreens', lessonId: 'lessonA', screenId: 'lesson', fields: { screenIds: reversed } },
      0,
      { kind: 'lesson', lessonId: 'lessonA' },
    );
    expect(ok.result.status).toBe('ok');
    expect(ok.nextModules[0].lessons![0].challenges!.map((c: any) => c.id)).toEqual(reversed);

    const bad = applyLessonOp(
      modules,
      { action: 'reorderScreens', lessonId: 'lessonA', screenId: 'lesson', fields: { screenIds: ['fake'] } },
      0,
      { kind: 'lesson', lessonId: 'lessonA' },
    );
    expect(bad.result.status).toBe('rejected');
  });

  it('deleteScreen and deleteLesson flag requiresConfirmation = true', () => {
    const modules = deepFreeze(makeModules());
    const delScr = applyLessonOp(
      modules,
      { action: 'deleteScreen', lessonId: 'lessonA', screenId: 'scr_mcq_1', fields: {} },
      0,
      { kind: 'lesson', lessonId: 'lessonA' },
    );
    expect(delScr.result.status).toBe('ok');
    expect(delScr.result.requiresConfirmation).toBe(true);
    expect(delScr.nextModules[0].lessons![0].challenges).toHaveLength(2);

    const delLes = applyLessonOp(
      modules,
      { action: 'deleteLesson', lessonId: 'lessonA', screenId: 'lesson', fields: {} },
      0,
      { kind: 'unit', unitId: 'unitA' },
    );
    expect(delLes.result.status).toBe('ok');
    expect(delLes.result.requiresConfirmation).toBe(true);
    expect(delLes.nextModules[0].lessons).toHaveLength(1);
  });
});
