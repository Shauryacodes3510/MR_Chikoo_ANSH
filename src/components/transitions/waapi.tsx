import React, { useEffect, useLayoutEffect, useRef } from 'react';

/**
 * Tiny Web Animations API helpers for the themed screen transitions.
 *
 * Everything here animates ONLY `transform` and `opacity` through element.animate(), so Chromium
 * (incl. the Android WebView) runs the animations on the compositor thread: they keep playing at
 * full frame rate while the main thread is busy fetching / parsing / mounting a lesson. This
 * replaces the old framer-motion (JS, main-thread driven) animations one-to-one: same keyframes,
 * same `times`, same easings, same durations / delays.
 */

export type Ease = string | readonly number[];

const NAMED_EASE: Record<string, string> = {
  linear: 'linear',
  easeIn: 'ease-in', // cubic-bezier(0.42, 0, 1, 1), same as framer-motion
  easeOut: 'ease-out', // cubic-bezier(0, 0, 0.58, 1)
  easeInOut: 'ease-in-out', // cubic-bezier(0.42, 0, 0.58, 1)
};

export const toCssEase = (e?: Ease): string => {
  if (!e) return 'ease-in-out'; // framer-motion's default tween ease
  if (typeof e !== 'string') return `cubic-bezier(${e.join(',')})`;
  return NAMED_EASE[e] || e;
};

/** One keyframe. Numbers for x / y are px, rotate is degrees. Strings are used verbatim (e.g. '-125%', '2vmax'). */
export interface Frame {
  x?: number | string;
  y?: number | string;
  scale?: number;
  scaleX?: number;
  scaleY?: number;
  rotate?: number;
  opacity?: number;
  /** 0..1 position of this keyframe (framer-motion `times`). */
  offset?: number;
  /** Easing of the segment that starts at this keyframe (framer-motion per-segment `ease`). */
  ease?: Ease;
}

const len = (v: number | string | undefined) => (v === undefined ? '0px' : typeof v === 'number' ? `${v}px` : v);
const hasTransform = (f: Frame) =>
  f.x !== undefined || f.y !== undefined || f.scale !== undefined || f.scaleX !== undefined || f.scaleY !== undefined || f.rotate !== undefined;

/**
 * Always the same function list (translate, scale, rotate) so the browser interpolates each
 * function numerically (no matrix decomposition: big rotations stay exact). Same order as
 * framer-motion builds its transform string.
 */
export const toTransform = (f: Frame): string => {
  const s = f.scale ?? 1;
  const sx = s * (f.scaleX ?? 1);
  const sy = s * (f.scaleY ?? 1);
  return `translate(${len(f.x)}, ${len(f.y)}) scale(${sx}, ${sy}) rotate(${f.rotate ?? 0}deg)`;
};

export interface AnimSpec {
  frames: Frame[];
  /** seconds */
  duration: number;
  /** seconds (may be negative: starts part-way through, like framer-motion) */
  delay?: number;
  /** Applied to every segment that has no own `ease` (framer-motion semantics for keyframes). */
  ease?: Ease;
  iterations?: number;
  fill?: FillMode;
}

export const buildKeyframes = (frames: Frame[], ease?: Ease): Keyframe[] => {
  const anyTransform = frames.some(hasTransform);
  const anyOpacity = frames.some((f) => f.opacity !== undefined);
  let lastOpacity = 1;
  return frames.map((f, i) => {
    const k: Keyframe = {};
    if (anyTransform) k.transform = toTransform(f);
    if (anyOpacity) {
      if (f.opacity !== undefined) lastOpacity = f.opacity;
      k.opacity = lastOpacity;
    }
    if (f.offset !== undefined) k.offset = f.offset;
    if (i < frames.length - 1) k.easing = toCssEase(f.ease ?? ease);
    return k;
  });
};

const canAnimate = (el: Element | null): el is HTMLElement =>
  !!el && typeof (el as HTMLElement).animate === 'function';

/** Starts `spec` on `el` (returns the Animation, or null when WAAPI is unavailable). */
export function runSpec(el: Element | null, spec: AnimSpec): Animation | null {
  if (!canAnimate(el)) return null;
  try {
    return el.animate(buildKeyframes(spec.frames, spec.ease), {
      duration: Math.max(0, spec.duration * 1000),
      delay: (spec.delay ?? 0) * 1000,
      iterations: spec.iterations ?? 1,
      fill: spec.fill ?? 'both',
      easing: 'linear',
    });
  } catch {
    return null;
  }
}

type AnimProps = {
  /** Element tag (default 'div'). */
  as?: 'div' | 'span' | 'img';
  /** The animation to run; null = no animation (any running one is cancelled). */
  spec: AnimSpec | null;
  /** The animation (re)starts whenever this key changes, never on plain re-renders. */
  animKey: string | number;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
} & Omit<React.HTMLAttributes<HTMLElement>, 'style' | 'className' | 'children'> &
  Record<string, any>;

/**
 * An element animated with WAAPI. The animation is started in a layout effect, i.e. before the
 * first paint, so the element never flashes in its un-animated position.
 */
export const Anim: React.FC<AnimProps> = ({ as = 'div', spec, animKey, style, children, ...rest }) => {
  const ref = useRef<HTMLElement | null>(null);
  const animRef = useRef<Animation | null>(null);
  const specRef = useRef(spec);
  specRef.current = spec;

  useLayoutEffect(() => {
    const prev = animRef.current;
    const next = specRef.current ? runSpec(ref.current, specRef.current) : null;
    // Cancel the old one only after the new one holds the element (no one-frame jump).
    if (prev) {
      try { prev.cancel(); } catch { /* ignore */ }
    }
    animRef.current = next;
  }, [animKey]);

  useEffect(() => () => {
    try { animRef.current?.cancel(); } catch { /* ignore */ }
    animRef.current = null;
  }, []);

  return React.createElement(as, {
    ref,
    style: { willChange: 'transform, opacity', ...style },
    ...rest,
  }, children);
};
