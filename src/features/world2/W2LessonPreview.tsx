import React, { Suspense, useState } from 'react';
import { Play } from 'lucide-react';
import type { Lesson } from '../../lib/curriculumTypes';
import { BRAIN_LESSONS } from './brain/lessons';
import { loadScreens } from './brain/loadScreens';
import type { BrainLesson } from './brain/defineLesson';
import { clearDrafts, resetBrainLesson, useBrain } from './brain/engine/store';
import { clearPlace, loadPlace, savePlace } from './brain/resume';
import u1l1 from './lessons/u1l1.json';
import u1l2 from './lessons/u1l2.json';
import u1l3 from './lessons/u1l3.json';
import u1l4 from './lessons/u1l4.json';
import u1l5 from './lessons/u1l5.json';
import u1l6 from './lessons/u1l6.json';
import u1l7 from './lessons/u1l7.json';
import u1l8 from './lessons/u1l8.json';
import u1l9 from './lessons/u1l9.json';
import u1l10 from './lessons/u1l10.json';

const LessonSession = React.lazy(() => import('../../components/LessonSession'));

/** /test playground: play World 2 lessons from their local data, no login or DB needed. */
const LESSONS: { label: string; data: any }[] = [
  { label: 'Unit 1 · Lesson 1: Your First AI Build', data: u1l1 },
  { label: 'Unit 1 · Lesson 2: Hack the Code', data: u1l2 },
  { label: 'Unit 1 · Lesson 3: Prompt Like a Pro', data: u1l3 },
  { label: 'Unit 1 · Lesson 4: Design Studio', data: u1l4 },
  { label: 'Unit 1 · Lesson 5: Mockup to Real', data: u1l5 },
  { label: 'Unit 1 · Lesson 6: Make It Alive', data: u1l6 },
  { label: 'Unit 1 · Lesson 7: Bug Hunter', data: u1l7 },
  { label: 'Unit 1 · Lesson 8: Ship It!', data: u1l8 },
  { label: 'Unit 1 · Lesson 9: Meet the Real Tools', data: u1l9 },
  { label: "Unit 1 · Lesson 10: BOSS Chikoo's Home", data: u1l10 },
];

export default function W2LessonPreview() {
  const [open, setOpen] = useState<Lesson | null>(null);
  const [run, setRun] = useState(0);
  const start = (lesson: any) => { setRun(r => r + 1); setOpen({ ...(lesson as Lesson) }); };
  const isBrain = !!open && String(open.id).startsWith('les_w4u2');

  return (
    <section className="bg-white/95 dark:bg-slate-900/90 border border-fuchsia-200/80 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-3">
      <div>
        <h2 className="font-black text-base">World 4 · Build Your Own Robot (admin draft)</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">Play a lesson from its local file, with the new World 2 screens.</p>
      </div>
      {LESSONS.map(l => (
        <button
          key={l.data.id}
          type="button"
          onClick={() => start(l.data)}
          className="flex w-full items-center gap-2 rounded-2xl bg-fuchsia-600 px-4 py-3 text-left text-sm font-black text-white shadow"
        >
          <Play className="h-4 w-4" /> {l.label}
        </button>
      ))}
      <h3 className="pt-2 font-black text-base">🧠 Unit 2 · Chikoo's Brain</h3>
      <p className="text-xs text-slate-500 dark:text-slate-400">Works offline, saved on this device. Every lesson is open here; missing earlier work is filled with samples.</p>
      {BRAIN_LESSONS.map(l => <BrainRow key={l.id} lesson={l} onPlay={() => { void loadScreens(l.n).catch(() => {}); if (!loadPlace(l.id, l.challenges.length)) clearDrafts(l.n); start(l); }} />)}
      {open && (
        <div className="fixed inset-0 z-[200] bg-white dark:bg-slate-950">
          <Suspense fallback={null}>
            <LessonSession
              key={run}
              lesson={open}
              performance={{ accuracy: 0.8, averageTimePerChallenge: 10, streak: 0, completedLessonIds: [] }}
              onClose={() => setOpen(null)}
              onComplete={() => { if (isBrain) clearPlace(open.id); setOpen(null); }}
              resumeFrom={isBrain ? loadPlace(open.id, open.challenges.length) : null}
              onPlaceChange={isBrain ? place => savePlace(open.id, place) : undefined}
              skipHeartCheck
              energy={5}
            />
          </Suspense>
        </div>
      )}
    </section>
  );
}

/** One Unit 2 lesson: play or continue, start over (with a confirm), and the optional prompt for a real coding tool. */
function BrainRow({ lesson, onPlay }: { lesson: BrainLesson; onPlay: () => void }) {
  const brain = useBrain();
  const [asking, setAsking] = useState(false);
  const [copied, setCopied] = useState(false);
  const total = lesson.challenges.length;
  const done = lesson.challenges.filter(c => brain.screens[c.id]?.done).length;
  const small = 'min-h-[44px] rounded-xl px-3 text-xs font-black ring-1 ring-slate-300 dark:ring-slate-600';
  return (
    <div className="space-y-2 rounded-2xl bg-violet-50 p-2 dark:bg-slate-800" data-brain-lesson={lesson.n}>
      <button type="button" onClick={onPlay} className="flex w-full items-center gap-2 rounded-2xl bg-violet-600 px-4 py-3 text-left text-sm font-black text-white shadow">
        <Play className="h-4 w-4 shrink-0" /> <span className="flex-1">Unit 2 · Lesson {lesson.n}: {lesson.title}</span>
        <span className="shrink-0 text-xs">{done === total ? '✓ Done' : `${done}/${total}`}</span>
      </button>
      {asking ? (
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
          <span className="flex-1">Clear this lesson? Other lessons stay.</span>
          <button type="button" className={`${small} bg-rose-600 text-white`} onClick={() => { resetBrainLesson(lesson.n); clearPlace(lesson.id); setAsking(false); }}>Yes, start over</button>
          <button type="button" className={small} onClick={() => setAsking(false)}>Keep it</button>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          {done > 0 && <button type="button" className={small} onClick={() => setAsking(true)}>↺ Start over</button>}
          {done === total && (
            <details className="min-w-0 flex-1 text-xs font-bold">
              <summary className="min-h-[44px] cursor-pointer py-3">Try it in your own app (with an adult)</summary>
              <p className="select-text rounded-xl bg-white p-2 dark:bg-slate-900">{lesson.tryPrompt}</p>
              <button type="button" className={`${small} mt-2`} onClick={() => { navigator.clipboard?.writeText(lesson.tryPrompt).then(() => setCopied(true)).catch(() => {}); }}>{copied ? 'Copied ✓' : 'Copy prompt'}</button>
            </details>
          )}
        </div>
      )}
    </div>
  );
}
