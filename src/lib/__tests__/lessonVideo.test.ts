import { describe, it, expect } from 'vitest';
import { pickStoryVideo, getStoryVideo, getVideoContinueLabel, normalizeNarrationLanguage, dropScreensCoveredByVideo } from '../lessonVideo';

const video = {
  url: 'https://x.supabase.co/storage/v1/object/public/lesson_videos/les_806168/story_1.mp4',
  posterUrl: 'https://x.supabase.co/storage/v1/object/public/lesson_videos/les_806168/story_1.jpg',
  language: 'hinglish',
  continueText: { en: "Let's help Chikoo", hi: 'चलो चीकू की मदद करें', mr: 'चला, चीकूला मदत करूया' },
};
const screen = {
  id: 'scr_1',
  type: 'content_screen',
  contentScreen: { mediaType: 'image', mediaUrl: 'https://i.postimg.cc/a.jpg' },
  storyVideo: video,
};

describe('pickStoryVideo (video vs image fallback)', () => {
  it('plays the video in every narration language (default)', () => {
    for (const lang of ['hi', 'hinglish', 'en', 'mr', undefined]) {
      expect(pickStoryVideo(screen, { narrationLanguage: lang, isOnline: true })).toEqual(video);
    }
  });

  it('can be limited to Hinglish: English / Marathi then get the image screen', () => {
    const only = { isOnline: true, playForAllLanguages: false };
    expect(pickStoryVideo(screen, { ...only, narrationLanguage: 'hi' })).toEqual(video);
    expect(pickStoryVideo(screen, { ...only, narrationLanguage: 'en' })).toBeNull();
    expect(pickStoryVideo(screen, { ...only, narrationLanguage: 'mr' })).toBeNull();
  });

  it('falls back when offline or after a load error', () => {
    expect(pickStoryVideo(screen, { narrationLanguage: 'hi', isOnline: false })).toBeNull();
    expect(pickStoryVideo(screen, { narrationLanguage: 'hi', isOnline: true, hasFailed: true })).toBeNull();
  });

  it('shows the image screen when there is no (valid) video', () => {
    const { storyVideo, ...plain } = screen;
    expect(pickStoryVideo(plain, { narrationLanguage: 'hi' })).toBeNull();
    expect(getStoryVideo({ storyVideo: { url: '' } })).toBeNull();
    expect(getStoryVideo({ storyVideo: { url: 'javascript:alert(1)' } })).toBeNull();
    expect(getStoryVideo(undefined)).toBeNull();
  });

  it('treats a video with no language as Hinglish', () => {
    const s = { storyVideo: { url: video.url } };
    expect(pickStoryVideo(s, { narrationLanguage: 'hi', playForAllLanguages: false })).not.toBeNull();
    expect(pickStoryVideo(s, { narrationLanguage: 'en', playForAllLanguages: false })).toBeNull();
  });
});

describe('dropScreensCoveredByVideo', () => {
  const whatIsAi = { id: 'scr_3', type: 'content_screen', hideWhenStoryVideo: true };
  const quiz = { id: 'scr_4', type: 'c2_fill_in_blank' };

  it('skips screens the video already covers', () => {
    expect(dropScreensCoveredByVideo([screen, whatIsAi, quiz]).map(c => c.id)).toEqual(['scr_1', 'scr_4']);
  });

  it('keeps them when offline or when the lesson has no video', () => {
    expect(dropScreensCoveredByVideo([screen, whatIsAi, quiz], false)).toHaveLength(3);
    const { storyVideo, ...plain } = screen;
    expect(dropScreensCoveredByVideo([plain, whatIsAi, quiz])).toHaveLength(3);
  });
});

describe('getVideoContinueLabel', () => {
  it('uses the app language, then English', () => {
    expect(getVideoContinueLabel(video, 'en')).toBe("Let's help Chikoo");
    expect(getVideoContinueLabel(video, 'hi')).toBe('चलो चीकू की मदद करें');
    expect(getVideoContinueLabel(video, 'mr')).toBe('चला, चीकूला मदत करूया');
    expect(getVideoContinueLabel(video, 'ta')).toBe("Let's help Chikoo");
  });

  it('defaults to a plain Continue', () => {
    expect(getVideoContinueLabel({ url: video.url }, 'en')).toBe('Continue');
    expect(getVideoContinueLabel({ url: video.url }, 'hi')).toBe('आगे बढ़ें');
    expect(getVideoContinueLabel(null, undefined)).toBe('Continue');
  });
});

describe('normalizeNarrationLanguage', () => {
  it('maps app codes', () => {
    expect(normalizeNarrationLanguage('hi')).toBe('hinglish');
    expect(normalizeNarrationLanguage('marathi')).toBe('mr');
    expect(normalizeNarrationLanguage('english')).toBe('en');
  });
});
