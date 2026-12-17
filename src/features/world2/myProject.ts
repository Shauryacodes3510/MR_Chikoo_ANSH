/**
 * The kid's own World 2 project drafts in localStorage.
 *   - Lesson 1.8: the 3 maker steps (pick → design → me) and the publish screens share `w2_my_project_v1`.
 *   - Lesson 1.10 boss "Chikoo's Home": its own draft `w2_my_home_v1` (HOME_KEY), so it never overwrites 1.8.
 * Every function takes an optional key; the default is the 1.8 draft.
 */
import { defaultProject, sanitizeProject, type W2ProjectData, type W2Template } from './projectKit';
import { loadMyQuiz, DEFAULT_QUIZ } from './myQuiz';

const KEY = 'w2_my_project_v1';
/** Lesson 1.10 "Chikoo's Home" draft. */
export const HOME_KEY = 'w2_my_home_v1';

/** Only our own draft keys are allowed (config can pass one in). */
export function draftKeyOf(key?: string): string {
  return typeof key === 'string' && /^w2_my_[a-z0-9_]{1,40}$/.test(key) ? key : KEY;
}

export interface MyProjectDraft {
  project: W2ProjectData;
  /** Set after the first publish; update mode (v2) reuses it. */
  slug?: string;
  url?: string;
  version?: number;
  showcase?: boolean;
}

/** A fresh project for a template. The Quiz starts with the kid's own 1.6 question. */
export function startProject(template: W2Template): W2ProjectData {
  const p = defaultProject(template);
  if (template === 'quiz') {
    const q = loadMyQuiz();
    const mine = q !== DEFAULT_QUIZ;
    p.content = { topic: '', questions: [mine ? { q: q.question, a: q.answer, w: q.wrong } : { q: '', a: '', w: '' }] };
  }
  return p;
}

/** A fresh Chikoo's Home. The maker (name, age, hobby, dream) comes from the 1.8 project if there is one. */
export function startHome(): W2ProjectData {
  const p = defaultProject('home');
  const mine = loadMyProject()?.project.maker;
  if (mine) p.maker = { ...mine };
  return p;
}

export function loadMyProject(key?: string): MyProjectDraft | null {
  try {
    const raw = JSON.parse(localStorage.getItem(draftKeyOf(key)) || 'null');
    if (!raw || typeof raw !== 'object' || !raw.project) return null;
    const d: MyProjectDraft = { project: sanitizeProject(raw.project) };
    if (typeof raw.slug === 'string' && /^[A-Za-z0-9_-]{4,32}$/.test(raw.slug)) d.slug = raw.slug;
    if (typeof raw.url === 'string') d.url = raw.url;
    if (typeof raw.version === 'number') d.version = raw.version;
    if (typeof raw.showcase === 'boolean') d.showcase = raw.showcase;
    return d;
  } catch {
    return null;
  }
}

export function saveMyProject(d: MyProjectDraft, key?: string) {
  try { localStorage.setItem(draftKeyOf(key), JSON.stringify(d)); } catch { /* private mode */ }
}

/** Save only the project, keeping slug / version. */
export function saveProjectOnly(project: W2ProjectData, key?: string) {
  const old = loadMyProject(key);
  saveMyProject({ ...(old ?? {}), project }, key);
}
