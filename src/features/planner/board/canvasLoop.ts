import { useEffect, useRef, type RefObject } from 'react';
import { isPerfLite } from '../../../lib/perfMode';

const FRAME_MS = 1000 / 30;

interface Loop { draw: (now: number, dt: number) => void; visible: boolean }
const loops = new Set<Loop>();
let raf = 0;
let last = 0;

function tick(now: number) {
  raf = 0;
  schedule();
  if (now - last < FRAME_MS - 2) return;
  const dt = Math.min(0.25, (now - last) / 1000);
  last = now;
  loops.forEach((l) => l.visible && l.draw(now / 1000, dt));
}
function schedule() {
  if (raf || document.hidden || ![...loops].some((l) => l.visible)) return;
  raf = requestAnimationFrame(tick);
}
function onVisibility() {
  if (document.hidden) {
    cancelAnimationFrame(raf);
    raf = 0;
  } else schedule();
}

/** One shared 30 fps clock. It only runs while a canvas is on screen and the tab is open. */
export function startLoop(el: Element, draw: Loop['draw']): () => void {
  const loop: Loop = { draw, visible: typeof IntersectionObserver === 'undefined' };
  if (!loops.size) document.addEventListener('visibilitychange', onVisibility);
  loops.add(loop);
  let io: IntersectionObserver | null = null;
  if (typeof IntersectionObserver !== 'undefined') {
    io = new IntersectionObserver((entries) => {
      loop.visible = entries[entries.length - 1].isIntersecting;
      if (loop.visible) schedule();
    });
    io.observe(el);
  } else schedule();
  return () => {
    io?.disconnect();
    loops.delete(loop);
    if (!loops.size) {
      cancelAnimationFrame(raf);
      raf = 0;
      document.removeEventListener('visibilitychange', onVisibility);
    }
  };
}

/** Sharp enough for text, small enough for cheap phones. */
export function boardPixelRatio(): number {
  return Math.min(window.devicePixelRatio || 1, isPerfLite() ? 1.75 : 2);
}

/** Resizes the canvas only when needed (resizing also clears it) and returns a context in CSS pixels. */
export function prepareCanvas(canvas: HTMLCanvasElement, w: number, h: number): CanvasRenderingContext2D | null {
  const ratio = boardPixelRatio();
  const pw = Math.max(1, Math.round(w * ratio));
  const ph = Math.max(1, Math.round(h * ratio));
  if (canvas.width !== pw) canvas.width = pw;
  if (canvas.height !== ph) canvas.height = ph;
  const c = canvas.getContext('2d');
  c?.setTransform(pw / w, 0, 0, ph / h, 0, 0);
  return c;
}

/** Frees the pixels at once instead of waiting for the garbage collector (iOS has a hard limit). */
export function releaseCanvas(canvas: HTMLCanvasElement | null): void {
  if (canvas) canvas.width = canvas.height = 0;
}

/** Runs `draw` 30 times a second while `active`, always with the newest closure. */
export function useCanvasLoop(ref: RefObject<HTMLCanvasElement | null>, active: boolean, draw: Loop['draw']): void {
  const latest = useRef(draw);
  latest.current = draw;
  useEffect(() => {
    const el = ref.current;
    if (!active || !el) return;
    return startLoop(el, (now, dt) => latest.current(now, dt));
  }, [active, ref]);
}
