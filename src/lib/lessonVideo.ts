/**
 * Story videos on lesson screens.
 *
 * A screen gets a video by carrying a `storyVideo` object next to its normal
 * contentScreen / visualLessonScreen data. The image + audio fields are left as
 * they are, so the old screen is always there as the fallback (and older app
 * builds that don't know about `storyVideo` simply keep showing the image).
 *
 *   "storyVideo": {
 *     "url": "https://.../lesson_videos/les_806168/story_1.mp4",
 *     "posterUrl": "https://.../lesson_videos/les_806168/story_1.jpg",
 *     "language": "hinglish",
 *     "continueText": { "en": "Let's help Chikoo", "hi": "...", "mr": "..." }
 *   }
 */

export interface StoryVideo {
  url: string;
  posterUrl?: string;
  /** Narration language the voice in the video is in. Defaults to Hinglish. */
  language?: string;
  /** Continue button label per app language (en / hi / mr ...). Optional. */
  continueText?: Record<string, string> | string;
}

/**
 * Narration languages the story videos can be shown in.
 * The videos have Hinglish voice + captions burned in, so only Hinglish (the app's
 * "Hindi" narration option) plays them. Add 'en' or 'mr' here once those videos exist.
 */
export const STORY_VIDEO_LANGUAGES: readonly string[] = ['hinglish'];

/** Maps any narration language code the app uses to the short codes above. */
export function normalizeNarrationLanguage(lang?: string | null): 'en' | 'hinglish' | 'mr' {
  const l = (lang || '').toLowerCase().trim();
  if (l === 'mr' || l === 'marathi') return 'mr';
  if (l === 'hi' || l === 'hindi' || l === 'hinglish') return 'hinglish';
  return 'en';
}

/** Reads the story video attached to a screen, if it has a usable one. */
export function getStoryVideo(challenge: any): StoryVideo | null {
  const v = challenge?.storyVideo;
  if (!v || typeof v !== 'object') return null;
  if (typeof v.url !== 'string' || !/^https?:\/\//i.test(v.url.trim())) return null;
  return v as StoryVideo;
}

/** True when the user's narration language matches the language of the video. */
export function isVideoLanguageAllowed(video: StoryVideo, narrationLanguage?: string | null): boolean {
  const userLang = normalizeNarrationLanguage(narrationLanguage);
  const videoLang = normalizeNarrationLanguage(video.language || 'hinglish');
  return userLang === videoLang && STORY_VIDEO_LANGUAGES.includes(userLang);
}

export interface VideoDecisionContext {
  narrationLanguage?: string | null;
  /** navigator.onLine at render time. */
  isOnline?: boolean;
  /** Set once this screen's video failed to load / play in this session. */
  hasFailed?: boolean;
}

/**
 * The one check that decides video vs. the old image + audio screen.
 * Returns the video to play, or null to show the image screen.
 */
export function pickStoryVideo(challenge: any, ctx: VideoDecisionContext): StoryVideo | null {
  const video = getStoryVideo(challenge);
  if (!video) return null;
  if (ctx.hasFailed) return null;
  if (ctx.isOnline === false) return null;
  if (!isVideoLanguageAllowed(video, ctx.narrationLanguage)) return null;
  return video;
}

const DEFAULT_CONTINUE: Record<string, string> = {
  en: 'Continue',
  hi: 'आगे बढ़ें',
  mr: 'पुढे चला',
};

/** Continue button label in the app language (falls back to English, then 'Continue'). */
export function getVideoContinueLabel(video: StoryVideo | null, appLanguage?: string | null): string {
  const lang = (appLanguage || 'en').toLowerCase();
  const ct = video?.continueText;
  if (typeof ct === 'string' && ct.trim()) return ct;
  if (ct && typeof ct === 'object') {
    if (ct[lang]) return ct[lang];
    if (ct.en) return ct.en;
  }
  return DEFAULT_CONTINUE[lang] || DEFAULT_CONTINUE.en;
}
