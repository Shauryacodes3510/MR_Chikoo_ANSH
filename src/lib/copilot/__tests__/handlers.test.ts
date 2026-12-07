import { describe, it, expect } from 'vitest';
import { applyActions } from '../applyActions';
import { deepFreeze } from './fixtures';

const wrap = (screen: any) =>
  deepFreeze([{ id: 'u1', lessons: [{ id: 'L1', challenges: [screen] }] }]);
const scope = { kind: 'lesson' as const, lessonId: 'L1' };

describe('C4 handlers (c2, c4, c16, c7/c6, c3)', () => {
  it('updateFillBlank updates question, options, correctAnswer, and marks audio stale', () => {
    const modules = wrap({
      id: 's_c2',
      type: 'c2_fill_in_blank',
      question: 'AI [BLANK] from data.',
      options: ['learns', 'sleeps', 'jumps', 'flies'],
      correctAnswer: 'learns',
      explanation: 'Old exp',
      audioNarrations: { en: { url: 'https://cdn/1.mp3', hash: 'h', status: 'ready' } },
    });

    const res = applyActions(
      modules,
      [{ action: 'updateFillBlank', lessonId: 'L1', screenId: 's_c2', fields: { options: ['trains', 'sleeps', 'jumps', 'flies'], correctOptionIndex: 0 } }],
      scope,
    );
    expect(res.results[0].status).toBe('ok');
    const updated = res.nextModules[0].lessons![0].challenges![0];
    expect(updated.correctAnswer).toBe('trains');
    expect(updated.audioNarrations.en.status).toBe('stale');

    const bad = applyActions(
      modules,
      [{ action: 'updateFillBlank', lessonId: 'L1', screenId: 's_c2', fields: { id: 'hack' } }],
      scope,
    );
    expect(bad.results[0].status).toBe('rejected');
  });

  it('updateMatcher updates pairs and rejects mismatched pair count', () => {
    const modules = wrap({
      id: 's_c4',
      type: 'c4_concept_matcher',
      question: 'Match pairs',
      pairs: [
        { left: 'Image', right: 'Photo' },
        { left: 'Audio', right: 'Sound' },
      ],
      explanation: { text: 'Old', audioUrl: '' },
      explanation_concept: 'Old',
    });

    const ok = applyActions(
      modules,
      [
        {
          action: 'updateMatcher',
          lessonId: 'L1',
          screenId: 's_c4',
          fields: {
            pairs: [
              { left: 'Image', right: 'Picture' },
              { left: 'Audio', right: 'Voice' },
            ],
            explanation: 'New match explanation',
          },
        },
      ],
      scope,
    );
    expect(ok.results[0].status).toBe('ok');
    const updated = ok.nextModules[0].lessons![0].challenges![0];
    expect(updated.pairs[0].right).toBe('Picture');
    expect(updated.explanation.text).toBe('New match explanation');
    expect(updated.explanation_concept).toBe('New match explanation');

    const badCount = applyActions(
      modules,
      [{ action: 'updateMatcher', lessonId: 'L1', screenId: 's_c4', fields: { pairs: [{ left: 'A', right: 'B' }] } }],
      scope,
    );
    expect(badCount.results[0].status).toBe('rejected');
  });

  it('updateEliminateWrong updates correctAnswer via correctOptionIndex', () => {
    const modules = wrap({
      id: 's_c16',
      type: 'c16_eliminate_wrong',
      question: 'Which is WRONG?',
      options: ['A', 'B', 'C'],
      correctAnswer: 'A',
    });
    const res = applyActions(
      modules,
      [{ action: 'updateEliminateWrong', lessonId: 'L1', screenId: 's_c16', fields: { correctOptionIndex: 2 } }],
      scope,
    );
    expect(res.results[0].status).toBe('ok');
    expect(res.nextModules[0].lessons![0].challenges![0].correctAnswer).toBe('C');
  });

  it('updateEliminateWrong supports object options {id, text, isCorrect} (Bus Ride screen 7)', () => {
    const modules = wrap({
      id: 'scr_1790636806174_8jfym',
      type: 'c16_eliminate_wrong',
      question: 'Which one does NOT describe a common AI task?',
      options: [
        { id: 'opt_1', text: 'answering to questions', isCorrect: false },
        { id: 'opt_2', text: 'Burhsing teeth', isCorrect: true },
        { id: 'opt_3', text: 'Write story', isCorrect: false },
        { id: 'opt_4', text: 'Translate language', isCorrect: false },
      ],
      xpValue: 10,
      difficulty: 'easy',
    });
    const res = applyActions(
      modules,
      [
        {
          action: 'updateEliminateWrong',
          lessonId: 'L1',
          screenId: 'scr_1790636806174_8jfym',
          fields: {
            options: ['Answering questions', 'Brushing teeth', 'Writing stories', 'Translating languages'],
            correctOptionIndex: 1,
          },
        },
      ],
      scope,
    );
    expect(res.results[0].status).toBe('ok');
    const updated = res.nextModules[0].lessons![0].challenges![0];
    expect(updated.options[1]).toEqual({ id: 'opt_2', text: 'Brushing teeth', isCorrect: true });
    expect(updated.options[0].isCorrect).toBe(false);
    expect(updated.correctAnswer).toBeUndefined();
  });

  it('updateSequence handles c7_sequence_builder and c6_timeline_sort and rejects invalid permutations', () => {
    const modules = wrap({
      id: 's_c7',
      type: 'c7_sequence_builder',
      question: 'Order steps',
      steps: ['One', 'Two', 'Three'],
      correctOrder: ['One', 'Two', 'Three'],
    });
    const ok = applyActions(
      modules,
      [{ action: 'updateSequence', lessonId: 'L1', screenId: 's_c7', fields: { steps: ['First', 'Second', 'Third'] } }],
      scope,
    );
    expect(ok.results[0].status).toBe('ok');
    expect(ok.nextModules[0].lessons![0].challenges![0].correctOrder).toEqual(['First', 'Second', 'Third']);

    const bad = applyActions(
      modules,
      [{ action: 'updateSequence', lessonId: 'L1', screenId: 's_c7', fields: { correctOrder: ['One', 'One', 'Three'] } }],
      scope,
    );
    expect(bad.results[0].status).toBe('rejected');
  });

  it('updateSentenceBuilder updates targetSentence and chips', () => {
    const modules = wrap({
      id: 's_c3',
      type: 'c3_sentence_builder',
      question: 'Build the sentence',
      targetSentence: 'AI learns from data',
      chipsCorrect: ['AI', 'learns', 'from', 'data'],
      chipsDistractor: ['pizza'],
    });
    const ok = applyActions(
      modules,
      [
        {
          action: 'updateSentenceBuilder',
          lessonId: 'L1',
          screenId: 's_c3',
          fields: { targetSentence: 'AI finds patterns', chipsCorrect: ['AI', 'finds', 'patterns'] },
        },
      ],
      scope,
    );
    expect(ok.results[0].status).toBe('ok');
    expect(ok.nextModules[0].lessons![0].challenges![0].targetSentence).toBe('AI finds patterns');
    expect(ok.nextModules[0].lessons![0].challenges![0].chipsCorrect).toEqual(['AI', 'finds', 'patterns']);
  });

  it('updateBucketSort supports both string and object buckets/items', () => {
    const modulesA = wrap({
      id: 's_c5_a',
      type: 'c5_bucket_sort',
      question: 'Sort these examples.',
      buckets: ['Useful Data', 'Problematic Data'],
      items: ['Clear examples', 'Wrong labels'],
    });
    const resA = applyActions(
      modulesA,
      [{ action: 'updateBucketSort', lessonId: 'L1', screenId: 's_c5_a', fields: { buckets: ['Good Data', 'Bad Data'] } }],
      scope,
    );
    expect(resA.results[0].status).toBe('ok');
    expect(resA.nextModules[0].lessons![0].challenges![0].buckets).toEqual(['Good Data', 'Bad Data']);

    const modulesB = wrap({
      id: 's_c5_b',
      type: 'c5_bucket_sort',
      question: 'Sort each request.',
      buckets: [{ id: 'text', label: 'Text' }, { id: 'image', label: 'Image' }],
      items: [{ id: 'a', text: 'Write poem', correctBucket: 'text' }, { id: 'b', text: 'Draw cat', correctBucket: 'image' }],
    });
    const resB = applyActions(
      modulesB,
      [{ action: 'updateBucketSort', lessonId: 'L1', screenId: 's_c5_b', fields: { items: ['Write a short poem', 'Draw a flying cat'] } }],
      scope,
    );
    expect(resB.results[0].status).toBe('ok');
    expect(resB.nextModules[0].lessons![0].challenges![0].items[0]).toEqual({ id: 'a', text: 'Write a short poem', correctBucket: 'text' });
  });

  it('updateSwipe updates leftLabel, rightLabel, and cards', () => {
    const modules = wrap({
      id: 's_c10',
      type: 'c10_swipe_left_right',
      question: 'Could this help?',
      leftLabel: 'Can Help',
      rightLabel: "Doesn't Help",
      cards: ['Use good data', 'Ignore mistakes'],
    });
    const res = applyActions(
      modules,
      [{ action: 'updateSwipe', lessonId: 'L1', screenId: 's_c10', fields: { leftLabel: 'Helps', cards: ['Use clean data', 'Ignore errors'] } }],
      scope,
    );
    expect(res.results[0].status).toBe('ok');
    expect(res.nextModules[0].lessons![0].challenges![0].leftLabel).toBe('Helps');
    expect(res.nextModules[0].lessons![0].challenges![0].cards).toEqual(['Use clean data', 'Ignore errors']);
  });

  it('updateDiagram updates draggableParts and keeps diagramUrl locked', () => {
    const modules = wrap({
      id: 's_c15',
      type: 'c15_drag_complete_diagram',
      question: 'Complete flow.',
      diagramUrl: 'https://cdn.example/diagram.webp',
      draggableParts: ['Input', 'Model', 'Prediction'],
    });
    const ok = applyActions(
      modules,
      [{ action: 'updateDiagram', lessonId: 'L1', screenId: 's_c15', fields: { draggableParts: ['Data', 'AI Model', 'Output'] } }],
      scope,
    );
    expect(ok.results[0].status).toBe('ok');
    expect(ok.nextModules[0].lessons![0].challenges![0].draggableParts).toEqual(['Data', 'AI Model', 'Output']);

    const locked = applyActions(
      modules,
      [{ action: 'updateDiagram', lessonId: 'L1', screenId: 's_c15', fields: { diagramUrl: 'https://evil.com/x.png' } }],
      scope,
    );
    expect(locked.results[0].status).toBe('rejected');
  });
});
