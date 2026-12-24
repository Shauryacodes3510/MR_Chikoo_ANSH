import chestImg from '@/chest1.webp';
import { getMapPicture, isMapPictureReady, loadMapPicture } from '../../lib/mapPictures';

/**
 * Plain copies of the map's buttons, drawn into the unit's picture right under the real ones. On a very fast
 * fling a phone can be late with the real buttons; the copy is already there, so no button ever goes missing.
 * Slightly smaller than the real button, so it never shows around it.
 */
export interface ButtonCopy {
  kind: 'lesson' | 'lessonChallenge' | 'challenge' | 'treasure';
  state: 'locked' | 'open' | 'done';
  /** Unit number, for the colour. */
  biome: number;
  /** Centre, in px from the unit's centre line and from its top. */
  x: number;
  y: number;
}

const OPEN = ['#1398E0', '#EE3E88', '#EBA40A', '#8A2116', '#4C1D95'];
/** null: that unit's locked button is see-through, so only its icon is copied. */
const LOCKED: Array<string | null> = ['#EBEFF4', null, null, '#1C1917', null];
const DONE = '#15BE98';

const ICONS = {
  play: 'M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z',
  check: 'M20 6 9 17l-5-5',
  lock: 'M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2z M7 11V7a5 5 0 0 1 10 0v4',
  zap: 'M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z',
};

function look({ kind, state, biome }: ButtonCopy): { face: string | null; icon: keyof typeof ICONS; ink: string } {
  if (kind === 'lessonChallenge') return { face: '#F9B71C', icon: state === 'done' ? 'check' : 'zap', ink: '#fff' };
  if (kind === 'challenge') {
    return state === 'locked' ? { face: '#D7DEE7', icon: 'zap', ink: '#94A3B8' } : { face: '#9340EA', icon: 'zap', ink: '#fff' };
  }
  if (state === 'done') return { face: DONE, icon: 'check', ink: '#fff' };
  const b = biome % OPEN.length;
  if (state === 'locked') return { face: LOCKED[b], icon: 'lock', ink: b === 0 ? '#94A3B8' : '#fff' };
  return { face: OPEN[b], icon: 'play', ink: '#fff' };
}

export const isButtonArtReady = (): boolean => isMapPictureReady(chestImg);
/** Resolves once the chest picture can be drawn. */
export const loadButtonCopies = (): Promise<void> => loadMapPicture(chestImg);

/** Draws in CSS px: the caller has already scaled the context and moved it to the unit's top left. */
export function drawButtonCopies(ctx: CanvasRenderingContext2D, buttons: ReadonlyArray<ButtonCopy>, width: number): void {
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  for (const button of buttons) {
    ctx.save();
    ctx.translate(width / 2 + button.x, button.y);
    if (button.kind === 'treasure') {
      const chest = getMapPicture(chestImg);
      if (chest) ctx.drawImage(chest, -28, -23, 56, 47);
      ctx.restore();
      continue;
    }
    const { face, icon, ink } = look(button);
    if (face) {
      ctx.beginPath();
      ctx.arc(0, 2, 1.8 * rem, 0, Math.PI * 2);
      ctx.fillStyle = face;
      ctx.fill();
    }
    const size = (icon === 'lock' ? 1.375 : 1.9) * rem;
    ctx.scale(size / 24, size / 24);
    ctx.translate(-12, -12);
    const path = new Path2D(ICONS[icon]);
    ctx.strokeStyle = ink;
    ctx.fillStyle = ink;
    ctx.lineWidth = icon === 'check' ? 4.5 : 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (icon === 'play' || icon === 'zap') ctx.fill(path);
    ctx.stroke(path);
    ctx.restore();
  }
}
