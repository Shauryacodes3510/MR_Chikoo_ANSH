/** Where the learner stopped inside a lesson, so refresh and re-open continue from there. */
export interface LessonResume { index: number; highest: number; history: Record<number, any>; xp: number; correct: number }
const keyOf = (lessonId: string) => `w2_brain_place_v1:${lessonId}`;

export function loadPlace(lessonId: string, total: number): LessonResume | null {
  try {
    const p = JSON.parse(localStorage.getItem(keyOf(lessonId)) || 'null');
    if (p && Number.isInteger(p.index) && p.index >= 0 && p.index < total && p.highest >= p.index && p.highest < total && p.history) return p;
  } catch { /* start from the beginning */ }
  return null;
}
export function savePlace(lessonId: string, p: LessonResume) {
  try { localStorage.setItem(keyOf(lessonId), JSON.stringify(p)); } catch { /* private mode */ }
}
export function clearPlace(lessonId: string) {
  try { localStorage.removeItem(keyOf(lessonId)); } catch { /* private mode */ }
}
