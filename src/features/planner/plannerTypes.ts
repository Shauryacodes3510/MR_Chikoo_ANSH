/**
 * Planner contract shared by the server (server_planner.ts), the templates and the screens.
 * Dates are IST day strings 'YYYY-MM-DD', always decided by the server. Weekdays are ISO: 1 = Monday ... 7 = Sunday.
 */
/** custom = the person's own dream. A new type also needs planner_goals_type_check in the database. */
export const GOAL_TYPES = [
  'startup', 'studies', 'content', 'fitness', 'money',
  'career', 'travel', 'stage', 'home', 'family', 'give', 'ride', 'custom',
] as const;
export type GoalType = (typeof GOAL_TYPES)[number];
export type GoalLevel = 'beginner' | 'tried' | 'doing';
/** 5 to 600, in blocks of 5. */
export type DailyMinutes = number;
export type GoalStatus = 'active' | 'paused' | 'done';

/**
 * Is the Rs 99 plan on sale? Off since 26 Dec 2026: everyone gets the full planner free and nobody can pay.
 * Before turning it on again, also bring the price back on the website (web/content/pages/pricing.mdx and parents.mdx,
 * PlannerSection.tsx, llms.txt) and in both privacy pages.
 */
export const PLANNER_SELLING: boolean = false;
export const PLANNER_PRICE_PAISE = 9900;
export const FREE_DAYS = 7;
export const FREE_MAX_GOALS = 1;
export const PAID_MAX_GOALS = 3;
/** After the free days a free user still gets this many template tasks a week, so the ranking stays fair. */
export const FREE_WEEKLY_TASKS = 3;
export const MAX_TASKS_PER_DAY = 3;
/** The furthest deadline: about 5 years. */
export const DEADLINE_MAX_DAYS = 1826;
/** A plan never holds more than 3 a day, but someone who is done may ask for more, up to this many. */
export const MAX_TASKS_WITH_EXTRA = 5;

/* ── Templates (written by hand, one file per goal) ───────────────────────── */
export interface PlannerTemplateTask {
  /** Unique inside the goal, e.g. 'st-idea-ask-1'. Never change one after launch. */
  key: string;
  title: string;
  /** 2 or 3 short steps a total beginner can follow. */
  how: string[];
  minutes: number;
  /** The version that takes about 5 minutes. */
  small: string;
  /** For counted tasks ("Ask 4 people"): 2 or more. */
  count?: number;
  /** Which levels get this task. Missing = all. */
  levels?: GoalLevel[];
}
export interface PlannerTemplatePart { key: string; title: string; doneWhen: string; tasks: PlannerTemplateTask[] }
export interface PlannerTemplateStep { key: string; title: string; parts: PlannerTemplatePart[] }
export interface PlannerTemplate {
  type: GoalType;
  /** Suggested goal titles, first is the default. */
  titles: string[];
  steps: PlannerTemplateStep[];
  /** Repeatable tasks for after the roadmap is finished. */
  rhythm: PlannerTemplateTask[];
}

/* ── API: every route needs "Authorization: Bearer <token>" ────────────────── */
/** Every failure: HTTP 4xx/5xx with this body. */
export interface PlannerError {
  success: false;
  error: string;
  code?: 'signin' | 'goal_limit' | 'needs_access' | 'personal_info' | 'not_found' | 'not_member' | 'parent_ok' | 'care' | 'bad_request' | 'unavailable';
}
export interface PlannerTask {
  id: string; goalId: string; goalTitle: string; goalType: GoalType;
  partId: string | null; partTitle: string | null;
  day: string; title: string; how: string[]; minutes: number;
  smallTitle: string; isSmall: boolean;
  countTarget: number | null; countDone: number;
  status: 'todo' | 'done'; moves: number;
  /** Carried over from an earlier day. */
  carried: boolean;
}
export interface PlannerGoal {
  id: string; type: GoalType; title: string; level: GoalLevel; minutes: DailyMinutes; days: number[];
  status: GoalStatus; onlyMe: boolean; photoUrl: string | null;
  /** The day it should be reached, or null. */
  deadline: string | null;
  partsDone: number; partsTotal: number;
  /** How much of the current part is done, 0 to 1. Only on the home reply. */
  partShare?: number;
  currentStep: string | null; currentPart: string | null;
}
/** How full of colour a goal is, 0 to 1. Every finished task counts a little. */
export const goalLevel = (g: { partsDone: number; partsTotal: number; partShare?: number }): number =>
  (g.partsTotal > 0 ? Math.min(1, (g.partsDone + (g.partShare ?? 0)) / g.partsTotal) : 0);
