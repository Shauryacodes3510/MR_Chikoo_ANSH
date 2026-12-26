import { useEffect, useRef, useState } from 'react';
import GoalPicture from '../board/GoalPicture';
import type { GoalType } from '../plannerTypes';

/** A dream picture as wide as its tile. The canvas needs a size in pixels. */
export default function FitPicture({ ratio = 1, corners = '!rounded-xl', ...props }: {
  type: GoalType; title?: string; level: number; from?: number; photoUrl?: string | null; still?: boolean;
  /** Width divided by height. */
  ratio?: number; corners?: string;
}) {
  const box = useRef<HTMLSpanElement>(null);
  const [size, setSize] = useState(0);
  useEffect(() => {
    if (!box.current) return;
    const watch = new ResizeObserver(([e]) => setSize(Math.round(e.contentRect.width)));
    watch.observe(box.current);
    return () => watch.disconnect();
  }, []);
  return <span ref={box} className={`block w-full overflow-hidden ${corners}`} style={{ aspectRatio: ratio }}>{size > 0 && <GoalPicture {...props} size={size} height={Math.round(size / ratio)} className={corners} />}</span>;
}
