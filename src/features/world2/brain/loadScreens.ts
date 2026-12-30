import type { BrainScreens } from './types';

const LOADERS = import.meta.glob('./l*/screens.tsx', { import: 'SCREENS' }) as Record<string, () => Promise<BrainScreens>>;
const cache = new Map<number, BrainScreens>();

export const screensOf = (lesson: number): BrainScreens | null => cache.get(lesson) ?? null;
/** Call it when a lesson is opened, so its first screen is ready before the learner taps Start. */
export async function loadScreens(lesson: number): Promise<BrainScreens> {
  const have = cache.get(lesson);
  if (have) return have;
  const got = await LOADERS[`./l${String(lesson).padStart(2, '0')}/screens.tsx`]();
  cache.set(lesson, got);
  return got;
}
