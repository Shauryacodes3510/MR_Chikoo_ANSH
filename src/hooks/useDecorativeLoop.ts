import { useInView, type UseInViewOptions } from 'framer-motion';
import type { RefObject } from 'react';
import { isPerfLite, isPerfReduced } from '../lib/perfMode';

export interface DecorativeLoopOptions {
  /** IntersectionObserver margin around the viewport (default '120px'). */
  margin?: UseInViewOptions['margin'];
  /**
   * What to do in lite mode (phones / Android app / weak hardware):
   *  - 'keep' (default): keep looping, but only while on screen
   *  - 'off': no loop at all in lite mode (use for purely ornamental, expensive loops)
   */
  lite?: 'keep' | 'off';
}

/**
 * Should a decorative infinite animation run right now?
 * false when the element is off screen, when the user prefers reduced motion (html.perf-reduced),
 * or in lite mode with `lite: 'off'`. Full mode + on screen: true (same look as before).
 *
 *   const ref = useRef<HTMLDivElement>(null);
 *   const loop = useDecorativeLoop(ref);
 *   <motion.div ref={ref} animate={loop ? { y: [0, -4, 0] } : { y: 0 }}
 *     transition={loop ? { repeat: Infinity, duration: 2 } : { duration: 0.3 }} />
 */
export function useDecorativeLoop(ref: RefObject<Element | null>, options: DecorativeLoopOptions = {}): boolean {
  const inView = useInView(ref as RefObject<Element>, { margin: options.margin ?? '120px' });
  if (isPerfReduced()) return false;
  if (options.lite === 'off' && isPerfLite()) return false;
  return inView;
}

/** Static check (no observer): may decorative loops run at all? false under reduced motion, or lite + 'off'. */
export function decorativeLoopsAllowed(lite: 'keep' | 'off' = 'keep'): boolean {
  if (isPerfReduced()) return false;
  if (lite === 'off' && isPerfLite()) return false;
  return true;
}
