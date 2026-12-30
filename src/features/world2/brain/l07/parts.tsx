import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Clue, good, Tiles, useMisses, Win, type Help, type TileItem } from '../kit';
import { getBrain, patchScreen, progressOf, useDraft } from '../engine/store';
import type { BrainScreen, BrainScreens } from '../types';

/** Small pieces shared by lessons 2.7, 2.8 and 2.9. */

function clearDrafts(id: string) {
  for (const key of Object.keys(getBrain().screens)) {
    if (key === id || key.startsWith(`${id}#`)) patchScreen(key, { draft: undefined, misses: 0 });
  }
}
/**
 * Replay: the screen was finished in an older run but is not checked in this one, so its saved
 * moves are cleared and it can be played again. Waits one tick because LessonSession restores
 * `isChecked` just after the first render.
 */
function replayable(Screen: BrainScreen): BrainScreen {
  return function Replayable(p) {
    const checked = useRef(p.isChecked);
    checked.current = p.isChecked;
    const [ready, setReady] = useState(() => p.isChecked || !progressOf(p.id).done);
    useEffect(() => {
      if (ready) return;
      const t = window.setTimeout(() => { if (!checked.current) clearDrafts(p.id); setReady(true); }, 0);
      return () => window.clearTimeout(t);
    }, [ready, p.id]);
    return ready ? <Screen {...p} /> : null;
  };
}
export const withReplay = (screens: BrainScreens): BrainScreens =>
  Object.fromEntries(Object.entries(screens).map(([n, S]) => [n, replayable(S)]));

/** Which step a screen is on. Survives refresh; an already passed screen opens on its last step. */
export const useStep = <T extends string>(p: { id: string; isChecked: boolean }, first: T, last: T) =>
  useDraft<T>(`${p.id}#step`, p.isChecked ? last : first);

/** One question, picture answers, one right. A wrong tap gives the next clue and the tiles stay open. */
export function PickTile({ id, items, answer, help, win, solved, onRight, onTry, name, cols }: {
  id: string; items: TileItem[]; answer: string; help: Help; win?: ReactNode; solved?: boolean; onRight: () => void; onTry?: (id: string) => void; name?: string; cols?: 2 | 3;
}) {
  const m = useMisses(id, help);
  const [picked, setPicked] = useState<string | null>(null);
  const right = solved || picked === answer;
  return (
    <div>
      <Tiles name={name} cols={cols} items={items} right={right ? answer : null} wrong={right ? null : picked}
        onPick={x => { if (right) return; setPicked(x); onTry?.(x); if (x === answer) { good(); onRight(); } else m.miss(); }} />
      {right ? win && <Win>{win}</Win> : <Clue m={m} />}
    </div>
  );
}
