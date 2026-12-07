import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { toAiScreenView, sanitize, MEDIA_PLACEHOLDER } from '../server/context';
import { ALL_SCREEN_TYPES, screenKind, screenTypeLabel, SCREEN_TYPE_LABELS } from '../screenCatalog';
import { STORY_CHALLENGE_TYPES } from '../../curriculumTypes';

/** Reads the `ChallengeType` union straight from the source so a new type can never be forgotten. */
const typesFromSource = (): string[] => {
  const src = readFileSync(resolve(__dirname, '../../curriculumTypes.ts'), 'utf8');
  const start = src.indexOf('export type ChallengeType');
  const end = src.indexOf('export interface Challenge ', start);
  return Array.from(src.slice(start, end).matchAll(/'([a-z0-9_]+)'/g)).map(m => m[1]);
};

const AUDIO_AND_HASH = /audioNarrations|"hash"|voiceId|ttsModel|audio_url|audioUrl|cdn\.example|https?:\/\//i;

describe('Read-everything layer: every screen type is readable', () => {
  it('the catalog covers every ChallengeType in the source (A to Z)', () => {
    const fromSource = typesFromSource();
    expect(fromSource.length).toBeGreaterThan(80);
    const missing = fromSource.filter(t => !(t in SCREEN_TYPE_LABELS));
    expect(missing).toEqual([]);
  });

  it('every story type is "reading" and every other catalog type is "question"', () => {
    for (const t of ALL_SCREEN_TYPES) {
      expect(screenKind(t)).toBe(STORY_CHALLENGE_TYPES.has(t) ? 'reading' : 'question');
      expect(screenTypeLabel(t).length).toBeGreaterThan(2);
    }
  });

  it('a type that is not in the catalog is still readable ("unknown" + a prettified label)', () => {
    const v: any = toAiScreenView({ id: 'x', type: 'brand_new_thing', question: 'Q?' } as any);
    expect(v.kind).toBe('unknown');
    expect(v.typeLabel).toBe('Brand new thing');
    expect(v.question).toBe('Q?');
    expect(v.editable).toBe(false);
  });

  it('EVERY type gives the AI: id, type, typeLabel, kind, editable, and never audio/hash/urls', () => {
    for (const type of ALL_SCREEN_TYPES) {
      const v: any = toAiScreenView({
        id: `s_${type}`,
        type,
        question: 'What is shown here?',
        explanation: { text: 'Because.', audioUrl: 'https://cdn.example/e.mp3' },
        audioNarrations: { en: { url: 'https://cdn.example/a.mp3', hash: 'abc', text: 'x' } },
        imageUrl: 'https://cdn.example/pic.png',
        mediaUrl: 'data:image/png;base64,AAAA',
      } as any);
      expect(v.id).toBe(`s_${type}`);
      expect(v.type).toBe(type);
      expect(typeof v.typeLabel).toBe('string');
      expect(['reading', 'question']).toContain(v.kind);
      expect(typeof v.editable).toBe('boolean');
      expect(JSON.stringify(v)).not.toMatch(AUDIO_AND_HASH);
    }
  });

  it('story types the admin named (visual story, context story, meme, ...) show their real text', () => {
    const meme: any = toAiScreenView({ id: 'm', type: 'meme_screen', memeScreen: { title: 'When AI guesses', explanation: 'It predicts.' } } as any);
    expect(meme).toMatchObject({ kind: 'reading', typeLabel: 'Meme screen', title: 'When AI guesses', explanation: 'It predicts.' });
    const visual: any = toAiScreenView({ id: 'v', type: 'visual_lesson_screen', visualLessonScreen: { heading: 'Story time', contentBody: 'Once upon a bot' } } as any);
    expect(visual).toMatchObject({ kind: 'reading', heading: 'Story time', contentBody: 'Once upon a bot', editable: true });
    const scene: any = toAiScreenView({ id: 'sc', type: 'story_scene', heading: 'Scene 1', dialogue: [{ speaker: 'Aibo', text: 'Hi!' }] } as any);
    expect(scene.kind).toBe('reading');
    expect(JSON.stringify(scene)).toContain('Hi!');
  });

  it('question types not handled before show question + answers (c5, c10, c14, c18, spot_the_ai)', () => {
    const c5: any = toAiScreenView({ id: 'a', type: 'c5_bucket_sort', question: 'Sort', buckets: ['AI', 'Not AI'], items: [{ text: 'Robot', bucket: 'AI' }] } as any);
    expect(c5.kind).toBe('question');
    expect(c5.buckets).toEqual(['AI', 'Not AI']);
    expect(c5.items[0]).toEqual({ text: 'Robot', bucket: 'AI' });

    const c18: any = toAiScreenView({ id: 'b', type: 'c18_audio_quiz', question: 'Which sound?', audioUrl: 'https://cdn.example/s.mp3', options: ['Dog', 'Cat'], correctAnswer: 'Cat' } as any);
    expect(c18.options).toEqual(['Dog', 'Cat']);
    expect(c18.correctAnswer).toBe('Cat');
    expect(JSON.stringify(c18)).not.toMatch(/cdn\.example/);

    const spot: any = toAiScreenView({ id: 'c', type: 'spot_the_ai', question: 'Spot it', options: [{ text: 'Phone camera', isCorrect: true }, { text: 'Rock', isCorrect: false }] } as any);
    expect(spot.correctOptionTexts).toEqual(['Phone camera']);
  });

  it('question stored inside a nested object is surfaced as `question`', () => {
    const v: any = toAiScreenView({ id: 'p', type: 'prompt_battle', promptBattle: { prompt: 'Which prompt is better?', a: 'x', b: 'y' } } as any);
    expect(v.question).toBe('Which prompt is better?');
    expect(v.promptBattle.a).toBe('x');
  });

  it('read-only types say editable:false, editable types say editable:true', () => {
    expect((toAiScreenView({ id: '1', type: 'c10_swipe_left_right', question: 'q' } as any) as any).editable).toBe(false);
    expect((toAiScreenView({ id: '2', type: 'c1_multiple_choice', question: 'q', options: ['a', 'b'], correctAnswer: 'a' } as any) as any).editable).toBe(true);
  });
});

describe('sanitize: media and long lists', () => {
  it('replaces a pure link / data URI with a placeholder but keeps normal text that contains a link', () => {
    expect(sanitize('https://cdn.example/a.png')).toBe(MEDIA_PLACEHOLDER);
    expect(sanitize('data:image/png;base64,AAAA')).toBe(MEDIA_PLACEHOLDER);
    expect(sanitize('Read more at https://example.com today')).toBe('Read more at https://example.com today');
  });

  it('says how many items were cut instead of dropping them silently', () => {
    const out = sanitize(Array.from({ length: 45 }, (_, i) => `item ${i}`)) as string[];
    expect(out).toHaveLength(41);
    expect(out[40]).toContain('5 more items');
  });

  it('does not mutate the input', () => {
    const input = { imageUrl: 'https://cdn.example/a.png', list: ['a'] };
    const copy = JSON.parse(JSON.stringify(input));
    sanitize(input);
    expect(input).toEqual(copy);
  });
});
