import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { MUTED } from '../../../components/profile/ProfileUi';
import { useTranslation } from '../../../lib/translation/TranslationContext';
import { haptic } from '../../../lib/haptics';
import { playMoment } from '../lib/plannerSounds';

const KEY = 'chikoo_planner_timer';
/** end: when it rings. left: set while it is paused. */
interface Run { taskId: string; minutes: number; end: number; left: number | null; at: number }

/** One timer at a time. It is kept, so closing the task or the app does not stop it. */
function readRun(taskId: string, minutes: number): Run | null {
  try {
    const run = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Run | null;
    if (run?.taskId !== taskId || run.minutes !== minutes || !Number.isFinite(run.end)) return null;
    // An old one from yesterday is not worth an alarm.
    const fresh = Number.isFinite(run.left ?? NaN) ? Date.now() - run.at < 12 * 3_600_000 : Date.now() - run.end < 3_600_000;
    return fresh ? { ...run, left: run.left ?? null } : null;
  } catch {
    return null;
  }
}
function saveRun(run: Run) {
  try { localStorage.setItem(KEY, JSON.stringify(run)); } catch { /* private mode: it runs while the task stays open */ }
}
const newRun = (taskId: string, minutes: number): Run => ({ taskId, minutes, end: Date.now() + minutes * 60_000, left: null, at: Date.now() });

const R = 88;
const ROUND = 2 * Math.PI * R;
const two = (n: number) => String(n).padStart(2, '0');

/** The big ring. It starts by itself: the person has just tapped Start now. */
export default function FocusTimer({ taskId, minutes }: { taskId: string; minutes: number }) {
  const { t } = useTranslation();
  const [run, setRun] = useState<Run>(() => readRun(taskId, minutes) ?? newRun(taskId, minutes));
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { saveRun(run); }, [run]);
  const paused = run.left !== null;
  const left = Math.max(0, run.left ?? run.end - now);
  const over = left === 0;
  const rang = useRef(over);

  useEffect(() => {
    if (paused || over) return;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [paused, over]);

  useEffect(() => {
    if (!over) { rang.current = false; return; }
    if (rang.current) return;
    rang.current = true;
    playMoment('timerEnd');
    haptic('complete');
  }, [over]);

  const press = () => {
    haptic('tap');
    const at = Date.now();
    setNow(at);
    if (over) { playMoment('timerStart'); setRun(newRun(taskId, minutes)); }
    else if (paused) { playMoment('timerStart'); setRun({ ...run, end: at + left, left: null, at }); }
    else setRun({ ...run, left, at });
  };

  const seconds = Math.ceil(left / 1000);
  const Icon = over ? RotateCcw : paused ? Play : Pause;
  return (
    <div className="flex flex-col items-center">
      <div className="relative w-[214px] h-[214px]">
        <svg viewBox="0 0 200 200" className="w-full h-full -rotate-90" aria-hidden>
          <circle cx="100" cy="100" r={R} fill="none" strokeWidth="12" className="stroke-slate-200 dark:stroke-[#3d3d42]" />
          <circle
            cx="100" cy="100" r={R} fill="none" strokeWidth="12" strokeLinecap="round"
            className={`transition-[stroke-dashoffset] duration-300 ease-linear motion-reduce:transition-none ${over ? 'stroke-[#10b981]' : 'stroke-[#8B35E8] dark:stroke-[#B06BFF]'} ${paused ? 'opacity-50' : ''}`}
            strokeDasharray={ROUND} strokeDashoffset={over ? 0 : ROUND * (1 - left / (minutes * 60_000))}
          />
        </svg>
        <div className="absolute inset-0 px-9 flex flex-col items-center justify-center text-center">
          <p role="timer" className={`font-display font-black leading-none tabular-nums ${over ? 'text-[26px]' : 'text-[46px]'}`}>{over ? t('Time is up!') : `${two(Math.floor(seconds / 60))}:${two(seconds % 60)}`}</p>
          <p className={`mt-1.5 text-[15px] font-semibold ${MUTED}`}>{paused && !over ? t('Paused') : t('of {count} min', { count: minutes })}</p>
        </div>
      </div>
      <button
        type="button"
        onClick={press}
        className="mt-3 min-h-[48px] min-w-[150px] px-6 rounded-full bg-[#8B35E8] text-white font-display font-extrabold text-[16px] flex items-center justify-center gap-2.5 cursor-pointer active:scale-95 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#8B35E8] dark:focus-visible:ring-offset-[#191919]"
      >
        <Icon size={18} strokeWidth={3} className={over ? '' : 'fill-current'} aria-hidden /> {over ? t('Start again') : paused ? t('Go on') : t('Pause')}
      </button>
    </div>
  );
}
