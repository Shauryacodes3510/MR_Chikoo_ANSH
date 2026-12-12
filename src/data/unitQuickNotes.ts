/**
 * Quick Notes: the short, kid-friendly revision view of each unit.
 *
 * Rules for writing these:
 *  - one idea = one short line (about 10 words or fewer) + one tiny example
 *  - simple words a 9-year-old can read alone
 *  - 3 "remember" lines, 3 quiz questions, nothing else
 *
 * Keyed by `UnitNotes.key` (see unitNotes.ts). Icons are lucide-react names
 * mapped in UnitNotesSheet.
 */

import { UNIT_NOTES } from './unitNotes';

export type QuickIcon =
  | 'bot' | 'brain' | 'database' | 'list' | 'dumbbell' | 'scan' | 'branch' | 'workflow'
  | 'radio' | 'shapes' | 'satellite' | 'memory' | 'message' | 'gauge' | 'trend-up' | 'refresh'
  | 'calendar-x' | 'help' | 'footprints' | 'scale' | 'users' | 'check' | 'alert' | 'rotate'
  | 'tag' | 'list-check' | 'sliders' | 'weight' | 'layers' | 'zap' | 'network' | 'trend-down';

export interface QuickIdea {
  term: string;
  /** What it means, in one short line. */
  line: string;
  /** A tiny example, from the story or real life. */
  eg: string;
  icon: QuickIcon;
}

export interface QuickNotes {
  /** One-line hook under the title. */
  hook: string;
  ideas: QuickIdea[];
  remember: string[];
  quiz: { q: string; a: string }[];
}

export const UNIT_QUICK_NOTES: Record<string, QuickNotes> = {
  'w1-u1': {
    hook: 'How a computer learns, step by step.',
    ideas: [
      { term: 'What is AI?', line: 'A computer that learns from information.', eg: 'Face unlock knows it’s you.', icon: 'bot' },
      { term: 'AI Model', line: 'The AI’s “brain”: input goes in, answer comes out.', eg: 'Jadoo is an AI model.', icon: 'brain' },
      { term: 'Data', line: 'The information AI learns from.', eg: 'Paths, rocks and footprints.', icon: 'database' },
      { term: 'Algorithm', line: 'Clear steps, in the right order.', eg: 'Walk to river → find bridge → cross.', icon: 'list' },
      { term: 'Training', line: 'Learning by seeing lots of examples.', eg: 'Jadoo studied many safe paths.', icon: 'dumbbell' },
      { term: 'Patterns', line: 'Spotting things that repeat.', eg: 'Small footprints = small animal.', icon: 'scan' },
      { term: 'If–Then Rules', line: 'IF this happens, THEN do that.', eg: 'IF water is deep, THEN use the bridge.', icon: 'branch' },
      { term: 'AI Workflow', line: 'Input → Process → Result.', eg: 'Clues in, safe path out.', icon: 'workflow' },
    ],
    remember: [
      'No data = no useful AI.',
      'More data isn’t always better. It must be useful.',
      'Trained AI can still make mistakes.',
    ],
    quiz: [
      { q: 'What does AI need first?', a: 'Data (information).' },
      { q: 'Walk → find bridge → cross. What is this?', a: 'An algorithm.' },
      { q: '“IF water is deep, THEN use the bridge.” What’s the IF part?', a: 'Water is deep.' },
    ],
  },

  'w1-u2': {
    hook: 'How AI uses clues to make smart guesses.',
    ideas: [
      { term: 'Signals', line: 'One useful clue for a decision.', eg: 'That shout? Not our group.', icon: 'radio' },
      { term: 'Multimodal AI', line: 'Uses sound, pictures and text together.', eg: 'In the dark cave: sound + touch.', icon: 'shapes' },
      { term: 'Sensor Fusion', line: 'Mixing sensors so one bad one can’t fool you.', eg: 'GPS weak in a tunnel? Motion helps.', icon: 'satellite' },
      { term: 'AI Memory', line: 'Saving info and using it later.', eg: 'The painted mark on the cave wall.', icon: 'memory' },
      { term: 'Context', line: 'Nearby info that explains a clue.', eg: '“Java”: coffee or code?', icon: 'message' },
      { term: 'Confidence', line: 'How sure the AI is. Not if it’s right!', eg: 'Cat 51% = barely sure.', icon: 'gauge' },
      { term: 'Prediction', line: 'A best guess about what’s next.', eg: 'Which of 3 paths leads out?', icon: 'trend-up' },
      { term: 'Feedback Loop', line: 'Try → check → fix → try again.', eg: '“Not interested” changes your feed.', icon: 'refresh' },
    ],
    remember: [
      'One clue is rarely enough.',
      'Confident does not mean correct.',
      'Good AI changes its mind with new info.',
    ],
    quiz: [
      { q: 'A photo + a typed question. Multimodal?', a: 'Yes: two types of input.' },
      { q: 'AI says “Cat 51%, Dog 49%”. Trust it?', a: 'Not fully. It’s very unsure.' },
      { q: 'Try, check, adjust, repeat. What is it?', a: 'A feedback loop.' },
    ],
  },

  'w1-u3': {
    hook: 'How AI weighs clues and fixes its guesses.',
    ideas: [
      { term: 'Stale Data', line: 'Info that was true, but is now old.', eg: 'Old map: bridge open. Today: closed!', icon: 'calendar-x' },
      { term: 'Uncertainty', line: 'Not 100% sure yet.', eg: 'Bus horn? 60% sure… then 75%.', icon: 'help' },
      { term: 'Evidence', line: 'A clue for or against an idea.', eg: 'Tomy’s diesel trail, Rocky’s bottle.', icon: 'footprints' },
      { term: 'Combining Clues', line: 'Many clues together beat one clue.', eg: 'A fresh footprint counts more.', icon: 'scale' },
      { term: 'Ensemble', line: 'Different checks vote together.', eg: '3 checks all said north-east.', icon: 'users' },
      { term: 'Testing AI', line: 'Check AI on new examples.', eg: 'Wrong at the quarry → now we can fix it.', icon: 'check' },
      { term: 'False Positive', line: 'Saying YES when it’s really NO.', eg: 'A white truck looked like the bus.', icon: 'alert' },
      { term: 'Updating a Guess', line: 'New clue? Change your answer.', eg: 'East → north… class found!', icon: 'rotate' },
    ],
    remember: [
      'Fresh info beats old info.',
      'Clues that agree are stronger.',
      'Test AI on things it hasn’t seen.',
    ],
    quiz: [
      { q: 'Old map says open. New sign says closed. Trust?', a: 'The new sign.' },
      { q: '8 right out of 10. Accuracy?', a: '80%.' },
      { q: 'Smoke alarm beeps for toast. What mistake?', a: 'A false positive.' },
    ],
  },

  'w1-u4': {
    hook: 'A peek inside how an AI brain works.',
    ideas: [
      { term: 'Labels', line: 'The name given to an example.', eg: 'Wrong “bus” labels taught Jadoo wrong.', icon: 'tag' },
      { term: 'Features', line: 'Useful details that help spot things.', eg: 'Wheels + long body = bus.', icon: 'list-check' },
      { term: 'Parameters', line: 'Numbers the AI learns in training.', eg: 'Jadoo’s hidden numbers.', icon: 'sliders' },
      { term: 'Weights', line: 'How much each clue counts.', eg: 'Dark clouds count more than Monday.', icon: 'weight' },
      { term: 'Layers', line: 'Steps that build up an idea.', eg: 'Edges → wheels → “bus!”', icon: 'layers' },
      { term: 'Inference', line: 'Using what it learned on something new.', eg: 'A new photo → “bus”.', icon: 'zap' },
      { term: 'Neurons', line: 'Tiny deciders: multiply, add, pass on.', eg: 'Thousands inside Jadoo.', icon: 'network' },
      { term: 'Loss', line: 'How wrong the answer was.', eg: 'The red error meter going down.', icon: 'trend-down' },
    ],
    remember: [
      'Label = the name. Feature = the clue.',
      'Training changes the AI. Inference just uses it.',
      'Bigger AI isn’t always smarter.',
    ],
    quiz: [
      { q: 'ChatGPT answers your question. Training or inference?', a: 'Inference.' },
      { q: 'What does loss measure?', a: 'How wrong the answer is.' },
      { q: 'Wheels and a long body are…?', a: 'Features.' },
    ],
  },
};

