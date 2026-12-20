import { describe, it, expect } from 'vitest';
import {
  talkReducer, pickFrame, frameUrl, MASCOT_FRAMES, TALK_EMOTIONS, downsample, encodeWav, pcm16ToFloat, muteButtonLabel,
  type TalkState, type TalkEvent,
} from './chikooTalk';

const run = (start: TalkState, evs: TalkEvent[]) => evs.reduce((s, e) => talkReducer(s, e), start);

describe('talkReducer', () => {
  it('voice turn: muted -> listening -> thinking -> speaking -> listening', () => {
    expect(run('muted', [{ type: 'MIC_ON' }, { type: 'TURN_SENT' }, { type: 'FIRST_AUDIO' }, { type: 'AUDIO_DONE', mic: true }])).toBe('listening');
  });
  it('typed turn with mic off goes back to muted, not listening', () => {
    expect(run('muted', [{ type: 'TURN_SENT' }])).toBe('thinking');
    expect(run('muted', [{ type: 'TURN_SENT' }, { type: 'FIRST_AUDIO' }, { type: 'AUDIO_DONE', mic: false }])).toBe('muted');
    expect(run('muted', [{ type: 'TURN_SENT' }, { type: 'ERROR', mic: false }])).toBe('muted');
  });
  it('mic off wins from anywhere', () => {
    for (const s of ['listening', 'thinking', 'speaking'] as TalkState[]) expect(talkReducer(s, { type: 'MIC_OFF' })).toBe('muted');
  });
  it('mic on while Chikoo is talking does not cut him off', () => {
    expect(talkReducer('speaking', { type: 'MIC_ON' })).toBe('speaking');
  });
  it('barge-in goes back to listening', () => {
    expect(talkReducer('speaking', { type: 'INTERRUPT', mic: true })).toBe('listening');
    expect(talkReducer('thinking', { type: 'INTERRUPT', mic: true })).toBe('listening');
  });
  it('ignores late events', () => {
    expect(talkReducer('muted', { type: 'FIRST_AUDIO' })).toBe('muted');
    expect(talkReducer('listening', { type: 'AUDIO_DONE' })).toBe('listening');
    expect(talkReducer('speaking', { type: 'TURN_SENT' })).toBe('speaking');
  });
  it('labels', () => {
    expect(muteButtonLabel(true)).toBe('Mic band karo');
    expect(muteButtonLabel(false)).toBe('Mic chalu karo');
  });
});

describe('pickFrame', () => {
  const base = { emotion: 'neutral' as const, emotionActive: false, mouthOpen: false, tick: 0, reducedMotion: false };
  it('idle when muted, listening pose when the mic is on', () => {
    expect(pickFrame({ ...base, state: 'muted' })).toBe('idle');
    expect(pickFrame({ ...base, state: 'listening' })).toBe('listen');
  });
  it('mouth follows the voice', () => {
    expect(pickFrame({ ...base, state: 'speaking' })).toBe('talk1');
    expect(pickFrame({ ...base, state: 'speaking', mouthOpen: true })).toBe('talk2');
  });
  it('mood face at the start of a reply', () => {
    expect(pickFrame({ ...base, state: 'speaking', emotion: 'sarcastic', emotionActive: true })).toBe('sarcastic');
    expect(pickFrame({ ...base, state: 'speaking', emotion: 'facepalm', emotionActive: true })).toBe('facepalm');
    expect(pickFrame({ ...base, state: 'speaking', emotion: 'swag', emotionActive: false })).toBe('talk1');
  });
  it('every mood has a frame', () => {
    for (const m of TALK_EMOTIONS) if (m !== 'neutral') expect(MASCOT_FRAMES).toContain(m);
  });
  it('thinking alternates hands', () => {
    expect(pickFrame({ ...base, state: 'thinking', tick: 0 })).toBe('think1');
    expect(pickFrame({ ...base, state: 'thinking', tick: 1 })).toBe('think2');
  });
  it('frame urls point at public/mascot webp files', () => {
    expect(frameUrl('talk1')).toBe('/mascot/talk/talk1.webp');
  });
});

