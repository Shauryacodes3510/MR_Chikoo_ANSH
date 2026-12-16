import React, { Suspense, useState } from 'react';
import { Play } from 'lucide-react';
import type { Lesson } from '../../lib/curriculumTypes';
import u1l1 from './lessons/u1l1.json';

const LessonSession = React.lazy(() => import('../../components/LessonSession'));

/** /test playground: play World 2 lessons from their local data, no login or DB needed. */
const LESSONS: { label: string; data: any }[] = [{ label: 'Unit 1 · Lesson 1: Your First AI Build', data: u1l1 }];

export default function W2LessonPreview() {
  const [open, setOpen] = useState<Lesson | null>(null);
  const [run, setRun] = useState(0);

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
          onClick={() => { setRun(r => r + 1); setOpen({ ...(l.data as Lesson) }); }}
          className="flex w-full items-center gap-2 rounded-2xl bg-fuchsia-600 px-4 py-3 text-left text-sm font-black text-white shadow"
        >
          <Play className="h-4 w-4" /> {l.label}
        </button>
      ))}
      {open && (
        <div className="fixed inset-0 z-[200] bg-white dark:bg-slate-950">
          <Suspense fallback={null}>
            <LessonSession
              key={run}
              lesson={open}
              performance={{ accuracy: 0.8, averageTimePerChallenge: 10, streak: 0, completedLessonIds: [] }}
              onClose={() => setOpen(null)}
              onComplete={() => setOpen(null)}
              skipHeartCheck
              energy={5}
            />
          </Suspense>
        </div>
      )}
    </section>
  );
}
