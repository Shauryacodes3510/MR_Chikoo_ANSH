/** Full-screen world art shown behind in-lesson question screens, one per unit (1-based). */
const LESSON_BGS: Record<number, string> = {
  1: '/lesson_bgs/unit1_jungle.webp',
  2: '/lesson_bgs/unit2_cave.webp',
  3: '/lesson_bgs/unit3_forest.webp',
  4: '/lesson_bgs/unit4_space.webp',
};

export function getLessonBackgroundForUnit(unitNumber?: number | null): string | null {
  if (!unitNumber || !Number.isFinite(unitNumber)) return null;
  return LESSON_BGS[Math.floor(unitNumber)] ?? null;
}

/** Warm the browser cache so the art is ready when the first question appears. */
export function preloadLessonBackground(unitNumber?: number | null): void {
  const src = getLessonBackgroundForUnit(unitNumber);
  if (!src || typeof window === 'undefined') return;
  const img = new Image();
  img.decoding = 'async';
  img.src = src;
}
