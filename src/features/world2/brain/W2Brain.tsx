import { Component, useEffect, useRef, useState, type ReactNode } from 'react';
import { W2LevelTag } from '../../../components/exercises/w2/W2Parts';
import { patchScreen, screenIdOf, seedLesson } from './engine/store';
import { screensOf, loadScreens } from './loadScreens';
import type { BrainScreens } from './types';

/** World 2 Unit 2 screen (type `w2_brain`): opens `lNN/screens.tsx` and shows one of its screens. */
export interface W2BrainConfig { lesson: number; screen: number; level: 1 | 2 | 3 }

const LEVELS = { 1: 'LEVEL 1 · GET IT', 2: 'LEVEL 2 · BUILD IT', 3: 'LEVEL 3 · CHALLENGE' };

class Guard extends Component<{ children: ReactNode }, { broken: boolean }> {
  declare props: { children: ReactNode };
  declare setState: (s: { broken: boolean }) => void;
  state = { broken: false };
  static getDerivedStateFromError() { return { broken: true }; }
  render() {
    return this.state.broken
      ? <button type="button" onClick={() => this.setState({ broken: false })} className="mx-auto block min-h-[48px] rounded-2xl bg-violet-600 px-5 font-extrabold text-white">This screen stopped. Tap to try again.</button>
      : this.props.children;
  }
}

export default function W2Brain({ config, isChecked, onSelect }: { config?: W2BrainConfig; isChecked: boolean; onSelect: (ok: boolean) => void }) {
  const lesson = config?.lesson ?? 1;
  const screen = config?.screen ?? 1;
  const id = screenIdOf(lesson, screen);
  const [screens, setScreens] = useState<BrainScreens | null>(screensOf(lesson));
  const [failed, setFailed] = useState(0);
  const finished = useRef(false);

  useEffect(() => {
    let live = true;
    seedLesson(lesson);
    loadScreens(lesson).then(x => { if (live) setScreens(x); }).catch(() => live && setFailed(f => f + 1));
    return () => { live = false; };
  }, [lesson]);

  const done = () => {
    if (finished.current || isChecked) return;
    finished.current = true;
    patchScreen(id, { done: true });
    onSelect(true);
  };

  const Screen = screens?.[screen];
  return (
    <div className="mx-auto w-full max-w-[400px] select-none font-display" data-screen={id}>
      <W2LevelTag text={LEVELS[config?.level ?? 1]} />
      {Screen ? <Guard><Screen id={id} isChecked={isChecked} done={done} /></Guard>
        : <p className="py-8 text-center text-sm font-bold text-slate-500">{failed ? 'This screen could not load. Go back and open it again.' : ''}</p>}
    </div>
  );
}
