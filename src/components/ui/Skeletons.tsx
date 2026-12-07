import React from 'react';

export const LessonNodeSkeleton: React.FC<{ offsetClass?: string }> = ({ offsetClass = '' }) => (
  <div className={`flex flex-col items-center gap-2 ${offsetClass}`}>
    <div className="w-16 h-16 rounded-full bg-slate-200 dark:bg-slate-700/70 animate-pulse border-4 border-slate-100 dark:border-slate-800 shadow-sm" />
    <div className="w-24 h-3 rounded-full bg-slate-200 dark:bg-slate-700/70 animate-pulse" />
  </div>
);

export const ModuleListSkeleton: React.FC<{ count?: number }> = ({ count = 2 }) => (
  <div className="w-full max-w-md mx-auto px-4 py-6 space-y-8" aria-label="Loading learning path">
    {Array.from({ length: count }).map((_, modIdx) => (
      <div key={modIdx} className="space-y-6">
        <div className="rounded-2xl bg-slate-100 dark:bg-slate-800/70 p-4 space-y-2 border border-slate-200/70 dark:border-slate-700/50 animate-pulse">
          <div className="w-28 h-3 rounded bg-slate-200 dark:bg-slate-700" />
          <div className="w-52 h-5 rounded bg-slate-200 dark:bg-slate-700" />
          <div className="w-40 h-3 rounded bg-slate-200 dark:bg-slate-700" />
        </div>
        <div className="flex flex-col items-center gap-6">
          <LessonNodeSkeleton />
          <LessonNodeSkeleton offsetClass="translate-x-10" />
          <LessonNodeSkeleton offsetClass="-translate-x-10" />
          <LessonNodeSkeleton />
        </div>
      </div>
    ))}
  </div>
);
