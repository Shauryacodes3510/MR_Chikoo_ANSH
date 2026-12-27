import { useEffect, useState } from 'react';
import { Zap } from 'lucide-react';
import { XP_CAP_EVENT, type XpCap } from '../lib/xpCapNotice';

const TEXT: Record<XpCap, string> = {
  daily: "You've hit today's XP limit for this. Come back tomorrow for more!",
  weekly: "You've hit this week's XP limit. It resets on Monday!",
};

/** Small message shown when the server trims XP because of the daily or weekly cap. */
export default function XpCapNotice() {
  const [cap, setCap] = useState<XpCap | null>(null);

  useEffect(() => {
    const show = (e: Event) => setCap((e as CustomEvent<XpCap>).detail);
    window.addEventListener(XP_CAP_EVENT, show);
    return () => window.removeEventListener(XP_CAP_EVENT, show);
  }, []);

  useEffect(() => {
    if (!cap) return;
    const t = setTimeout(() => setCap(null), 6000);
    return () => clearTimeout(t);
  }, [cap]);

  if (!cap) return null;
  return (
    <div role="status" className="fixed inset-x-0 bottom-24 z-[200] flex justify-center px-4 pointer-events-none">
      <button
        type="button"
        onClick={() => setCap(null)}
        className="pointer-events-auto flex max-w-sm items-center gap-2.5 rounded-2xl border-2 border-indigo-200 bg-white px-4 py-3 text-left text-sm font-bold text-slate-800 shadow-lg dark:border-indigo-500/40 dark:bg-slate-800 dark:text-slate-100"
      >
        <Zap size={20} className="shrink-0 fill-indigo-500 text-indigo-500" />
        {TEXT[cap]}
      </button>
    </div>
  );
}
