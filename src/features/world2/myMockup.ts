import { W2_COLORS, colorOf } from './pageKit';
import type { MockSpec, W2MockupMatchConfig } from './w2Types';

/**
 * The kid's own mockup: drawn in Lesson 4 (w2_mockup_draw), sent to the AI and fixed in Lesson 5.
 * Kept in localStorage so it carries across lessons on the same device.
 */
const KEY = 'w2_my_mockup_v1';

export const DEFAULT_MOCKUP: MockSpec = {
  title: 'Quiz Time', emoji: '❓', accent: 'blue', headerSize: 'big', layout: 'list',
  buttonText: 'Start ▶', buttonShape: 'round', dark: false,
};

export function saveMyMockup(spec: MockSpec) {
  try { localStorage.setItem(KEY, JSON.stringify(spec)); } catch { /* storage full or blocked */ }
}

export function loadMyMockup(): MockSpec | null {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (s && typeof s.title === 'string' && W2_COLORS.some(c => c.id === s.accent)) return { ...DEFAULT_MOCKUP, ...s };
  } catch { /* ignore */ }
  return null;
}

/**
 * A "the AI got it a bit wrong" round built from the kid's own mockup:
 * the AI used the wrong colour and the wrong layout; the kid taps the clear fixes.
 */
export function fixRoundFromMine(target: MockSpec): Pick<W2MockupMatchConfig, 'target' | 'start' | 'fixes'> {
  const wrongColor = W2_COLORS.find(c => c.id !== target.accent && c.id !== 'pink')?.id || 'green';
  const otherLayout = target.layout === 'grid' ? 'list' : 'grid';
  const otherHeader = target.headerSize === 'big' ? 'small' : 'big';
  return {
    target,
    start: { ...target, accent: wrongColor, layout: otherLayout },
    fixes: [
      { text: `Make the colour ${colorOf(target.accent).label.toLowerCase()}`, change: { accent: target.accent } },
      { text: target.layout === 'grid' ? 'Show the items as cards' : 'Show the items as a list', change: { layout: target.layout } },
      { text: 'Make it better', change: null, why: 'Better how? The AI guessed and got it wrong!' },
      { text: `Make the header ${otherHeader}`, change: { headerSize: otherHeader }, why: 'The header was already right! Look at your mockup.' },
    ],
  };
}
