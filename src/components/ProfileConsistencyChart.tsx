import * as React from 'react';
import {
  getThisWeekCalendar,
  type DayActivityRecord,
  type HeatmapDay,
} from '../lib/streakCalendarStorage';

interface ProfileConsistencyChartProps {
  streak: number;
  bestStreak?: number;
  sessionUser?: string;
}

const INTENSITY_CLASSES: Record<HeatmapDay['intensity'], string> = {
  0: 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400',
  1: 'bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-200 border border-amber-300/70 dark:border-amber-700/60',
  2: 'bg-orange-400 text-white shadow-xs',
  3: 'bg-gradient-to-tr from-orange-500 to-rose-500 text-white shadow-xs',
};

export default function ProfileConsistencyChart({
  streak,
  bestStreak,
  sessionUser,
}: ProfileConsistencyChartProps) {
  const days = React.useMemo<HeatmapDay[]>(
    () => getThisWeekCalendar(sessionUser, streak),
    [sessionUser, streak]
  );

  const [selectedDateKey, setSelectedDateKey] = React.useState<string | null>(null);

  const todayRecord: DayActivityRecord | undefined = days.find((d) => d.isToday);
  const isTodayDone = Boolean(todayRecord?.isActive);
  const resolvedBestStreak = Math.max(streak, bestStreak ?? 0);

  const selectedDay = React.useMemo(
    () => days.find((day) => day.dateKey === selectedDateKey) ?? null,
    [days, selectedDateKey]
  );

  const handleToggleDay = (dateKey: string, isFuture: boolean) => {
    if (isFuture) return;
    setSelectedDateKey((prev) => (prev === dateKey ? null : dateKey));
  };

  return (
    <div
      id="profile-consistency-chart-container"
      className="bg-white dark:bg-[#13192b] border border-[#E8ECF3] dark:border-slate-800 rounded-2xl p-3.5 shadow-xs space-y-3 relative overflow-hidden font-display"
    >
      {/* Top Row: Flame + Streak Count + Best + Today Status Pill */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-orange-50 dark:bg-orange-950/50 border border-orange-100 dark:border-orange-900/60 flex items-center justify-center shrink-0">
            <img
              src="/streak.webp"
              alt="Streak flame"
              className={`w-6 h-6 object-contain ${
                streak > 0 ? 'chikoo-flame-glow' : 'opacity-45 grayscale'
              }`}
            />
          </div>
          <div>
            <h3 className="font-display font-black text-[#172033] dark:text-slate-100 text-sm leading-tight">
              {streak}-Day Streak
            </h3>
            <p className="text-xs font-semibold text-[#718096] dark:text-slate-400">
              Best: {resolvedBestStreak}d · This Week
            </p>
          </div>
        </div>

        {isTodayDone ? (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/70">
            ✅ Today done
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/70">
            ⚡ 1 lesson today
          </span>
        )}
      </div>

      {/* Compact 7-Day (Mon–Sun) This Week Strip */}
      <div className="grid grid-cols-7 gap-1.5">
        {days.map((day) => {
          const isSelected = selectedDateKey === day.dateKey;
          const intensityClass = day.isFuture
            ? 'bg-slate-50 dark:bg-slate-900/60 text-slate-300 dark:text-slate-600 cursor-default'
            : INTENSITY_CLASSES[day.intensity];
          const ringClass = day.isToday
            ? 'ring-2 ring-amber-400 ring-offset-1 dark:ring-offset-[#13192b]'
            : isSelected
              ? 'ring-2 ring-slate-400 dark:ring-slate-500 ring-offset-1 dark:ring-offset-[#13192b]'
              : '';

          const labelSummary = day.isFuture
            ? `${day.formattedDate}: Upcoming`
            : day.lessonsCompleted > 0
              ? `${day.formattedDate}: ${day.lessonsCompleted} lesson${
                  day.lessonsCompleted === 1 ? '' : 's'
                }, +${day.cookiesEarned} cookies`
              : `${day.formattedDate}: Rest day`;

          return (
            <div key={day.dateKey} className="flex flex-col items-center gap-1">
              <span className="text-[11px] font-bold text-[#718096] dark:text-slate-400">
                {day.dayInitial}
              </span>
              <button
                type="button"
                disabled={day.isFuture}
                onClick={() => handleToggleDay(day.dateKey, day.isFuture)}
                aria-label={labelSummary}
                aria-pressed={isSelected}
                title={labelSummary}
                className={`w-full h-8 rounded-xl flex items-center justify-center text-xs font-bold transition-transform duration-150 ${
                  day.isFuture ? '' : 'hover:scale-105 active:scale-95 cursor-pointer'
                } focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${intensityClass} ${ringClass}`}
              >
                {day.dayNumber}
              </button>
            </div>
          );
        })}
      </div>

      {/* Inline Tooltip Strip */}
      {selectedDay && (
        <div
          role="status"
          className="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-xs font-bold text-[#172033] dark:text-slate-200"
        >
          <span>
            {selectedDay.lessonsCompleted > 0
              ? `${selectedDay.formattedDate}: ${selectedDay.lessonsCompleted} ${
                  selectedDay.lessonsCompleted === 1 ? 'lesson' : 'lessons'
                } · +${selectedDay.cookiesEarned} 🍪`
              : `${selectedDay.formattedDate}: Rest day`}
          </span>
          <button
            type="button"
            onClick={() => setSelectedDateKey(null)}
            aria-label="Close day details"
            className="text-[11px] font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 px-1 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
