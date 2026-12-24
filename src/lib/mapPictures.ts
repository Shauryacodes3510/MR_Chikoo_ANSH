/**
 * Adventure map pictures: downloaded once per app session and remembered outside React, so a map that is
 * rebuilt (coming back from a lesson, switching worlds) draws its pictures straight away.
 */
const STORAGE_KEY = 'chikoo_map_pictures';
const MAX_RETRIES = 3;

/** Downloaded pictures. Keeping the element keeps the file in memory (about 60 KB each). */
const ready = new Map<string, HTMLImageElement>();
const pending = new Map<string, Promise<void>>();
const listeners = new Set<() => void>();

export const isMapPictureReady = (src: string): boolean => ready.has(src);
export const getMapPicture = (src: string): HTMLImageElement | undefined => ready.get(src);

export function onMapPictureReady(listener: () => void): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

function download(src: string, priority: 'high' | 'low'): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.fetchPriority = priority;
    // Decoded before it counts as ready, so the first draw has nothing left to wait for.
    img.onload = () => {
      const done = () => resolve(img);
      if (typeof img.decode === 'function') img.decode().then(done, done);
      else done();
    };
    img.onerror = () => reject(new Error(`Map picture failed: ${src}`));
    img.src = src;
  });
}

/** Downloads a picture once. Resolves when it can be drawn, or after the last failed try. */
export function loadMapPicture(src: string, priority: 'high' | 'low' = 'low'): Promise<void> {
  if (ready.has(src)) return Promise.resolve();
  const running = pending.get(src);
  if (running) return running;

  const job = (async () => {
    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      try {
        ready.set(src, await download(src, priority));
        listeners.forEach(listener => listener());
        break;
      } catch {
        if (attempt < MAX_RETRIES) await new Promise(r => setTimeout(r, 1500 * (attempt + 1)));
      }
    }
    pending.delete(src);
  })();
  pending.set(src, job);
  return job;
}

/** Remembers which pictures this device's map uses, for the next launch. `first` = on screen when it opens. */
export function rememberMapPictures(first: string[], rest: string[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ first, rest }));
  } catch { /* storage full or blocked: the next launch just starts the downloads later */ }
}

/** At launch, before the lessons are known: starts on the pictures the map used last time. */
export function preloadRememberedMapPictures(): void {
  try {
    const { first = [], rest = [] } = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    first.forEach((src: string) => { void loadMapPicture(src, 'high'); });
    rest.forEach((src: string) => { void loadMapPicture(src); });
  } catch { /* nothing remembered */ }
}
