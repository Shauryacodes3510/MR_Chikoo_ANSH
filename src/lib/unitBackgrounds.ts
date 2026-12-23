/**
 * Adventure map backgrounds: one illustration per unit, drawn once at 100% x 100% of the unit's box.
 *
 * A unit's box is much taller than the 2:3 art on phones and wider on desktop, so each scene is
 * exported in several aspect ratios (public/unit_bgs/v2). Only the plain areas were extended, so
 * Chikoo and the props keep their shape. The version closest to the box is the only one loaded.
 * The tall phone versions (public/unit_bgs/v3) also have extra scenery in those extended areas.
 */
export const MAP_BASE_COLOR = '#10131C';

/** Export suffix -> height / width. */
const VARIANTS = [
  { tag: 'r095', ratio: 0.95 },
  { tag: 'r120', ratio: 1.2 },
  { tag: 'r150', ratio: 1.5 },
  { tag: 'r185', ratio: 1.85 },
  { tag: 'r225', ratio: 2.25 },
  { tag: 'r270', ratio: 2.7 },
  { tag: 'r320', ratio: 3.2 },
  { tag: 'r370', ratio: 3.7 },
  { tag: 'r420', ratio: 4.2 },
] as const;

/** From this height / width on, a box is a phone's. */
const TALL_RATIO = 2.25;

/** Where Chikoo stands: side of the map, then top and bottom as a fraction of the box height. */
export type ChikooBand = readonly ['L' | 'R', number, number];

interface UnitScene {
  opacity: number;
  /** Edge colours of the art, for the blend between units. */
  top: string;
  bottom: string;
  /** Free space between the map's centre and Chikoo with his props (share of the map's width). */
  clear: number;
  /** Chikoo's position in each variant (same order as VARIANTS). */
  bands: ReadonlyArray<ReadonlyArray<ChikooBand>>;
}

const SCENES: Record<string, UnitScene> = {
  jungle_river: {
    clear: 0.2,
    opacity: 0.75,
    top: '#064f32',
    bottom: '#00503a',
    bands: [
      [['L', 0.449, 0.625]],
      [['L', 0.449, 0.625]],
      [['L', 0.449, 0.625]],
      [['L', 0.541, 0.683]],
      [['L', 0.611, 0.728]],
      [['L', 0.664, 0.762]],
      [['L', 0.706, 0.789]],
      [['L', 0.737, 0.808]],
      [['L', 0.76, 0.823]],
    ],
  },
  crystal_cave: {
    clear: 0.12,
    opacity: 0.8,
    top: '#1e1253',
    bottom: '#2d1760',
    bands: [
      [['R', 0.41, 0.625]],
      [['R', 0.41, 0.625]],
      [['R', 0.41, 0.625]],
      [['R', 0.513, 0.687]],
      [['R', 0.591, 0.734]],
      [['R', 0.652, 0.771]],
      [['R', 0.698, 0.799]],
      [['R', 0.733, 0.82]],
      [['R', 0.759, 0.836]],
    ],
  },
  forest_trail: {
    clear: 0.2,
    opacity: 0.7,
    top: '#23441f',
    bottom: '#847a32',
    bands: [
      [['L', 0.417, 0.605]],
      [['L', 0.417, 0.605]],
      [['L', 0.417, 0.605]],
      [['L', 0.459, 0.612]],
      [['L', 0.491, 0.617]],
      [['L', 0.515, 0.621]],
      [['L', 0.534, 0.624]],
      [['L', 0.549, 0.626]],
      [['L', 0.559, 0.628]],
    ],
  },
  ai_galaxy: {
    clear: 0.1,
    opacity: 0.75,
    top: '#171070',
    bottom: '#26178e',
    bands: [
      [['R', 0.299, 0.479]],
      [['R', 0.299, 0.479]],
      [['R', 0.299, 0.479]],
      [['R', 0.375, 0.52]],
      [['R', 0.432, 0.552]],
      [['R', 0.476, 0.576]],
      [['R', 0.511, 0.595]],
      [['R', 0.536, 0.609]],
      [['R', 0.555, 0.619]],
    ],
  },
  robot_face: {
    clear: 0.18,
    opacity: 0.75,
    top: '#031875',
    bottom: '#0a2596',
    bands: [
      [['L', 0.378, 0.547]],
      [['L', 0.378, 0.547]],
      [['L', 0.378, 0.547]],
      [['L', 0.389, 0.526]],
      [['L', 0.397, 0.51]],
      [['L', 0.403, 0.497]],
      [['L', 0.408, 0.487]],
      [['L', 0.411, 0.48]],
      [['L', 0.414, 0.475]],
    ],
  },
  robot_brain: {
    clear: 0.22,
    opacity: 0.75,
    top: '#0a1485',
    bottom: '#151daa',
    bands: [
      [['R', 0.426, 0.651]],
      [['R', 0.426, 0.651]],
      [['R', 0.426, 0.651]],
      [['R', 0.49, 0.672]],
      [['R', 0.538, 0.688]],
      [['R', 0.575, 0.7]],
      [['R', 0.604, 0.71]],
      [['R', 0.625, 0.716]],
      [['R', 0.642, 0.722]],
    ],
  },
};

