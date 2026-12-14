/**
 * Perf mode: decided once at startup (initPerfMode() in main.tsx, before render).
 *
 *  - "lite"    phones / touch narrow screens, the Android app (WebView), <= 4 CPU cores,
 *              <= 4 GB device memory, or prefers-reduced-motion.
 *              Sets `html.perf-lite`: no backdrop-filter, fewer / paused decorative loops.
 *  - "reduced" prefers-reduced-motion. Sets `html.perf-reduced` (always together with perf-lite):
 *              decorative infinite loops are switched off entirely.
 *
 * Testing override: localStorage.chikoo_perf = 'full' | 'lite' (then reload).
 * 'full' forces full mode (also clears perf-reduced); 'lite' forces lite mode.
 */
import { isAndroidApp } from './appPlatform';

export const PERF_OVERRIDE_KEY = 'chikoo_perf';

export type PerfMode = 'full' | 'lite';

let decided = false;
let lite = false;
let reduced = false;

function readOverride(): PerfMode | null {
  try {
    const v = localStorage.getItem(PERF_OVERRIDE_KEY);
    return v === 'full' || v === 'lite' ? v : null;
  } catch {
    return null;
  }
}

function prefersReducedMotion(): boolean {
  try {
    return !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

function isTouchPhone(): boolean {
  const nav = window.navigator as Navigator & { userAgentData?: { mobile?: boolean } };
  if (nav.userAgentData?.mobile) return true;
  if (/Android|iPhone|iPod|Mobile|webOS|BlackBerry|IEMobile|Opera Mini/i.test(nav.userAgent || '')) return true;
  // Touch-first device with a narrow screen (tablets in portrait included).
  let coarse = false;
  try {
    coarse = !!window.matchMedia?.('(pointer: coarse)').matches && !window.matchMedia?.('(pointer: fine)').matches;
  } catch {
    /* ignore */
  }
  const shortSide = Math.min(window.screen?.width || window.innerWidth, window.screen?.height || window.innerHeight);
  return coarse && shortSide <= 820;
}

function isAndroidWebView(): boolean {
  if (isAndroidApp()) return true;
  // Android System WebView adds "; wv)" to its user agent.
  return /Android.*;\s*wv\)/i.test(window.navigator.userAgent || '');
}

function isWeakHardware(): boolean {
  const nav = window.navigator as Navigator & { deviceMemory?: number };
  const cores = nav.hardwareConcurrency;
  const memory = nav.deviceMemory;
  // Only count values the browser actually reports (Safari/Firefox have no deviceMemory).
  return (typeof cores === 'number' && cores > 0 && cores <= 4) || (typeof memory === 'number' && memory > 0 && memory <= 4);
}

function decide(): void {
  decided = true;
  if (typeof window === 'undefined') return;
  const override = readOverride();
  if (override === 'full') {
    lite = false;
    reduced = false;
    return;
  }
  reduced = prefersReducedMotion();
  lite = override === 'lite' || reduced || isTouchPhone() || isAndroidWebView() || isWeakHardware();
}

/** Decide the mode and put `perf-lite` / `perf-reduced` on <html>. Safe to call more than once. */
export function initPerfMode(): void {
  decide();
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.classList.toggle('perf-lite', lite);
  root.classList.toggle('perf-reduced', reduced);
}

/** True on phones / Android app / weak hardware / reduced motion (unless overridden to 'full'). */
export function isPerfLite(): boolean {
  if (!decided) decide();
  return lite;
}

/** True when the user asked for reduced motion (unless overridden to 'full'). */
export function isPerfReduced(): boolean {
  if (!decided) decide();
  return reduced;
}

export function getPerfMode(): PerfMode {
  return isPerfLite() ? 'lite' : 'full';
}

/** Scale a decorative particle count down in lite mode (never below `min`). Full mode: unchanged. */
export function liteCount(count: number, factor = 0.5, min = 1): number {
  if (!isPerfLite()) return count;
  return Math.max(Math.min(min, count), Math.round(count * factor));
}
