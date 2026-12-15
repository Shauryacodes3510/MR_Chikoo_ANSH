// Chikoo Talk — P2: minimal Gemini streaming client over REST (no SDK dependency).
// Audio goes in as inlineData; text streams out. Use a PAID-tier key (plan decision #1).
export interface GenChunk {
  text?: string;
  usage?: { inputTokens: number; cachedTokens: number; outputTokens: number };
  blocked?: string; // reason when Gemini's own safety filter stopped the answer
}

export interface GenRequest {
  model: string;
  systemInstruction: string;
  stateText: string;
  audio?: { mimeType: string; data: Buffer };
  text?: string;
  maxOutputTokens: number;
  signal?: AbortSignal;
}

export type GenerateFn = (req: GenRequest) => AsyncIterable<GenChunk>;

export class GeminiError extends Error {
  constructor(public readonly status: number) {
    super(`gemini http ${status}`);
  }
}

const BLOCK_FINISH = new Set(['SAFETY', 'BLOCKLIST', 'PROHIBITED_CONTENT', 'SPII']);
const SAFETY_CATEGORIES = [
  'HARM_CATEGORY_HARASSMENT',
  'HARM_CATEGORY_HATE_SPEECH',
  'HARM_CATEGORY_SEXUALLY_EXPLICIT',
  'HARM_CATEGORY_DANGEROUS_CONTENT',
];

export function parseSseBlock(block: string): GenChunk | null {
  const data = block
    .split('\n')
    .filter((l) => l.startsWith('data:'))
    .map((l) => l.slice(5).trimStart())
    .join('\n');
  if (!data) return null;
  let j: any;
  try {
    j = JSON.parse(data);
  } catch {
    return null;
  }
  const chunk: GenChunk = {};
  const parts: any[] = j?.candidates?.[0]?.content?.parts ?? [];
  const text = parts.filter((p) => typeof p?.text === 'string' && !p.thought).map((p) => p.text).join('');
  if (text) chunk.text = text;
  const u = j?.usageMetadata;
  if (u) {
    chunk.usage = {
      inputTokens: u.promptTokenCount ?? 0,
      cachedTokens: u.cachedContentTokenCount ?? 0,
      outputTokens: (u.candidatesTokenCount ?? 0) + (u.thoughtsTokenCount ?? 0),
    };
  }
  const fr = j?.candidates?.[0]?.finishReason;
  if (j?.promptFeedback?.blockReason) chunk.blocked = String(j.promptFeedback.blockReason);
  else if (fr && BLOCK_FINISH.has(fr)) chunk.blocked = String(fr);
  return chunk.text || chunk.usage || chunk.blocked ? chunk : null;
}

export function makeGeminiGenerate(opts: { apiKey: string; baseUrl?: string; fetchImpl?: typeof fetch }): GenerateFn {
  const base = opts.baseUrl ?? 'https://generativelanguage.googleapis.com/v1beta';
  const doFetch = opts.fetchImpl ?? fetch;
  return async function* generate(req) {
    const body = {
      systemInstruction: { parts: [{ text: req.systemInstruction }] },
      contents: [
        {
          role: 'user',
          parts: [
            { text: req.stateText },
            req.audio
              ? { inlineData: { mimeType: req.audio.mimeType, data: req.audio.data.toString('base64') } }
              : { text: `STUDENT_SAID: ${req.text ?? ''}` },
          ],
        },
      ],
      generationConfig: { maxOutputTokens: req.maxOutputTokens, temperature: 0.8 },
      safetySettings: SAFETY_CATEGORIES.map((category) => ({ category, threshold: 'BLOCK_LOW_AND_ABOVE' })),
    };
    const res = await doFetch(`${base}/models/${encodeURIComponent(req.model)}:streamGenerateContent?alt=sse`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': opts.apiKey },
      body: JSON.stringify(body),
      signal: req.signal,
    });
    if (!res.ok || !res.body) throw new GeminiError(res.status); // body deliberately not read/logged
    const reader = res.body.getReader();
    const dec = new TextDecoder();
    let buf = '';
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true }).replace(/\r\n/g, '\n');
        let i: number;
        while ((i = buf.indexOf('\n\n')) >= 0) {
          const chunk = parseSseBlock(buf.slice(0, i));
          buf = buf.slice(i + 2);
          if (chunk) yield chunk;
        }
      }
      const tail = parseSseBlock(buf);
      if (tail) yield tail;
    } finally {
      reader.cancel().catch(() => {});
    }
  };
}
