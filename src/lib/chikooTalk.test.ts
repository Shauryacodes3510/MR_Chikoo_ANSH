import { describe, it, expect } from 'vitest';
import {
  talkReducer, pickFrame, frameUrl, statusText, muteButtonLabel, hintText, MASCOT_FRAMES,
  type TalkState, type TalkEvent,
} from './chikooTalk';

const run = (start: TalkState, evs: TalkEvent['type'][]) =>
  evs.reduce((s, type) => talkReducer(s, { type } as TalkEvent), start);

describe('talkReducer', () => {
  it('happy path: muted -> listening -> thinking -> speaking -> listening', () => {
    expect(run('muted', ['TOGGLE_MUTE'])).toBe('listening');
    expect(run('muted', ['TOGGLE_MUTE', 'TURN_SENT'])).toBe('thinking');
    expect(run('muted', ['TOGGLE_MUTE', 'TURN_SENT', 'FIRST_AUDIO'])).toBe('speaking');
    expect(run('muted', ['TOGGLE_MUTE', 'TURN_SENT', 'FIRST_AUDIO', 'AUDIO_DONE'])).toBe('listening');
  });
  it('mute wins from every state, unmute returns to listening', () => {
    for (const s of ['listening', 'thinking', 'speaking'] as TalkState[]) {
      expect(talkReducer(s, { type: 'TOGGLE_MUTE' })).toBe('muted');
    }
    expect(talkReducer('muted', { type: 'TOGGLE_MUTE' })).toBe('listening');
  });
  it('barge-in and errors go back to listening', () => {
    expect(talkReducer('speaking', { type: 'INTERRUPT' })).toBe('listening');
    expect(talkReducer('thinking', { type: 'INTERRUPT' })).toBe('listening');
    expect(talkReducer('thinking', { type: 'ERROR' })).toBe('listening');
    expect(talkReducer('speaking', { type: 'ERROR' })).toBe('listening');
  });
  it('ignores events that are invalid for the state (e.g. a late FIRST_AUDIO while muted)', () => {
    expect(talkReducer('muted', { type: 'FIRST_AUDIO' })).toBe('muted');
    expect(talkReducer('muted', { type: 'TURN_SENT' })).toBe('muted');
    expect(talkReducer('listening', { type: 'AUDIO_DONE' })).toBe('listening');
    expect(talkReducer('muted', { type: 'INTERRUPT' })).toBe('muted');
    expect(talkReducer('speaking', { type: 'TURN_SENT' })).toBe('speaking');
  });
});

describe('pickFrame', () => {
  const base = { emotion: 'neutral' as const, emotionActive: false, tick: 0, reducedMotion: false };
  it('still while muted/listening', () => {
    expect(pickFrame({ ...base, state: 'muted' })).toBe('still');
    expect(pickFrame({ ...base, state: 'listening', tick: 3 })).toBe('still');
  });
  it('thinking alternates hand_on_head1/2; reduced motion freezes on 1', () => {
    expect(pickFrame({ ...base, state: 'thinking', tick: 0 })).toBe('hand_on_head1');
    expect(pickFrame({ ...base, state: 'thinking', tick: 1 })).toBe('hand_on_head2');
    expect(pickFrame({ ...base, state: 'thinking', tick: 1, reducedMotion: true })).toBe('hand_on_head1');
  });
  it('speaking flaps talk1/talk2; emotion frame wins only while active', () => {
    expect(pickFrame({ ...base, state: 'speaking', tick: 0 })).toBe('talk1');
    expect(pickFrame({ ...base, state: 'speaking', tick: 1 })).toBe('talk2');
    expect(pickFrame({ ...base, state: 'speaking', tick: 1, emotion: 'wink', emotionActive: true })).toBe('wink');
    expect(pickFrame({ ...base, state: 'speaking', tick: 1, emotion: 'wink', emotionActive: false })).toBe('talk2');
    expect(pickFrame({ ...base, state: 'speaking', emotion: 'neutral', emotionActive: true })).toBe('talk1');
    expect(pickFrame({ ...base, state: 'speaking', tick: 1, reducedMotion: true })).toBe('talk1');
  });
  it('every picked frame is a known mascot file name', () => {
    for (const state of ['muted', 'listening', 'thinking', 'speaking'] as TalkState[])
      for (const emotion of ['neutral', 'sarcastic', 'wink', 'shock'] as const)
        for (const tick of [0, 1])
          for (const emotionActive of [true, false])
            expect(MASCOT_FRAMES).toContain(pickFrame({ state, emotion, tick, emotionActive, reducedMotion: false }));
  });
});

describe('labels', () => {
  it('every state has non-empty text', () => {
    for (const s of ['muted', 'listening', 'thinking', 'speaking'] as TalkState[]) {
      expect(statusText(s).length).toBeGreaterThan(0);
      expect(hintText(s).length).toBeGreaterThan(0);
    }
    expect(muteButtonLabel('muted')).not.toBe(muteButtonLabel('listening'));
    expect(frameUrl('still')).toMatch(/^\/mascot\/still\./);
  });
});
