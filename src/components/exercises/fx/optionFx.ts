import { useEffect, useState } from 'react';

/** How long the wrong pick shakes on its own before the right answer is revealed. */
export const REVEAL_DELAY_MS = 350;

/**
 * Becomes true `delayMs` after `active` turns true; resets to false as soon as
 * `active` turns false (e.g. the next question / a retry).
 */
export function useDelayedFlag(active: boolean, delayMs: number = REVEAL_DELAY_MS): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!active) {
      setOn(false);
      return;
    }
    const t = window.setTimeout(() => setOn(true), delayMs);
    return () => window.clearTimeout(t);
  }, [active, delayMs]);
  return on;
}

/** Chosen option was right: quick pop + green glow ring. Card must be `relative`. */
export const OPT_CORRECT_FX = 'opt-fx-pop opt-fx-glow';
/** Right answer revealed after a wrong pick: gentle pulse. */
export const OPT_REVEAL_FX = 'opt-fx-reveal';
/** 3D press: sinks 3px and flattens its bottom shadow while held. */
export const OPT_PRESS = 'opt-fx-press';
