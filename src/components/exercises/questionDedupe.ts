/**
 * Chikoo's speech bubble (LessonSession) is the one place a question is shown. Exercise components
 * use this to hide their own copy of a prompt / statement / sentence when the bubble already says it.
 */
const norm = (s: unknown): string =>
  String(s ?? '')
    .toLowerCase()
    .replace(/\[blank\]/g, ' ')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

/** True when `text` is already in the bubble (same text, or fully contained in it). */
export function isInBubble(text: unknown, bubbleQuestion: unknown): boolean {
  const t = norm(text);
  const b = norm(bubbleQuestion);
  if (!t || !b) return false;
  return t === b || (t.length >= 12 && b.includes(t));
}
