import { memo, useSyncExternalStore } from 'react';
import { MAP_BASE_COLOR, mixHex, PART_OVERLAP, type UnitBackgroundArt } from '../../lib/unitBackgrounds';
import { isMapPictureReady, onMapPictureReady } from '../../lib/mapPictures';

export interface UnitBox {
  key: string;
  top: number;
  height: number;
  art: UnitBackgroundArt;
  /** Fade the bottom into the map's base colour. */
  fadeOut?: boolean;
}

const BLEND_HEIGHT = 56;

/** One unit's illustration, drawn once. The map downloads the pictures (lib/mapPictures). */
const UnitBackground = memo(function UnitBackground({ top, height, art, fadeOut }: Omit<UnitBox, 'key'>) {
  const isReady = useSyncExternalStore(onMapPictureReady, () => art.srcs.every(isMapPictureReady));
  const drawHeight = art.drawHeight ?? height;
  const partHeight = drawHeight / art.srcs.length;

  return (
    <div
      className="absolute inset-x-0 overflow-hidden"
      style={{
        top,
        height,
        contain: 'strict',
        // Its own layer: the lesson buttons never wait for a picture while scrolling.
        willChange: 'transform',
        // Only seen when a picture could not be downloaded in time.
        background: isReady ? MAP_BASE_COLOR : `linear-gradient(${art.top}, ${art.bottom})`,
      }}
    >
      {isReady && art.srcs.map((src, i) => (
        <img
          key={src}
          src={src}
          alt=""
          aria-hidden
          decoding="sync"
          draggable={false}
          className="absolute inset-x-0 w-full max-w-none"
          style={{
            top: partHeight * i,
            // Each part runs on a little under the next one, so no line shows where they meet.
            height: partHeight + (i < art.srcs.length - 1 ? drawHeight * PART_OVERLAP : 0),
            objectFit: 'fill',
            opacity: art.opacity,
          }}
        />
      ))}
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
      {boxes.map(({ key, ...box }) => <UnitBackground key={key} {...box} />)}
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
