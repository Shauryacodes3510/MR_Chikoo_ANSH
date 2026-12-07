/**
 * AI Copilot handler for c15_drag_complete_diagram.
 * Verified DB shape: { id, type, question, diagramUrl (LOCKED), draggableParts: string[], explanation, mascotMessage, xpValue, difficulty }.
 */
import type { DiffEntry, HandlerOutcome, ScreenHandler, ScreenLike } from '../types';
import { checkFieldNames, getExplanationText, readText, sameValue, withExplanationText } from '../shared';

export const DIAGRAM_TYPES = ['c15_drag_complete_diagram'] as const;
const FIELDS = ['question', 'draggableParts', 'mascotMessage', 'explanation', 'xpValue', 'difficulty'] as const;
const LIMITS = { question: 600, part: 120, explanation: 2000, mascot: 300, xpMax: 1000 };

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

  const currentParts = screen.draggableParts;
  const partsOk = Array.isArray(currentParts) && currentParts.length >= 2 && currentParts.every(p => typeof p === 'string');
  if (!partsOk) errors.push('This screen has an unexpected draggableParts format and cannot be edited.');
  if (errors.length) return fail(errors);

  const oldParts = currentParts as string[];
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

  if ('draggableParts' in fields) {
    const raw = fields.draggableParts;
    if (!Array.isArray(raw) || raw.length !== oldParts.length) {
      errors.push(`"draggableParts" must keep the same count (${oldParts.length}).`);
    } else {
      const cleaned: string[] = [];
      for (let i = 0; i < raw.length; i++) {
        const r = readText(`draggableParts[${i}]`, raw[i], LIMITS.part);
        if (r.error) errors.push(r.error);
        else cleaned.push(r.value as string);
      }
      if (cleaned.length === raw.length && !sameValue(cleaned, oldParts)) {
        diff.push({ field: 'draggableParts', before: oldParts, after: cleaned, sensitive: false });
        next.draggableParts = cleaned;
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

export const diagramHandler: ScreenHandler = {
  actionName: 'updateDiagram',
  types: DIAGRAM_TYPES,
  plan,
};
