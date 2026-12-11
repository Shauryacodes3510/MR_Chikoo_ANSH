/**
 * AI Copilot handler for c4_concept_matcher (and legacy match_pairs).
 * Verified DB shape: { id, type, question, pairs: [{ left, right }], explanation, mascotMessage, xpValue, difficulty }.
 */
import type { DiffEntry, HandlerOutcome, ScreenHandler, ScreenLike } from '../types';
import { checkFieldNames, getExplanationText, isPlainObject, readText, sameValue, withExplanationText } from '../shared';

export const MATCHER_TYPES = ['c4_concept_matcher', 'match_pairs'] as const;
const FIELDS = ['question', 'pairs', 'mascotMessage', 'explanation', 'xpValue', 'difficulty'] as const;
const LIMITS = { question: 600, pairSide: 200, explanation: 2000, mascot: 300, xpMax: 1000 };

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

  const currentPairs = screen.pairs;
  const pairsOk =
    Array.isArray(currentPairs) &&
    currentPairs.length >= 2 &&
    currentPairs.every((p) => isPlainObject(p) && typeof p.left === 'string' && typeof p.right === 'string');
  if (!pairsOk) errors.push('This screen has an unexpected pairs format and cannot be edited.');
  if (errors.length) return fail(errors);

  const oldPairs = currentPairs as Array<{ left: string; right: string }>;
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

  if ('pairs' in fields) {
    const raw = fields.pairs;
    if (!Array.isArray(raw)) {
      errors.push('"pairs" must be an array of { left, right } objects.');
    } else if (raw.length !== oldPairs.length) {
      errors.push(`"pairs" must keep the same count (${oldPairs.length}), got ${raw.length}.`);
    } else {
      const cleaned: Array<{ left: string; right: string }> = [];
      for (let i = 0; i < raw.length; i++) {
        const item = raw[i];
        if (!isPlainObject(item)) {
          errors.push(`pairs[${i}] must be an object with left and right.`);
          continue;
        }
        const l = readText(`pairs[${i}].left`, item.left, LIMITS.pairSide);
        const r = readText(`pairs[${i}].right`, item.right, LIMITS.pairSide);
        if (l.error) errors.push(l.error);
        if (r.error) errors.push(r.error);
        if (!l.error && !r.error) {
          cleaned.push({ left: l.value as string, right: r.value as string });
        }
      }
      if (cleaned.length === raw.length && !sameValue(cleaned, oldPairs)) {
        diff.push({ field: 'pairs', before: oldPairs, after: cleaned, sensitive: false });
        next.pairs = cleaned;
        spokenTextChanged = true;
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
  return { errors: [], warnings: [], diff, next, mirrorsWritten, spokenTextChanged };
};

export const matcherHandler: ScreenHandler = {
  actionName: 'updateMatcher',
  types: MATCHER_TYPES,
  plan,
};
