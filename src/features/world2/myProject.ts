/**
 * The kid's own Lesson 1.8 project draft. The 3 maker steps (pick → design → me) and the publish
 * screens share it through localStorage `w2_my_project_v1`.
 */
import { defaultProject, sanitizeProject, type W2ProjectData, type W2Template } from './projectKit';
import { loadMyQuiz, DEFAULT_QUIZ } from './myQuiz';

const KEY = 'w2_my_project_v1';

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

export function loadMyProject(): MyProjectDraft | null {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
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

export function saveMyProject(d: MyProjectDraft) {
  try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* private mode */ }
}

/** Save only the project, keeping slug / version. */
export function saveProjectOnly(project: W2ProjectData) {
  const old = loadMyProject();
  saveMyProject({ ...(old ?? {}), project });
}
