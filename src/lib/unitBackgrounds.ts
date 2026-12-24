/**
 * Adventure map backgrounds: one illustration per unit, drawn once at 100% x 100% of the unit's box.
 *
 * A unit's box is much taller than the 2:3 art on phones and wider on desktop, so each scene is
 * exported in several aspect ratios (public/unit_bgs/v2). Only the plain areas were extended, so
 * Chikoo and the props keep their shape. The version closest to the box is the only one loaded.
 * Tall phone boxes have their own pictures (sources: public/unit_bgs/v7 for World 1, v3 for World 2),
 * served from public/unit_bgs/v8 as TALL_PARTS strips each, with the opacity already mixed into
 * MAP_BASE_COLOR. Phones decode a small strip quickly and can keep it in memory; the whole picture was
 * decoded again and again while scrolling. A changed picture needs a new folder name: phones keep the
 * old files for a day.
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
const TALL_PARTS = 4;
/** Every part but the last also holds this share of the whole picture's height from the next part. */
export const PART_OVERLAP = 0.01;
const FIRST_TALL = VARIANTS.findIndex(v => v.ratio >= TALL_RATIO);

/** Where Chikoo stands: side of the map, then top and bottom as a fraction of the box height. */
export type ChikooBand = readonly ['L' | 'R', number, number];

/** Detailed World 1 art for the tall phone boxes. */
interface TallScene {
  opacity: number;
  top: string;
  bottom: string;
  clear: number;
  /** Same order as the tall VARIANTS. */
  bands: ReadonlyArray<ReadonlyArray<ChikooBand>>;
}

