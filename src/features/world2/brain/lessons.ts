import type { BrainLesson } from './defineLesson';

/** Every `lNN/lesson.ts` (default export of defineLesson), in order. */
const found = import.meta.glob('./l*/lesson.ts', { eager: true, import: 'default' }) as Record<string, BrainLesson>;
export const BRAIN_LESSONS: BrainLesson[] = Object.values(found).sort((a, b) => a.n - b.n);
