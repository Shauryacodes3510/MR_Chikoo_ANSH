import { Gift } from 'lucide-react';

export default function RewardsComingSoon({ onBackToHome }: { onBackToHome: () => void }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 px-8 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-purple-100 text-purple-600">
        <Gift size={40} />
      </div>
      <h1 className="font-display text-2xl font-black text-slate-800 dark:text-white">Rewards coming soon</h1>
      <p className="max-w-xs text-sm font-semibold text-slate-500 dark:text-slate-400">
        Keep learning and collecting cookies.
      </p>
      <button
        type="button"
        onClick={onBackToHome}
        className="cursor-pointer rounded-2xl bg-purple-600 px-6 py-3 text-sm font-black text-white active:scale-95"
      >
        Back to Home
      </button>
    </div>
  );
}
