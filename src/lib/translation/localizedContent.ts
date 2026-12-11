import type { NarrationLanguage } from './languages';

/**
 * Map any language id used around the app ('en' | 'english' | 'hi' | 'hindi' | 'hinglish' | 'mr' | 'marathi')
 * to a narration language code ('en' | 'hi' | 'mr').
 */
export function toNarrationLanguage(raw?: string | null): NarrationLanguage {
  const l = (raw || '').toLowerCase().trim();
  if (l === 'mr' || l === 'marathi') return 'mr';
  if (l === 'hi' || l === 'hindi' || l === 'hinglish') return 'hi';
  return 'en';
}

/** Narration language code -> the id used in explanation dropdowns / stored explanation keys. */
export function toExplanationLanguageId(lang: NarrationLanguage): 'english' | 'hinglish' | 'marathi' {
  return lang === 'mr' ? 'marathi' : lang === 'hi' ? 'hinglish' : 'english';
}

const nonEmpty = (v: unknown): string => (typeof v === 'string' && v.trim() ? v : '');

/**
 * Text of a challenge's explanation in the given app language, using stored per-language versions
 * (explanation.marathi / explanation_marathi, explanation.hinglish) and falling back to English.
 * Returns '' when the challenge has no explanation.
 */
export function pickLocalizedExplanationText(challenge: any, language?: string | null): string {
  if (!challenge) return '';
  const exp = challenge.explanation;
  const english = typeof exp === 'string' ? nonEmpty(exp) : nonEmpty(exp?.text) || nonEmpty(exp?.english?.text);
  const lang = toNarrationLanguage(language);
  if (lang === 'mr') {
    return nonEmpty(typeof exp === 'object' ? exp?.marathi?.text : '') || nonEmpty(challenge.explanation_marathi) || english;
  }
  if (lang === 'hi') {
    return nonEmpty(typeof exp === 'object' ? exp?.hinglish?.text : '') || english;
  }
  return english;
}
