/**
 * Light phone vibrations for game feedback.
 * Silently does nothing where the Vibration API is missing (iOS Safari, desktop)
 * or when the user prefers reduced motion.
 */
export type HapticKind = 'tap' | 'correct' | 'wrong' | 'combo' | 'complete';

const PATTERNS: Record<HapticKind, number | number[]> = {
  tap: 8,
  correct: 15,
  wrong: [30, 60, 30],
  combo: [12, 40, 12, 40, 20],
  complete: [20, 50, 20, 50, 40],
};

export function haptic(kind: HapticKind = 'tap'): void {
  try {
    if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    navigator.vibrate(PATTERNS[kind]);
  } catch {
    /* ignore */
  }
}
