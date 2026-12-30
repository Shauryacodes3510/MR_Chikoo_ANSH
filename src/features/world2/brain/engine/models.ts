/** Fictional model cards. Keep them the same in every lesson. */
export type ModelId = 'flash' | 'smart' | 'deep';

export interface ModelCard {
  id: ModelId;
  name: string;
  emoji: string;
  credits: number;
  speed: 'Fastest' | 'Medium' | 'Slowest';
  gives: string;
}

export const MODELS: Record<ModelId, ModelCard> = {
  flash: { id: 'flash', name: 'Flash', emoji: '⚡', credits: 1, speed: 'Fastest', gives: 'Answer only' },
  smart: { id: 'smart', name: 'Smart', emoji: '🧠', credits: 2, speed: 'Medium', gives: 'Explains the steps' },
  deep: { id: 'deep', name: 'Deep', emoji: '🔬', credits: 5, speed: 'Slowest', gives: 'Steps + checks the answer' },
};
export const MODEL_LIST = [MODELS.flash, MODELS.smart, MODELS.deep];

/** "Explain 26 × 12" in each practice model. */
export const SUM_REPLY: Record<ModelId, string[]> = {
  flash: ['312'],
  smart: ['26 × 10 = 260', '26 × 2 = 52', '260 + 52 = 312'],
  deep: ['26 × 10 = 260', '26 × 2 = 52', '260 + 52 = 312', 'Check: 312 ÷ 12 = 26 ✓'],
};
