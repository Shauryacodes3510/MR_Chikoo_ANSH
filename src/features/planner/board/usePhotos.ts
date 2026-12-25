import { useEffect, useState } from 'react';
import { loadPhotos, type PhotoMap } from './photos';

const NONE: PhotoMap = new Map();

/** Photos that are ready to draw. Empty until loaded, and failed ones stay out. */
export function usePhotos(urls: (string | null | undefined)[]): PhotoMap {
  const [photos, setPhotos] = useState<PhotoMap>(NONE);
  const key = urls.filter(Boolean).join('\n');
  useEffect(() => {
    if (!key) {
      setPhotos(NONE);
      return;
    }
    let live = true;
    void loadPhotos(key.split('\n')).then((map) => live && setPhotos(map));
    return () => {
      live = false;
    };
  }, [key]);
  return photos;
}
