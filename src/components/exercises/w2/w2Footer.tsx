import { createContext, useContext, useEffect, useRef } from 'react';

/**
 * One main button per World 2 screen. The screen does not draw its own big button: it hands the
 * action ("Fix it", "Run", "Sign my app"…) to the lesson footer, which shows it in the place of
 * "Check answer". After the answer the same spot becomes Continue.
 */
export interface W2FooterAction {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  /** Small line above the button, e.g. why it is still disabled. */
  hint?: string | null;
}

export type W2FooterSlot = Omit<W2FooterAction, 'onPress'> & { press: () => void };

export const W2FooterContext = createContext<((slot: W2FooterSlot | null) => void) | null>(null);

/** Pass `null` when the screen has no main button right now (e.g. the kid must tap a choice, or an animation runs). */
export function useW2FooterAction(action: W2FooterAction | null) {
  const setSlot = useContext(W2FooterContext);
  const onPress = useRef<(() => void) | undefined>(undefined);
  onPress.current = action?.onPress;

  const label = action?.label ?? null;
  const disabled = !!action?.disabled;
  const hint = action?.hint ?? null;

  useEffect(() => {
    setSlot?.(label === null ? null : { label, disabled, hint, press: () => onPress.current?.() });
  }, [setSlot, label, disabled, hint]);

  useEffect(() => () => setSlot?.(null), [setSlot]);
}
