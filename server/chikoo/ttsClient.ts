// Chikoo Talk — P3: Gemini TTS over REST (non-streaming generateContent with AUDIO modality).
export interface TtsRequest {
  model: string;
  voice: string;
  text: string; // already includes the style prefix
  signal?: AbortSignal;
}
export interface TtsAudio {
  data: Buffer;
  sampleRate: number;
  container: 'pcm' | 'wav';
}
export type TtsFn = (req: TtsRequest) => Promise<TtsAudio>;

export class TtsError extends Error {
  constructor(public readonly status: number, msg = `tts http ${status}`) {
    super(msg);
  }
}

export function parseTtsResponse(j: any): TtsAudio | null {
  const parts: any[] = j?.candidates?.[0]?.content?.parts ?? [];
  const bufs: Buffer[] = [];
  let rate = 24000;
  let container: 'pcm' | 'wav' = 'pcm';
  for (const p of parts) {
    const d = p?.inlineData;
    if (!d?.data || !/^audio\//i.test(d.mimeType || '')) continue;
    bufs.push(Buffer.from(d.data, 'base64'));
    const m = /rate=(\d+)/i.exec(d.mimeType);
    if (m) rate = Number(m[1]);
    if (/wav/i.test(d.mimeType)) container = 'wav';
  }
  if (!bufs.length) return null;
  const data = Buffer.concat(bufs);
  return data.length < 2400 ? null : { data, sampleRate: rate, container }; // < ~50ms = junk
}

export function makeGeminiTts(opts: { apiKey: string; baseUrl?: string; fetchImpl?: typeof fetch; timeoutMs?: number }): TtsFn {
  const base = opts.baseUrl ?? 'https://generativelanguage.googleapis.com/v1beta';
  const doFetch = opts.fetchImpl ?? fetch;
  const timeoutMs = opts.timeoutMs ?? 15_000;
  return async (req) => {
    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), timeoutMs);
    const onAbort = () => ac.abort();
    req.signal?.addEventListener('abort', onAbort, { once: true });
    try {
      const res = await doFetch(`${base}/models/${encodeURIComponent(req.model)}:generateContent`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-goog-api-key': opts.apiKey },
        body: JSON.stringify({
          contents: [{ parts: [{ text: req.text }] }],
          generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: req.voice } } },
          },
        }),
        signal: ac.signal,
      });
      if (!res.ok) throw new TtsError(res.status); // response body deliberately not logged
      const audio = parseTtsResponse(await res.json());
      if (!audio) throw new TtsError(502, 'tts returned no audio');
      return audio;
    } finally {
      clearTimeout(timer);
      req.signal?.removeEventListener('abort', onAbort);
    }
  };
}
