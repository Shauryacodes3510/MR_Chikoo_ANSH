/**
 * Device Performance Manager
 * Detects low-end mobile/desktop hardware and optimizes render loops,
 * Framer Motion frame rates, CSS effects, and particle density.
 */

import { isPerfLite } from './perfMode';

/**
 * Same decision as html.perf-lite (src/lib/perfMode.ts): phones / touch narrow screens,
 * Android app, <= 4 cores, <= 4 GB memory (when reported), prefers-reduced-motion.
 * Honours the localStorage 'chikoo_perf' = 'full' | 'lite' override.
 */
export const isLowEndDevice = (): boolean => {
  if (typeof window === 'undefined') return false;
  return isPerfLite();
};

export const getParticleLimit = (defaultCount: number): number => {
  if (isLowEndDevice()) {
    // never more than asked for (small counts stay as they are)
    return Math.min(defaultCount, Math.max(6, Math.floor(defaultCount * 0.35)));
  }
  return defaultCount;
};

export const getTargetFPS = (): number => {
  return isLowEndDevice() ? 30 : 60;
};

export const shouldDisableHeavyBlur = (): boolean => {
  return isLowEndDevice();
};
