import { supabase, isSupabaseConfigured } from '../../../lib/supabase';
import type {
  CreateGoalBody, CreateNoteBody, GoalType, MemberProfile, MoreBody, PlannerError, PlannerGroup, PlannerHome, PlannerKeepsakes, PlannerNote, NoteBody, PlannerRoadmap, PlannerTask, PlannerWish, PlannerWin,
  ReportReason, TaskActionBody, TaskActionResult, UpdateGoalBody,
} from '../plannerTypes';

/** 'offline': the request never got an answer (no network, or it took too long). */
export type PlannerErrorCode = NonNullable<PlannerError['code']> | 'offline';

/** Every failed planner call throws this. `status` is 0 when there was no answer at all. */
export class PlannerApiError extends Error {
  code: PlannerErrorCode;
  status: number;
  constructor(code: PlannerErrorCode, status: number, message: string) {
    super(message);
    this.name = 'PlannerApiError';
    this.code = code;
    this.status = status;
    Object.setPrototypeOf(this, PlannerApiError.prototype);
  }
}

const TIMEOUT_MS = 20_000;
/** Calls where the server may ask AI to word the plan. */
const PLAN_TIMEOUT_MS = 60_000;

async function getAccessToken(): Promise<string | null> {
  if (!isSupabaseConfigured || !supabase) return null;
  try {
    const { data: { session } } = await supabase.auth.getSession();
    return session?.access_token ?? null;
  } catch {
    return null;
  }
}

/** Only used to keep one draft per person on this device. '' = not known. */
export async function myId(): Promise<string> {
  if (!isSupabaseConfigured || !supabase) return '';
  try {
    const { data: { session } } = await supabase.auth.getSession();
    return session?.user?.id ?? '';
  } catch {
    return '';
  }
}

function codeForStatus(status: number): PlannerErrorCode {
  if (status === 401) return 'signin';
  if (status === 404) return 'not_found';
  if (status >= 500 || status === 429) return 'unavailable';
  return 'bad_request';
}

async function call<T>(method: 'GET' | 'POST' | 'PATCH', path: string, body?: unknown, timeoutMs = TIMEOUT_MS): Promise<T> {
  const token = await getAccessToken();
  if (!token) throw new PlannerApiError('signin', 401, 'Please sign in again.');

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    let res: Response;
    let out: any = null;
    try {
      res = await fetch(`/api/planner${path}`, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
        cache: 'no-store',
        signal: ctrl.signal,
      });
      const text = await res.text();
      try { out = JSON.parse(text); } catch { out = null; }
    } catch {
      throw new PlannerApiError('offline', 0, 'No internet right now. Please try again.');
    }
    if (res.ok && out?.success) return out as T;
    // An HTML page instead of JSON means the planner routes are not running on this server.
    if (!out) throw new PlannerApiError('unavailable', res.status, 'The planner is resting. Please try again soon.');
    throw new PlannerApiError(
      out.code ?? codeForStatus(res.status),
      res.status,
      typeof out.error === 'string' && out.error ? out.error : 'Something went wrong. Please try again.',
    );
  } finally {
    clearTimeout(timer);
  }
}

const id = encodeURIComponent;
type Ok = { success: true };

export const plannerApi = {
  home: () => call<PlannerHome>('GET', '/home'),
  createGoal: (body: CreateGoalBody) => call<Ok & { goalId: string; tight?: boolean }>('POST', '/goals', body, PLAN_TIMEOUT_MS),
  updateGoal: (goalId: string, body: UpdateGoalBody) => call<Ok>('PATCH', `/goals/${id(goalId)}`, body, 40_000),
  roadmap: (goalId: string) => call<PlannerRoadmap>('GET', `/steps/${id(goalId)}`),
  planWeek: () => call<Ok & { created: number | boolean }>('POST', '/week', {}, PLAN_TIMEOUT_MS),
  taskAction: (taskId: string, body: TaskActionBody) => call<TaskActionResult>('POST', `/tasks/${id(taskId)}`, body),
  more: (body: MoreBody = {}) => call<Ok & { task: PlannerTask | null }>('POST', '/more', body),
  settings: (change: { boardStyle?: string; boardWord?: string }) => call<Ok>('PATCH', '/settings', change),
  keepsakes: () => call<PlannerKeepsakes>('GET', '/keepsakes'),
  wishes: () => call<Ok & { wishes: PlannerWish[] }>('GET', '/wishes'),
  addWish: (wish: Omit<PlannerWish, 'id'>) => call<Ok & { wish: PlannerWish }>('POST', '/wishes', wish),
  deleteWish: (wishId: string) => call<Ok>('POST', `/wishes/${id(wishId)}/delete`, {}),
  addWin: (text: string) => call<Ok & { win: PlannerWin }>('POST', '/wins', { text }),
  deleteWin: (winId: string) => call<Ok>('POST', `/wins/${id(winId)}/delete`, {}),
  notes: (month: string) => call<Ok & { notes: PlannerNote[] }>('GET', `/notes?month=${id(month)}`),
  searchNotes: (words: string) => call<Ok & { notes: PlannerNote[] }>('GET', `/notes?q=${id(words)}`),
  savedNotes: () => call<Ok & { notes: PlannerNote[] }>('GET', '/notes?saved=1'),
  addNote: (body: CreateNoteBody) => call<Ok & { note: PlannerNote }>('POST', '/notes', body, 40_000),
  updateNote: (noteId: string, body: NoteBody) => call<Ok & { note: PlannerNote }>('PATCH', `/notes/${id(noteId)}`, body, 40_000),
  deleteNote: (noteId: string) => call<Ok>('POST', `/notes/${id(noteId)}/delete`, {}),
  saveLetter: (text: string, seal: boolean) => call<Ok>('POST', '/letter', { text, seal }),
  unsealLetter: () => call<Ok>('POST', '/letter/unseal', {}),
  group: (goal?: GoalType | null) => call<PlannerGroup>('GET', goal ? `/group?goal=${id(goal)}` : '/group'),
  member: (userId: string) => call<MemberProfile>('GET', `/group/${id(userId)}`),
  join: (body: { adult: boolean; parentOk: boolean }) => call<Ok>('POST', '/group/join', body),
  leave: () => call<Ok>('POST', '/group/leave', {}),
  cheer: (userId: string) => call<Ok>('POST', '/group/cheer', { userId }),
  report: (userId: string, reason: ReportReason) => call<Ok>('POST', '/group/report', { userId, reason }),
};
