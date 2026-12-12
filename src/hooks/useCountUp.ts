import { useEffect, useRef, useState } from 'react';

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Smoothly animates a numeric value from 0 (or its previous value) to `target`
 * using `requestAnimationFrame` with cubic ease-out, respecting reduced motion.
 */
export function useCountUp(
  target: number,
  durationMs = 650,
  options?: { animateOnMount?: boolean }
): number {
  const animateOnMount = options?.animateOnMount !== false;
  const safeTarget = Number.isFinite(target) ? target : 0;
  const safeDuration = Number.isFinite(durationMs) && durationMs > 0 ? durationMs : 0;

  const [displayValue, setDisplayValue] = useState<number>(() =>
    prefersReducedMotion() || safeDuration === 0 || !animateOnMount ? safeTarget : 0
  );
  const currentValueRef = useRef<number>(displayValue);

  useEffect(() => {
    if (prefersReducedMotion() || safeDuration === 0) {
      currentValueRef.current = safeTarget;
      setDisplayValue(safeTarget);
      return;
    }

    const from = Number.isFinite(currentValueRef.current) ? currentValueRef.current : 0;
    if (from === safeTarget) {
      setDisplayValue(safeTarget);
      return;
    }

    let rafId = 0;
    let startTime: number | null = null;

    const tick = (now: number) => {
      if (startTime === null) {
        startTime = now;
      }

      const elapsed = now - startTime;
      const t = Math.min(1, Math.max(0, elapsed / safeDuration));
      const eased = 1 - Math.pow(1 - t, 3);
      const interpolated = from + (safeTarget - from) * eased;
      const nextValue =
        t >= 1
          ? safeTarget
          : Number.isInteger(safeTarget) && Number.isInteger(from)
            ? Math.round(interpolated)
            : interpolated;

      currentValueRef.current = nextValue;
      setDisplayValue(nextValue);

      if (t < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [safeTarget, safeDuration]);

  return displayValue;
}
