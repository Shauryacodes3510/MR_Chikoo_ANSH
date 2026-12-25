const MAX_CACHED = 12;
const cache = new Map<string, Promise<HTMLImageElement | null>>();

/** Loads a dream photo so that the canvas stays exportable. null = draw the scene instead. */
export function loadPhoto(url: string): Promise<HTMLImageElement | null> {
  const hit = cache.get(url);
  if (hit) return hit;
  const job = new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    const timer = setTimeout(() => done(null), 12_000);
    const done = (result: HTMLImageElement | null) => {
      clearTimeout(timer);
      img.onload = img.onerror = null;
      // Let a failed photo be tried again later.
      if (!result) cache.delete(url);
      resolve(result);
    };
    img.crossOrigin = 'anonymous';
    img.onload = () => done(img.naturalWidth > 0 ? img : null);
    img.onerror = () => done(null);
    img.src = url;
  });
  cache.set(url, job);
  if (cache.size > MAX_CACHED) cache.delete(cache.keys().next().value as string);
  return job;
}

export type PhotoMap = Map<string, HTMLImageElement>;

/** Loaded photos by URL. Missing entries failed. */
export async function loadPhotos(urls: (string | null | undefined)[]): Promise<PhotoMap> {
  const map: PhotoMap = new Map();
  await Promise.all(
    urls.map(async (url) => {
      if (!url) return;
      const img = await loadPhoto(url);
      if (img) map.set(url, img);
    })
  );
  return map;
}
