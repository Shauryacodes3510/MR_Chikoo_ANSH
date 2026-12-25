import { createContext, useContext, useEffect, useRef } from 'react';
import type { BoardGoal } from '../board/boardTypes';
import type { PlannerHome, TaskActionBody, TaskActionResult } from '../plannerTypes';

export type PlannerTab = 'home' | 'today' | 'steps' | 'me';

export interface PlannerContextValue {
  home: PlannerHome;
  reload(): Promise<void>;
  /** Optimistic. null = it failed (already rolled back, the person was told) or the same task is still saving. */
  actOnTask(id: string, body: TaskActionBody): Promise<TaskActionResult | null>;
  /** Pick a goal and answer the 4 questions, also for a second or third goal. */
  openSetup(): void;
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
  /** Opens the group on the Me tab. */
  openGroup(): void;
  /** Opens this task on the whole screen. */
  openTask(taskId: string): void;
  /** Short message above the tab bar. */
  notify(message: string): void;
  /** "One more?": pulls the next task forward to today. */
  addMore(): Promise<void>;
  addingMore: boolean;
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
