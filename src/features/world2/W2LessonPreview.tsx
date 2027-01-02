import React, { Suspense, useState } from 'react';
import { Play } from 'lucide-react';
import type { Lesson } from '../../lib/curriculumTypes';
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
import u2l1 from './lessons/u2l1.json';
import u2l2 from './lessons/u2l2.json';
import u2l3 from './lessons/u2l3.json';
import u2l4 from './lessons/u2l4.json';
import u2l5 from './lessons/u2l5.json';
import u2l6 from './lessons/u2l6.json';
import u2l7 from './lessons/u2l7.json';
import u2l8 from './lessons/u2l8.json';
import u2l9 from './lessons/u2l9.json';
import u2l10 from './lessons/u2l10.json';
import u2l11 from './lessons/u2l11.json';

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
  { label: 'Unit 2 · Lesson 1: How an LLM Talks 🧠', data: u2l1 },
  { label: 'Unit 2 · Lesson 2: Train Your Tiny GPT 🏋️', data: u2l2 },
  { label: 'Unit 2 · Lesson 3: Fix Your GPT 🔧', data: u2l3 },
  { label: 'Unit 2 · Lesson 4: Big Brain, Secret Key 🔑', data: u2l4 },
  { label: 'Unit 2 · Lesson 5: Connect the API 🔌', data: u2l5 },
  { label: 'Unit 2 · Lesson 6: Build Your Chatbot 💬', data: u2l6 },
  { label: 'Unit 2 · Lesson 7: Your Own Rules 📜', data: u2l7 },
  { label: 'Unit 2 · Lesson 8: Chikoo Remembers 🎒', data: u2l8 },
  { label: 'Unit 2 · Lesson 9: The Notes Library 📚', data: u2l9 },
  { label: 'Unit 2 · Lesson 10: Answers From My Diary 📖', data: u2l10 },
  { label: 'Unit 2 · Lesson 11: BOSS: Launch Your AI 🚀', data: u2l11 },
];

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
