import { useEffect, useRef, useState } from 'react';
import { Square, Timer } from 'lucide-react';
import { MUTED } from '../../../components/profile/ProfileUi';
import { useTranslation } from '../../../lib/translation/TranslationContext';
import { haptic } from '../../../lib/haptics';
import { playMoment } from '../lib/plannerSounds';
import { ChunkyButton } from './PlannerTabs';

const KEY = 'chikoo_planner_timer';
interface Run { taskId: string; end: number; minutes: number }

/** One timer at a time. It is kept, so closing the task or the app does not stop it. */
function readRun(taskId: string): Run | null {
  try {
    const run = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Run | null;
    // An old one from yesterday is not worth an alarm.
    return run?.taskId === taskId && Number.isFinite(run.end) && run.minutes > 0 && Date.now() - run.end < 3_600_000 ? run : null;
  } catch {
    return null;
  }
}
function saveRun(run: Run | null) {
  try {
    if (run) localStorage.setItem(KEY, JSON.stringify(run));
    else localStorage.removeItem(KEY);
  } catch { /* private mode: it runs while the task stays open */ }
}

const R = 26;
const ROUND = 2 * Math.PI * R;

export default function FocusTimer({ taskId, minutes }: { taskId: string; minutes: number }) {
  const { t } = useTranslation();
  const [run, setRun] = useState<Run | null>(() => readRun(taskId));
  const [now, setNow] = useState(() => Date.now());
  const left = run ? Math.max(0, run.end - now) : 0;
  const over = !!run && left === 0;
  const rang = useRef(over);

  useEffect(() => {
    if (!run || over) return;
    const id = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(id);
  }, [run, over]);

  useEffect(() => {
    if (!over) { rang.current = false; return; }
    if (rang.current) return;
    rang.current = true;
    playMoment('timerEnd');
    haptic('complete');
  }, [over]);

  const start = () => {
    const next = { taskId, minutes, end: Date.now() + minutes * 60_000 };
    playMoment('timerStart');
    haptic('tap');
    saveRun(next);
    setNow(Date.now());
    setRun(next);
  };
  const stop = () => { saveRun(null); setRun(null); };

  if (!run) {
    return (
      <ChunkyButton tone="white" className="w-full" onClick={start}>
        <Timer size={18} aria-hidden /> {t('Start a {count} minute timer', { count: minutes })}
      </ChunkyButton>
    );
  }
  const seconds = Math.ceil(left / 1000);
  return (
    <div className="rounded-2xl bg-[#8B35E8]/10 dark:bg-purple-400/15 p-3 flex items-center gap-3">
      <svg viewBox="0 0 64 64" className="w-16 h-16 shrink-0 -rotate-90" aria-hidden>
        <circle cx="32" cy="32" r={R} fill="none" strokeWidth="7" className="stroke-[#8B35E8]/20" />
        <circle
          cx="32" cy="32" r={R} fill="none" strokeWidth="7" strokeLinecap="round"
          className={over ? 'stroke-[#10b981]' : 'stroke-[#8B35E8]'}
          strokeDasharray={ROUND} strokeDashoffset={over ? 0 : ROUND * (1 - left / (run.minutes * 60_000))}
        />
      </svg>
      <div className="flex-1 min-w-0">
        <p className="font-display font-black text-[22px] leading-none tabular-nums" role="timer">
          {over ? t('Time is up!') : `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`}
        </p>
        <p className={`mt-1 text-[12.5px] font-semibold leading-snug ${MUTED}`}>{over ? t('Finished? Tap Done.') : t('Only this task. Nothing else.')}</p>
      </div>
      <button
        type="button"
        onClick={stop}
        aria-label={over ? t('Close the timer') : t('Stop the timer')}
        className="w-11 h-11 shrink-0 rounded-xl bg-white dark:bg-[#303030] shadow-sm flex items-center justify-center cursor-pointer active:scale-95 transition"
      >
        <Square size={16} className="fill-current" aria-hidden />
      </button>
    </div>
  );
}