const SCENE_ORDER = ['jungle_river', 'crystal_cave', 'forest_trail', 'ai_galaxy'];
/** Units with their own scene (wins over the DB's metadata.background_image). */
const UNIT_SCENES: Record<string, string> = {
  w4_u1_face: 'robot_face',   // World 2 Unit 1: Chikoo at the laptop, web + phone screens
  w4_u2_brain: 'robot_brain', // World 2 Unit 2: hologram brain
};

const LESSON_COLORS = ['#00D6AC', '#FF4081', '#FFAE00', '#FF4545'];
export const getUnitLessonColor = (unitIdx: number): string => LESSON_COLORS[unitIdx % LESSON_COLORS.length];

export interface UnitBackgroundArt {
  src: string;
  opacity: number;
  top: string;
  bottom: string;
  bands: ReadonlyArray<ChikooBand>;
  clear: number;
  /** Drawn height when the box is much flatter than the art: the rest is cut off instead of squashed. */
  drawHeight?: number;
}

export const mixHex = (a: string, b: string, t: number): string => {
  const ch = (hex: string, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  return `#${[0, 1, 2].map(i => Math.round(ch(a, i) + (ch(b, i) - ch(a, i)) * t).toString(16).padStart(2, '0')).join('')}`;
};

/** The one background a unit shows, for a box of this size. */
export function getUnitBackground(module: any, unitIdx: number, width: number, height: number): UnitBackgroundArt {
  const custom = module?.metadata?.background_image || module?.background_image || module?.bg_image;
  const key = UNIT_SCENES[module?.id] || (custom ? undefined : SCENE_ORDER[unitIdx % SCENE_ORDER.length]);
  if (!key) {
    // An admin-set image without v2 exports: shown as it is.
    return { src: custom, opacity: 0.75, top: MAP_BASE_COLOR, bottom: MAP_BASE_COLOR, bands: [], clear: 0 };
  }
  const boxRatio = height / Math.max(1, width);
  let best = 0;
  VARIANTS.forEach((v, i) => {
    if (Math.abs(Math.log(v.ratio / boxRatio)) < Math.abs(Math.log(VARIANTS[best].ratio / boxRatio))) best = i;
  });
  const scene = SCENES[key];
  return {
    src: `/unit_bgs/${VARIANTS[best].ratio >= TALL_RATIO ? 'v3' : 'v2'}/${key}_${VARIANTS[best].tag}.webp`,
    opacity: scene.opacity,
    top: mixHex(MAP_BASE_COLOR, scene.top, scene.opacity),
    bottom: mixHex(MAP_BASE_COLOR, scene.bottom, scene.opacity),
    bands: scene.bands[best],
    clear: scene.clear,
    drawHeight: boxRatio < 0.8 ? Math.round(width * VARIANTS[best].ratio) : undefined,
  };
}