describe('audio helpers', () => {
  it('downsample 48k -> 16k keeps length ratio', () => {
    expect(downsample(new Float32Array(4800), 48000, 16000).length).toBe(1600);
  });
  it('encodeWav writes a valid 16-bit header', () => {
    const b = encodeWav(new Float32Array([0, 0.5, -0.5, 1]), 16000);
    const v = new DataView(b);
    expect(String.fromCharCode(v.getUint8(0), v.getUint8(1), v.getUint8(2), v.getUint8(3))).toBe('RIFF');
    expect(v.getUint32(24, true)).toBe(16000);
    expect(v.getUint32(40, true)).toBe(8);
    expect(v.getInt16(44 + 2, true)).toBe(Math.floor(0.5 * 0x7fff));
  });
  it('pcm16ToFloat carries an odd byte into the next chunk', () => {
    const all = new Uint8Array([0x00, 0x40, 0x00, 0xc0]); // 0.5, -0.5
    const a = pcm16ToFloat(all.slice(0, 3), null);
    expect(a.samples.length).toBe(1);
    expect(a.samples[0]).toBeCloseTo(0.5);
    const b = pcm16ToFloat(all.slice(3), a.carry);
    expect(b.samples.length).toBe(1);
    expect(b.samples[0]).toBeCloseTo(-0.5);
    expect(b.carry).toBeNull();
  });
});

import { MOOD_FX, moodBurst, POKE_MOODS } from './chikooTalk';

describe('mood effects', () => {
  it('every mood has an entry, and only neutral is quiet', () => {
    for (const m of TALK_EMOTIONS) {
      expect(MOOD_FX[m]).toBeDefined();
      expect(MOOD_FX[m].emojis.length > 0).toBe(m !== 'neutral');
    }
  });
  it('burst particles fly upward, use the mood glyphs, and neutral has none', () => {
    let seed = 1;
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const ps = moodBurst('hype', 12, rand);
    expect(ps).toHaveLength(12);
    for (const p of ps) {
      expect(MOOD_FX.hype.emojis).toContain(p.glyph);
      expect(p.dy).toBeLessThan(0);
      expect(p.size).toBeGreaterThanOrEqual(22);
    }
    expect(moodBurst('neutral')).toEqual([]);
  });
  it('poke moods all have a pose frame', () => {
    for (const m of POKE_MOODS) expect(MASCOT_FRAMES as readonly string[]).toContain(m);
  });
});

import { nextMouth, blinkGroup, blinkUrl, MOUTH_FRAMES, BLINK_GROUPS } from './chikooTalk';

describe('mouth shapes', () => {
  const base = { state: 'speaking' as const, emotion: 'neutral' as const, emotionActive: false, mouthOpen: false, tick: 0, reducedMotion: false };
  it('louder voice opens the mouth further, quiet closes it', () => {
    expect(nextMouth(0, 0.01)).toBe(0);
    expect(nextMouth(0, 0.05)).toBe(1);
    expect(nextMouth(0, 0.1)).toBe(2);
    expect(nextMouth(0, 0.3)).toBe(3);
    expect(nextMouth(3, 0.0)).toBe(0);
  });
  it('does not flicker just under a boundary it came over', () => {
    expect(nextMouth(2, 0.065)).toBe(2); // boundary 0.07, inside hysteresis
    expect(nextMouth(2, 0.05)).toBe(1);
  });
  it('picks the frame for each level, oo only at level 2', () => {
    expect(pickFrame({ ...base, mouth: 0 })).toBe('talk1');
    expect(pickFrame({ ...base, mouth: 1 })).toBe('talk_mid');
    expect(pickFrame({ ...base, mouth: 2 })).toBe('talk2');
    expect(pickFrame({ ...base, mouth: 2, oo: true })).toBe('talk_oo');
    expect(pickFrame({ ...base, mouth: 3, oo: true })).toBe('talk_wide');
    for (const f of Object.values(MOUTH_FRAMES)) expect(MASCOT_FRAMES).toContain(f);
  });
});

describe('blink', () => {
  it('every talking mouth shares the talk eyes; mood poses do not blink', () => {
    for (const f of ['talk1', 'talk2', 'talk_mid', 'talk_wide', 'talk_oo'] as const) expect(blinkGroup(f)).toBe('talk1');
    expect(blinkGroup('idle')).toBe('idle');
    expect(blinkGroup('listen')).toBe('listen');
    expect(blinkGroup('laugh')).toBeNull();
    expect(blinkUrl('idle', 2)).toBe('/mascot/talk/blink_idle_closed.webp');
    expect(BLINK_GROUPS).toHaveLength(3);
  });
});
