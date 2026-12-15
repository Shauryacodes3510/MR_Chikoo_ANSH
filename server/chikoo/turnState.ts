// Chikoo Talk — P2: validation of client-supplied (UNTRUSTED) data: teaching state + audio.
export const STAGES = ['explain', 'check', 're_explain', 'praise', 'offtopic', 'chat'] as const;
export type Stage = (typeof STAGES)[number];
export const EMOTIONS = ['sarcastic', 'wink', 'shock'] as const;
export type Emotion = (typeof EMOTIONS)[number] | 'neutral';

export interface TurnState {
  stage: Stage | 'start';
  topic: string | null;
  reexplainCount: number;
  usedExamples: string[];
  history: { heard: string; said: string }[]; // last 4 turns max
}

export const START_STATE: TurnState = {
  stage: 'start',
  topic: null,
  reexplainCount: 0,
  usedExamples: [],
  history: [],
};

export const LIMITS = {
  stateRawChars: 6000,
  usedExamples: 20,
  idChars: 64,
  historyTurns: 4,
  heardChars: 300,
  saidChars: 400,
  audioBytes: 600 * 1024, // plan: ~500KB / <=15s; small headroom
  audioMinBytes: 200,
};

export type Validated<T> = { ok: true; value: T } | { ok: false; error: string };

const ID_RE = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;

/** Strip control chars, backticks (so JSON can't break out of our fenced block), newlines; cap length. */
function cleanText(v: unknown, max: number): string {
  if (typeof v !== 'string') return '';
  return v
    .replace(/[\u0000-\u001f\u007f`]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

export function validateState(raw: unknown, maxReexplains: number): Validated<TurnState> {
  if (raw === undefined || raw === null || raw === '') return { ok: true, value: { ...START_STATE } };
  let obj: unknown = raw;
  if (typeof raw === 'string') {
    if (raw.length > LIMITS.stateRawChars) return { ok: false, error: 'state too large' };
    try {
      obj = JSON.parse(raw);
    } catch {
      return { ok: false, error: 'state is not valid JSON' };
    }
  }
  if (typeof obj !== 'object' || obj === null || Array.isArray(obj)) return { ok: false, error: 'state must be an object' };
  const o = obj as Record<string, unknown>;

  const stage = o.stage === undefined ? 'start' : o.stage;
  if (stage !== 'start' && !(STAGES as readonly string[]).includes(stage as string)) {
    return { ok: false, error: 'invalid stage' };
  }

  let topic: string | null = null;
  if (o.topic !== undefined && o.topic !== null) {
    if (typeof o.topic !== 'string' || !/^[a-z0-9][a-z0-9-]{0,63}$/.test(o.topic)) return { ok: false, error: 'invalid topic' };
    topic = o.topic;
  }

  let reexplainCount = 0;
  if (o.reexplainCount !== undefined) {
    if (typeof o.reexplainCount !== 'number' || !Number.isInteger(o.reexplainCount) || o.reexplainCount < 0) {
      return { ok: false, error: 'invalid reexplainCount' };
    }
    reexplainCount = Math.min(o.reexplainCount, maxReexplains + 1);
  }

  const usedExamples: string[] = [];
  if (o.usedExamples !== undefined) {
    if (!Array.isArray(o.usedExamples) || o.usedExamples.length > LIMITS.usedExamples) {
      return { ok: false, error: 'invalid usedExamples' };
    }
    for (const id of o.usedExamples) {
      if (typeof id !== 'string' || id.length > LIMITS.idChars || !ID_RE.test(id)) return { ok: false, error: 'invalid example id' };
      usedExamples.push(id);
    }
  }

  const history: TurnState['history'] = [];
  if (o.history !== undefined) {
    if (!Array.isArray(o.history)) return { ok: false, error: 'invalid history' };
    for (const h of o.history.slice(-LIMITS.historyTurns)) {
      if (typeof h !== 'object' || h === null) return { ok: false, error: 'invalid history item' };
      history.push({
        heard: cleanText((h as any).heard, LIMITS.heardChars),
        said: cleanText((h as any).said, LIMITS.saidChars),
      });
    }
  }

  return { ok: true, value: { stage: stage as TurnState['stage'], topic, reexplainCount, usedExamples, history } };
}

const AUDIO_MIMES = ['audio/webm', 'audio/ogg', 'audio/wav', 'audio/x-wav', 'audio/wave', 'audio/mp4'];

function startsWith(buf: Buffer, ascii: string, offset = 0): boolean {
  return buf.length >= offset + ascii.length && buf.toString('latin1', offset, offset + ascii.length) === ascii;
}

/** Checks mime allow-list, size, and magic bytes (does not decode; duration is bounded via size cap). */
export function validateAudio(buf: Buffer | undefined, mimeRaw: string | undefined): Validated<{ audio: Buffer; mimeType: string }> {
  if (!buf || buf.length === 0) return { ok: false, error: 'audio missing' };
  if (buf.length < LIMITS.audioMinBytes) return { ok: false, error: 'audio too short' };
  if (buf.length > LIMITS.audioBytes) return { ok: false, error: 'audio too large' };
  const mime = (mimeRaw || '').split(';')[0].trim().toLowerCase();
  if (!AUDIO_MIMES.includes(mime)) return { ok: false, error: 'unsupported audio type' };
  const magicOk =
    mime === 'audio/webm' ? buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3
    : mime === 'audio/ogg' ? startsWith(buf, 'OggS')
    : mime === 'audio/mp4' ? startsWith(buf, 'ftyp', 4)
    : startsWith(buf, 'RIFF') && startsWith(buf, 'WAVE', 8);
  if (!magicOk) return { ok: false, error: 'audio content does not match type' };
  return { ok: true, value: { audio: buf, mimeType: mime === 'audio/x-wav' || mime === 'audio/wave' ? 'audio/wav' : mime } };
}
