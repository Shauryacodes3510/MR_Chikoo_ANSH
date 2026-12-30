import { screenIdOf } from './engine/store';
import type { BrainLessonDef } from './types';

const TRY_RULES = 'Keep my existing UI. Use sample data and a local mock by default. Never ask me to paste secrets into chat. Show what changed and one test. Do not publish or spend money.';

/** Turns a short lesson definition into the shape LessonSession plays. */
export function defineLesson(d: BrainLessonDef) {
  return {
    id: `les_w4u2l${d.n}`,
    module_id: 'w4_u2_brain',
    title: d.title,
    description: d.description,
    difficulty: 'Easy',
    xp_reward: 100,
    order_index: d.n - 1,
    n: d.n,
    tryPrompt: `${d.tryPrompt} ${TRY_RULES}`,
    challenges: d.screens.map((s, i) => ({
      id: screenIdOf(d.n, i + 1),
      type: 'w2_brain',
      xpValue: 10,
      difficulty: 'easy',
      question: s.q,
      brain: { lesson: d.n, screen: i + 1, level: s.level },
      explanation: { text: s.why, audioUrl: '', audioDuration: 0 },
    })),
  };
}
export type BrainLesson = ReturnType<typeof defineLesson>;
