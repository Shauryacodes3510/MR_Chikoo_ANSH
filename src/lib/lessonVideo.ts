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
 *
 * Every video screen gets the same layout (HUD, video card with "Watch & Discover",
 * concept bottom sheet, locked Continue) from LessonVideoScreen. Its text comes from the
 * screen's own data (contentScreen / visualLessonScreen heading, subheading, contentBody),
 * see getVideoScreenText(). The optional fields below only override that text:
 *
 *     "title":       "How is Jadoo learning from examples?",   // over the video
 *     "tag":         "STORY → CONCEPT",                        // bottom sheet tag
 *     "sheetTitle":  "Learning from examples",                 // bottom sheet title
 *     "description": "Jadoo looks at many pictures ..."        // bottom sheet text
 *
 * Each can be a plain string or { en, hi, mr }.
 */

export type LocalizedText = Record<string, string> | string;

export interface StoryVideo {
  url: string;
  posterUrl?: string;
  /** Narration language the voice in the video is in. Defaults to Hinglish. */
  language?: string;
  /** Continue button label per app language (en / hi / mr ...). Optional. */
  continueText?: LocalizedText;
  /** Optional overrides for the video screen text (defaults come from the screen data). */
  title?: LocalizedText;
  tag?: LocalizedText;
  sheetTitle?: LocalizedText;
  description?: LocalizedText;
}

/**
 * Play story videos for every narration language (English / Hindi / Marathi).
 * Set to false to show videos only for the languages in STORY_VIDEO_LANGUAGES
 * (other languages then get the old image + audio screen).
 */
export const PLAY_STORY_VIDEO_FOR_ALL_LANGUAGES = true;

/** Used only when PLAY_STORY_VIDEO_FOR_ALL_LANGUAGES is false. */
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

/** True when the video may be shown for the user's narration language. */
export function isVideoLanguageAllowed(
  video: StoryVideo,
  narrationLanguage?: string | null,
  playForAll: boolean = PLAY_STORY_VIDEO_FOR_ALL_LANGUAGES
): boolean {
  if (playForAll) return true;
  const userLang = normalizeNarrationLanguage(narrationLanguage);
  const videoLang = normalizeNarrationLanguage(video.language || 'hinglish');
  return userLang === videoLang && STORY_VIDEO_LANGUAGES.includes(userLang);
}

/**
 * Screens marked `"hideWhenStoryVideo": true` repeat what the lesson's story videos
 * already say, so they are left out of the session when the lesson has a story video
 * (and we're online, i.e. the video will most likely play).
 */
export function dropScreensCoveredByVideo<T>(challenges: T[], isOnline: boolean = true): T[] {
  if (!isOnline) return challenges;
  const hasVideo = challenges.some((c) => getStoryVideo(c) !== null);
  if (!hasVideo) return challenges;
  const kept = challenges.filter((c: any) => !c?.hideWhenStoryVideo);
  return kept.length > 0 ? kept : challenges;
}

export interface VideoDecisionContext {
  narrationLanguage?: string | null;
  /** Override PLAY_STORY_VIDEO_FOR_ALL_LANGUAGES (tests). */
  playForAllLanguages?: boolean;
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
  if (!isVideoLanguageAllowed(video, ctx.narrationLanguage, ctx.playForAllLanguages ?? PLAY_STORY_VIDEO_FOR_ALL_LANGUAGES)) return null;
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

/** Picks the app-language string from a plain string or { en, hi, mr } (falls back to English). */
export function pickLocalizedText(value: unknown, appLanguage?: string | null): string {
  if (typeof value === 'string') return value.trim();
  if (value && typeof value === 'object') {
    const map = value as Record<string, unknown>;
    const lang = (appLanguage || 'en').toLowerCase();
    const hit = map[lang] ?? map.en ?? Object.values(map).find((v) => typeof v === 'string' && v.trim());
    return typeof hit === 'string' ? hit.trim() : '';
  }
  return '';
}

export interface VideoScreenText {
  /** Shown over the top-left of the video, under the "Watch & Discover" pill. */
  title: string;
  /** Small tag on the bottom sheet ("STORY → CONCEPT"). */
  tag: string;
  /** Bottom sheet title. */
  sheetTitle: string;
  /** 1-2 lines of bottom sheet text. */
  description: string;
}

const DEFAULT_TAG = 'STORY → CONCEPT';

/** Keeps the bottom sheet text to roughly two short lines (cuts at a sentence end when it can). */
function shortenDescription(text: string, max = 140): string {
  const clean = text.replace(/\|\|\|/g, ' ').replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const sentenceEnd = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '), cut.lastIndexOf('? '));
  if (sentenceEnd > 50) return cut.slice(0, sentenceEnd + 1);
  return cut.slice(0, cut.lastIndexOf(' ') > 0 ? cut.lastIndexOf(' ') : max).replace(/[,;:\s]+$/, '') + '…';
}

/**
 * Text for the video screen layout. Comes from storyVideo overrides first, then the same
 * screen data the image version of the screen shows, so a new video needs no extra text.
 */
export function getVideoScreenText(challenge: any, video: StoryVideo | null, appLanguage?: string | null): VideoScreenText {
  const ch = challenge || {};
  const cs = ch.contentScreen || ch.visualLessonScreen || {};
  const t = (v: unknown) => pickLocalizedText(v, appLanguage);
  const firstOf = (...vals: unknown[]) => {
    for (const v of vals) {
      const s = t(v);
      if (s) return s;
    }
    return '';
  };

  const heading = firstOf(cs.heading, ch.heading, ch.contentHeading, ch.title);
  const subheading = firstOf(cs.subheading, ch.subheading, ch.contentSubheading);
  const body = firstOf(cs.contentBody, ch.contentBody, ch.content, cs.bottomMessage, ch.bottomMessage);
  const quote = firstOf(cs.quote, ch.quote).replace(/^["“”']+|["“”']+$/g, '');

  const title = firstOf(video?.title, ch.question, heading, subheading) || 'Watch the story';
  const sheetTitle =
    firstOf(video?.sheetTitle) ||
    (subheading && subheading !== title ? subheading : '') ||
    (heading && heading !== title ? heading : '') ||
    heading ||
    'What will we discover?';
  const description = shortenDescription(
    firstOf(video?.description) || body || quote || 'Watch closely: the story hides a big idea.'
  );

  return {
    title,
    tag: firstOf(video?.tag) || DEFAULT_TAG,
    sheetTitle,
    description,
  };
}
