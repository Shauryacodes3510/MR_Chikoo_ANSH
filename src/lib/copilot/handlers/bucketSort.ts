/**
 * AI Copilot handler for c5_bucket_sort.
 * Supports BOTH real DB shapes:
 *   Shape A: { question, buckets: string[], items: string[] }
 *   Shape B: { question, buckets: { id, label }[], items: { id, text, correctBucket }[] }
 */
import type { DiffEntry, HandlerOutcome, ScreenHandler, ScreenLike } from '../types';
import { checkFieldNames, getExplanationText, isPlainObject, readText, sameValue, withExplanationText } from '../shared';

export const BUCKET_SORT_TYPES = ['c5_bucket_sort'] as const;
const FIELDS = ['question', 'buckets', 'items', 'mascotMessage', 'explanation', 'xpValue', 'difficulty'] as const;
const LIMITS = { question: 600, label: 120, item: 200, explanation: 2000, mascot: 300, xpMax: 1000 };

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

  const rawBuckets = screen.buckets;
  const rawItems = screen.items;
  const bucketsAreStrings = Array.isArray(rawBuckets) && rawBuckets.length >= 2 && rawBuckets.every(b => typeof b === 'string');
  const bucketsAreObjects = Array.isArray(rawBuckets) && rawBuckets.length >= 2 && rawBuckets.every(b => isPlainObject(b) && typeof b.label === 'string');
  const itemsAreStrings = Array.isArray(rawItems) && rawItems.length >= 2 && rawItems.every(i => typeof i === 'string');
  const itemsAreObjects = Array.isArray(rawItems) && rawItems.length >= 2 && rawItems.every(i => isPlainObject(i) && typeof i.text === 'string');

  if ((!bucketsAreStrings && !bucketsAreObjects) || (!itemsAreStrings && !itemsAreObjects)) {
    errors.push('This screen has an unexpected buckets/items format and cannot be edited.');
  }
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

  if ('buckets' in fields) {
    const incoming = fields.buckets;
    if (!Array.isArray(incoming) || incoming.length !== rawBuckets.length) {
      errors.push(`"buckets" must keep the same count (${rawBuckets.length}).`);
    } else {
      const oldLabels = bucketsAreStrings ? (rawBuckets as string[]) : (rawBuckets as any[]).map(b => b.label);
      const cleaned: string[] = [];
      for (let i = 0; i < incoming.length; i++) {
        const val = isPlainObject(incoming[i]) && typeof incoming[i].label === 'string' ? incoming[i].label : incoming[i];
        const r = readText(`buckets[${i}]`, val, LIMITS.label);
        if (r.error) errors.push(r.error);
        else cleaned.push(r.value as string);
      }
      if (cleaned.length === incoming.length && !sameValue(cleaned, oldLabels)) {
        diff.push({ field: 'buckets', before: oldLabels, after: cleaned, sensitive: false });
        next.buckets = bucketsAreStrings
          ? cleaned
          : (rawBuckets as any[]).map((b, i) => ({ ...b, label: cleaned[i] }));
        spokenTextChanged = true;
      }
    }
  }

  if ('items' in fields) {
    const incoming = fields.items;
    if (!Array.isArray(incoming) || incoming.length !== rawItems.length) {
      errors.push(`"items" must keep the same count (${rawItems.length}).`);
    } else {
      const oldTexts = itemsAreStrings ? (rawItems as string[]) : (rawItems as any[]).map(it => it.text);
      const cleaned: string[] = [];
      for (let i = 0; i < incoming.length; i++) {
        const val = isPlainObject(incoming[i]) && typeof incoming[i].text === 'string' ? incoming[i].text : incoming[i];
        const r = readText(`items[${i}]`, val, LIMITS.item);
        if (r.error) errors.push(r.error);
        else cleaned.push(r.value as string);
      }
      if (cleaned.length === incoming.length && !sameValue(cleaned, oldTexts)) {
        diff.push({ field: 'items', before: oldTexts, after: cleaned, sensitive: false });
        next.items = itemsAreStrings
          ? cleaned
          : (rawItems as any[]).map((it, i) => ({ ...it, text: cleaned[i] }));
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

export const bucketSortHandler: ScreenHandler = {
  actionName: 'updateBucketSort',
  types: BUCKET_SORT_TYPES,
  plan,
};
