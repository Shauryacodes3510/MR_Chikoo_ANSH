import { useEffect, useReducer } from 'react';
import type { GoalType } from '../plannerTypes';
import { loadPhoto } from './photos';
import { examIn } from './scenes';

/** The illustration of each dream and exam: /public/planner_art/<key>.webp, 512 x 512. */
const BASE = '/planner_art/';

/** What must stay in sight when a wide tile cuts off the top and bottom: 0 = top, 1 = bottom. Middle when missing. */
const FOCUS: Record<string, number> = {
  jee: 0.3, neet: 0.6, cuet: 0.2, olympiad: 0.7, upsc: 0.25, govt: 0.25, class12: 0.2, class10: 0.8,
  startup: 0.3, studies: 0.7, fitness: 0.75, money: 0.55, travel: 0.7, stage: 0.45, home: 0.6, family: 0.35, give: 0.45, ride: 0.75, custom: 0.35,
};

type State = HTMLImageElement | 'loading' | 'failed';
const art = new Map<string, State>();
const listeners = new Set<() => void>();

/** An exam in the title has its own picture. */
export const artKey = (type: GoalType, title = ''): string => (title && examIn(type, title)) || type;
export const artFocus = (key: string): number => FOCUS[key] ?? 0.5;

async function load(key: string): Promise<void> {
  const now = art.get(key);
  if (now && now !== 'failed') return now === 'loading' ? void (await loadPhoto(`${BASE}${key}.webp`)) : undefined;
  art.set(key, 'loading');
  const img = await loadPhoto(`${BASE}${key}.webp`);
  art.set(key, img ?? 'failed');
  listeners.forEach((tell) => tell());
}

/** 'loading' until it is in. 'failed' = draw the scene instead. */
export const artOf = (key: string): State => art.get(key) ?? 'failed';

type Goal = { type: GoalType; title?: string };

/** For exports: wait until every illustration is in, or has failed. */
export async function loadArt(goals: Goal[]): Promise<void> {
  await Promise.all(goals.map((g) => load(artKey(g.type, g.title))));
}

/** Loads the illustrations and draws the component again when one comes in. Returns how many times that happened. */
export function useArt(goals: Goal[]): number {
  const [version, again] = useReducer((n: number) => n + 1, 0);
  const keys = [...new Set(goals.map((g) => artKey(g.type, g.title)))].join(' ');
  // Marked as loading before the first frame, so the drawn scene doesn't flash by.
  if (typeof Image !== 'undefined') for (const key of keys.split(' ')) if (key && !art.has(key)) void load(key);
  useEffect(() => {
    listeners.add(again);
    again();
    for (const key of keys.split(' ')) if (key) void load(key);
    return () => {
      listeners.delete(again);
    };
  }, [keys]);
  return version;
}
