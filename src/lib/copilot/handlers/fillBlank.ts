/**
 * AI Copilot handler for c2_fill_in_blank (and legacy fill_in_blank).
 * Verified DB shape: { id, type, question (with [BLANK]), options: string[], correctAnswer: string, explanation, mascotMessage, xpValue, difficulty }.
 */
import type { DiffEntry, HandlerOutcome, ScreenHandler, ScreenLike } from '../types';
import { checkFieldNames, getExplanationText, readText, sameValue, withExplanationText } from '../shared';

export const FILL_BLANK_TYPES = ['c2_fill_in_blank', 'fill_in_blank'] as const;
const FIELDS = ['question', 'options', 'correctOptionIndex', 'mascotMessage', 'explanation', 'xpValue', 'difficulty'] as const;
const LIMITS = { question: 600, option: 200, explanation: 2000, mascot: 300, xpMax: 1000 };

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

  const currentOptions = screen.options;
  const optionsOk = Array.isArray(currentOptions) && currentOptions.length >= 2 && currentOptions.every(o => typeof o === 'string');
  if (!optionsOk) errors.push('This screen has an unexpected options format and cannot be edited.');
  if (errors.length) return fail(errors);

  const oldOptions = currentOptions as string[];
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

  let finalOptions = oldOptions;
  if ('options' in fields) {
    const raw = fields.options;
    if (!Array.isArray(raw)) {
      errors.push('"options" must be an array of strings.');
    } else if (raw.length !== oldOptions.length) {
      errors.push(`"options" must keep the same count (${oldOptions.length}), got ${raw.length}.`);
    } else {
      const cleaned: string[] = [];
      for (let i = 0; i < raw.length; i++) {
        const r = readText(`options[${i}]`, raw[i], LIMITS.option);
        if (r.error) errors.push(r.error);
        else cleaned.push(r.value as string);
      }
      if (cleaned.length === raw.length) {
        const lower = cleaned.map(o => o.toLowerCase());
        if (new Set(lower).size !== lower.length) errors.push('"options" must all be different.');
        else if (!sameValue(cleaned, oldOptions)) {
          finalOptions = cleaned;
          diff.push({ field: 'options', before: oldOptions, after: cleaned, sensitive: false });
          next.options = cleaned;
          spokenTextChanged = true;
        }
      }
    }
  }

  const oldIndex = typeof screen.correctAnswer === 'string' ? oldOptions.indexOf(screen.correctAnswer) : -1;
  let targetIndex = oldIndex;
  if ('correctOptionIndex' in fields) {
    const idx = fields.correctOptionIndex;
    if (typeof idx !== 'number' || !Number.isInteger(idx) || idx < 0 || idx >= finalOptions.length) {
      errors.push(`"correctOptionIndex" must be an integer between 0 and ${finalOptions.length - 1}.`);
    } else {
      targetIndex = idx;
    }
  }

  if (errors.length === 0 && targetIndex >= 0) {
    const newCorrect = finalOptions[targetIndex];
    if (newCorrect !== screen.correctAnswer) {
      const indexChanged = 'correctOptionIndex' in fields && targetIndex !== oldIndex;
      diff.push({ field: 'correctAnswer', before: screen.correctAnswer, after: newCorrect, sensitive: indexChanged });
      if (!indexChanged && 'options' in fields) {
        warnings.push(`Correct answer text updated to "${newCorrect}" (same option #${targetIndex + 1}).`);
      }
      next.correctAnswer = newCorrect;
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

export const fillBlankHandler: ScreenHandler = {
  actionName: 'updateFillBlank',
  types: FILL_BLANK_TYPES,
  plan,
};
