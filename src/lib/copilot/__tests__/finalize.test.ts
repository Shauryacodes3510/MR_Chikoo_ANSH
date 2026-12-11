import { describe, it, expect } from 'vitest';
import { finalizeScreens } from '../server/finalize';
import type { LlmAdapter } from '../server/llm';
import { makeMcq } from './fixtures';

describe('finalizeScreens (C3)', () => {
  it('translates to Marathi + Hinglish, passes approvedTexts to audio, and merges audioNarrations without touching id/type', async () => {
    const screen = makeMcq({ id: 'scr_1', question: 'What is AI?', explanation: 'AI learns patterns from data.' });
    const llm: LlmAdapter = {
      async generate() {
        return JSON.stringify({
          marathi: 'AI डेटावरून नमुने शिकते.',
          hinglish: 'AI data se patterns seekhti hai.',
        });
      },
    };
    let capturedApproved: Record<string, string> | null = null;
    const res = await finalizeScreens(
      {
        llm,
        generateAudio: async ({ approvedTexts }) => {
          capturedApproved = approvedTexts;
          return {
            audioNarrations: {
              english: { url: 'https://cdn/en-new.mp3', hash: 'h1', status: 'ready', text: approvedTexts.english },
              en: { url: 'https://cdn/en-new.mp3', hash: 'h1', status: 'ready', text: approvedTexts.english },
              marathi: { url: 'https://cdn/mr-new.mp3', hash: 'h2', status: 'ready', text: approvedTexts.marathi },
              mr: { url: 'https://cdn/mr-new.mp3', hash: 'h2', status: 'ready', text: approvedTexts.marathi },
              hinglish: { url: 'https://cdn/hi-new.mp3', hash: 'h3', status: 'ready', text: approvedTexts.hinglish },
              hi: { url: 'https://cdn/hi-new.mp3', hash: 'h3', status: 'ready', text: approvedTexts.hinglish },
            },
          };
        },
      },
      { screens: [{ lessonId: 'lessonA', screen }] },
    );

    expect(res.results).toHaveLength(1);
    const r = res.results[0];
    expect(r.status).toBe('ok');
    expect(capturedApproved).toEqual({
      english: 'AI learns patterns from data.',
      marathi: 'AI डेटावरून नमुने शिकते.',
      hinglish: 'AI data se patterns seekhti hai.',
    });
    expect(r.screen.id).toBe('scr_1');
    expect(r.screen.type).toBe('c1_multiple_choice');
    expect(r.screen.explanation_marathi).toBe('AI डेटावरून नमुने शिकते.');
    expect(r.screen.explanation_speech_script).toBe('AI data se patterns seekhti hai.');
    expect(r.screen.explanation.autoTranslated).toBe(true);
    expect(r.screen.audioNarrations.en.status).toBe('ready');
    expect(r.screen.audioNarrations.mr.url).toBe('https://cdn/mr-new.mp3');
  });

  it('on failure keeps audio status stale and returns failed status without throwing', async () => {
    const screen = makeMcq({
      id: 'scr_1',
      explanation: 'New text.',
      audioNarrations: {
        en: { url: 'https://cdn/old.mp3', hash: 'old', status: 'ready', text: 'Old text.' },
      },
    });
    const llm: LlmAdapter = {
      async generate() {
        return JSON.stringify({ marathi: 'नवीन मजकूर.', hinglish: 'Naya text.' });
      },
    };
    const res = await finalizeScreens(
      {
        llm,
        generateAudio: async () => ({ error: 'TTS quota exceeded' }),
      },
      { screens: [{ lessonId: 'lessonA', screen }] },
    );

    expect(res.results[0].status).toBe('failed');
    expect(res.results[0].error).toContain('TTS quota exceeded');
    expect(res.results[0].screen.audioNarrations.en.status).toBe('stale');
    expect(res.results[0].screen.audioNarrations.en.url).toBe('https://cdn/old.mp3');
  });
});
