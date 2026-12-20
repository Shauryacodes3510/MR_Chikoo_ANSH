// Chikoo Talk v2 — pure logic for /chikoo (state machine, mascot frames, labels, audio helpers).
// No React, no DOM => unit-testable.

export type TalkState = 'muted' | 'listening' | 'thinking' | 'speaking';
/** Must match MOODS in server/chikoo/talk.ts. Every non-neutral mood has its own pose frame. */
export const TALK_EMOTIONS = ['neutral', 'sarcastic', 'facepalm', 'wink', 'shock', 'laugh', 'hype', 'proud', 'swag'] as const;
export type TalkEmotion = (typeof TALK_EMOTIONS)[number];

/** `mic` on the "turn is over" events says where to go back to: listening (mic on) or muted (mic off). */
export type TalkEvent =
  | { type: 'MIC_ON' }
  | { type: 'MIC_OFF' }
  | { type: 'TURN_SENT' } // student finished speaking (or typed), request sent
  | { type: 'FIRST_AUDIO' } // Chikoo's voice starts playing
  | { type: 'AUDIO_DONE'; mic?: boolean } // voice finished
  | { type: 'INTERRUPT'; mic?: boolean } // student spoke / tapped while Chikoo was thinking or talking
  | { type: 'ERROR'; mic?: boolean };

/** muted/listening -> thinking -> speaking -> listening (or muted if the mic is off). Invalid events are ignored. */
export function talkReducer(state: TalkState, ev: TalkEvent): TalkState {
  const back: TalkState = 'mic' in ev && ev.mic === false ? 'muted' : 'listening';
  switch (ev.type) {
    case 'MIC_ON':
      return state === 'muted' ? 'listening' : state;
    case 'MIC_OFF':
      return 'muted';
    case 'TURN_SENT':
      return state === 'listening' || state === 'muted' ? 'thinking' : state;
    case 'FIRST_AUDIO':
      return state === 'thinking' ? 'speaking' : state;
    case 'AUDIO_DONE':
      return state === 'speaking' ? back : state;
    case 'INTERRUPT':
    case 'ERROR':
      return state === 'speaking' || state === 'thinking' ? back : state;
    default:
      return state;
  }
}

// ---- mascot frames (public/mascot/talk/*.webp, canonical Chikoo: hoodie, headphones, backpack) ----
// All frames share one 600x800 canvas with the feet on the same line, so switching never jumps.
// talk2 = talk1 with only the mouth opened, for lip-flap.
export const MASCOT_FRAMES = [
  'idle', 'listen', 'think1', 'think2', 'talk1', 'talk2',
  'sarcastic', 'facepalm', 'wink', 'shock', 'laugh', 'hype', 'proud', 'swag',
] as const;
export type MascotFrame = (typeof MASCOT_FRAMES)[number];

export function frameUrl(f: MascotFrame): string {
  return `/mascot/talk/${f}.webp`;
}

export function pickFrame(o: {
  state: TalkState;
  emotion: TalkEmotion;
  /** true for a short moment when Chikoo starts a reply with a non-neutral mood */
  emotionActive: boolean;
  /** speaking: mouth open (from voice loudness). thinking: alternate frame. */
  mouthOpen: boolean;
  tick: number;
  reducedMotion: boolean;
}): MascotFrame {
  switch (o.state) {
    case 'thinking':
      return o.reducedMotion || o.tick % 2 === 0 ? 'think1' : 'think2';
    case 'speaking':
      if (o.emotionActive && o.emotion !== 'neutral') return o.emotion;
      if (o.reducedMotion) return 'talk1';
      return o.mouthOpen ? 'talk2' : 'talk1';
    case 'listening':
      return 'listen';
    default:
      return 'idle';
  }
}

export const EMOTION_HOLD_MS = 1400;

/** Room background for /chikoo (the old explainer room with the old mascot painted out). */
export const TALK_ROOM_URL = '/mascot/talk/room.webp';

// ---- mood effects: emoji burst from Chikoo's head + a camera move ----
export type CameraFx = 'none' | 'shake' | 'punch' | 'dip';
export interface MoodFx {
  emojis: readonly string[];
  camera: CameraFx;
}
export const MOOD_FX: Record<TalkEmotion, MoodFx> = {
  neutral: { emojis: [], camera: 'none' },
  sarcastic: { emojis: ['🙄', '😏', '💅'], camera: 'none' },
  facepalm: { emojis: ['🤦', '💧', '😩'], camera: 'dip' },
  wink: { emojis: ['😉', '💙', '✨'], camera: 'none' },
  shock: { emojis: ['😱', '❗', '⚡'], camera: 'shake' },
  laugh: { emojis: ['😂', '🤣', 'HA'], camera: 'shake' },
  hype: { emojis: ['🔥', '🚀', '⚡', '🎉'], camera: 'punch' },
  proud: { emojis: ['⭐', '🏆', '✨'], camera: 'punch' },
  swag: { emojis: ['😎', '✨', '💎'], camera: 'none' },
};

export interface BurstParticle {
  glyph: string;
  dx: number; // px, horizontal travel
  dy: number; // px, vertical travel (negative = up)
  rot: number; // deg
  delay: number; // ms
  size: number; // px
}

