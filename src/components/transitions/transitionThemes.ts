/**
 * Themed screen transitions: theme registry + unit -> theme mapping.
 *
 * Each unit of the learning path lives in a different "world" (see the unit
 * background art in src/lib/biomeImages.ts, ALL_BIOME_IMAGES):
 *
 *   Unit 1  bg1.webp                 snowy valley          -> 'snow'
 *   Unit 2  unit2-bg-image.webp      grassy river meadow   -> 'bushes'
 *   Unit 3  Sunny-Forest-Trail.webp  rocky forest cliffs   -> 'rocks'
 *   Unit 4  (purple galaxy islands)  space                 -> 'space'
 *   Unit 5  (sky castles + clouds)   sky kingdom           -> 'clouds'
 *   Unit 6+ cycles through the same five again (unit 6 -> snow, ...)
 *
 * 'duo' is not a world: it is our own flat, Duolingo-style loading screen
 * (bouncing Chikoo + chunky progress bar + tip) for generic loads.
 */

export type TransitionTheme = 'clouds' | 'bushes' | 'rocks' | 'space' | 'snow' | 'duo';

export interface TransitionThemeMeta {
  id: TransitionTheme;
  label: string;
  emoji: string;
  blurb: string;
  /** Solid colour used for the reduced-motion fade and as a coverage backstop. */
  solid: string;
  /** Default timings (ms). */
  coverMs: number;
  holdMs: number;
  revealMs: number;
}

export const TRANSITION_THEMES: Record<TransitionTheme, TransitionThemeMeta> = {
  clouds: {
    id: 'clouds',
    label: 'Clouds',
    emoji: '☁️',
    blurb: 'Fluffy cloud banks rush in from both sides, then part',
    solid: '#f0f9ff',
    coverMs: 520,
    holdMs: 300,
    revealMs: 520,
  },
  bushes: {
    id: 'bushes',
    label: 'Bushes',
    emoji: '🌿',
    blurb: 'Leafy bushes grow up from the ground, then part like curtains',
    solid: '#2f9e44',
    coverMs: 560,
    holdMs: 280,
    revealMs: 520,
  },
  rocks: {
    id: 'rocks',
    label: 'Rocks',
    emoji: '🪨',
    blurb: 'A boulder wall crashes down with a dust puff, then slides away',
    solid: '#a0703f',
    coverMs: 560,
    holdMs: 320,
    revealMs: 520,
  },
  space: {
    id: 'space',
    label: 'Space',
    emoji: '🚀',
    blurb: 'A starry portal swirls open over the screen, then collapses',
    solid: '#140f35',
    coverMs: 600,
    holdMs: 320,
    revealMs: 560,
  },
  snow: {
    id: 'snow',
    label: 'Snow',
    emoji: '❄️',
    blurb: 'A snow drift sweeps across in a flurry of snowflakes',
    solid: '#e8f4ff',
    coverMs: 560,
    holdMs: 300,
    revealMs: 560,
  },
  duo: {
    id: 'duo',
    label: 'Chikoo Loader',
    emoji: '🐻',
    blurb: 'Our own flat loading screen: bouncing Chikoo, chunky bar, tip',
    solid: '#1cb0f6',
    coverMs: 380,
    holdMs: 1300,
    revealMs: 420,
  },
};

export const TRANSITION_THEME_LIST: TransitionThemeMeta[] = [
  TRANSITION_THEMES.clouds,
  TRANSITION_THEMES.bushes,
  TRANSITION_THEMES.rocks,
  TRANSITION_THEMES.space,
  TRANSITION_THEMES.snow,
  TRANSITION_THEMES.duo,
];

/** World order of the units (index 0 = Unit 1). Cycles for units beyond 5. */
export const UNIT_WORLD_ORDER: TransitionTheme[] = ['snow', 'bushes', 'rocks', 'space', 'clouds'];

const BIOME_KEYWORDS: Array<[RegExp, TransitionTheme]> = [
  [/snow|ice|frost|winter|glacier|frozen/i, 'snow'],
  [/space|galaxy|star|cosmic|orbit|planet|nexus/i, 'space'],
  [/rock|canyon|desert|stone|mountain|cliff|magma|volcan/i, 'rocks'],
  [/bush|jungle|forest|meadow|grass|sakura|garden|leaf/i, 'bushes'],
  [/cloud|sky|castle|heaven/i, 'clouds'],
];

/**
 * Picks the transition theme for a unit.
 * - number: 1-based unit number (Unit 1 -> snow, Unit 2 -> bushes, ...)
 * - string: a biome / world name ("Snow Valley", "Galaxy Nexus", "rocky canyon" ...)
 * Falls back to 'clouds' (the original in-lesson transition) when unknown.
 */
export function getTransitionThemeForUnit(unit?: number | string | null): TransitionTheme {
  if (typeof unit === 'number' && Number.isFinite(unit) && unit >= 1) {
    return UNIT_WORLD_ORDER[(Math.floor(unit) - 1) % UNIT_WORLD_ORDER.length];
  }
  if (typeof unit === 'string' && unit.trim()) {
    const asNum = Number(unit);
    if (Number.isFinite(asNum) && asNum >= 1) return getTransitionThemeForUnit(asNum);
    for (const [re, theme] of BIOME_KEYWORDS) if (re.test(unit)) return theme;
  }
  return 'clouds';
}

/** Same Chikoo image the cloud / lesson transitions use (CHIKOO_CLOUD_MASCOT_URL). */
export const TRANSITION_MASCOT_URL =
  'https://i.postimg.cc/25yH51Xb/f6360331-4e16-48e0-bb04-72a556ee6596.webp';
/** Generic transparent Chikoo (fallback only). */
export const TRANSITION_BADGE_URL = '/heading_aibo.webp';

/**
 * Official Chikoo, redrawn in a pose + outfit for each world (public/loader-chikoo/).
 * snow: scarf + snowball, bushes: explorer hat on a vine, rocks: hard hat + magnifier,
 * space: bubble helmet + jetpack, clouds: aviator goggles on a cloud, duo: running with a book.
 */
export const CHIKOO_POSE_URL: Record<TransitionTheme, string> = {
  snow: '/loader-chikoo/chikoo-snow.webp',
  bushes: '/loader-chikoo/chikoo-jungle.webp',
  rocks: '/loader-chikoo/chikoo-rocks.webp',
  space: '/loader-chikoo/chikoo-space.webp',
  clouds: '/loader-chikoo/chikoo-clouds.webp',
  duo: '/loader-chikoo/chikoo-loader.webp',
};

/** Warm the browser cache so the pose is ready before the wipe covers the screen. */
export function preloadChikooPoses(): void {
  if (typeof window === 'undefined') return;
  Object.values(CHIKOO_POSE_URL).forEach((src) => { const i = new Image(); i.src = src; });
}

/**
 * Kill switch: when true, in-lesson screen transitions (CloudTransition inside
 * LessonSession) use the current lesson's unit theme instead of always clouds.
 */
export const IN_LESSON_THEMED_TRANSITIONS = true;

/*
 * "Active" theme for in-lesson transitions. LessonTransition (which opens every
 * lesson and knows its unit number) sets it; CloudTransition reads it. Kept as a
 * tiny module-level store so no props need to be threaded through App/LessonSession.
 */
let activeTheme: TransitionTheme | null = null;

export function setActiveTransitionTheme(theme: TransitionTheme | null): void {
  activeTheme = theme;
}

export function getActiveTransitionTheme(): TransitionTheme | null {
  return activeTheme;
}
