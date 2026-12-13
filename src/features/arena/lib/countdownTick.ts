// Tick-tock countdown sound for arena questions, synthesised with WebAudio (no asset loading).
//
// - One tick per second while the timer runs, alternating "tick" / "tock" pitches.
// - In the last URGENT_SECONDS the ticks go higher, louder and double up (two per second).
// - Silent when the app's sound is off (soundManager.isEnabled()) or the tab is hidden.
// - Stops the moment `active` turns false (answer / timeout / reveal) or the component unmounts.

import { useEffect, useRef } from 'react';
import { soundManager } from '../../../lib/sounds';

export const URGENT_SECONDS = 5;

let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  try {
    if (!ctx) {
      const Ctor = window.AudioContext || (window as any).webkitAudioContext;
      if (!Ctor) return null;
      ctx = new Ctor();
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  } catch {
    return null;
  }
}

function canPlay() {
  if (typeof document !== 'undefined' && document.hidden) return false;
  return soundManager.isEnabled();
}

/** Plays a single short clock click. `urgent` = higher, brighter, slightly louder. */
export function playTick(opts: { urgent?: boolean; tock?: boolean } = {}) {
  if (!canPlay()) return;
  const ac = getCtx();
  if (!ac) return;
  try {
    const now = ac.currentTime;
    const base = opts.urgent ? (opts.tock ? 1500 : 1750) : opts.tock ? 820 : 1050;
    const peak = opts.urgent ? 0.11 : 0.07;
    const len = opts.urgent ? 0.05 : 0.04;

    const osc = ac.createOscillator();
    const body = ac.createOscillator();
    const gain = ac.createGain();
    const filter = ac.createBiquadFilter();

    osc.type = 'square';
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 0.55, now + len);

    body.type = 'sine';
    body.frequency.setValueAtTime(base / 2, now);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(base, now);
    filter.Q.setValueAtTime(4, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + len);

    osc.connect(filter);
    body.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);

    osc.start(now);
    body.start(now);
    osc.stop(now + len + 0.01);
    body.stop(now + len + 0.01);
  } catch {
    /* audio is best-effort */
  }
}

/**
 * Ticks once each time `secondsLeft` changes while `active`. In the last URGENT_SECONDS it also
 * plays an off-beat tick half a second later, so the clock audibly speeds up.
 */
export function useCountdownTick(secondsLeft: number, active: boolean) {
  const offbeatRef = useRef<number | null>(null);
  const flipRef = useRef(false);

  useEffect(() => {
    const clearOffbeat = () => {
      if (offbeatRef.current !== null) {
        window.clearTimeout(offbeatRef.current);
        offbeatRef.current = null;
      }
    };
    clearOffbeat();
    if (!active || secondsLeft <= 0) return clearOffbeat;

    const urgent = secondsLeft <= URGENT_SECONDS;
    flipRef.current = !flipRef.current;
    playTick({ urgent, tock: !flipRef.current });
    if (urgent) {
      offbeatRef.current = window.setTimeout(() => {
        offbeatRef.current = null;
        playTick({ urgent: true, tock: true });
      }, 500);
    }
    return clearOffbeat;
  }, [secondsLeft, active]);
}
