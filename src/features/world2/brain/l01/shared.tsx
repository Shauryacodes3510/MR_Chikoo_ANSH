import { useEffect, useRef, type ReactNode } from 'react';
import { useW2FooterAction } from '../../../../components/exercises/w2/w2Footer';
import { Btn, Tiles } from '../kit';

/** The screen's main action: the lesson footer while playing, a normal button once the footer says Continue. */
export function Main({ checked, label, onPress, disabled, hint }: { checked: boolean; label: string; onPress: () => void; disabled?: boolean; hint?: string | null }) {
  useW2FooterAction(checked ? null : { label, onPress, disabled, hint });
  if (!checked) return null;
  return <div className="mt-3"><Btn full tone="plain" onClick={onPress} disabled={disabled}>{label}</Btn></div>;
}

/**
 * Replaying a lesson keeps the saved work but not the tick. If the saved work is already complete, pass again.
 * It waits a moment so LessonSession has finished opening the screen.
 */
export function usePassAgain(complete: boolean, isChecked: boolean, done: () => void) {
  const fn = useRef(done);
  fn.current = done;
  useEffect(() => {
    if (!complete || isChecked) return;
    const t = window.setTimeout(() => fn.current(), 500);
    return () => window.clearTimeout(t);
  }, [complete, isChecked]);
}

/** Small round of equal cards to pick from. Nothing here is graded. */
export function PickRow({ name, options, picked, onPick, disabled }: { name: string; options: { id: string; emoji?: string; label?: ReactNode }[]; picked: string | null; onPick: (id: string) => void; disabled?: boolean }) {
  return <Tiles name={name} cols={3} items={options.map(o => ({ ...o, label: o.label ?? o.id }))} picked={picked} disabled={disabled} onPick={onPick} />;
}
