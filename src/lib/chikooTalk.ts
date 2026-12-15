// Chikoo Talk — P4: pure logic for the /chikoo page (state machine, mascot frames, labels, feature flag).
// No React, no DOM => unit-testable. P5 (useChikooTalk) drives talkReducer with real events.

export type TalkState = 'muted' | 'listening' | 'thinking' | 'speaking';
export type TalkEmotion = 'neutral' | 'sarcastic' | 'wink' | 'shock';

export type TalkEvent =
  | { type: 'TOGGLE_MUTE' }
  | { type: 'TURN_SENT' } // student finished speaking, request sent
  | { type: 'FIRST_AUDIO' } // first Chikoo audio starts playing
  | { type: 'AUDIO_DONE' } // last sentence finished
  | { type: 'INTERRUPT' } // barge-in (student spoke while Chikoo talked / was thinking)
  | { type: 'ERROR' };

/** muted -> listening -> thinking -> speaking -> listening. Mute wins from anywhere. Invalid events are ignored. */
export function talkReducer(state: TalkState, ev: TalkEvent): TalkState {
  switch (ev.type) {
    case 'TOGGLE_MUTE':
      return state === 'muted' ? 'listening' : 'muted';
    case 'TURN_SENT':
      return state === 'listening' ? 'thinking' : state;
    case 'FIRST_AUDIO':
      return state === 'thinking' ? 'speaking' : state;
    case 'AUDIO_DONE':
      return state === 'speaking' ? 'listening' : state;
    case 'INTERRUPT':
      return state === 'speaking' || state === 'thinking' ? 'listening' : state;
    case 'ERROR':
      return state === 'thinking' || state === 'speaking' ? 'listening' : state;
    default:
      return state;
  }
}

// ---- mascot frames (files already in public/mascot/) ----
export const MASCOT_FRAMES = [
  'still', 'talk1', 'talk2', 'sarcastic', 'wink', 'shock', 'hand_on_head1', 'hand_on_head2',
] as const;
export type MascotFrame = (typeof MASCOT_FRAMES)[number];

export const MASCOT_BASE = '/mascot/';
export const MASCOT_EXT = 'webp'; // <- VERIFY against the real files in public/mascot/ (png / webp / svg)

export function frameUrl(f: MascotFrame): string {
  return `${MASCOT_BASE}${f}.${MASCOT_EXT}`;
}

export function pickFrame(o: {
  state: TalkState;
  emotion: TalkEmotion;
  /** true for a short moment after a new sentence with an emotion starts */
  emotionActive: boolean;
  /** alternates every N ms while thinking/speaking */
  tick: number;
  reducedMotion: boolean;
}): MascotFrame {
  const odd = o.tick % 2 === 1;
  switch (o.state) {
    case 'thinking':
      return o.reducedMotion ? 'hand_on_head1' : odd ? 'hand_on_head2' : 'hand_on_head1';
    case 'speaking':
      if (o.emotionActive && o.emotion !== 'neutral') return o.emotion;
      return o.reducedMotion ? 'talk1' : odd ? 'talk2' : 'talk1';
    default:
      return 'still';
  }
}

// ---- labels (Hinglish, shown as visible text so state never depends on colour/animation alone) ----
export function statusText(s: TalkState): string {
  switch (s) {
    case 'muted': return 'Mic band hai';
    case 'listening': return 'Chikoo sun raha hai';
    case 'thinking': return 'Chikoo soch raha hai...';
    case 'speaking': return 'Chikoo bol raha hai';
  }
}

export function muteButtonLabel(s: TalkState): string {
  return s === 'muted' ? 'Mic chalu karo' : 'Mic band karo';
}

export function hintText(s: TalkState): string {
  switch (s) {
    case 'muted': return 'Tap karo aur Chikoo se baat karo';
    case 'listening': return 'Bolo, Chikoo sun raha hai';
    case 'thinking': return 'Ek second...';
    case 'speaking': return 'Beech mein bolo toh Chikoo ruk jayega';
  }
}

export const FLAP_MS = { thinking: 600, speaking: 150 } as const;
export const EMOTION_HOLD_MS = 800;

// ---- feature flag: keeps the entry button hidden for real students until P9 ----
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