export interface PlannerAccess {
  paid: boolean;
  /** 1 on the first day. */
  dayNumber: number;
  freeDaysLeft: number;
  /** Show the Rs 99 offer (day 6 or later, not paid). */
  showOffer: boolean;
  maxGoals: number;
}
/** GET /api/planner/home. goals is empty for a new user. Carry-over and week planning state are already applied. */
export interface PlannerHome {
  success: true;
  today: string;
  firstName: string;
  streak: number;
  access: PlannerAccess;
  boardStyle: string;
  /** The person's own word on the board. '' = "2027". */
  boardWord: string;
  goals: PlannerGoal[];
  /** Tasks for today, done ones included. */
  tasks: PlannerTask[];
  /** No task today because it is a rest day for every goal. */
  restDay: boolean;
  /** The first task of the next active day, if planned. */
  next: PlannerTask | null;
  /** The client must call POST /api/planner/week, then reload home. */
  needsWeek: boolean;
  /** Away for 7 days or more: show "Welcome back". */
  welcomeBack: boolean;
  /** Last 7 days, oldest first. */
  week: { day: string; planned: number; done: number }[];
  monthSteps: { goalId: string; goalTitle: string; stepTitle: string; partsDone: number; partsTotal: number }[];
  group: { joined: boolean; rank: number | null; members: number; cheersToday: number };
  totals: { tasksDone: number; partsDone: number; stepsDone: number };
}
/** POST /api/planner/goals -> { success, goalId, tight }. tight: the whole path does not fit before the deadline. */
export interface CreateGoalBody {
  type: GoalType; title: string; level: GoalLevel; minutes: DailyMinutes; days: number[]; tried: string; onlyMe?: boolean;
  deadline?: string | null;
  /** An active goal that is paused in the same moment, so the new one gets its place. */
  replaceGoalId?: string;
  /** The wish this dream came from: it leaves the wishlist. */
  wishId?: string;
}
/** A dream for later. GET /api/planner/wishes -> { wishes }, newest first. POST { type, title } -> { wish }. */
export interface PlannerWish { id: string; type: GoalType; title: string }
/** PATCH /api/planner/goals/:id -> { success }. photo: a JPEG data URL (max 900px, about 600 KB), null removes it. */
export interface UpdateGoalBody {
  title?: string; status?: GoalStatus; onlyMe?: boolean; minutes?: DailyMinutes; days?: number[]; photo?: string | null; deadline?: string | null;
}
/** PATCH /api/planner/settings { boardStyle?, boardWord? } -> { success } */
export const BOARD_WORD_MAX = 14;

/* Things only the person sees: wins jar, letter to themselves, the year in dots. */
export const WIN_MAX = 120;
export const WINS_MAX = 200;
export const LETTER_MAX = 1500;
export const LETTER_OPENS = '2027-12-31';
export interface PlannerWin { id: string; text: string; day: string }
/** GET /api/planner/keepsakes */
export interface PlannerKeepsakes {
  success: true;
  /** Newest first. */
  wins: PlannerWin[];
  /** text is null while the letter is sealed: the server keeps it until LETTER_OPENS. */
  letter: { text: string | null; sealed: boolean };
  /** Days of 2027 with at least one finished task. */
  yearDays: string[];
}
/** POST /api/planner/wins { text } -> { success, win }; POST /api/planner/wins/:id/delete -> { success }
 *  POST /api/planner/letter { text, seal } -> { success }; POST /api/planner/letter/unseal -> { success } */