/** Particles for one mood burst. `rand` is injectable for tests. Empty for neutral. */
export function moodBurst(mood: TalkEmotion, count = 9, rand: () => number = Math.random): BurstParticle[] {
  const { emojis } = MOOD_FX[mood];
  if (!emojis.length) return [];
  return Array.from({ length: count }, (_, i) => {
    const angle = -Math.PI / 2 + (rand() - 0.5) * Math.PI * 0.9; // a fan pointing up (never below horizontal)
    const dist = 90 + rand() * 90;
    return {
      glyph: emojis[i % emojis.length],
      dx: Math.round(Math.cos(angle) * dist),
      dy: Math.round(Math.sin(angle) * dist),
      rot: Math.round((rand() - 0.5) * 70),
      delay: Math.round(rand() * 160),
      size: Math.round(22 + rand() * 16),
    };
  });
}

/** Moods a tap on an idle Chikoo can trigger (a little reaction while nobody is talking). */
export type PokeMood = Exclude<TalkEmotion, 'neutral'>;
export const POKE_MOODS: readonly PokeMood[] = ['wink', 'laugh', 'swag', 'hype', 'sarcastic', 'shock'];

// ---- labels (visible text, so state never depends on colour/animation alone) ----
export function statusText(s: TalkState): string {
  switch (s) {
    case 'muted': return 'Mic band hai';
    case 'listening': return 'Bol, sun raha hoon';
    case 'thinking': return 'Soch raha hoon...';
    case 'speaking': return 'Chikoo bol raha hai';
  }
}

export function muteButtonLabel(micOn: boolean): string {
  return micOn ? 'Mic band karo' : 'Mic chalu karo';
}

export function hintText(s: TalkState): string {
  switch (s) {
    case 'muted': return 'Mic dabao aur Chikoo se kuch bhi puchho';
    case 'listening': return 'Jaise "AI kya hota hai?"';
    case 'thinking': return 'Chikoo pe tap karo toh ruk jayega';
    case 'speaking': return 'Beech mein bolo ya Chikoo pe tap karo, ruk jayega';
  }
}

// ---- feature flag: entry button on Home stays hidden for students until launch ----
export const CHIKOO_TALK_FLAG_KEY = 'chikoo_talk_enabled';
export function isChikooTalkEnabled(): boolean {
  try {
    const env = (import.meta as any)?.env?.VITE_CHIKOO_TALK;
    if (env === '1' || env === 'true') return true;
  } catch { /* not a Vite build */ }
  try {
    return typeof localStorage !== 'undefined' && localStorage.getItem(CHIKOO_TALK_FLAG_KEY) === '1';
  } catch {
    return false;
  }
}

// ---- audio helpers ----
export function rms(samples: Float32Array): number {
  let sum = 0;
  for (let i = 0; i < samples.length; i++) sum += samples[i] * samples[i];
  return Math.sqrt(sum / (samples.length || 1));
}

/** Average-downsample mono Float32 audio (e.g. 48000 -> 16000). */
export function downsample(input: Float32Array, fromRate: number, toRate: number): Float32Array {
  if (toRate >= fromRate) return input;
  const ratio = fromRate / toRate;
  const out = new Float32Array(Math.floor(input.length / ratio));
  for (let i = 0; i < out.length; i++) {
    const start = Math.floor(i * ratio);
    const end = Math.min(input.length, Math.floor((i + 1) * ratio));
    let s = 0;
    for (let j = start; j < end; j++) s += input[j];
    out[i] = s / Math.max(1, end - start);
  }
  return out;
}

/** 16-bit PCM mono WAV. */
export function encodeWav(samples: Float32Array, rate: number): ArrayBuffer {
  const buf = new ArrayBuffer(44 + samples.length * 2);
  const v = new DataView(buf);
  const str = (o: number, s: string) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  str(0, 'RIFF'); v.setUint32(4, 36 + samples.length * 2, true); str(8, 'WAVE');
  str(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  str(36, 'data'); v.setUint32(40, samples.length * 2, true);
  for (let i = 0; i < samples.length; i++) {
    const x = Math.max(-1, Math.min(1, samples[i]));
    v.setInt16(44 + i * 2, x < 0 ? x * 0x8000 : x * 0x7fff, true);
  }
  return buf;
}

/** s16le bytes -> Float32. Returns leftover odd byte (network chunks can split a sample). */
export function pcm16ToFloat(bytes: Uint8Array, carry: Uint8Array | null): { samples: Float32Array; carry: Uint8Array | null } {
  let data = bytes;
  if (carry && carry.length) {
    data = new Uint8Array(carry.length + bytes.length);
    data.set(carry, 0);
    data.set(bytes, carry.length);
  }
  const n = Math.floor(data.length / 2);
  const samples = new Float32Array(n);
  const v = new DataView(data.buffer, data.byteOffset, n * 2);
  for (let i = 0; i < n; i++) samples[i] = v.getInt16(i * 2, true) / 0x8000;
  return { samples, carry: data.length % 2 ? data.slice(n * 2) : null };
}
