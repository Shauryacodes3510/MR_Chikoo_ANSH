import { useRef, type CSSProperties, type ReactNode } from 'react';
import { useDecorativeLoop, type DecorativeLoopOptions } from '../../hooks/useDecorativeLoop';

interface DecorGateProps extends DecorativeLoopOptions {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  /** Rendered instead of the children while the loop is off (default: nothing). */
  fallback?: ReactNode;
}

/**
 * Wrapper for a layer of purely decorative looping elements (particles, sparkles, drifting clouds).
 * Renders a div (give it the same className/style as the layer div it replaces) and only mounts the
 * children while the layer is on screen, so their `repeat: Infinity` animations stop when off screen.
 * Under prefers-reduced-motion (or lite + lite="off") the children are never mounted.
 */
export default function DecorGate({ children, className, style, fallback = null, margin, lite }: DecorGateProps) {
  const ref = useRef<HTMLDivElement>(null);
  const active = useDecorativeLoop(ref, { margin, lite });
  return (
    <div ref={ref} className={className} style={style} aria-hidden="true">
      {active ? children : fallback}
    </div>
  );
}
