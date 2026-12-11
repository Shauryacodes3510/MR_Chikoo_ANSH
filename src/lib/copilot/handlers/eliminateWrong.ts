/**
 * AI Copilot handler for c16_eliminate_wrong.
 * Supports BOTH production shapes:
 *   1. String options: { id, type, question, options: string[], correctAnswer: string, ... }
 *   2. Object options: { id, type, question, options: { id, text, isCorrect }[], ... } (e.g. "The Bus Ride" screen 7)
 */
import type { DiffEntry, HandlerOutcome, ScreenHandler, ScreenLike } from '../types';
import { checkFieldNames, getExplanationText, isPlainObject, readText, sameValue, withExplanationText } from '../shared';

export const ELIMINATE_WRONG_TYPES = ['c16_eliminate_wrong'] as const;
const FIELDS = ['question', 'options', 'correctOptionIndex', 'mascotMessage', 'explanation', 'xpValue', 'difficulty'] as const;
const LIMITS = { question: 600, option: 300, explanation: 2000, mascot: 300, xpMax: 1000 };

const fail = (errors: string[]): HandlerOutcome => ({
  errors,
  warnings: [],
  diff: [],
  mirrorsWritten: [],
  spokenTextChanged: false,
});

interface OptionObj {
  id?: string;
  text: string;
  isCorrect?: boolean;
  [key: string]: unknown;
}

const isStringOptionList = (v: unknown): v is string[] =>
  Array.isArray(v) && v.length >= 2 && v.every(o => typeof o === 'string');

const isObjectOptionList = (v: unknown): v is OptionObj[] =>
  Array.isArray(v) && v.length >= 2 && v.every(o => isPlainObject(o) && typeof o.text === 'string');

const plan = (screen: ScreenLike, fields: Record<string, unknown>): HandlerOutcome => {
  const errors = checkFieldNames(fields, FIELDS, screen.type);
  if (Object.keys(fields).length === 0) errors.push('No fields to change.');

  const currentOptions = screen.options;
  const isStrings = isStringOptionList(currentOptions);
  const isObjects = !isStrings && isObjectOptionList(currentOptions);
  if (!isStrings && !isObjects) errors.push('This screen has an unexpected options format and cannot be edited.');
  if (errors.length) return fail(errors);

  const oldTexts = isStrings
    ? (currentOptions as string[])
    : (currentOptions as OptionObj[]).map(o => o.text);

  const warnings: string[] = [];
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

  let finalTexts = oldTexts;
  let nextObjectOptions: OptionObj[] | null = isObjects
    ? (currentOptions as OptionObj[]).map(o => ({ ...o }))
    : null;

  if ('options' in fields) {
    const raw = fields.options;
    if (!Array.isArray(raw)) {
      errors.push('"options" must be an array.');
    } else if (raw.length !== oldTexts.length) {
      errors.push(`"options" must keep the same count (${oldTexts.length}), got ${raw.length}.`);
    } else {
      const cleaned: string[] = [];
      for (let i = 0; i < raw.length; i++) {
        const rawItem = raw[i];
        const textVal = isPlainObject(rawItem) && typeof rawItem.text === 'string' ? rawItem.text : rawItem;
        const r = readText(`options[${i}]`, textVal, LIMITS.option);
        if (r.error) errors.push(r.error);
        else cleaned.push(r.value as string);
      }
      if (cleaned.length === raw.length) {
        const lower = cleaned.map(o => o.toLowerCase());
        if (new Set(lower).size !== lower.length) errors.push('"options" must all be different.');
        else if (!sameValue(cleaned, oldTexts)) {
          finalTexts = cleaned;
          diff.push({ field: 'options', before: oldTexts, after: cleaned, sensitive: false });
          if (isStrings) {
            next.options = cleaned;
          } else if (nextObjectOptions) {
            nextObjectOptions = nextObjectOptions.map((o, i) => ({ ...o, text: cleaned[i] }));
            next.options = nextObjectOptions;
          }
          spokenTextChanged = true;
        }
      }
    }
  }

  if (isStrings) {
    const oldIndex = typeof screen.correctAnswer === 'string' ? oldTexts.indexOf(screen.correctAnswer) : -1;
    let targetIndex = oldIndex;
    if ('correctOptionIndex' in fields) {
      const idx = fields.correctOptionIndex;
      if (typeof idx !== 'number' || !Number.isInteger(idx) || idx < 0 || idx >= finalTexts.length) {
        errors.push(`"correctOptionIndex" must be an integer between 0 and ${finalTexts.length - 1}.`);
      } else {
        targetIndex = idx;
      }
    }

    if (errors.length === 0 && targetIndex >= 0) {
      const newCorrect = finalTexts[targetIndex];
      if (newCorrect !== screen.correctAnswer) {
        const indexChanged = 'correctOptionIndex' in fields && targetIndex !== oldIndex;
        diff.push({ field: 'correctAnswer', before: screen.correctAnswer, after: newCorrect, sensitive: indexChanged });
        if (!indexChanged && 'options' in fields) {
          warnings.push(`Correct answer text updated to "${newCorrect}" (same option #${targetIndex + 1}).`);
        }
        next.correctAnswer = newCorrect;
      }
    }
  } else if (nextObjectOptions) {
    const oldIndex = nextObjectOptions.findIndex(o => o.isCorrect === true);
    if ('correctOptionIndex' in fields) {
      const idx = fields.correctOptionIndex;
      if (typeof idx !== 'number' || !Number.isInteger(idx) || idx < 0 || idx >= finalTexts.length) {
        errors.push(`"correctOptionIndex" must be an integer between 0 and ${finalTexts.length - 1}.`);
      } else if (idx !== oldIndex || nextObjectOptions.filter(o => o.isCorrect === true).length !== 1) {
        diff.push({
          field: 'correctAnswer',
          before: oldIndex >= 0 ? oldTexts[oldIndex] : null,
          after: finalTexts[idx],
          sensitive: true,
        });
        nextObjectOptions = nextObjectOptions.map((o, i) => ({ ...o, isCorrect: i === idx }));
        next.options = nextObjectOptions;
      }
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
  return { errors: [], warnings, diff, next, mirrorsWritten, spokenTextChanged };
};

export const eliminateWrongHandler: ScreenHandler = {
  actionName: 'updateEliminateWrong',
  types: ELIMINATE_WRONG_TYPES,
  plan,
};
