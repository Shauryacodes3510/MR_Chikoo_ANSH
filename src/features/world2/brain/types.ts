import type { FC } from 'react';

/** Props of every Unit 2 screen. Call `done()` once the row's success condition is met. */
export interface BrainScreenProps {
  /** e.g. "w2.u2.l03.s05": the key for useDraft / useMisses. */
  id: string;
  /** Already passed (also after Back or refresh): show the finished state, still playable. */
  isChecked: boolean;
  done: () => void;
}
export type BrainScreen = FC<BrainScreenProps>;
/** Each `lNN/screens.tsx` exports `SCREENS`, one entry per screen number. */
export type BrainScreens = Record<number, BrainScreen>;

export interface BrainScreenDef {
  /** The learner line, shown in Chikoo's speech bubble. */
  q: string;
  /** Why the answer is right (the Explain sheet). */
  why: string;
  level: 1 | 2 | 3;
}
export interface BrainLessonDef { n: number; title: string; description: string; tryPrompt: string; screens: BrainScreenDef[] }
