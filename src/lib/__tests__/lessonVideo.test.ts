import { describe, it, expect } from 'vitest';
import { pickStoryVideo, getStoryVideo, getVideoContinueLabel, normalizeNarrationLanguage, dropScreensCoveredByVideo, getVideoScreenText } from '../lessonVideo';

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

describe('getVideoScreenText (video screen layout text)', () => {
  const storyScreen = {
    id: 'scr_2',
    type: 'content_screen',
    question: '',
    contentScreen: {
      heading: 'I Need More Than a Guess',
      subheading: 'Why AI matters',
      contentBody: 'I can look, listen, notice clues, and make a guess. AI helps computers work with information to do tasks like these.',
    },
    storyVideo: { url: video.url },
  };

  it('takes the text from the screen data by default', () => {
    expect(getVideoScreenText(storyScreen, storyScreen.storyVideo, 'en')).toEqual({
      title: 'I Need More Than a Guess',
      tag: 'STORY → CONCEPT',
      sheetTitle: 'Why AI matters',
      description: 'I can look, listen, notice clues, and make a guess. AI helps computers work with information to do tasks like these.',
    });
  });

  it('lets storyVideo override any field, per language', () => {
    const v = { url: video.url, title: { en: 'How is Jadoo learning?', hi: 'जादू कैसे सीखता है?' }, tag: 'NEW IDEA' };
    expect(getVideoScreenText(storyScreen, v, 'hi').title).toBe('जादू कैसे सीखता है?');
    expect(getVideoScreenText(storyScreen, v, 'mr').title).toBe('How is Jadoo learning?');
    expect(getVideoScreenText(storyScreen, v, 'en').tag).toBe('NEW IDEA');
  });

  it('has sensible defaults for a bare screen and keeps the description short', () => {
    const t = getVideoScreenText({ id: 'x' }, { url: video.url }, 'en');
    expect(t.title).toBeTruthy();
    expect(t.sheetTitle).toBeTruthy();
    expect(t.description).toBeTruthy();
    const long = getVideoScreenText({ contentScreen: { heading: 'H', contentBody: 'word '.repeat(80) } }, null, 'en');
    expect(long.description.length).toBeLessThanOrEqual(141);
  });
});
