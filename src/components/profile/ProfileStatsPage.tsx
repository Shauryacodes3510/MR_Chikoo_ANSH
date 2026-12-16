import { useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, CalendarCheck, Flame, Swords, Target, Trophy, Zap, Scroll, Package, TrendingUp, TrendingDown, Puzzle } from 'lucide-react';
import { CARD, MUTED } from './ProfileUi';
import { WEEKDAY_LABELS, type useActivityStats } from '../../hooks/useActivityHistory';

type Stats = ReturnType<typeof useActivityStats>;

export interface ProfileStatsPageProps {
  avatar: ReactNode;
  username: string;
  level: number;
  xpIntoLevel: number;
  threshold: number;
  ratio: number;
  stats: Stats;
  loaded: boolean;
  totalXp: number;
  totalLessons: number;
  accuracyPercent: number;
  streak: number;
  bestStreak: number;
  trophies: number;
  cookies: number;
  chestsOpened: number;
}

const fmt = (n: number) => Math.round(n).toLocaleString();

/* ── building blocks ─────────────────────────────────────────────────────── */

/** One card holding several label/value lines with hairline dividers (not a box per stat). */
function List({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section>
      {title && <h3 className={`px-1 mb-1.5 text-[11.5px] font-black uppercase tracking-wider ${MUTED}`}>{title}</h3>}
      <div className={`${CARD} divide-y divide-[#EEF1F6] dark:divide-slate-800 overflow-hidden`}>{children}</div>
    </section>
  );
}

