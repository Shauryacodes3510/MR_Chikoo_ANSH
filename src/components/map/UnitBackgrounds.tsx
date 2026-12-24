import { memo, useLayoutEffect, useRef, useSyncExternalStore, type CSSProperties } from 'react';
import { MAP_BASE_COLOR, mixHex, PART_OVERLAP, type UnitBackgroundArt } from '../../lib/unitBackgrounds';
import { drawButtonCopies, isButtonArtReady, loadButtonCopies, type ButtonCopy } from './buttonCopies';
import { getMapPicture, isMapPictureReady, onMapPictureReady } from '../../lib/mapPictures';

export interface UnitBox {
  key: string;
  top: number;
  height: number;
  art: UnitBackgroundArt;
  /** Fade the bottom into the map's base colour. */
  fadeOut?: boolean;
  /** The unit's buttons, copied into the picture (see buttonCopies). */
  buttons?: ReadonlyArray<ButtonCopy>;
}

const NO_BUTTONS: ReadonlyArray<ButtonCopy> = [];

const BLEND_HEIGHT = 56;

/**
 * One picture on a canvas. A phone builds ordinary page content in small tiles just ahead of the finger, and a
 * fast fling outruns that: the map went black. A canvas is one finished picture the phone keeps, so it is always there.
 */
const Picture = memo(function Picture({ src, opacity, top, height, buttons }: {
  src: string; opacity: number; top: number; height: number; buttons: ReadonlyArray<ButtonCopy>;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    const canvas = ref.current;
    const img = getMapPicture(src);
    if (!canvas || !img) return;
    const draw = () => {
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) return;
      ctx.fillStyle = MAP_BASE_COLOR;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.globalAlpha = opacity;
      ctx.drawImage(img, 0, 0);
      ctx.globalAlpha = 1;
      const width = canvas.clientWidth;
      if (!width || !buttons.length) return;
      ctx.scale(canvas.width / width, canvas.height / height);
      ctx.translate(0, -top);
      drawButtonCopies(ctx, buttons, width);
    };
    draw();
    let cancelled = false;
    if (buttons.some(b => b.kind === 'treasure') && !isButtonArtReady()) {
      void loadButtonCopies().then(() => { if (!cancelled) draw(); });
    }
    // Android can drop the drawing while the app is in the background.
    canvas.addEventListener('contextrestored', draw);
    return () => {
      cancelled = true;
      canvas.removeEventListener('contextrestored', draw);
      canvas.width = 0; // gives the memory back straight away
    };
  }, [src, opacity, top, height, buttons]);

  return <canvas ref={ref} aria-hidden className="absolute inset-x-0 w-full max-w-none" style={{ top, height }} />;
});

/** One unit's illustration, drawn once. The map downloads the pictures (lib/mapPictures). */
const UnitBackground = memo(function UnitBackground({ top, height, art, fadeOut, buttons = NO_BUTTONS }: Omit<UnitBox, 'key'>) {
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
        <Picture
          key={src}
          src={src}
          opacity={art.opacity}
          top={partHeight * i}
          // Each part runs on a little under the next one, so no line shows where they meet.
          height={partHeight + (i < art.srcs.length - 1 ? drawHeight * PART_OVERLAP : 0)}
          buttons={buttons}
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