interface UnitScene {
  opacity: number;
  /** Edge colours of the art, for the blend between units. */
  top: string;
  bottom: string;
  /** Free space between the map's centre and Chikoo with his props (share of the map's width). */
  clear: number;
  /** Chikoo's position in each variant (same order as VARIANTS). */
  bands: ReadonlyArray<ReadonlyArray<ChikooBand>>;
  tall?: TallScene;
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
    tall: {
      opacity: 0.85,
      top: '#777a27',
      bottom: '#7d7025',
      clear: 0.22,
      bands: [
        [['L', 0.184, 0.339], ['L', 0.401, 0.492], ['R', 0.607, 0.714], ['L', 0.82, 0.914]],
        [['L', 0.063, 0.181], ['L', 0.214, 0.284], ['R', 0.366, 0.447], ['L', 0.501, 0.572], ['R', 0.635, 0.71], ['L', 0.764, 0.873], ['R', 0.907, 0.981]],
        [['L', 0.079, 0.187], ['L', 0.224, 0.287], ['R', 0.365, 0.44], ['L', 0.501, 0.566], ['R', 0.639, 0.708], ['L', 0.771, 0.87], ['R', 0.908, 0.976]],
        [['L', 0.113, 0.207], ['L', 0.245, 0.3], ['R', 0.37, 0.435], ['L', 0.5, 0.557], ['R', 0.635, 0.695], ['L', 0.762, 0.848], ['R', 0.888, 0.947]],
        [['L', 0.129, 0.213], ['L', 0.254, 0.303], ['R', 0.369, 0.427], ['L', 0.499, 0.55], ['R', 0.638, 0.692], ['L', 0.767, 0.843], ['R', 0.887, 0.94]],
      ],
    },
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
    tall: {
      opacity: 0.85,
      top: '#4d312a',
      bottom: '#512e4d',
      clear: 0.22,
      bands: [
        [['R', 0.185, 0.307], ['L', 0.403, 0.495], ['L', 0.639, 0.763], ['R', 0.849, 0.946]],
        [['R', 0.068, 0.161], ['L', 0.214, 0.284], ['L', 0.36, 0.454], ['R', 0.502, 0.575], ['L', 0.631, 0.704], ['R', 0.742, 0.83], ['L', 0.894, 0.97]],
        [['R', 0.082, 0.167], ['L', 0.224, 0.288], ['L', 0.373, 0.459], ['R', 0.511, 0.579], ['L', 0.64, 0.707], ['R', 0.748, 0.828], ['L', 0.896, 0.965]],
        [['R', 0.113, 0.187], ['L', 0.246, 0.302], ['L', 0.39, 0.465], ['R', 0.518, 0.577], ['L', 0.64, 0.698], ['R', 0.74, 0.81], ['L', 0.876, 0.936]],
        [['R', 0.126, 0.192], ['L', 0.256, 0.306], ['L', 0.403, 0.469], ['R', 0.527, 0.58], ['L', 0.648, 0.7], ['R', 0.745, 0.808], ['L', 0.876, 0.929]],
      ],
    },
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
    tall: {
      opacity: 0.85,
      top: '#706e1b',
      bottom: '#ab8539',
      clear: 0.22,
      bands: [
        [['L', 0.218, 0.331], ['R', 0.407, 0.489], ['R', 0.635, 0.718], ['L', 0.82, 0.912]],
        [['L', 0.089, 0.176], ['R', 0.22, 0.282], ['R', 0.363, 0.427], ['L', 0.484, 0.555], ['R', 0.623, 0.696], ['L', 0.766, 0.859], ['R', 0.763, 0.84], ['R', 0.909, 0.979]],
        [['L', 0.103, 0.182], ['R', 0.228, 0.286], ['R', 0.373, 0.432], ['L', 0.493, 0.557], ['R', 0.632, 0.698], ['L', 0.774, 0.858], ['R', 0.77, 0.841], ['R', 0.911, 0.976]],
        [['L', 0.133, 0.202], ['R', 0.248, 0.298], ['R', 0.387, 0.438], ['L', 0.5, 0.556], ['R', 0.631, 0.689], ['L', 0.765, 0.838], ['R', 0.762, 0.823], ['R', 0.892, 0.948]],
        [['L', 0.145, 0.207], ['R', 0.255, 0.3], ['R', 0.396, 0.442], ['L', 0.508, 0.558], ['R', 0.638, 0.69], ['L', 0.772, 0.836], ['R', 0.769, 0.823], ['R', 0.894, 0.944]],
      ],
    },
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
    tall: {
      opacity: 0.85,
      top: '#251a7c',
      bottom: '#5c3ca9',
      clear: 0.22,
      bands: [
        [['L', 0.199, 0.356], ['R', 0.414, 0.513], ['R', 0.669, 0.802], ['L', 0.817, 0.904]],
        [['L', 0.091, 0.21], ['R', 0.234, 0.31], ['R', 0.41, 0.511], ['L', 0.521, 0.586], ['R', 0.627, 0.699], ['L', 0.731, 0.823], ['L', 0.92, 0.993]],
        [['L', 0.094, 0.203], ['R', 0.231, 0.301], ['R', 0.398, 0.49], ['L', 0.499, 0.559], ['R', 0.609, 0.675], ['L', 0.714, 0.799], ['L', 0.923, 0.99]],
        [['L', 0.115, 0.21], ['R', 0.24, 0.3], ['R', 0.39, 0.47], ['L', 0.479, 0.532], ['R', 0.587, 0.645], ['L', 0.687, 0.761], ['L', 0.903, 0.962]],
        [['L', 0.11, 0.195], ['R', 0.229, 0.283], ['R', 0.37, 0.442], ['L', 0.45, 0.497], ['R', 0.563, 0.615], ['L', 0.664, 0.73], ['L', 0.902, 0.955]],
      ],
    },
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
  /** The picture's files, from top to bottom (see PART_OVERLAP). */
  srcs: string[];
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
    return { srcs: [custom], opacity: 0.75, top: MAP_BASE_COLOR, bottom: MAP_BASE_COLOR, bands: [], clear: 0 };
  }
  const boxRatio = height / Math.max(1, width);
  let best = 0;
  VARIANTS.forEach((v, i) => {
    if (Math.abs(Math.log(v.ratio / boxRatio)) < Math.abs(Math.log(VARIANTS[best].ratio / boxRatio))) best = i;
  });
  const isTall = best >= FIRST_TALL;
  const tall = isTall ? SCENES[key].tall : undefined;
  const scene = tall ?? SCENES[key];
  const name = `${key}_${VARIANTS[best].tag}`;
  return {
    srcs: isTall
      ? Array.from({ length: TALL_PARTS }, (_, i) => `/unit_bgs/v8/${name}_${i + 1}.webp`)
      : [`/unit_bgs/v2/${name}.webp`],
    opacity: isTall ? 1 : scene.opacity,
    top: mixHex(MAP_BASE_COLOR, scene.top, scene.opacity),
    bottom: mixHex(MAP_BASE_COLOR, scene.bottom, scene.opacity),
    bands: scene.bands[tall ? best - FIRST_TALL : best],
    clear: scene.clear,
    drawHeight: boxRatio < 0.8 ? Math.round(width * VARIANTS[best].ratio) : undefined,
  };
}
