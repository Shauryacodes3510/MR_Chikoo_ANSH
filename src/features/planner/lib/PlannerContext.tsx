import { createContext, useContext, useEffect, useRef } from 'react';
import type { BoardGoal } from '../board/boardTypes';
import type { PlannerGoal, PlannerHome, PlannerTask, PlannerWish, TaskActionBody, TaskActionResult } from '../plannerTypes';

export type PlannerTab = 'home' | 'today' | 'steps' | 'me';

export interface PlannerContextValue {
  home: PlannerHome;
  reload(): Promise<void>;
  /** Optimistic. null = it failed (already rolled back, the person was told) or the same task is still saving. */
  actOnTask(id: string, body: TaskActionBody): Promise<TaskActionResult | null>;
  /** Pick a goal and answer the 4 questions, also for a second or third goal. */
  openSetup(): void;
  /** The same with a wish already picked, or in place of one active goal. Asks who waits when all places are taken. */
  startDream(from: { wish?: PlannerWish; replace?: string }): void;
  /** The person reached this dream. It stays on the board and its place is free. false = not saved, they were told. */
  finishDream(goal: PlannerGoal): Promise<boolean>;
  openStory(): void;
  openOffer(): void;
  goTab(t: PlannerTab): void;
  exit(): void;
  /** Goal whose colour is rising on the board right now. */
  riseGoalId: string | null;
  boardGoals: BoardGoal[];

  /** Opens the path of one goal, on the Steps tab. */
  openGoal(goalId: string): void;
  /** Opens the board page inside Me. */
  openBoard(): void;
  /** Opens the community page inside Me. */
  openGroup(): void;
  /** Opens this task on the whole screen. */
  openTask(taskId: string): void;
  /** Opens the journal with all notes and diary pages. */
  openJournal(): void;
  /** Opens an empty diary page for today. */
  writeDiary(): void;
  /** Opens an empty note about this task. */
  noteTask(task: PlannerTask): void;
  /** Short message above the tab bar. */
  notify(message: string): void;
  /** "One more?": pulls the next task forward to today. */
  addMore(): Promise<void>;
  addingMore: boolean;
  /** Opens a task of this goal on the whole screen: the given one, else its next one. Pulls it to today if needed. */
  startTask(goalId: string, taskId?: string): Promise<void>;
  /** Chikoo is making the next 7 days. */
  planning: boolean;
  /** That failed: offer another try. */
  planFailed: boolean;
  retryPlan(): void;
}

export const PlannerContext = createContext<PlannerContextValue | null>(null);

export function usePlanner(): PlannerContextValue {
  const ctx = useContext(PlannerContext);
  if (!ctx) throw new Error('usePlanner must be used inside PlannerApp');
  return ctx;
}

/* ── Phone / browser Back inside the planner ─────────────────────────────── */

type BackEntry = { close: () => void };
const backStack: BackEntry[] = [];
const listeners = new Set<() => void>();

/**
 * While `active`, the phone's Back button calls `onBack` instead of leaving the planner.
 * Use it for every inner page or sheet: `usePlannerBack(open, onClose)`. The last one opened closes first.
 */
export function usePlannerBack(active: boolean, onBack: () => void): void {
  const cb = useRef(onBack);
  cb.current = onBack;
  useEffect(() => {
    if (!active) return;
    const entry: BackEntry = { close: () => cb.current() };
    backStack.push(entry);
    listeners.forEach((fn) => fn());
    return () => {
      const i = backStack.indexOf(entry);
      if (i >= 0) backStack.splice(i, 1);
    };
  }, [active]);
}

/** For PlannerApp only. */
export const plannerBack = {
  depth: () => backStack.length,
  /** Tells the top page to go back. False when nothing was open. */
  back(): boolean {
    const top = backStack[backStack.length - 1];
    if (!top) return false;
    top.close();
    return true;
  },
  onOpen(fn: () => void) {
    listeners.add(fn);
    return () => { listeners.delete(fn); };
  },
};
