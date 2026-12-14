/**
 * Tiny pub/sub so the lesson-open transition knows when the lesson screen has really been
 * committed to the DOM. LessonTransition hands the lesson to App inside startTransition()
 * (a non-blocking, time-sliced render), so "onReady() returned" no longer means "mounted".
 * LessonSession calls signalLessonMounted() from its mount effect; LessonTransition waits for
 * it (with a timeout fallback) before starting the reveal.
 */
type Listener = (lessonId: string | undefined) => void;

const listeners = new Set<Listener>();

export function signalLessonMounted(lessonId?: string): void {
  listeners.forEach((l) => {
    try {
      l(lessonId);
    } catch {
      /* ignore */
    }
  });
}

/** Subscribe; returns an unsubscribe function. */
export function onLessonMounted(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
