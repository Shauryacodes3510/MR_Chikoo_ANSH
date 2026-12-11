import React from 'react';

interface NotFoundPageProps {
  onGoHome: () => void;
}

/** Plain 404. Used for /school-test when the visitor is not a team member. */
export default function NotFoundPage({ onGoHome }: NotFoundPageProps) {
  return (
    <div className="fixed inset-0 z-[999] flex flex-col items-center justify-center bg-[#FFFDF5] px-6 text-center text-[#172033]">
      <div className="text-7xl font-black tracking-tight">404</div>
      <h1 className="mt-3 text-xl font-extrabold">Ye page exist nahi karta</h1>
      <p className="mt-2 max-w-xs text-sm text-slate-500">
        The page you are looking for does not exist.
      </p>
      <button
        type="button"
        onClick={onGoHome}
        className="mt-6 rounded-2xl bg-[#172033] px-6 py-3 text-sm font-bold text-white active:scale-95"
      >
        Go to Home
      </button>
    </div>
  );
}
