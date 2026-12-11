/**
 * Lightweight boot-timing marks and measures stored on window.__BOOT__.
 */

export interface BootMetricsStore {
  marks: Record<string, number>;
  measures: Array<{ label: string; from: string; to: string; durationMs: number }>;
}

declare global {
  interface Window {
    __BOOT__?: BootMetricsStore;
  }
}

function getStore(): BootMetricsStore {
  if (typeof window === 'undefined') {
    return { marks: {}, measures: [] };
  }
  if (!window.__BOOT__) {
    window.__BOOT__ = { marks: {}, measures: [] };
  }
  return window.__BOOT__;
}

export function bootMark(name: string): void {
  const store = getStore();
  store.marks[name] = typeof performance !== 'undefined' ? performance.now() : Date.now();
}

export function bootMeasure(label: string, fromMark: string, toMark: string): number | null {
  const store = getStore();
  const from = store.marks[fromMark];
  const to = store.marks[toMark];
  if (typeof from !== 'number' || typeof to !== 'number') {
    return null;
  }
  const durationMs = Math.round((to - from) * 100) / 100;
  store.measures.push({ label, from: fromMark, to: toMark, durationMs });
  return durationMs;
}

export function bootSummary(): BootMetricsStore {
  const store = getStore();
  if (import.meta.env.DEV && typeof console !== 'undefined' && console.table) {
    if (store.measures.length > 0) {
      console.table(store.measures);
    } else {
      console.table(
        Object.entries(store.marks).map(([mark, timeMs]) => ({
          mark,
          timeMs: Math.round(timeMs * 100) / 100,
        }))
      );
    }
  }
  return store;
}
