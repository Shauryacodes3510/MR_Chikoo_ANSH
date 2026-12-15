// Chikoo Talk — P3: POST /api/chikoo/tts core (framework-agnostic).
// sentence + emotion -> WAV bytes. Text-hash cache, in-flight dedupe, primary->fallback model, daily cap on paid calls.
import { createHash } from 'node:crypto';
import type { DailyTurnCounter } from './dailyCap';
import { isBlocked } from './turn';
import { EMOTIONS, type Emotion } from './turnState';
import type { TtsFn } from './ttsClient';
import { pcmToWav, wavDurationMs } from './wav';

export const TTS_MAX_CHARS = 300; // one sentence of <=45 words

// Natural-language style prefix (Gemini TTS supports this). A/B-test: lite models may read it aloud — see scripts.
export const STYLE_PROMPTS: Record<Emotion, string> = {
  neutral: 'Speak in a natural Indian Hindi-English (Hinglish) accent, in a friendly, energetic, playful cartoon narrator tone',
  sarcastic: 'Speak in a natural Indian Hindi-English (Hinglish) accent, in a dry, teasing, sarcastic tone (light-hearted, never mean)',
  wink: 'Speak in a natural Indian Hindi-English (Hinglish) accent, in a cheeky, playful, conspiratorial tone',
  shock: 'Speak in a natural Indian Hindi-English (Hinglish) accent, in a dramatic, surprised, over-the-top tone',
};

export function styledText(text: string, _emotion: Emotion): string {
  // Send ONLY the pure Hinglish spoken text (no style prefix), matching executeTtsWithFallback.
  // Prepending "Say in a..." causes Gemini TTS to read the prefix aloud and switch to an English accent.
  return text;
}

export class AudioCache {
  private m = new Map<string, Buffer>();
  private bytes = 0;
  readonly inflight = new Map<string, Promise<TtsSynthResult>>();
  constructor(private readonly maxBytes = 64 * 1024 * 1024) {}

  get(key: string): Buffer | undefined {
    const v = this.m.get(key);
    if (v) {
      this.m.delete(key); // LRU: move to newest
      this.m.set(key, v);
    }
    return v;
  }
  set(key: string, v: Buffer) {
    if (v.length > this.maxBytes) return;
    const old = this.m.get(key);
    if (old) {
      this.bytes -= old.length;
      this.m.delete(key);
    }
    this.m.set(key, v);
    this.bytes += v.length;
    while (this.bytes > this.maxBytes) {
      const first = this.m.keys().next().value as string;
      this.bytes -= this.m.get(first)!.length;
      this.m.delete(first);
    }
  }
  get size() {
    return this.m.size;
  }
  get totalBytes() {
    return this.bytes;
  }
}

export interface TtsDeps {
  synth: TtsFn;
  cache: AudioCache;
  counter: DailyTurnCounter; // only paid (cache-miss) calls are counted
  dailyCap: number;
  voice: string;
  models: { primary: string; fallback: string };
  log: (entry: Record<string, unknown>) => void;
  now?: () => number;
}

export interface TtsSynthResult {
  wav: Buffer;
  model: string;
  fallbackUsed: boolean;
}

export type TtsResult =
  | { ok: true; wav: Buffer; cached: boolean; model: string | null }
  | { ok: false; status: number; error: string };

export function validateTtsInput(
  textRaw: unknown,
  emotionRaw: unknown,
): { ok: true; value: { text: string; emotion: Emotion } } | { ok: false; error: string } {
  if (typeof textRaw !== 'string') return { ok: false, error: 'text required' };
  const text = textRaw.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!text) return { ok: false, error: 'text required' };
  if (text.length > TTS_MAX_CHARS) return { ok: false, error: 'text too long' };
  if (!/[\p{L}\p{N}]/u.test(text)) return { ok: false, error: 'text has nothing to speak' };
  const emotion = emotionRaw === undefined || emotionRaw === null || emotionRaw === '' ? 'neutral' : emotionRaw;
  if (emotion !== 'neutral' && !(EMOTIONS as readonly string[]).includes(emotion as string)) {
    return { ok: false, error: 'invalid emotion' };
  }
  return { ok: true, value: { text, emotion: emotion as Emotion } };
}

export function cacheKey(model: string, voice: string, emotion: Emotion, text: string): string {
  return createHash('sha256').update(`${model}\n${voice}\n${emotion}\n${text}`).digest('hex');
}

class CapReached extends Error {}
class SynthFailed extends Error {}

export async function runTts(
  input: { userId: string; text: unknown; emotion?: unknown },
  deps: TtsDeps,
): Promise<TtsResult> {
  const now = deps.now ?? Date.now;
  const t0 = now();
  const v = validateTtsInput(input.text, input.emotion);
  if (!v.ok) return { ok: false, status: 400, error: v.error };
  const { text, emotion } = v.value;
  if (isBlocked(text)) return { ok: false, status: 400, error: 'text not allowed' };

  const key = cacheKey(deps.models.primary, deps.voice, emotion, text);
  const uid = createHash('sha256').update(input.userId).digest('hex').slice(0, 10);

  const hit = deps.cache.get(key);
  if (hit) {
    deps.log({ evt: 'chikoo_tts', uid, cached: true, chars: text.length, ms: now() - t0 });
    return { ok: true, wav: hit, cached: true, model: null };
  }

  let p = deps.cache.inflight.get(key);
  let owner = false;
  if (!p) {
    owner = true;
    // Registered synchronously (before any await) so concurrent identical requests share ONE paid call.
    p = (async (): Promise<TtsSynthResult> => {
      const cap = await deps.counter.tryConsume(input.userId, deps.dailyCap);
      if (!cap.ok) throw new CapReached();
      const models = deps.models.fallback && deps.models.fallback !== deps.models.primary
        ? [deps.models.primary, deps.models.fallback]
        : [deps.models.primary];
      let lastStatus: unknown = null;
      for (let i = 0; i < models.length; i++) {
        try {
          const a = await deps.synth({ model: models[i], voice: deps.voice, text: styledText(text, emotion) });
          const wav = a.container === 'wav' ? a.data : pcmToWav(a.data, a.sampleRate);
          deps.cache.set(key, wav);
          return { wav, model: models[i], fallbackUsed: i > 0 };
        } catch (e: any) {
          lastStatus = e?.status ?? 'error';
          deps.log({ evt: 'chikoo_tts_model_failed', model: models[i], status: lastStatus });
        }
      }
      await deps.counter.refund(input.userId); // student got nothing
      throw new SynthFailed(String(lastStatus));
    })().finally(() => deps.cache.inflight.delete(key));
    deps.cache.inflight.set(key, p);
  }

  try {
    const r = await p;
    deps.log({
      evt: 'chikoo_tts', uid, cached: !owner, chars: text.length, model: owner ? r.model : null,
      fallbackUsed: owner ? r.fallbackUsed : null, audioMs: wavDurationMs(r.wav), ms: now() - t0,
    });
    return { ok: true, wav: r.wav, cached: !owner, model: r.model };
  } catch (e) {
    if (e instanceof CapReached) {
      deps.log({ evt: 'chikoo_tts', uid, error: 'daily_cap' });
      return { ok: false, status: 429, error: 'daily limit reached' };
    }
    deps.log({ evt: 'chikoo_tts', uid, error: 'synth_failed', ms: now() - t0 });
    return { ok: false, status: 502, error: 'voice unavailable' };
  }
}
