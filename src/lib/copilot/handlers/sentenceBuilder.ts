/**
 * AI Copilot handler for c3_sentence_builder.
 * Verified DB shape: { id, type, question, targetSentence, chipsCorrect: string[], chipsDistractor: string[], explanation, mascotMessage, xpValue, difficulty }.
 */
import type { DiffEntry, HandlerOutcome, ScreenHandler, ScreenLike } from '../types';
import { checkFieldNames, getExplanationText, readText, sameValue, withExplanationText } from '../shared';

export const SENTENCE_BUILDER_TYPES = ['c3_sentence_builder'] as const;
const FIELDS = ['question', 'targetSentence', 'chipsCorrect', 'chipsDistractor', 'mascotMessage', 'explanation', 'xpValue', 'difficulty'] as const;
const LIMITS = { question: 600, sentence: 400, chip: 100, explanation: 2000, mascot: 300, xpMax: 1000 };

const fail = (errors: string[]): HandlerOutcome => ({
  errors,
  warnings: [],
  diff: [],
  mirrorsWritten: [],
  spokenTextChanged: false,
});

const readChipList = (name: string, val: unknown, minLen: number, errors: string[]): string[] | null => {
  if (!Array.isArray(val) || val.length < minLen) {
    errors.push(`"${name}" must be an array with at least ${minLen} item(s).`);
    return null;
  }
  const out: string[] = [];
  for (let i = 0; i < val.length; i++) {
    const r = readText(`${name}[${i}]`, val[i], LIMITS.chip);
    if (r.error) errors.push(r.error);
    else out.push(r.value as string);
  }
  return out.length === val.length ? out : null;
};

const plan = (screen: ScreenLike, fields: Record<string, unknown>): HandlerOutcome => {
  const errors = checkFieldNames(fields, FIELDS, screen.type);
  if (Object.keys(fields).length === 0) errors.push('No fields to change.');
  if (errors.length) return fail(errors);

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

  if ('targetSentence' in fields) {
    const r = readText('targetSentence', fields.targetSentence, LIMITS.sentence);
    if (r.error) errors.push(r.error);
    else if (r.value !== screen.targetSentence) {
      diff.push({ field: 'targetSentence', before: screen.targetSentence, after: r.value, sensitive: true });
      next.targetSentence = r.value;
      spokenTextChanged = true;
    }
  }

  if ('chipsCorrect' in fields) {
    const cleaned = readChipList('chipsCorrect', fields.chipsCorrect, 2, errors);
    if (cleaned && !sameValue(cleaned, screen.chipsCorrect)) {
      diff.push({ field: 'chipsCorrect', before: screen.chipsCorrect, after: cleaned, sensitive: true });
      next.chipsCorrect = cleaned;
    }
  }

  if ('chipsDistractor' in fields) {
    const cleaned = readChipList('chipsDistractor', fields.chipsDistractor, 0, errors);
    if (cleaned && !sameValue(cleaned, screen.chipsDistractor)) {
      diff.push({ field: 'chipsDistractor', before: screen.chipsDistractor, after: cleaned, sensitive: false });
      next.chipsDistractor = cleaned;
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

export const sentenceBuilderHandler: ScreenHandler = {
  actionName: 'updateSentenceBuilder',
  types: SENTENCE_BUILDER_TYPES,
  plan,
};
