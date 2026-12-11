import { describe, it, expect } from 'vitest';
import { pickStoryVideo, getStoryVideo, getVideoContinueLabel, normalizeNarrationLanguage } from '../lessonVideo';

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
  it('plays the video for Hinglish narration (app setting "hi")', () => {
    expect(pickStoryVideo(screen, { narrationLanguage: 'hi', isOnline: true })).toEqual(video);
    expect(pickStoryVideo(screen, { narrationLanguage: 'hinglish', isOnline: true })).toEqual(video);
  });

  it('falls back to the image screen for English and Marathi narration', () => {
    expect(pickStoryVideo(screen, { narrationLanguage: 'en', isOnline: true })).toBeNull();
    expect(pickStoryVideo(screen, { narrationLanguage: 'mr', isOnline: true })).toBeNull();
    expect(pickStoryVideo(screen, { narrationLanguage: undefined, isOnline: true })).toBeNull();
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
    expect(pickStoryVideo(s, { narrationLanguage: 'hi' })).not.toBeNull();
    expect(pickStoryVideo(s, { narrationLanguage: 'en' })).toBeNull();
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
