import { memo, useEffect, useRef, useState } from 'react';
import { MAP_BASE_COLOR, mixHex, type UnitBackgroundArt } from '../../lib/unitBackgrounds';

export interface UnitBox {
  key: string;
  top: number;
  height: number;
  art: UnitBackgroundArt;
  /** Fade the bottom into the map's base colour. */
  fadeOut?: boolean;
}

const BLEND_HEIGHT = 56;
const MAX_RETRIES = 3;

const requested = new Set<string>();

/** Downloads a picture into the browser's cache. It is not decoded until it is drawn, so it costs almost no memory. */
function downloadEarly(src: string) {
  if (requested.has(src)) return;
  requested.add(src);
  const img = new Image();
  img.fetchPriority = 'low';
  img.onerror = () => requested.delete(src);
  img.src = src;
}

interface UnitBackgroundProps extends Omit<UnitBox, 'key'> {
  /** The next unit's picture, downloaded once this unit's own picture is ready. */
  nextSrc?: string;
}

/** One unit's illustration, drawn once. Loaded when the unit is within a screen of the viewport. */
const UnitBackground = memo(function UnitBackground({ top, height, art, fadeOut, nextSrc }: UnitBackgroundProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [isNear, setIsNear] = useState(false);
  const [loadedSrc, setLoadedSrc] = useState('');
  const [retry, setRetry] = useState({ src: art.src, count: 0 });
  const retryTimer = useRef<number | null>(null);
  const retryCount = retry.src === art.src ? retry.count : 0;

  useEffect(() => () => {
    if (retryTimer.current) window.clearTimeout(retryTimer.current);
  }, [art.src]);

  // A failed picture stays broken until its URL changes. "?v=" also skips the service worker's cache.
  const handleError = () => {
    if (retryCount >= MAX_RETRIES) return;
    retryTimer.current = window.setTimeout(
      () => setRetry({ src: art.src, count: retryCount + 1 }),
      1500 * (retryCount + 1),
    );
  };

  useEffect(() => {
    const box = boxRef.current;
    if (!box || typeof IntersectionObserver === 'undefined') {
      setIsNear(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => setIsNear(entries[entries.length - 1].isIntersecting),
      { root: box.closest('.smooth-scroll-container'), rootMargin: '100% 0px' },
    );
    io.observe(box);
    return () => io.disconnect();
  }, []);

  const isReady = isNear && loadedSrc === art.src;
  useEffect(() => {
    if (isReady && nextSrc) downloadEarly(nextSrc);
  }, [isReady, nextSrc]);

  return (
    <div
      ref={boxRef}
      className="absolute inset-x-0 overflow-hidden"
      style={{
        top,
        height,
        contain: 'strict',
        // The unit's own colours hold the place until the picture is there.
        background: loadedSrc === art.src ? MAP_BASE_COLOR : `linear-gradient(${art.top}, ${art.bottom})`,
      }}
    >
      {isNear && (
        <img
          src={retryCount ? `${art.src}?v=${retryCount}` : art.src}
          alt=""
          aria-hidden
          decoding="async"
          draggable={false}
          onLoad={() => setLoadedSrc(art.src)}
          onError={handleError}
          className="absolute inset-x-0 top-0 w-full max-w-none"
          style={{ height: art.drawHeight ?? '100%', objectFit: 'fill', opacity: loadedSrc === art.src ? art.opacity : 0 }}
        />
      )}
      {fadeOut && (
        <div
          className="absolute inset-x-0 bottom-0 h-[110px]"
          style={{ background: `linear-gradient(${MAP_BASE_COLOR}00, ${MAP_BASE_COLOR})` }}
        />
      )}
    </div>
  );
});

/** The map's background layer: one picture per unit, with a short colour blend where two units meet. */
export const UnitBackgrounds = memo(function UnitBackgrounds({ boxes }: { boxes: UnitBox[] }) {
  return (
    <>
      {boxes.map(({ key, ...box }, i) => <UnitBackground key={key} {...box} nextSrc={boxes[i + 1]?.art.src} />)}
      {boxes.slice(1).map((box, i) => {
        const middle = mixHex(boxes[i].art.bottom, box.art.top, 0.5);
        return (
          <div
            key={`blend-${box.key}`}
            className="absolute inset-x-0"
            style={{
              top: box.top - BLEND_HEIGHT / 2,
              height: BLEND_HEIGHT,
              background: `linear-gradient(${middle}00, ${middle} 50%, ${middle}00)`,
            }}
          />
        );
      })}
    </>
  );
});
