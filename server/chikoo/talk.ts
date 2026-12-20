// Chikoo Talk v2 — one turn: student audio/text -> brain (Gemini, JSON) -> voice (Gemini TTS, streamed PCM).
import type { Brain } from './brain';

// Must match TALK_EMOTIONS in src/lib/chikooTalk.ts (each one is a pose on the /chikoo page).
export const MOODS = ['neutral', 'sarcastic', 'facepalm', 'wink', 'shock', 'laugh', 'hype', 'proud', 'swag'] as const;
export type Mood = (typeof MOODS)[number];

export interface HistoryItem {
  role: 'student' | 'chikoo';
  text: string;
}

const API = 'https://generativelanguage.googleapis.com/v1beta';

// ---------------------------------------------------------------------------------------------
// Speech sanitizer: whatever the model writes, the voice must only get words Chikoo should SAY.
// The old build only stripped [tags], so "(playfully)" / "*playful tone*" / "Say this playfully:" got spoken.
// ---------------------------------------------------------------------------------------------
const DIRECTION_PREFIX =
  /^\s*(?:(?:please\s+)?(?:say|speak|read|narrate|respond|reply|answer)\b[^:\n]{0,120}:|(?:in\s+an?\s+)?[\w\s,'-]{0,40}\b(?:tone|voice|accent|style)\s*:|(?:chikoo|narrator|voice|speaker|tone|style|mood|emotion)\s*:)\s*/i;

export function cleanForSpeech(raw: string): string {
  let s = String(raw ?? '');
  s = s.replace(/\[[^\]]*\]/g, ' '); // [sarcastic], [laughs]
  s = s.replace(/\([^)]*\)/g, ' '); // (playfully), (laughs)
  s = s.replace(/\*+[^*]*\*+/g, ' '); // *playful tone*, **bold** (bold text is also usually a direction here)
  s = s.replace(/_{1,2}([^_]+)_{1,2}/g, '$1');
  s = s.replace(/[`#>|~]/g, ' ');
  s = s.replace(/[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{FE0F}\u{200D}]/gu, '');
  s = s.replace(/\s+/g, ' ').trim();
  // strip leading directions, possibly several ("Chikoo: Say this playfully: ...")
  for (let i = 0; i < 3; i++) {
    const next = s.replace(DIRECTION_PREFIX, '');
    if (next === s) break;
    s = next.trim();
  }
  s = s.replace(/^["'“”]+|["'“”]+$/g, '').trim();
  return s;
}

export function capWords(s: string, max: number): string {
  const words = s.split(/\s+/).filter(Boolean);
  if (words.length <= max) return s;
  let cut = words.slice(0, max).join(' ');
  const lastStop = Math.max(cut.lastIndexOf('.'), cut.lastIndexOf('?'), cut.lastIndexOf('!'));
  if (lastStop > cut.length * 0.5) cut = cut.slice(0, lastStop + 1);
  return cut;
}

// Last line of defence for a kids' app. The prompt asks for no gaali; this makes sure.
// Sexual and self-harm words: blocked everywhere, also in uncut mode.
const BLOCKED_ALWAYS: RegExp[] = [/\bporn\w*/i, /\bnude\w*/i, /\brape\w*/i, /\bsex\w*/i, /\bkill yourself\b/i];
// Gaali: blocked in the app and on Telegram. Only uncut roast mode (internal Vercel site / CHIKOO_UNCUT=1, never on main) lets these through.
const BLOCKED_GAALI: RegExp[] = [
  /\bf+u+c+k\w*/i, /\bsh+i+t+\b/i, /\bbitch\w*/i,
  /\b(madarchod|behenchod|bhenchod|bhosd\w*|chutiy\w*|chut|lund|randi|gaand|gandu|harami|kutt[ae]\s*kamine)\b/i,
];
export const SAFE_LINE = 'Arey, ye topic chhod. Chal, wapas AI pe aate hain. Tu bata, kya seekhna hai?';
export const isBlocked = (t: string, uncut = false) =>
  BLOCKED_ALWAYS.some((re) => re.test(t)) || (!uncut && BLOCKED_GAALI.some((re) => re.test(t)));

export function parseHistory(raw: unknown, maxTurns: number): HistoryItem[] {
  let v: unknown = raw;
  if (typeof raw === 'string') {
    try {
      v = JSON.parse(raw);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(v)) return [];
  const out: HistoryItem[] = [];
  for (const it of v) {
    if (!it || typeof it !== 'object') continue;
    const role = (it as any).role;
    const text = (it as any).text;
    if ((role !== 'student' && role !== 'chikoo') || typeof text !== 'string') continue;
    const t = text.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 400);
    if (t) out.push({ role, text: t });
  }
  return out.slice(-maxTurns * 2);
}

// ---------------------------------------------------------------------------------------------
// Brain call
// ---------------------------------------------------------------------------------------------
// Roasting must not trip the harassment filter; sexual content stays strictly blocked.
export const SAFETY_SETTINGS = [
  { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_ONLY_HIGH' },
  { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
  { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_LOW_AND_ABOVE' },
  { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
];

export interface BrainAnswer {
  heard: string;
  reply: string; // already cleaned for speech
  mood: Mood;
  usage: { input: number; cached: number; output: number };
}

export class UpstreamError extends Error {
  constructor(public readonly status: number, what: string) {
    super(`${what} http ${status}`);
  }
}

/** Gemini calls never wait longer than this; a hung call must not eat the whole serverless time limit. */
export const BRAIN_TIMEOUT_MS = 20_000;
export const VOICE_FIRST_AUDIO_TIMEOUT_MS = 15_000;
export const VOICE_STALL_TIMEOUT_MS = 10_000;

export class TimeoutError extends Error {
  readonly status = 504;
  constructor(what: string) {
    super(`${what} timed out`);
  }
}

/** A signal that aborts when `parent` aborts or after `ms`. */
export function withTimeout(parent: AbortSignal | undefined, ms: number): AbortSignal {
  const t = AbortSignal.timeout(ms);
  return parent ? AbortSignal.any([parent, t]) : t;
}

export async function askBrain(opts: {
  apiKey: string;
  brain: Brain;
  history: HistoryItem[];
  audio?: { mimeType: string; data: Buffer };
  text?: string;
  signal: AbortSignal;
  fetchImpl?: typeof fetch;
  /** Local content mode only: gaali allowed. */
  uncut?: boolean;
}): Promise<BrainAnswer> {
  const { brain } = opts;
  const contents = opts.history.map((h) => ({
    role: h.role === 'student' ? 'user' : 'model',
    parts: [{ text: h.role === 'student' ? `STUDENT: ${h.text}` : h.text }],
  }));
  contents.push({
    role: 'user',
    parts: [
      opts.audio
        ? ({ inlineData: { mimeType: opts.audio.mimeType, data: opts.audio.data.toString('base64') } } as any)
        : { text: `STUDENT (typed): ${opts.text ?? ''}` },
    ],
  });
  const body = {
    systemInstruction: { parts: [{ text: brain.systemPrompt }] },
    contents,
    generationConfig: {
      temperature: opts.uncut ? 1.15 : 0.9, // uncut content mode: more variety, fewer repeated jokes
      maxOutputTokens: 800,
      thinkingConfig: { thinkingLevel: 'minimal' }, // voice replies are short; no time for thinking
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          heard: { type: 'STRING' },
          reply: { type: 'STRING' },
          mood: { type: 'STRING', enum: [...MOODS] },
        },
        required: ['heard', 'reply', 'mood'],
        propertyOrdering: ['heard', 'reply', 'mood'],
      },
    },
    safetySettings: opts.uncut
      ? SAFETY_SETTINGS.map((s) => (s.category === 'HARM_CATEGORY_HARASSMENT' ? { ...s, threshold: 'BLOCK_NONE' } : s))
      : SAFETY_SETTINGS,
  };
  const res = await (opts.fetchImpl ?? fetch)(`${API}/models/${encodeURIComponent(brain.config.models.brain)}:generateContent`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': opts.apiKey },
    body: JSON.stringify(body),
    signal: withTimeout(opts.signal, BRAIN_TIMEOUT_MS),
  });
  if (!res.ok) throw new UpstreamError(res.status, 'brain');
  const j: any = await res.json();
  const u = j?.usageMetadata ?? {};
  const usage = { input: u.promptTokenCount ?? 0, cached: u.cachedContentTokenCount ?? 0, output: u.candidatesTokenCount ?? 0 };
  const raw = (j?.candidates?.[0]?.content?.parts ?? [])
    .filter((p: any) => typeof p?.text === 'string' && !p.thought)
    .map((p: any) => p.text)
    .join('');
  return { ...parseBrainJson(raw, brain.config.limits.maxReplyWords, opts.uncut), usage };
}

export function parseBrainJson(raw: string, maxWords: number, uncut = false): Omit<BrainAnswer, 'usage'> {
  let obj: any = null;
  try {
    obj = JSON.parse(raw);
  } catch {
    const m = /\{[\s\S]*\}/.exec(raw);
    if (m) {
      try {
        obj = JSON.parse(m[0]);
      } catch {
        obj = null;
      }
    }
  }
  const heard = typeof obj?.heard === 'string' ? obj.heard.trim().slice(0, 300) : '';
  let reply = capWords(cleanForSpeech(typeof obj?.reply === 'string' ? obj.reply : obj ? '' : raw), maxWords);
  if (!/[\p{L}\p{N}]/u.test(reply)) reply = 'Arey, kuch samajh nahi aaya. Ek baar phir se bol na, thoda clearly.';
  if (isBlocked(reply, uncut)) reply = SAFE_LINE;
  const mood: Mood = (MOODS as readonly string[]).includes(obj?.mood) ? obj.mood : 'neutral';
  return { heard, reply, mood };
}

// ---------------------------------------------------------------------------------------------
// Voice: streamed Gemini TTS. One call for the whole reply = same prosody/accent as the admin
// panel explanations (which also send the whole script at once). Swap this function for another
// provider (e.g. a cloned voice) without touching the rest.
// ---------------------------------------------------------------------------------------------
export interface VoiceChunk {
  pcm: Buffer; // s16le mono
  rate: number;
}

export async function* streamVoice(opts: {
  apiKey: string;
  model: string;
  voiceName: string;
  text: string;
  signal: AbortSignal;
  fetchImpl?: typeof fetch;
}): AsyncGenerator<VoiceChunk> {
  // Own controller: aborts on the caller's signal, or when audio doesn't come / stops coming.
  const ac = new AbortController();
  const onParent = () => ac.abort(opts.signal.reason);
  if (opts.signal.aborted) ac.abort(opts.signal.reason);
  else opts.signal.addEventListener('abort', onParent, { once: true });
  let timedOut = false;
  let timer: ReturnType<typeof setTimeout> | null = null;
  const arm = (ms: number) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      timedOut = true;
      ac.abort();
    }, ms);
  };
  arm(VOICE_FIRST_AUDIO_TIMEOUT_MS);
  try {
  const res = await (opts.fetchImpl ?? fetch)(`${API}/models/${encodeURIComponent(opts.model)}:streamGenerateContent?alt=sse`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': opts.apiKey },
    body: JSON.stringify({
      contents: [{ parts: [{ text: opts.text }] }],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: opts.voiceName } } },
      },
    }),
    signal: ac.signal,
  });
  if (!res.ok || !res.body) throw new UpstreamError(res.status, 'voice');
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
        const block = buf.slice(0, i);
        buf = buf.slice(i + 2);
        for (const c of audioFromSse(block)) {
          arm(VOICE_STALL_TIMEOUT_MS);
          yield c;
        }
      }
    }
    if (buf.trim()) yield* audioFromSse(buf);
  } finally {
    reader.cancel().catch(() => {});
  }
  } catch (e) {
    if (timedOut && !opts.signal.aborted) throw new TimeoutError('voice');
    throw e;
  } finally {
    if (timer) clearTimeout(timer);
    opts.signal.removeEventListener('abort', onParent);
  }
}

export function* audioFromSse(block: string): Generator<VoiceChunk> {
  const data = block
    .split('\n')
    .filter((l) => l.startsWith('data:'))
    .map((l) => l.slice(5).trimStart())
    .join('\n');
  if (!data) return;
  let j: any;
  try {
    j = JSON.parse(data);
  } catch {
    return;
  }
  for (const p of j?.candidates?.[0]?.content?.parts ?? []) {
    const d = p?.inlineData;
    if (!d?.data || !/^audio\//i.test(d.mimeType || '')) continue;
    const rate = Number((/rate=(\d+)/i.exec(d.mimeType) || [])[1] || 24000);
    const pcm = Buffer.from(d.data, 'base64');
    if (pcm.length) yield { pcm, rate };
  }
}

/** How Chikoo says a line, per mood (same "Say this <how>" idea as the lesson-video voice lines). */
export const MOOD_HOW: Record<Mood, string> = {
  neutral: 'clearly, explaining with energy',
  sarcastic: 'sarcastic and teasing',
  facepalm: 'fed up and dramatic, like he cannot believe it',
  wink: 'cheeky and playful',
  shock: 'shocked and very dramatic',
  laugh: 'laughing, very amused',
  hype: 'super excited, celebrating loudly',
  proud: 'proud and warm',
  swag: 'cool, confident and show-off',
};

/** Text sent to the voice model. With a voiceStyle (3.1-flash-tts-preview only) it uses the exact format of
 *  reels/scripts/chikoo_voice.py, so the talk page sounds like Chikoo in the lesson videos:
 *  "Say this <how>, <voiceStyle>, in Hinglish: <line>". */
export function voicePrompt(text: string, model: string, voiceStyle: string, mood: Mood = 'neutral'): string {
  if (!voiceStyle || !/3\.1-flash-tts-preview/.test(model)) return text;
  return `Say this ${MOOD_HOW[mood] ?? MOOD_HOW.neutral}, ${voiceStyle}, in Hinglish: ${text}`;
}

/** Primary voice model, then fallback — but only if nothing was played yet. */
export async function* streamVoiceWithFallback(opts: {
  apiKey: string;
  brain: Brain;
  text: string;
  mood?: Mood;
  signal: AbortSignal;
  log: (e: Record<string, unknown>) => void;
  fetchImpl?: typeof fetch;
}): AsyncGenerator<VoiceChunk & { model: string }> {
  const { config } = opts.brain;
  const models = [config.models.voice, config.models.voiceFallback].filter((m, i, a) => m && a.indexOf(m) === i);
  let lastErr: unknown = null;
  for (const model of models) {
    const text = voicePrompt(opts.text, model, config.voiceStyle, opts.mood);
    let sent = false;
    try {
      for await (const c of streamVoice({ apiKey: opts.apiKey, model, voiceName: config.voiceName, text, signal: opts.signal, fetchImpl: opts.fetchImpl })) {
        sent = true;
        yield { ...c, model };
      }
      if (sent) return;
      lastErr = new Error('voice returned no audio');
    } catch (e) {
      if (sent || opts.signal.aborted) throw e;
      lastErr = e;
    }
    opts.log({ evt: 'chikoo_voice_model_failed', model, status: (lastErr as any)?.status ?? String(lastErr) });
  }
  throw lastErr ?? new Error('voice failed');
}

/** Rough WAV duration so a client can't send a 2-minute "utterance". */
export function wavSeconds(buf: Buffer): number | null {
  if (buf.length < 44 || buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WAVE') return null;
  const byteRate = buf.readUInt32LE(28);
  return byteRate > 0 ? (buf.length - 44) / byteRate : null;
}
