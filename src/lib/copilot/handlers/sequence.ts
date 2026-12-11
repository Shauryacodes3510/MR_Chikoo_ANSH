/**
 * AI Copilot handler for c7_sequence_builder, c6_timeline_sort, and legacy sort_sequence.
 * Verified DB shapes:
 *   c7_sequence_builder: { id, type, question, steps: string[], correctOrder: string[] }
 *   c6_timeline_sort:    { id, type, question, items: string[], correctOrder: number[] }
 */
import type { DiffEntry, HandlerOutcome, ScreenHandler, ScreenLike } from '../types';
import { checkFieldNames, getExplanationText, readText, sameValue, withExplanationText } from '../shared';

export const SEQUENCE_TYPES = ['c7_sequence_builder', 'c6_timeline_sort', 'sort_sequence'] as const;
const FIELDS = ['question', 'steps', 'correctOrder', 'mascotMessage', 'explanation', 'xpValue', 'difficulty'] as const;
const LIMITS = { question: 600, step: 240, explanation: 2000, mascot: 300, xpMax: 1000 };

const fail = (errors: string[]): HandlerOutcome => ({
  errors,
  warnings: [],
  diff: [],
  mirrorsWritten: [],
  spokenTextChanged: false,
});

const plan = (screen: ScreenLike, fields: Record<string, unknown>): HandlerOutcome => {
  const errors = checkFieldNames(fields, FIELDS, screen.type);
  if (Object.keys(fields).length === 0) errors.push('No fields to change.');

  const usesItems = !Array.isArray(screen.steps) && Array.isArray(screen.items);
  const stepKey = usesItems ? 'items' : 'steps';
  const currentSteps = usesItems ? screen.items : screen.steps;
  const stepsOk = Array.isArray(currentSteps) && currentSteps.length >= 2 && currentSteps.every(s => typeof s === 'string');
  if (!stepsOk) errors.push('This screen has an unexpected steps/items format and cannot be edited.');
  if (errors.length) return fail(errors);

  const oldSteps = currentSteps as string[];
  const diff: DiffEntry[] = [];
  let next: ScreenLike = { ...screen };
  let spokenTextChanged = false;
  let mirrorsWritten: string[] = [];

  if ('question' in fields) {
    const r = readText('question', fields.question, LIMITS.question);
    if (r.error) errors.push(r.error);
    else if (r.value !== screen.question) {
      diff.push({ field: 'question', before: screen.question, after: r.value, sensitive: false });
      next.question = r.value;
      spokenTextChanged = true;
    }
  }

  let finalSteps = oldSteps;
  if ('steps' in fields) {
    const raw = fields.steps;
    if (!Array.isArray(raw)) {
      errors.push('"steps" must be an array of strings.');
    } else if (raw.length !== oldSteps.length) {
      errors.push(`"steps" must keep the same count (${oldSteps.length}), got ${raw.length}.`);
    } else {
      const cleaned: string[] = [];
      for (let i = 0; i < raw.length; i++) {
        const r = readText(`steps[${i}]`, raw[i], LIMITS.step);
        if (r.error) errors.push(r.error);
        else cleaned.push(r.value as string);
      }
      if (cleaned.length === raw.length && !sameValue(cleaned, oldSteps)) {
        finalSteps = cleaned;
        diff.push({ field: stepKey, before: oldSteps, after: cleaned, sensitive: false });
        next[stepKey] = cleaned;
        spokenTextChanged = true;

        // If correctOrder is string[] matching oldSteps, keep it synced to new step texts unless explicitly provided
        if (!('correctOrder' in fields) && Array.isArray(screen.correctOrder) && screen.correctOrder.every(x => typeof x === 'string')) {
          const mappedOrder = (screen.correctOrder as string[]).map(oldStr => {
            const idx = oldSteps.indexOf(oldStr);
            return idx >= 0 ? cleaned[idx] : oldStr;
          });
          next.correctOrder = mappedOrder;
        }
      }
    }
  }

  if ('correctOrder' in fields) {
    const rawOrder = fields.correctOrder;
    if (!Array.isArray(rawOrder) || rawOrder.length !== finalSteps.length) {
      errors.push(`"correctOrder" must have length ${finalSteps.length}.`);
    } else if (rawOrder.every(x => typeof x === 'number')) {
      const sorted = [...(rawOrder as number[])].sort((a, b) => a - b);
      const valid = sorted.every((v, idx) => v === idx);
      if (!valid) errors.push('"correctOrder" indices must be a permutation of 0..N-1.');
      else if (!sameValue(rawOrder, screen.correctOrder)) {
        diff.push({ field: 'correctOrder', before: screen.correctOrder, after: rawOrder, sensitive: true });
        next.correctOrder = rawOrder;
      }
    } else if (rawOrder.every(x => typeof x === 'string')) {
      const aSorted = [...(rawOrder as string[])].sort();
      const bSorted = [...finalSteps].sort();
      if (!sameValue(aSorted, bSorted)) errors.push('"correctOrder" must contain the exact same strings as steps.');
      else if (!sameValue(rawOrder, screen.correctOrder)) {
        diff.push({ field: 'correctOrder', before: screen.correctOrder, after: rawOrder, sensitive: true });
        next.correctOrder = rawOrder;
      }
    } else {
      errors.push('"correctOrder" must be an array of strings or indices.');
    }
  }

  if ('explanation' in fields) {
    const r = readText('explanation', fields.explanation, LIMITS.explanation);
    if (r.error) errors.push(r.error);
    else if (r.value !== getExplanationText(screen)) {
      diff.push({ field: 'explanation', before: getExplanationText(screen), after: r.value, sensitive: false });
      const res = withExplanationText(next, r.value as string);
      next = res.screen;
      mirrorsWritten = res.mirrorsWritten;
      spokenTextChanged = true;
    }
  }

  if ('mascotMessage' in fields) {
    const r = readText('mascotMessage', fields.mascotMessage, LIMITS.mascot, { allowEmpty: true });
    if (r.error) errors.push(r.error);
    else if (r.value !== (screen.mascotMessage ?? '')) {
      diff.push({ field: 'mascotMessage', before: screen.mascotMessage, after: r.value, sensitive: false });
      next.mascotMessage = r.value;
      spokenTextChanged = true;
    }
  }

  if ('xpValue' in fields) {
    const xp = fields.xpValue;
    if (typeof xp !== 'number' || !Number.isInteger(xp) || xp < 0 || xp > LIMITS.xpMax) {
      errors.push(`"xpValue" must be an integer between 0 and ${LIMITS.xpMax}.`);
    } else if (xp !== screen.xpValue) {
      diff.push({ field: 'xpValue', before: screen.xpValue, after: xp, sensitive: true });
      next.xpValue = xp;
    }
  }

  if ('difficulty' in fields) {
    const d = fields.difficulty;
    if (typeof d !== 'string' || !['easy', 'medium', 'hard'].includes(d.toLowerCase())) {
      errors.push('"difficulty" must be easy, medium or hard.');
    } else if (d !== screen.difficulty) {
      diff.push({ field: 'difficulty', before: screen.difficulty, after: d, sensitive: true });
      next.difficulty = d;
    }
  }

  if (errors.length) return fail(errors);
  return { errors: [], warnings: [], diff, next, mirrorsWritten, spokenTextChanged };
};

export const sequenceHandler: ScreenHandler = {
  actionName: 'updateSequence',
  types: SEQUENCE_TYPES,
  plan,
};
