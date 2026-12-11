import { useState, useEffect } from 'react';

export type BootStepName = 'server' | 'profile' | 'curriculum' | 'assets';
export type BootStepState = 'pending' | 'active' | 'done' | 'failed';

export interface BootStepStatus {
  state: BootStepState;
  partial: number; // 0 to 1, used for progressive steps like assets
}

const STEP_WEIGHTS: Record<BootStepName, number> = {
  server: 15,
  profile: 30,
  curriculum: 30,
  assets: 25,
};

const STEP_LABELS: Record<BootStepName, string> = {
  server: 'Waking up Chikoo server…',
  profile: 'Connecting your profile…',
  curriculum: 'Preparing your learning adventure…',
  assets: 'Loading visual world…',
};

const steps: Record<BootStepName, BootStepStatus> = {
  server: { state: 'pending', partial: 0 },
  profile: { state: 'pending', partial: 0 },
  curriculum: { state: 'pending', partial: 0 },
  assets: { state: 'pending', partial: 0 },
};

const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((fn) => fn());
}

export function setStep(name: BootStepName, state: BootStepState, partial?: number): void {
  const clampedPartial =
    typeof partial === 'number'
      ? Math.max(0, Math.min(1, partial))
      : state === 'done'
        ? 1
        : state === 'pending'
          ? 0
          : steps[name].partial;

  const prev = steps[name];
  if (prev.state === state && prev.partial === clampedPartial) return;

  steps[name] = { state, partial: clampedPartial };
  notify();
}

export function getProgress(): number {
  let total = 0;
  (Object.keys(STEP_WEIGHTS) as BootStepName[]).forEach((key) => {
    const weight = STEP_WEIGHTS[key];
    const step = steps[key];
    if (step.state === 'done') {
      total += weight;
    } else if (key === 'assets' && step.state === 'active') {
      total += weight * step.partial;
    }
  });
  return Math.min(100, Math.max(0, Math.round(total)));
}

export function getActiveStatusText(): string {
  const order: BootStepName[] = ['profile', 'curriculum', 'assets', 'server'];
  for (const key of order) {
    if (steps[key].state === 'active') {
      return STEP_LABELS[key];
    }
  }
  const allDone = (Object.keys(steps) as BootStepName[]).every(
    (k) => steps[k].state === 'done'
  );
  if (allDone) return 'Ready to explore!';
  return 'Starting your adventure…';
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useBootProgress(): {
  steps: Record<BootStepName, BootStepStatus>;
  progress: number;
  statusText: string;
} {
  const [, setTick] = useState(0);

  useEffect(() => {
    return subscribe(() => setTick((t) => t + 1));
  }, []);

  return {
    steps: { ...steps },
    progress: getProgress(),
    statusText: getActiveStatusText(),
  };
}