export function getQuickNotes(key: string | undefined | null): QuickNotes | null {
  return (key && UNIT_QUICK_NOTES[key]) || null;
}

// ── Lesson → concept lookup (used by the lesson start screen and the video sheet) ──

export interface LessonConcept {
  term: string;
  line: string;
  eg: string;
  unitNumber: number;
  unitTitle: string;
  /** 1-based lesson number inside the unit. */
  lessonNumber: number;
}

const normTitle = (t: string | undefined | null) =>
  String(t || '').toLowerCase().replace(/[’'"]/g, '').replace(/^(module|lesson)\s+\d+(\.\d+)*:\s*/i, '').replace(/[^a-z0-9]+/g, ' ').trim();

/**
 * The AI idea a lesson teaches, from the unit's Quick Notes. Matches by lesson id first,
 * then by lesson title. Quick-note ideas are in the same order as the unit's concepts.
 */
export function getLessonConcept(lesson: { id?: string | null; title?: string | null } | null | undefined): LessonConcept | null {
  if (!lesson) return null;
  const id = String(lesson.id || '').toLowerCase();
  const title = normTitle(lesson.title);
  for (const notes of UNIT_NOTES) {
    const quick = UNIT_QUICK_NOTES[notes.key];
    if (!quick) continue;
    let idx = title ? notes.concepts.findIndex((c) => normTitle(c.lesson) === title) : -1;
    if (idx < 0 && id) {
      const byId = notes.lessonIds.findIndex((l) => l.toLowerCase() === id);
      if (byId >= 0 && notes.concepts[byId]?.lesson) {
        // lessonIds may not be in lesson order; only trust it when the concept agrees.
        idx = byId;
      }
    }
    const idea = idx >= 0 ? quick.ideas[idx] : undefined;
    if (idea) {
      return { term: idea.term, line: idea.line, eg: idea.eg, unitNumber: notes.unitNumber, unitTitle: notes.title, lessonNumber: idx + 1 };
    }
  }
  return null;
}
