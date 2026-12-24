import { useEffect, useState, useSyncExternalStore } from 'react';
import { isMapPictureReady, loadMapPicture, onMapPictureReady, rememberMapPictures } from '../../lib/mapPictures';
import type { UnitBox } from './UnitBackgrounds';

/** On a very slow connection the map opens anyway after this long. */
const MAX_WAIT_MS = 5000;

/**
 * Downloads the map's pictures. Returns true while the map should stay covered: until every picture from
 * the top down to the student's current unit is ready (the map scrolls past those when it opens).
 */
export function useMapPictures(boxes: UnitBox[], activeUnitIdx: number, otherWorlds: string[]): boolean {
  const worldKey = boxes.map(b => b.key).join('|');
  const [openedKey, setOpenedKey] = useState('');
  const srcs = boxes.flatMap(b => b.art.srcs);
  const needed = boxes.slice(0, activeUnitIdx + 1).flatMap(b => b.art.srcs);
  const isReady = useSyncExternalStore(onMapPictureReady, () => needed.every(isMapPictureReady));

  const srcsKey = srcs.join('|');
  const othersKey = otherWorlds.join('|');
  useEffect(() => {
    if (!srcsKey) return;
    let cancelled = false;
    // After the measured sizes are in, so a picture for the wrong size is never downloaded.
    const timer = setTimeout(async () => {
      const all = [...new Set(srcsKey.split('|'))];
      const first = [...new Set([boxes[0], boxes[activeUnitIdx]].flatMap(b => b?.art.srcs ?? []))];
      rememberMapPictures(first, all.filter(src => !first.includes(src)));
      first.forEach(src => { void loadMapPicture(src, 'high'); });
      await Promise.all(all.map(src => loadMapPicture(src)));
      if (!cancelled && othersKey) othersKey.split('|').forEach(src => { void loadMapPicture(src); });
    }, 0);
    return () => { cancelled = true; clearTimeout(timer); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- srcs is covered by srcsKey
  }, [srcsKey, othersKey, activeUnitIdx]);

  // Once open, a world's map stays open.
  useEffect(() => {
    if (isReady) { setOpenedKey(worldKey); return; }
    const timer = setTimeout(() => setOpenedKey(worldKey), MAX_WAIT_MS);
    return () => clearTimeout(timer);
  }, [isReady, worldKey]);

  return !isReady && openedKey !== worldKey;
}
