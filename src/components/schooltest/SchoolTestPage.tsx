import React from 'react';

/** Patch 1 placeholder. Real flow (school -> student -> 15 Qs -> saved) comes in Patch 2/3. */
export default function SchoolTestPage({ onExit }: { onExit: () => void }) {
  return (
    <div className="fixed inset-0 z-[999] flex flex-col items-center justify-center bg-[#FFFDF5] px-6 text-center text-[#172033]">
      <div className="text-5xl">🏫</div>
      <h1 className="mt-3 text-xl font-extrabold">School Test</h1>
      <p className="mt-2 text-sm text-slate-500">Team access OK. Flow aa raha hai (Patch 2).</p>
      <button type="button" onClick={onExit}
        className="mt-6 rounded-2xl bg-[#172033] px-6 py-3 text-sm font-bold text-white active:scale-95">
        Back to app
      </button>
    </div>
  );
}