function Line({ icon, tint, label, value }: { icon: ReactNode; tint: string; label: string; value: ReactNode }) {
  return (
    <div className="px-3.5 py-2.5 flex items-center gap-3">
      <span className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${tint}`}>{icon}</span>
      <span className="flex-1 min-w-0 text-[13.5px] font-bold">{label}</span>
      <span className="text-[15px] font-black tabular-nums">{value}</span>
    </div>
  );
}

function Chip({ icon, label, value, children }: { icon: ReactNode; label: string; value: ReactNode; children?: ReactNode }) {
  return (
    <div className={`${CARD} px-3 py-2.5 min-w-0`}>
      <div className="flex items-center gap-1.5">
        {icon}
        <span className={`text-[11.5px] font-semibold truncate ${MUTED}`}>{label}</span>
      </div>
      <span className="mt-0.5 block text-[18px] leading-tight font-black tabular-nums">{value}</span>
      {children}
    </div>
  );
}

function WeekChart({ values, today }: { values: (number | null)[]; today: number }) {
  const max = Math.max(1, ...values.map((v) => v ?? 0));
  return (
    <div className="mt-3 grid grid-cols-7 gap-1.5 items-end">
      {values.map((v, i) => {
        const h = v ? Math.max(8, Math.round((v / max) * 76)) : 4;
        const isToday = i === today;
        return (
          <div key={i} className="flex flex-col items-center gap-1 min-w-0">
            <span className={`text-[9.5px] font-black tabular-nums h-3 ${v ? (isToday ? 'text-[#8B35E8] dark:text-violet-300' : MUTED) : 'opacity-0'}`}>
              {v ? (v >= 1000 ? `${(v / 1000).toFixed(1)}k` : Math.round(v)) : '·'}
            </span>
            <div className="w-full h-[76px] flex items-end justify-center">
              <motion.div
                initial={{ height: 4 }}
                animate={{ height: h }}
                transition={{ duration: 0.5, delay: i * 0.04, ease: 'easeOut' }}
                className={`w-full max-w-[26px] rounded-[7px] ${
                  v === null
                    ? 'bg-slate-100 dark:bg-[#2a2a2a] border border-dashed border-slate-300 dark:border-slate-700'
                    : v
                      ? isToday
                        ? 'bg-gradient-to-t from-[#8B35E8] to-[#b47cf5]'
                        : 'bg-[#8B35E8]/70 dark:bg-[#8B35E8]/80'
                      : 'bg-slate-200 dark:bg-[#333333]'
                }`}
              />
            </div>
            <span className={`text-[10.5px] font-bold ${isToday ? 'text-[#8B35E8] dark:text-violet-300' : MUTED}`}>
              {WEEKDAY_LABELS[i].slice(0, 2)}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function ArenaCard({ won, played, title }: { won: number; played: number; title: string }) {
  const lost = Math.max(0, played - won);
  const rate = played ? Math.round((won / played) * 100) : 0;
  const R = 22;
  const C = 2 * Math.PI * R;
  return (
    <section className={`${CARD} px-3.5 py-3 flex items-center gap-3.5`}>
      <div className="relative w-[58px] h-[58px] shrink-0">
        <svg viewBox="0 0 58 58" className="w-full h-full -rotate-90">
          <circle cx="29" cy="29" r={R} fill="none" strokeWidth="6" className="stroke-slate-200 dark:stroke-[#333333]" />
          {played > 0 && (
            <motion.circle
              cx="29" cy="29" r={R} fill="none" strokeWidth="6" strokeLinecap="round" className="stroke-emerald-400"
              strokeDasharray={C}
              initial={{ strokeDashoffset: C }}
              animate={{ strokeDashoffset: C * (1 - won / played) }}
              transition={{ duration: 0.7 }}
            />
          )}
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-[12px] font-black tabular-nums">{rate}%</span>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <Swords size={15} className="text-sky-500" />
          <span className="text-[14px] font-black">{title}</span>
        </div>
        <p className={`mt-0.5 text-[12px] font-semibold ${MUTED}`}>
          {played ? `${played} ${played === 1 ? 'match' : 'matches'} played` : 'No matches yet'}
        </p>
        <div className="mt-1.5 flex gap-2 text-[12px] font-black">
          <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">{won} W</span>
          <span className="px-2 py-0.5 rounded-md bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">{lost} L</span>
        </div>
      </div>
    </section>
  );
}

/* ── page ────────────────────────────────────────────────────────────────── */

export default function ProfileStatsPage(p: ProfileStatsPageProps) {
  const [tab, setTab] = useState<'week' | 'all'>('week');
  const s = p.stats;

  // This week vs the same days of last week.
  const prev = s.lastWeekSoFar.xp;
  const diff = s.week.xp - prev;
  const pct = prev > 0 ? Math.round((diff / prev) * 100) : null;
  const bestIdx = s.weekDailyXp.reduce<number>((best, v, i, arr) => ((v ?? 0) > (arr[best] ?? 0) ? i : best), 0);
  const bestDayXp = s.weekDailyXp[bestIdx] ?? 0;

  return (
    <div className="space-y-3">
      {/* who */}
      <div className="flex items-center gap-3">
        {p.avatar}
        <div className="flex-1 min-w-0">
          <h2 className="text-[18px] font-black truncate">{p.username}</h2>
          <span className="text-[12px] font-bold text-[#8B35E8] dark:text-violet-300">Level {p.level}</span>
          <div className="mt-1 flex items-center gap-2">
            <div className="flex-1 h-2 rounded-full bg-slate-200 dark:bg-[#333333] overflow-hidden">
              <div className="h-full rounded-full bg-gradient-to-r from-amber-300 to-amber-500" style={{ width: `${Math.max(3, p.ratio * 100)}%` }} />
            </div>
            <span className={`text-[11px] font-semibold tabular-nums ${MUTED}`}>
              {fmt(p.xpIntoLevel)} / {fmt(p.threshold)} XP
            </span>
          </div>
        </div>
      </div>

      {/* tabs */}
      <div className={`${CARD} p-1 grid grid-cols-2`}>
        {(['week', 'all'] as const).map((k) => (
          <button key={k} type="button" onClick={() => setTab(k)} className="relative py-2 rounded-xl text-[13.5px] font-extrabold cursor-pointer">
            {tab === k && (
              <motion.span layoutId="stats-tab" className="absolute inset-0 rounded-xl bg-[#8B35E8]" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />
            )}
            <span className={`relative ${tab === k ? 'text-white' : MUTED}`}>{k === 'week' ? 'This Week' : 'All Time'}</span>
          </button>
        ))}
      </div>

      {!p.loaded && <p className={`text-center text-xs font-bold ${MUTED}`}>Loading your activity…</p>}

      {tab === 'week' ? (
        <>
          {/* hero: XP this week + daily chart */}
          <section className={`${CARD} px-3.5 pt-3 pb-3`}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className={`flex items-center gap-1.5 text-[12px] font-bold ${MUTED}`}>
                  <Zap size={14} className="text-[#8B35E8] fill-[#8B35E8]/25" /> XP this week
                </span>
                <span className="block text-[28px] leading-tight font-black tabular-nums">{fmt(s.week.xp)}</span>
              </div>
              {(s.week.xp > 0 || prev > 0) && (
                <span
                  className={`mt-1 inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11.5px] font-black ${
                    diff >= 0
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                      : 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                  }`}
                  title="Compared with the same days last week"
                >
                  {diff >= 0 ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
                  {pct === null ? `+${fmt(diff)} XP` : `${diff >= 0 ? '+' : ''}${pct}%`}
                  <span className="font-semibold opacity-80">vs last week</span>
                </span>
              )}
            </div>
            <WeekChart values={s.weekDailyXp} today={s.todayIndex} />
            <p className={`mt-2 text-[11.5px] font-semibold ${MUTED}`}>
              {bestDayXp > 0 ? (
                <>
                  Best day: <span className="font-black text-[#172033] dark:text-slate-100">{WEEKDAY_LABELS[bestIdx]}</span> with {fmt(bestDayXp)} XP · Today {fmt(s.today.xp)} XP
                </>
              ) : (
                'No XP yet this week. Finish a lesson to start your chart!'
              )}
            </p>
          </section>

          {/* three quick numbers */}
          <div className="grid grid-cols-3 gap-2">
            <Chip icon={<BookOpen size={14} className="text-violet-500" />} label="Lessons" value={fmt(s.week.lessons)} />
            <Chip icon={<Flame size={14} className="text-orange-500" />} label="Streak" value={`${p.streak}d`} />
            <Chip icon={<CalendarCheck size={14} className="text-emerald-500" />} label="Active days" value={`${s.week.activeDays}/7`}>
              <div className="mt-1.5 flex gap-[3px]">
                {s.weekActive.map((on, i) => (
                  <span
                    key={i}
                    className={`flex-1 h-1.5 rounded-full ${on ? 'bg-emerald-400' : i > s.todayIndex ? 'bg-slate-100 dark:bg-[#2a2a2a]' : 'bg-slate-200 dark:bg-[#333333]'}`}
                  />
                ))}
              </div>
            </Chip>
          </div>

          <ArenaCard title="Arena this week" won={s.week.battlesWon} played={s.week.battlesPlayed} />

          <List title="Earned this week">
            <Line icon={<span className="text-[16px] leading-none">🍪</span>} tint="bg-amber-100 dark:bg-amber-950/50" label="Cookies earned" value={fmt(s.week.cookies)} />
            <Line icon={<Scroll size={16} className="text-amber-600 dark:text-amber-300" />} tint="bg-amber-50 dark:bg-amber-950/40" label="Quests done" value={fmt(s.week.quests)} />
            <Line icon={<Puzzle size={16} className="text-sky-600 dark:text-sky-300" />} tint="bg-sky-100 dark:bg-sky-950/50" label="Challenges done" value={fmt(s.week.challenges)} />
          </List>
        </>
      ) : (
        <>
          <section className={`${CARD} px-3.5 pt-3 pb-3`}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className={`flex items-center gap-1.5 text-[12px] font-bold ${MUTED}`}>
                  <Zap size={14} className="text-[#8B35E8] fill-[#8B35E8]/25" /> Total XP
                </span>
                <span className="block text-[28px] leading-tight font-black tabular-nums">{fmt(p.totalXp)}</span>
              </div>
              <span className="mt-1 px-2 py-1 rounded-lg bg-violet-100 dark:bg-violet-950/50 text-[#8B35E8] dark:text-violet-300 text-[11.5px] font-black">
                ~{fmt(s.avgPerWeek.xp)} XP / week
              </span>
            </div>
            <p className={`mt-2 text-[11.5px] font-bold ${MUTED}`}>Average XP on each day of the week</p>
            <WeekChart values={s.avgWeekdayXp} today={-1} />
          </section>

          <div className="grid grid-cols-3 gap-2">
            <Chip icon={<BookOpen size={14} className="text-violet-500" />} label="Lessons" value={fmt(p.totalLessons)} />
            <Chip icon={<Target size={14} className="text-rose-500" />} label="Accuracy" value={`${p.accuracyPercent}%`}>
              <div className="mt-1.5 h-1.5 rounded-full bg-slate-200 dark:bg-[#333333] overflow-hidden">
                <div className="h-full rounded-full bg-emerald-400" style={{ width: `${p.accuracyPercent}%` }} />
              </div>
            </Chip>
            <Chip icon={<Flame size={14} className="text-orange-500" />} label="Best streak" value={`${p.bestStreak}d`} />
          </div>

          <ArenaCard title="Arena record" won={s.all.battlesWon} played={s.all.battlesPlayed} />

          <List title="Averages">
            <Line icon={<BookOpen size={16} className="text-violet-600 dark:text-violet-300" />} tint="bg-violet-100 dark:bg-violet-950/50" label="Lessons per week" value={s.avgPerWeek.lessons} />
            <Line icon={<CalendarCheck size={16} className="text-emerald-600 dark:text-emerald-300" />} tint="bg-emerald-100 dark:bg-emerald-950/50" label="Active days per week" value={s.avgPerWeek.activeDays} />
          </List>

          <List title="Collection">
            <Line icon={<Trophy size={16} className="text-amber-600 dark:text-amber-300" />} tint="bg-amber-100 dark:bg-amber-950/50" label="Trophies" value={fmt(p.trophies)} />
            <Line icon={<span className="text-[16px] leading-none">🍪</span>} tint="bg-amber-100 dark:bg-amber-950/50" label="Cookies" value={fmt(p.cookies)} />
            <Line icon={<Package size={16} className="text-violet-600 dark:text-violet-300" />} tint="bg-violet-100 dark:bg-violet-950/50" label="Chests opened" value={fmt(p.chestsOpened)} />
          </List>
        </>
      )}
    </div>
  );
}
