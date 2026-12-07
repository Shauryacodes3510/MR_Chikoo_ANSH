/**
 * AI Copilot Phase C3: Post-Apply auto-translation (Marathi + Hinglish) and audio regeneration.
 * Pure orchestration with injected LlmAdapter and audio generator so it is 100% unit-testable.
 */
import type { ScreenLike } from '../types';
import { getExplanationText, isPlainObject, markAudioStale } from '../shared';
import type { LlmAdapter } from './llm';

export type TargetTranslationLang = 'marathi' | 'hinglish';

export interface FinalizeScreenInput {
  lessonId: string;
  screen: ScreenLike;
}

export interface FinalizeScreenResult {
  lessonId: string;
  screenId: string;
  status: 'ok' | 'failed';
  screen: ScreenLike;
  translations?: {
    marathi: string;
    hinglish: string;
  };
  error?: string;
}

export interface FinalizeAudioGeneratorParams {
  lessonId: string;
  screenId: string;
  screenData: ScreenLike;
  approvedTexts: {
    english: string;
    marathi: string;
    hinglish: string;
  };
}

export type FinalizeAudioGenerator = (
  params: FinalizeAudioGeneratorParams,
) => Promise<{ audioNarrations?: Record<string, any>; error?: string }>;

const TRANSLATE_SYSTEM = `You translate short educational text for school students (ages 8-14) from English into Marathi and Hinglish.
Return ONLY valid JSON, no markdown:
{"marathi":"<natural Marathi translation in Devanagari script>","hinglish":"<natural conversational Hinglish in Latin script>"}
Rules:
- Keep the exact meaning, friendly tone, and simplicity for kids.
- Never output URLs, hashes, HTML, or extra keys.`;

export function getSpokenEnglishText(screen: ScreenLike): string {
  const exp = getExplanationText(screen);
  if (exp && exp.trim()) return exp.trim();
  if (typeof screen.question === 'string' && screen.question.trim()) return screen.question.trim();
  const cs = isPlainObject(screen.contentScreen) ? screen.contentScreen : {};
  if (typeof cs.contentBody === 'string' && cs.contentBody.trim()) return cs.contentBody.trim();
  if (typeof cs.heading === 'string' && cs.heading.trim()) return cs.heading.trim();
  return '';
}

function parseTranslationJson(raw: string): { marathi?: string; hinglish?: string } | null {
  try {
    const cleaned = raw.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
    const parsed = JSON.parse(cleaned);
    if (isPlainObject(parsed)) {
      return {
        marathi: typeof parsed.marathi === 'string' ? parsed.marathi.trim() : undefined,
        hinglish: typeof parsed.hinglish === 'string' ? parsed.hinglish.trim() : undefined,
      };
    }
  } catch {
    // invalid JSON
  }
  return null;
}

export function applyTranslationsToScreen(
  screen: ScreenLike,
  englishText: string,
  translations: { marathi: string; hinglish: string },
): ScreenLike {
  const prevExp = isPlainObject(screen.explanation) ? screen.explanation : {};
  const nextExplanation = {
    ...prevExp,
    text: prevExp.text || englishText,
    autoTranslated: true,
    english: {
      ...(isPlainObject(prevExp.english) ? prevExp.english : {}),
      text: englishText,
    },
    marathi: {
      ...(isPlainObject(prevExp.marathi) ? prevExp.marathi : {}),
      text: translations.marathi,
      autoTranslated: true,
    },
    hinglish: {
      ...(isPlainObject(prevExp.hinglish) ? prevExp.hinglish : {}),
      text: translations.hinglish,
      autoTranslated: true,
    },
  };

  return {
    ...screen,
    explanation: nextExplanation,
    explanation_marathi: translations.marathi,
    explanation_marathi_speech_script: translations.marathi,
    explanation_speech_script: translations.hinglish,
  };
}

export async function finalizeScreens(
  deps: { llm: LlmAdapter; generateAudio: FinalizeAudioGenerator },
  input: { screens: FinalizeScreenInput[]; languages?: TargetTranslationLang[] },
): Promise<{ results: FinalizeScreenResult[] }> {
  const results: FinalizeScreenResult[] = [];

  // Process sequentially (concurrency = 1) to respect TTS/LLM rate limits
  for (const item of input.screens) {
    const { lessonId, screen } = item;
    const englishText = getSpokenEnglishText(screen);
    if (!englishText) {
      results.push({
        lessonId,
        screenId: screen.id,
        status: 'ok',
        screen,
      });
      continue;
    }

    try {
      const raw = await deps.llm.generate({
        system: TRANSLATE_SYSTEM,
        user: `Translate this educational text:\n${englishText}`,
        json: true,
      });
      const parsed = parseTranslationJson(raw);
      if (!parsed?.marathi || !parsed?.hinglish) {
        throw new Error('Translation response was missing Marathi or Hinglish text.');
      }

      const translatedScreen = applyTranslationsToScreen(screen, englishText, {
        marathi: parsed.marathi,
        hinglish: parsed.hinglish,
      });

      const audioRes = await deps.generateAudio({
        lessonId,
        screenId: screen.id,
        screenData: translatedScreen,
        approvedTexts: {
          english: englishText,
          marathi: parsed.marathi,
          hinglish: parsed.hinglish,
        },
      });

      if (audioRes.error || !audioRes.audioNarrations) {
        throw new Error(audioRes.error || 'Audio generation failed.');
      }

      const finalScreen: ScreenLike = {
        ...translatedScreen,
        audioNarrations: audioRes.audioNarrations,
      };

      results.push({
        lessonId,
        screenId: screen.id,
        status: 'ok',
        screen: finalScreen,
        translations: {
          marathi: parsed.marathi,
          hinglish: parsed.hinglish,
        },
      });
    } catch (err: any) {
      // Never roll back English edit; keep audio entries marked stale so Retry / BulkQueue picks them up
      const staleScreen = markAudioStale(screen).screen;
      results.push({
        lessonId,
        screenId: screen.id,
        status: 'failed',
        screen: staleScreen,
        error: err?.message || 'Finalize failed',
      });
    }
  }

  return { results };
}
