import { useMemo, useRef, useState, type ReactNode } from 'react';
import {
  ArrowLeft, Award, BookCheck, Camera, ChevronRight, Crown, EyeOff, Flame, Image as ImageIcon, Loader2, Lock, Mountain,
  Palette, Pause, Pencil, Play, Plus, Rocket, Star, Target, Trash2, Users, Volume2, VolumeX, Zap, type LucideIcon,
} from 'lucide-react';
import { BadgeMedal, CARD, MUTED } from '../../../components/profile/ProfileUi';
import { soundManager } from '../../../lib/sounds';
import { haptic } from '../../../lib/haptics';
import { useTranslation } from '../../../lib/translation/TranslationContext';
import GoalPicture from '../board/GoalPicture';
import Keepsakes from '../components/Keepsakes';
import { PlannerDialog, canOfferPlan } from '../components/OfferSheet';
import { BTN_MAIN, BTN_SOFT, Bar, FOCUS, GREEN_TEXT, PURPLE_TEXT, formatDay, goalTypeName } from '../components/Roadmap';
import { PlannerApiError, plannerApi } from '../lib/api';
import { usePlanner } from '../lib/PlannerContext';
import { playMoment, plannerSoundsOn, setPlannerSounds } from '../lib/plannerSounds';
import { PLANNER_SELLING, goalLevel, type DailyMinutes, type PlannerGoal, type UpdateGoalBody } from '../plannerTypes';
import Group from './Group';

const messageOf = (e: unknown) => (e instanceof Error && e.message ? e.message : 'Something went wrong. Please try again.');
const share = goalLevel;
const MINUTES: DailyMinutes[] = [10, 20, 30, 60];
const TITLE_MAX = 60;

/* ── Photo ───────────────────────────────────────────────────────────────── */

const MAX_BYTES = 600 * 1024;
const MAX_SIDE = 900;

/** Draws the photo again as a small JPEG. The new picture has no location or camera data. */
async function shrinkPhoto(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    let side = MAX_SIDE;
    for (let round = 0; round < 4; round += 1) {
      const k = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.naturalWidth * k));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * k));
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('no canvas');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      for (const quality of [0.85, 0.75, 0.62, 0.5]) {
        const data = canvas.toDataURL('image/jpeg', quality);
        // The whole data URL counts, so the server's limit fits either way of measuring.
        if (data.startsWith('data:image/jpeg') && data.length <= MAX_BYTES) return data;
      }
      side = Math.round(side * 0.75);
    }
    throw new Error('too big');
  } finally {
    URL.revokeObjectURL(url);
  }
}

/* ── Edit one goal ───────────────────────────────────────────────────────── */

function Switch({ on, onChange, label, text, icon: Icon = EyeOff }: { on: boolean; onChange: (v: boolean) => void; label: string; text: string; icon?: LucideIcon }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => { haptic('tap'); onChange(!on); }}
      className={`${CARD} w-full min-h-[56px] px-4 py-3 flex items-center gap-3 text-left cursor-pointer ${FOCUS}`}
    >
      <Icon size={19} className={on ? PURPLE_TEXT : MUTED} aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="block text-[14.5px] font-bold">{label}</span>
        <span className={`block mt-0.5 text-[12.5px] leading-snug ${MUTED}`}>{text}</span>
      </span>
      <span aria-hidden className={`w-12 h-7 shrink-0 rounded-full p-0.5 transition-colors ${on ? 'bg-[#8B35E8]' : 'bg-slate-300 dark:bg-slate-600'}`}>
        <span className={`block w-6 h-6 rounded-full bg-white shadow transition-transform motion-reduce:transition-none ${on ? 'translate-x-5' : ''}`} />
      </span>
    </button>
  );
}

