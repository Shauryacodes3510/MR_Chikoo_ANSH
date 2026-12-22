import type { ChikooBand } from '../../lib/unitBackgrounds';

/** Distance between button centres on the path. The same in every unit and on every screen. */
export const NODE_GAP = 100;
/** Room above the first button (fits its "START NOW" bubble) and below the last one's label. */
const PATH_TOP = 68;
const PATH_BOTTOM = 62;
/** Space above and below the unit divider (less above the first one: the header card is right there). */
export const DIVIDER_MARGIN = 40;
export const FIRST_DIVIDER_MARGIN_TOP = 20;
/** Divider with its margins. Only a first guess: the real height is measured on mount. */
export const UNIT_DIVIDER_HEIGHT = 60 + DIVIDER_MARGIN * 2;
/** How much of a coming-soon unit's background shows below its divider. */
export const COMING_SOON_TEASER = 240;
/** Buttons never sit further than this share of the map's width from its centre. */
const MAX_OFFSET_RATIO = 0.12;
const MAX_OFFSET_PX = 84;
const MAX_NODE_RADIUS = 34;
/** The dots stop just under each button's edge, so they don't show through the see-through locked ones. */
const PATH_INSET = 27;

export const getNodeY = (slot: number): number => PATH_TOP + slot * NODE_GAP;
export const getPathHeight = (slots: number): number =>
  slots > 0 ? getNodeY(slots - 1) + PATH_BOTTOM : 70;

/**
 * Horizontal offsets from the map's centre: a zigzag (centre, right, centre, left). Where a button
 * would touch Chikoo, the zigzag swings to the other side instead, so the path never runs straight.
 */
export function getNodeOffsets(
  slots: number,
  mapWidth: number,
  box: { height: number; pathTop: number; bands: ReadonlyArray<ChikooBand>; clear: number },
): number[] {
  const reach = Math.min(mapWidth * MAX_OFFSET_RATIO, MAX_OFFSET_PX);
  // Wide screens leave enough room between the path and Chikoo.
  const hasRoom = reach + MAX_NODE_RADIUS < mapWidth * box.clear;
  return Array.from({ length: slots }, (_, slot) => {
    const x = Math.round(Math.sin((slot * Math.PI) / 2) * reach);
    const y = box.pathTop + getNodeY(slot);
    const hitsChikoo = !hasRoom && box.bands.some(([side, from, to]) =>
      (side === 'R' ? x > 0 : x < 0) &&
      y + MAX_NODE_RADIUS > from * box.height &&
      y - MAX_NODE_RADIUS < to * box.height);
    return hitsChikoo ? -x : x;
  });
}

/** Smooth curves joining neighbouring buttons, in px from the map's centre line. */
export function getPathD(offsets: number[]): string {
  return offsets.slice(1).map((x, i) => {
    const from = getNodeY(i);
    const midY = from + NODE_GAP / 2;
    return `M ${offsets[i]} ${from + PATH_INSET} C ${offsets[i]} ${midY}, ${x} ${midY}, ${x} ${from + NODE_GAP - PATH_INSET}`;
  }).join(' ');
}