/* Notes about a task, and the diary. Only the person sees them: never in the group or the story. */
export const NOTE_TITLE_MAX = 80;
export const NOTE_BODY_MAX = 4000;
export const TAKEAWAY_MAX = 500;
export type NoteKind = 'task' | 'diary';
export interface PlannerNote {
  id: string; kind: NoteKind; day: string; title: string;
  /** Task notes: one line per point. */
  body: string;
  takeaway: string;
  /** Diary only: 1 (bad day) to 5 (great day). */
  mood: number | null;
  saved: boolean;
  taskId: string | null;
  goalId: string | null; goalTitle: string | null; goalType: GoalType | null;
  photoUrl: string | null;
}
/** GET /api/planner/notes?month=YYYY-MM or ?q=words or ?saved=1 -> { success, notes }, newest day first.
 *  POST /api/planner/notes -> { success, note }; PATCH /api/planner/notes/:id -> { success, note }
 *  POST /api/planner/notes/:id/delete -> { success } */
export interface NoteBody {
  title?: string; body?: string; takeaway?: string; mood?: number | null; saved?: boolean;
  /** A JPEG data URL. null removes it. */
  photo?: string | null;
}
export type CreateNoteBody = NoteBody & { kind: NoteKind; taskId?: string; day?: string };

export interface RoadmapPart {
  id: string; title: string; doneWhen: string; month: string; status: 'todo' | 'done';
  tasksDone: number; tasksTotal: number;
  /** Planned or finished tasks only: later tasks are never listed. */
  tasks: { id: string; title: string; day: string; status: 'todo' | 'done'; minutes: number }[];
}
/** GET /api/planner/steps/:goalId */
export interface PlannerRoadmap {
  success: true; goal: PlannerGoal; today: string;
  steps: { id: string; title: string; state: 'done' | 'current' | 'later'; parts: RoadmapPart[] }[];
}
/** POST /api/planner/week -> { success, created } */

/** POST /api/planner/tasks/:id. count: the new total. */
export type TaskActionBody =
  | { action: 'done' | 'undo' | 'tomorrow' | 'smaller' }
  | { action: 'count'; count: number };
export interface TaskActionResult {
  success: true;
  task: PlannerTask;
  /** Set when this action finished a sub part: colour rises on the board. */
  partFinished: { goalId: string; partTitle: string } | null;
  /** When a task was finished: how much of its part is done now, 0 to 1. */
  partShare: number | null;
  allDoneToday: boolean;
  /** After 2 moves: offer the smaller version. */
  offerSmaller: boolean;
  streak: number;
}
/** POST /api/planner/more -> { success, task }: "One more?" pulls the next task forward to today.
 *  With { goalId, taskId? } it stays inside one goal, also while other goals still have tasks today. */
export interface MoreBody { goalId?: string; taskId?: string }

export interface GroupMember {
  userId: string; name: string; avatarId: string | null; avatarUrl: string | null;
  goalTypes: GoalType[]; goalTitle: string | null; streak: number;
  planned: number; done: number;
  /** null below 3 planned tasks this week. */
  rank: number | null; isMe: boolean;
  /** I cheered for this person today. */
  cheered: boolean;
}
/** GET /api/planner/group?goal=startup -> 403 code 'not_member' unless joined. */
export interface PlannerGroup { success: true; weekStart: string; members: GroupMember[] }
/** GET /api/planner/group/:userId */
export interface MemberProfile {
  success: true; member: GroupMember; boardStyle: string;
  goals: { type: GoalType; title: string; partsDone: number; partsTotal: number; partShare: number; currentStep: string | null }[];
  stepsDone: number; cheeredToday: boolean;
}
/** POST /api/planner/group/join { adult: boolean, parentOk: boolean }; /leave; /cheer { userId }; /report { userId, reason } */
export type ReportReason = 'contact_info' | 'rude' | 'unsafe' | 'other';
/** Admin: GET /api/admin/planner/reports -> { success, reports }, POST /api/admin/planner/reports/:id/close */
export interface AdminPlannerReport {
  id: string; reason: ReportReason; createdAt: string; reportedUser: string; reportedName: string; goalTitles: string[]; count: number;
}
/* Payment: POST /api/payments/planner/create-order {} -> { success, orderId, amount, currency, keyId, email }
 * then POST /api/payments/verify (same body as the certificate) -> { success, paid }. */
