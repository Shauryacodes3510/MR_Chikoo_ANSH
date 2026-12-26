import { useEffect, useRef } from 'react';
import { isPerfLite } from '../../../lib/perfMode';
import type { GoalType } from '../plannerTypes';
import { clamp01 } from './boardTypes';
import { prepareCanvas, useCanvasLoop } from './canvasLoop';
import { useArt } from './goalArt';
import { STILL_TIME, drawPicture } from './paint';
import { usePhotos } from './usePhotos';

export interface GoalPictureProps {
  type: GoalType;
  /** The goal's words: an exam in them has its own picture. */
  title?: string;
  level: number;
  photoUrl?: string | null;
  size?: number;
  /** For a wide tile. Missing = a square. */
  height?: number;
  /** The colour rises from here to the level. */
  from?: number;
  still?: boolean;
  className?: string;
}

/** One dream as a small square. Decorative: the goal's title stands next to it. */
export default function GoalPicture({ type, title = '', level, photoUrl = null, size = 56, height = size, from, still = false, className = '' }: GoalPictureProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const moving = !still && !isPerfLite();
  const photo = usePhotos([photoUrl]).get(photoUrl ?? '') ?? null;
  const art = useArt([{ type, title }]);
  const shown = useRef(clamp01(from ?? level));

  const paint = (time: number) => {
    const c = ref.current && prepareCanvas(ref.current, size, height);
    if (!c) return;
    c.save();
    c.translate(size / 2, height / 2);
    drawPicture(c, type, size, height, time, shown.current, photo, 0, title);
    c.restore();
  };

  useCanvasLoop(ref, moving, (now, dt) => {
    shown.current += (clamp01(level) - shown.current) * Math.min(1, dt * 2.4);
    paint(now);
  });

  // Also the first frame of a moving picture, so it never flashes empty.
  useEffect(() => {
    if (!moving) shown.current = clamp01(level);
    paint(STILL_TIME);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [moving, type, title, level, photo, size, height, art]);

  return (
    <canvas ref={ref} aria-hidden="true" className={`block shrink-0 rounded-2xl ${className}`} style={{ width: size, height }} />
  );
}