function GoalForm({ goal, onClose, onBusy }: { goal: PlannerGoal; onClose: () => void; onBusy: (v: boolean) => void }) {
  const { t, language } = useTranslation();
  const { reload, notify, openOffer, home } = usePlanner();
  const [title, setTitle] = useState(goal.title);
  const [minutes, setMinutes] = useState(goal.minutes);
  const [days, setDays] = useState(goal.days);
  const [onlyMe, setOnlyMe] = useState(goal.onlyMe);
  /** undefined = not changed, null = remove. */
  const [photo, setPhoto] = useState<string | null | undefined>(undefined);
  const [reading, setReading] = useState(false);
  const [busy, setBusy] = useState<'save' | 'status' | null>(null);
  const [error, setError] = useState('');
  const [limit, setLimit] = useState(false);
  const file = useRef<HTMLInputElement>(null);

  const weekdays = useMemo(() => [1, 2, 3, 4, 5, 6, 7].map((n) => {
    const day = `2024-01-0${n}`; // 1 January 2024 was a Monday
    return { n, short: formatDay(day, language, { weekday: 'short' }), long: formatDay(day, language, { weekday: 'long' }) };
  }), [language]);

  const clean = title.trim().replace(/\s+/g, ' ');
  const sorted = [...days].sort((a, b) => a - b);
  const patch: UpdateGoalBody = {};
  if (clean !== goal.title) patch.title = clean;
  if (minutes !== goal.minutes) patch.minutes = minutes;
  if (sorted.join() !== [...goal.days].sort((a, b) => a - b).join()) patch.days = sorted;
  if (onlyMe !== goal.onlyMe) patch.onlyMe = onlyMe;
  if (photo !== undefined) patch.photo = photo;
  const changed = Object.keys(patch).length > 0;
  const shownPhoto = photo === undefined ? goal.photoUrl : photo;

  const send = async (kind: 'save' | 'status', body: UpdateGoalBody, done: string) => {
    if (busy) return;
    setBusy(kind);
    onBusy(true);
    setError('');
    setLimit(false);
    try {
      await plannerApi.updateGoal(goal.id, body);
      try { await reload(); } catch { /* saved, the screen catches up later */ }
      onBusy(false);
      notify(done);
      onClose();
    } catch (e) {
      onBusy(false);
      setBusy(null);
      setError(messageOf(e));
      setLimit(e instanceof PlannerApiError && e.code === 'goal_limit' && !home.access.paid);
    }
  };

  const pick = async (f: File | undefined) => {
    if (!f) return;
    setReading(true);
    setError('');
    try {
      setPhoto(await shrinkPhoto(f));
    } catch {
      setError('This photo did not open. Please try another one.');
    } finally {
      setReading(false);
    }
  };

  const chip = (on: boolean) => `min-h-[44px] rounded-xl border font-display font-extrabold text-[13px] cursor-pointer transition ${FOCUS} ${
    on ? 'bg-[#8B35E8] border-[#8B35E8] text-white' : 'bg-white dark:bg-[#242424] border-[#E8ECF3] dark:border-slate-700'
  }`;

  return (
    <div className="space-y-5 pb-2">
      <div className="flex items-center gap-4">
        <span aria-hidden className="w-[96px] h-[96px] shrink-0 rounded-2xl overflow-hidden">
          <GoalPicture type={goal.type} level={share(goal)} photoUrl={shownPhoto ?? undefined} size={96} />
        </span>
        <div className="min-w-0 flex-1 space-y-2">
          <input
            ref={file}
            type="file"
            accept="image/*"
            className="hidden"
            aria-hidden
            tabIndex={-1}
            onChange={(e) => { void pick(e.target.files?.[0]); e.target.value = ''; }}
          />
          <button type="button" onClick={() => file.current?.click()} disabled={reading} className={`${chip(false)} w-full px-3 flex items-center justify-center gap-2 disabled:opacity-60`}>
            {reading ? <Loader2 size={16} className="animate-spin" aria-hidden /> : <Camera size={16} aria-hidden />}
            {shownPhoto ? t('Change photo') : t('Add your photo')}
          </button>
          {shownPhoto && (
            <button type="button" onClick={() => setPhoto(goal.photoUrl ? null : undefined)} className={`${chip(false)} w-full px-3 flex items-center justify-center gap-2`}>
              <Trash2 size={16} aria-hidden /> {t('Remove photo')}
            </button>
          )}
        </div>
      </div>
      <p className={`!mt-2.5 text-[12.5px] leading-snug ${MUTED}`}>{t('Only you see your photo here. The group always sees a drawn picture.')}</p>

      <label className="block">
        <span className="block mb-1.5 text-[14px] font-bold">{t('Goal name')}</span>
        <input
          value={title}
          maxLength={TITLE_MAX}
          onChange={(e) => setTitle(e.target.value)}
          className={`w-full min-h-[48px] px-4 rounded-2xl bg-white dark:bg-[#242424] border border-[#E8ECF3] dark:border-slate-700 text-[16px] font-semibold ${FOCUS}`}
        />
      </label>

      <fieldset>
        <legend className="mb-1.5 text-[14px] font-bold">{t('Minutes a day')}</legend>
        <div className="grid grid-cols-4 gap-2">
          {MINUTES.map((m) => (
            <button key={m} type="button" aria-pressed={minutes === m} aria-label={t('{count} minutes', { count: m })} onClick={() => { haptic('tap'); setMinutes(m); }} className={chip(minutes === m)}>{m}</button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-1.5 text-[14px] font-bold">{t('Your days')}</legend>
        <div className="grid grid-cols-4 gap-2">
          {weekdays.map((d) => {
            const on = days.includes(d.n);
            return (
              <button key={d.n} type="button" aria-pressed={on} aria-label={d.long} onClick={() => { haptic('tap'); setDays(on ? days.filter((x) => x !== d.n) : [...days, d.n]); }} className={chip(on)}>
                {d.short}
              </button>
            );
          })}
        </div>
        {days.length === 0 && <p role="alert" className="mt-2 text-[13px] font-semibold text-rose-600 dark:text-rose-400">{t('Pick at least one day.')}</p>}
      </fieldset>

      <Switch on={onlyMe} onChange={setOnlyMe} label={t('Only me')} text={t('Hides this goal from the group.')} />

      {error && (
        <div role="alert" className="text-[13px] font-semibold text-rose-600 dark:text-rose-400">
          <p>{t(error)}</p>
          {limit && (
            <button type="button" onClick={() => { onClose(); openOffer(); }} className={`mt-1 min-h-[44px] underline cursor-pointer ${PURPLE_TEXT}`}>{t('See the full plan')}</button>
          )}
        </div>
      )}

      <div className="space-y-3">
        <button
          type="button"
          className={BTN_MAIN}
          disabled={!changed || !clean || days.length === 0 || reading || !!busy}
          onClick={() => void send('save', patch, t('Saved'))}
        >
          {busy === 'save' && <Loader2 size={18} className="animate-spin" aria-hidden />} {t('Save')}
        </button>
        {goal.status !== 'done' && (
          <button
            type="button"
            className={BTN_SOFT}
            disabled={!!busy || reading}
            onClick={() => void send('status', { status: goal.status === 'paused' ? 'active' : 'paused' }, goal.status === 'paused' ? t('Welcome back to this goal') : t('Goal paused. Your progress is safe.'))}
          >
            {busy === 'status' ? <Loader2 size={18} className="animate-spin" aria-hidden /> : goal.status === 'paused' ? <Play size={17} aria-hidden /> : <Pause size={17} aria-hidden />}
            {goal.status === 'paused' ? t('Start this goal again') : t('Pause this goal')}
          </button>
        )}
      </div>
    </div>
  );
}

/* ── Badges ──────────────────────────────────────────────────────────────── */

type BadgeDef = { id: string; icon: LucideIcon; name: string; now: number; goal: number };

function Badges() {
  const { t } = useTranslation();
  const { home } = usePlanner();
  const { tasksDone, partsDone, stepsDone } = home.totals;
  const badges: BadgeDef[] = [
    { id: 'b1', icon: Rocket, name: t('First task'), now: tasksDone, goal: 1 },
    { id: 'b2', icon: BookCheck, name: t('10 tasks'), now: tasksDone, goal: 10 },
    { id: 'b3', icon: Zap, name: t('50 tasks'), now: tasksDone, goal: 50 },
    { id: 'b4', icon: Flame, name: t('7 day streak'), now: home.streak, goal: 7 },
    { id: 'b5', icon: Target, name: t('First sub part'), now: partsDone, goal: 1 },
    { id: 'b6', icon: Star, name: t('5 sub parts'), now: partsDone, goal: 5 },
    { id: 'b7', icon: Mountain, name: t('First main step'), now: stepsDone, goal: 1 },
    { id: 'b8', icon: Crown, name: t('5 main steps'), now: stepsDone, goal: 5 },
  ];
  const earned = badges.filter((b) => b.now >= b.goal).length;
  return (
    <section>
      <div className="mb-2.5 flex items-baseline justify-between gap-2">
        <h2 className="font-display font-black text-[18px]">{t('Badges')}</h2>
        <span className={`text-[12.5px] font-bold tabular-nums ${MUTED}`}>{t('{done} of {total}', { done: earned, total: badges.length })}</span>
      </div>
      <ul className={`${CARD} px-2 py-4 grid grid-cols-4 gap-x-1 gap-y-4`}>
        {badges.map((b) => {
          const has = b.now >= b.goal;
          return (
            <li key={b.id} className="min-w-0 flex flex-col items-center text-center">
              <BadgeMedal badge={b} earned={has} size={58} />
              <span className="mt-1 text-[11.5px] font-bold leading-tight break-words">{b.name}</span>
              <span className={`mt-0.5 text-[11px] font-semibold tabular-nums ${has ? GREEN_TEXT : MUTED}`}>
                {has ? t('Earned') : `${b.now}/${b.goal}`}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ── Me ──────────────────────────────────────────────────────────────────── */

function RowButton({ icon, title, text, onClick }: { icon: ReactNode; title: string; text?: string; onClick: () => void }) {
  return (
    <button type="button" onClick={() => { soundManager.play('click'); onClick(); }} className={`${CARD} w-full min-h-[64px] px-4 py-3 flex items-center gap-3 text-left cursor-pointer active:scale-[0.99] transition ${FOCUS}`}>
      <span aria-hidden className="shrink-0">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block font-display font-extrabold text-[15px] leading-tight">{title}</span>
        {text && <span className={`block mt-0.5 text-[12.5px] font-semibold leading-snug ${MUTED}`}>{text}</span>}
      </span>
      <ChevronRight size={17} className={`shrink-0 ${MUTED}`} aria-hidden />
    </button>
  );
}

function BigTile({ icon, title, text, colors, onClick }: { icon: ReactNode; title: string; text: string; colors: [string, string, string]; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={() => { soundManager.play('click'); haptic('tap'); onClick(); }}
      className={`min-h-[124px] rounded-3xl p-3.5 flex flex-col items-start text-left text-white cursor-pointer active:translate-y-1 active:!shadow-none transition-all ${FOCUS}`}
      style={{ background: `linear-gradient(150deg, ${colors[0]}, ${colors[1]})`, boxShadow: `0 5px 0 ${colors[2]}` }}
    >
      <span className="w-11 h-11 rounded-2xl bg-white/20 flex items-center justify-center">{icon}</span>
      <span className="mt-auto pt-2 block font-display font-black text-[17px] leading-tight">{title}</span>
      <span className="mt-0.5 block text-[13px] font-semibold leading-snug">{text}</span>
    </button>
  );
}

export default function Me({ openGroup = false }: { openGroup?: boolean }) {
  const { t, language } = useTranslation();
  const { home, openSetup, openOffer, openBoard, exit } = usePlanner();
  const [editing, setEditing] = useState<PlannerGoal | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [editBusy, setEditBusy] = useState(false);
  const [groupOpen, setGroupOpen] = useState(openGroup);
  const [sounds, setSounds] = useState(plannerSoundsOn);
  const { access, group, totals } = home;
  const active = home.goals.filter((g) => g.status === 'active').length;
  const full = active >= access.maxGoals;
  const weekDone = home.week.reduce((sum, d) => sum + d.done, 0);

  const stats = [
    { value: totals.tasksDone, label: t('Tasks done') },
    { value: totals.partsDone, label: t('Sub parts done') },
    { value: totals.stepsDone, label: t('Main steps done') },
  ];

  return (
    <div className="space-y-6 font-sans">
      <header>
        <h1 className="text-[26px] font-display font-black tracking-tight">{t('Me')}</h1>
        <p className={`text-[14px] font-semibold ${MUTED}`}>{t('Look what you did, {name}.', { name: home.firstName })}</p>
      </header>

      {/* the two big doors */}
      <div className="grid grid-cols-2 gap-3">
        <BigTile icon={<Palette size={26} aria-hidden />} title={t('My board')} text={t('Look, word and share')} colors={['#7A28D3', '#8B35E8', '#5B1BA0']} onClick={openBoard} />
        <BigTile
          icon={<Users size={26} aria-hidden />}
          title={t('Community')}
          text={!group.joined ? t('Meet other dreamers') : group.rank ? t('You are number {rank} this week', { rank: group.rank }) : t('Finish tasks to get your place')}
          colors={['#0369A1', '#075985', '#0C4A6E']}
          onClick={() => setGroupOpen(true)}
        />
      </div>

      {/* progress */}
      <section aria-label={t('My progress')} className={`${CARD} p-4`}>
        <dl className="grid grid-cols-3 gap-2 text-center">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col">
              <dd className="font-display font-black text-[26px] leading-none tabular-nums">{s.value}</dd>
              <dt className={`order-last mt-1.5 text-[12px] font-semibold leading-tight ${MUTED}`}>{s.label}</dt>
            </div>
          ))}
        </dl>
        <div className="mt-4 pt-4 border-t border-[#E8ECF3] dark:border-slate-700/60">
          <div className="flex items-center justify-between gap-2 text-[13px] font-bold">
            <span>{t('Last 7 days: {count} tasks', { count: weekDone })}</span>
            <span className="flex items-center gap-1 text-amber-700 dark:text-amber-400">
              <Flame size={16} aria-hidden /> {home.streak === 1 ? t('1 day streak') : t('{count} day streak', { count: home.streak })}
            </span>
          </div>
          <ul className="mt-3 grid grid-cols-7 gap-1.5">
            {home.week.map((d) => {
              const pct = d.planned > 0 ? Math.min(1, d.done / d.planned) : d.done > 0 ? 1 : 0;
              return (
                <li key={d.day} className="flex flex-col items-center gap-1">
                  <span aria-hidden className="relative w-full max-w-7 h-12 rounded-lg bg-slate-100 dark:bg-[#333] overflow-hidden">
                    <span className="absolute inset-x-0 bottom-0 rounded-lg bg-[#10b981]" style={{ height: `${pct * 100}%` }} />
                  </span>
                  <span aria-hidden className={`text-[11px] font-bold ${d.day === home.today ? PURPLE_TEXT : MUTED}`}>{formatDay(d.day, language, { weekday: 'narrow' })}</span>
                  <span className="sr-only">
                    {formatDay(d.day, language, { weekday: 'long' })}: {t('{done} of {total} tasks done', { done: d.done, total: d.planned })}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <Badges />

      {/* goals */}
      <section>
        <h2 className="mb-2.5 font-display font-black text-[18px]">{t('My goals')}</h2>
        <ul className="space-y-3">
          {home.goals.map((g) => (
            <li key={g.id}>
              <button
                type="button"
                aria-label={t('Change {goal}', { goal: g.title })}
                onClick={() => { soundManager.play('click'); setEditing(g); setEditOpen(true); }}
                className={`${CARD} w-full p-3 flex items-center gap-3 text-left cursor-pointer active:scale-[0.99] transition ${FOCUS}`}
              >
                <span aria-hidden className={`w-[64px] h-[64px] shrink-0 rounded-2xl overflow-hidden ${g.status === 'paused' ? 'opacity-60' : ''}`}>
                  <GoalPicture type={g.type} level={share(g)} photoUrl={g.photoUrl ?? undefined} size={64} still />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display font-extrabold text-[15px] leading-tight break-words">{g.title}</span>
                  <span className={`mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] font-semibold ${MUTED}`}>
                    <span>{goalTypeName(t, g.type)}</span>
                    {g.status === 'paused' && <span className="px-1.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 font-bold">{t('Paused')}</span>}
                    {g.status === 'done' && <span className="px-1.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 font-bold">{t('Finished')}</span>}
                    {g.onlyMe && <span className="flex items-center gap-1"><EyeOff size={12} aria-hidden /> {t('Only me')}</span>}
                  </span>
                  <span className="mt-2 block"><Bar value={share(g)} /></span>
                </span>
                <Pencil size={16} className={`shrink-0 ${MUTED}`} aria-hidden />
              </button>
            </li>
          ))}
        </ul>
        {!full ? (
          <button type="button" className={`${BTN_SOFT} mt-3`} onClick={openSetup}><Plus size={18} aria-hidden /> {home.goals.length ? t('Add another goal') : t('Pick a goal')}</button>
        ) : access.paid ? (
          <p className={`mt-3 text-[13px] font-semibold leading-snug ${MUTED}`}>{t('You have {count} active goals, and that is the most at one time. Pause one to start another.', { count: active })}</p>
        ) : (
          <>
            <button type="button" className={`${BTN_SOFT} mt-3`} onClick={openOffer}><Lock size={16} aria-hidden /> {t('Add another goal')}</button>
            <p className={`mt-2.5 text-[12.5px] font-semibold leading-snug ${MUTED}`}>{t('The free plan has one active goal. More goals are part of the full plan.')}</p>
          </>
        )}
      </section>

      {home.goals.length > 0 && <Keepsakes />}

      <section className="space-y-3">
        {!PLANNER_SELLING ? null : access.paid ? (
          <p className={`${CARD} px-4 py-3.5 flex items-center gap-3 font-display font-extrabold text-[14.5px]`}>
            <Award size={22} className="shrink-0 text-amber-500" aria-hidden /> {t('Your full plan is open for good')}
          </p>
        ) : canOfferPlan() && (
          <RowButton icon={<ImageIcon size={22} className="text-amber-500" />} title={t('See the full plan')} text={t('More goals, new tasks every week and all looks')} onClick={openOffer} />
        )}
        <Switch icon={sounds ? Volume2 : VolumeX} on={sounds} onChange={(v) => { setPlannerSounds(v); setSounds(v); if (v) playMoment('part'); }} label={t('Planner sounds')} text={t('Small sounds for dreams, tasks and wins.')} />
        <RowButton icon={<ArrowLeft size={22} className={MUTED} />} title={t('Back to the Mr.Chikoo app')} onClick={exit} />
      </section>

      <PlannerDialog open={editOpen} onClose={() => setEditOpen(false)} title={t('Change goal')} locked={editBusy}>
        {editing && <GoalForm key={editing.id} goal={editing} onClose={() => setEditOpen(false)} onBusy={setEditBusy} />}
      </PlannerDialog>
      <Group open={groupOpen} onClose={() => setGroupOpen(false)} />
    </div>
  );
}
