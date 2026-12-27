import { useMemo, useRef, useState, type ReactNode } from 'react';
import {
  ArrowLeft, Award, BookCheck, Camera, ChevronRight, Crown, EyeOff, Flame, Image as ImageIcon, Loader2, Lock, Mountain,
  Palette, Pause, Pencil, Play, Plus, Rocket, Star, Target, Repeat, Trash2, Trophy, Users, Volume2, VolumeX, Zap, Settings as SettingsIcon, type LucideIcon,
} from 'lucide-react';
import { BadgeMedal, CARD, MUTED } from '../../../components/profile/ProfileUi';
import { soundManager } from '../../../lib/sounds';
import { haptic } from '../../../lib/haptics';
import { useTranslation } from '../../../lib/translation/TranslationContext';
import GoalPicture from '../board/GoalPicture';
import Keepsakes from '../components/Keepsakes';
import { MyAvatar } from '../components/PageHead';
import { TitleGarland } from '../winter/Winter';
import Wishlist from '../components/Wishlist';
import { PlannerDialog, canOfferPlan } from '../components/OfferSheet';
import { BTN_MAIN, BTN_SOFT, Bar, FOCUS, GREEN_TEXT, PURPLE_TEXT, formatDay } from '../components/Roadmap';
import { PlannerApiError, plannerApi } from '../lib/api';
import { shrinkPhoto } from '../lib/photo';
import { usePlanner } from '../lib/PlannerContext';
import { playMoment, plannerSoundsOn, setPlannerSounds } from '../lib/plannerSounds';
import DeadlinePicker, { useDeadlineText } from '../components/DeadlinePicker';
import TimeStepper from '../components/TimeStepper';
import { MIN_MINUTES } from '../lib/timeSplit';
import { PLANNER_SELLING, goalLevel, type DailyMinutes, type PlannerGoal, type UpdateGoalBody } from '../plannerTypes';

const messageOf = (e: unknown) => (e instanceof Error && e.message ? e.message : 'Something went wrong. Please try again.');
const share = goalLevel;
const MINUTES: DailyMinutes[] = [10, 20, 30, 60];
const TITLE_MAX = 60;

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
  const { reload, notify, openOffer, home, startDream, finishDream } = usePlanner();
  const [sure, setSure] = useState(false);
  const [title, setTitle] = useState(goal.title);
  const [minutes, setMinutes] = useState(goal.minutes);
  const [days, setDays] = useState(goal.days);
  const [deadline, setDeadline] = useState(goal.deadline);
  const [onlyMe, setOnlyMe] = useState(goal.onlyMe);
  /** undefined = not changed, null = remove. */
  const [photo, setPhoto] = useState<string | null | undefined>(undefined);
  const [reading, setReading] = useState(false);
  const [busy, setBusy] = useState<'save' | 'status' | 'done' | null>(null);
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
  if (deadline !== goal.deadline) patch.deadline = deadline;
  if (onlyMe !== goal.onlyMe) patch.onlyMe = onlyMe;
  if (photo !== undefined) patch.photo = photo;
  const changed = Object.keys(patch).length > 0;
  const shownPhoto = photo === undefined ? goal.photoUrl : photo;

  const finish = async () => {
    setBusy('done');
    onBusy(true);
    const ok = await finishDream(goal);
    onBusy(false);
    setBusy(null);
    if (ok) onClose();
  };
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
          <GoalPicture type={goal.type} title={goal.title} level={share(goal)} photoUrl={shownPhoto ?? undefined} size={96} />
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
        <legend className="mb-1.5 text-[14px] font-bold">{t('By when do you want it?')}</legend>
        <DeadlinePicker value={deadline} today={home.today} onChange={setDeadline} />
      </fieldset>

      <fieldset>
        <legend className="mb-1.5 text-[14px] font-bold">{t('Minutes a day')}</legend>
        <div className="grid grid-cols-4 gap-2">
          {MINUTES.map((m) => (
            <button key={m} type="button" aria-pressed={minutes === m} aria-label={t('{count} minutes', { count: m })} onClick={() => { haptic('tap'); setMinutes(m); }} className={chip(minutes === m)}>{m}</button>
          ))}
        </div>
        <div className="mt-2"><TimeStepper value={minutes} min={MIN_MINUTES} onChange={setMinutes} /></div>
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
        <button
            type="button"
            className={BTN_SOFT}
            disabled={!!busy || reading}
            onClick={() => void send('status', { status: goal.status === 'active' ? 'paused' : 'active' }, goal.status !== 'active' ? t('Welcome back to this goal') : t('Goal paused. Your progress is safe.'))}
          >
            {busy === 'status' ? <Loader2 size={18} className="animate-spin" aria-hidden /> : goal.status !== 'active' ? <Play size={17} aria-hidden /> : <Pause size={17} aria-hidden />}
            {goal.status !== 'active' ? t('Start this goal again') : t('Pause this goal')}
        </button>
        {goal.status === 'active' && (
          <button type="button" className={BTN_SOFT} disabled={!!busy || reading} onClick={() => { onClose(); startDream({ replace: goal.id }); }}>
            <Repeat size={17} aria-hidden /> {t('Replace with another dream')}
          </button>
        )}
        {goal.status !== 'done' && (sure ? (
          <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 p-3.5 text-center">
            <p className="text-[14.5px] font-bold leading-snug">{t('Did you really reach it? No new tasks come for it after this.')}</p>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <button type="button" className={BTN_SOFT} disabled={!!busy} onClick={() => setSure(false)}>{t('Not yet')}</button>
              <button type="button" className={BTN_MAIN} disabled={!!busy} onClick={() => void finish()}>{busy === 'done' && <Loader2 size={18} className="animate-spin" aria-hidden />} {t('Yes!')}</button>
            </div>
          </div>
        ) : (
          <button type="button" className={BTN_SOFT} disabled={!!busy || reading} onClick={() => { haptic('tap'); setSure(true); }}>
            <Trophy size={17} className="text-amber-500" aria-hidden /> {t('I reached this dream')}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ── Badges ──────────────────────────────────────────────────────────────── */

type BadgeDef = { id: string; icon: LucideIcon; name: string; now: number; goal: number };

function Badges() {
  const { t } = useTranslation();
  const { home } = usePlanner();
  const [all, setAll] = useState(false);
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
  const medal = (b: BadgeDef, size: number, count: boolean) => {
    const has = b.now >= b.goal;
    return (
      <li key={b.id} className="min-w-0 flex flex-col items-center text-center">
        <span className="relative">
          <BadgeMedal badge={b} earned={has} size={size} />
          {!has && <span aria-hidden className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 text-slate-600 dark:text-slate-200"><Lock size={15} strokeWidth={3} className="fill-white dark:fill-[#242424]" /></span>}
        </span>
        <span className="mt-1.5 text-[13px] font-bold leading-tight break-words">{b.name}</span>
        {count ? <span className={`mt-0.5 text-[13px] font-semibold tabular-nums ${has ? GREEN_TEXT : MUTED}`}>{has ? t('Earned') : `${b.now}/${b.goal}`}</span> : has && <span className="sr-only">{t('Earned')}</span>}
      </li>
    );
  };
  return (
    <section className={`${CARD} p-4`}>
      <button type="button" onClick={() => { soundManager.play('click'); setAll(true); }} className={`-my-1.5 w-full min-h-[44px] flex items-center justify-between gap-2 rounded-xl cursor-pointer ${FOCUS}`}>
        <h2 className="font-display font-black text-[18px]">{t('Badges')}</h2>
        <span className="flex items-center gap-1 text-[14.5px] font-bold tabular-nums">{t('{done} of {total}', { done: earned, total: badges.length })} <ChevronRight size={20} aria-hidden /></span>
      </button>
      <ul className="mt-2.5 grid grid-cols-4 gap-x-1">{badges.slice(0, 4).map((b) => medal(b, 62, false))}</ul>
      <PlannerDialog open={all} onClose={() => setAll(false)} title={t('Badges')}>
        <ul className="pb-4 grid grid-cols-3 gap-x-2 gap-y-5">{badges.map((b) => medal(b, 78, true))}</ul>
      </PlannerDialog>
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
        {text && <span className={`block mt-0.5 text-[13px] font-semibold leading-snug ${MUTED}`}>{text}</span>}
      </span>
      <ChevronRight size={17} className={`shrink-0 ${MUTED}`} aria-hidden />
    </button>
  );
}

const LINE = 'border-t border-[#E8ECF3] dark:border-white/12';

function Overview() {
  const { t, language } = useTranslation();
  const { home, openBoard, openGroup } = usePlanner();
  const { group, totals } = home;
  const weekDone = home.week.reduce((sum, d) => sum + d.done, 0);
  const stats = [
    { value: totals.tasksDone, label: t('Tasks done') },
    { value: totals.partsDone, label: t('Parts done') },
    { value: totals.stepsDone, label: t('Steps done') },
  ];
  const door = (Icon: LucideIcon, title: string, text: string, onClick: () => void) => (
    <button type="button" onClick={() => { soundManager.play('click'); haptic('tap'); onClick(); }} className={`w-full min-h-[56px] py-2 flex items-center gap-4 text-left cursor-pointer rounded-xl ${FOCUS}`}>
      <Icon size={25} className={`shrink-0 ${PURPLE_TEXT}`} aria-hidden />
      <span className="flex-1 min-w-0 font-display font-extrabold text-[17px]">{title}</span>
      {text && <span className="max-w-[50%] text-right text-[14px] font-semibold leading-tight">{text}</span>}
      <ChevronRight size={21} className="shrink-0" aria-hidden />
    </button>
  );
  return (
    <div className="space-y-4">
      <section aria-labelledby="planner-progress" className={`${CARD} p-4`}>
        <h2 id="planner-progress" className="font-display font-black text-[18px]">{t('My progress')}</h2>
        <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col">
              <dd className="font-display font-black text-[28px] leading-none tabular-nums">{s.value}</dd>
              <dt className={`order-last mt-1.5 text-[14px] font-semibold leading-tight ${MUTED}`}>{s.label}</dt>
            </div>
          ))}
        </dl>
        <div className={`mt-4 pt-4 ${LINE}`}>
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display font-extrabold text-[16px]">{t('Last 7 days')}</h3>
            <span className="flex items-center gap-1.5 font-display font-extrabold text-[15.5px] text-amber-700 dark:text-amber-400"><Flame size={18} aria-hidden /> {weekDone === 1 ? t('1 task') : t('{count} tasks', { count: weekDone })}</span>
          </div>
          <ul className="mt-3 grid grid-cols-7 gap-1.5">
            {home.week.map((d) => {
              const pct = d.planned > 0 ? Math.min(1, d.done / d.planned) : d.done > 0 ? 1 : 0;
              return (
                <li key={d.day} className="flex flex-col items-center gap-1.5">
                  <span aria-hidden className="relative w-full max-w-7 h-12 rounded-lg bg-slate-200 dark:bg-[#3a3a3e] overflow-hidden">
                    <span className="absolute inset-x-0 bottom-0 rounded-lg bg-[#10b981]" style={{ height: `${pct * 100}%` }} />
                  </span>
                  <span aria-hidden className={`text-[13px] font-bold ${d.day === home.today ? PURPLE_TEXT : MUTED}`}>{formatDay(d.day, language, { weekday: 'narrow' })}</span>
                  <span className="sr-only">{formatDay(d.day, language, { weekday: 'long' })}: {t('{done} of {total} tasks done', { done: d.done, total: d.planned })}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
      <section className={`${CARD} px-4 py-1`}>
        {door(Palette, t('My board'), '', openBoard)}
        <div className={LINE}>{door(Users, t('Community'), !group.joined ? t('Join') : group.rank ? t('#{rank} this week', { rank: group.rank }) : t('Not ranked yet'), openGroup)}</div>
      </section>
      <Badges />
    </div>
  );
}

function Goals({ onEdit }: { onEdit: (g: PlannerGoal) => void }) {
  const { t } = useTranslation();
  const due = useDeadlineText();
  const { home, openSetup, openOffer } = usePlanner();
  const { access } = home;
  const active = home.goals.filter((g) => g.status === 'active');
  const rest = home.goals.filter((g) => g.status !== 'active');
  const full = active.length >= access.maxGoals;
  const row = (g: PlannerGoal) => (
    <li key={g.id} className={LINE}>
      <button type="button" aria-label={t('Change {goal}', { goal: g.title })} onClick={() => { soundManager.play('click'); onEdit(g); }} className={`w-full py-3 flex items-center gap-3.5 text-left cursor-pointer rounded-xl active:scale-[0.99] transition ${FOCUS}`}>
        <span aria-hidden className={`shrink-0 ${g.status === 'paused' ? 'opacity-60' : ''}`}><GoalPicture type={g.type} title={g.title} level={1} photoUrl={g.photoUrl} size={76} still /></span>
        <span className="min-w-0 flex-1">
          <span className="block font-display font-extrabold text-[16.5px] leading-tight break-words">{g.title}</span>
          <span className={`mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[14px] font-semibold ${MUTED}`}>
            {g.status === 'active' && <span className={PURPLE_TEXT}>{g.deadline ? due.left(g.deadline, home.today) : t('No date')}</span>}
            {g.status === 'paused' && <span className="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 text-[13px] font-bold">{t('Paused')}</span>}
            {g.status === 'done' && <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 text-[13px] font-bold">{t('Finished')}</span>}
            {g.onlyMe && <span className="flex items-center gap-1 text-[13px]"><EyeOff size={13} aria-hidden /> {t('Only me')}</span>}
          </span>
          <span className="mt-2 block"><Bar value={share(g)} /></span>
        </span>
        <Pencil size={20} className="shrink-0" aria-hidden />
      </button>
    </li>
  );
  return (
    <div className="space-y-4">
      <section className={`${CARD} px-4 pt-3.5 pb-1`}>
        <div className="mb-3 flex items-baseline justify-between gap-2">
          <h2 className="font-display font-black text-[18px]">{t('Active dreams')}</h2>
          <span className="text-[15px] font-bold tabular-nums">{active.length}/{access.maxGoals}</span>
        </div>
        {active.length ? <ul>{active.map(row)}</ul> : <p className={`py-3 text-[14.5px] font-semibold ${LINE} ${MUTED}`}>{t('No dream is running')}</p>}
      </section>
      {!full ? (
        <button type="button" className={BTN_SOFT} onClick={openSetup}><Plus size={18} aria-hidden /> {home.goals.length ? t('Add another goal') : t('Pick a goal')}</button>
      ) : access.paid ? (
        <button type="button" className={BTN_SOFT} onClick={openSetup}><Repeat size={18} aria-hidden /> {t('Replace a dream')}</button>
      ) : (
        <>
          <button type="button" className={BTN_SOFT} onClick={openOffer}><Lock size={16} aria-hidden /> {t('Add another goal')}</button>
          <p className={`!mt-2.5 text-[13px] font-semibold leading-snug ${MUTED}`}>{t('The free plan has one active goal. More goals are part of the full plan.')}</p>
        </>
      )}
      {rest.length > 0 && (
        <section className={`${CARD} px-4 pt-3.5 pb-1`}>
          <h2 className="mb-3 font-display font-black text-[18px]">{t('Paused and finished')}</h2>
          <ul>{rest.map(row)}</ul>
        </section>
      )}
      <Wishlist />
    </div>
  );
}

function Settings({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useTranslation();
  const { home: { access }, openOffer, exit } = usePlanner();
  const [sounds, setSounds] = useState(plannerSoundsOn);
  return (
    <PlannerDialog open={open} onClose={onClose} title={t('Settings')}>
      <div className="space-y-3 pb-4">
        {!PLANNER_SELLING ? null : access.paid ? (
          <p className={`${CARD} px-4 py-3.5 flex items-center gap-3 font-display font-extrabold text-[14.5px]`}><Award size={22} className="shrink-0 text-amber-500" aria-hidden /> {t('Your full plan is open for good')}</p>
        ) : canOfferPlan() && (
          <RowButton icon={<ImageIcon size={22} className="text-amber-500" />} title={t('See the full plan')} text={t('More goals, new tasks every week and all looks')} onClick={() => { onClose(); openOffer(); }} />
        )}
        <Switch icon={sounds ? Volume2 : VolumeX} on={sounds} onChange={(v) => { setPlannerSounds(v); setSounds(v); if (v) playMoment('part'); }} label={t('Planner sounds')} text={t('Small sounds for dreams, tasks and wins.')} />
        <RowButton icon={<ArrowLeft size={22} className={MUTED} />} title={t('Back to the Mr.Chikoo app')} onClick={exit} />
      </div>
    </PlannerDialog>
  );
}

type View = 'overview' | 'goals' | 'journal';

export default function Me() {
  const { t } = useTranslation();
  const { home } = usePlanner();
  const [view, setView] = useState<View>('overview');
  const [editing, setEditing] = useState<PlannerGoal | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [editBusy, setEditBusy] = useState(false);
  const [settings, setSettings] = useState(false);
  const views: [View, string][] = [['overview', t('Overview')], ['goals', t('Goals')], ['journal', t('Journal')]];
  return (
    <div className="space-y-4 font-sans">
      <header>
        <div className="flex items-center justify-between">
          <h1 className="text-[28px] font-display font-black tracking-tight leading-tight">{t('Me')}<TitleGarland /></h1>
          <button type="button" aria-label={t('Settings')} onClick={() => { soundManager.play('click'); setSettings(true); }} className={`w-11 h-11 -mr-2 rounded-full flex items-center justify-center cursor-pointer active:scale-90 transition ${PURPLE_TEXT} ${FOCUS}`}><SettingsIcon size={27} aria-hidden /></button>
        </div>
        <div className="mt-2 flex items-center gap-4">
          <MyAvatar size={88} />
          <div className="min-w-0">
            <p className="font-display font-black text-[23px] leading-tight break-words">{home.firstName}</p>
            <p className="mt-1 flex items-center gap-1.5 font-display font-extrabold text-[16px] text-amber-700 dark:text-amber-400"><Flame size={20} className="fill-current" aria-hidden /> {home.streak === 1 ? t('1 day streak') : t('{count} day streak', { count: home.streak })}</p>
          </div>
        </div>
      </header>
      <div role="group" aria-label={t('Me')} className="p-1 rounded-2xl border border-[#E8ECF3] dark:border-white/15 bg-white dark:bg-[#242424] grid grid-cols-3">
        {views.map(([id, label]) => (
          <button key={id} type="button" aria-pressed={view === id} onClick={() => { soundManager.play('click'); haptic('tap'); setView(id); }} className={`min-h-[44px] px-1 rounded-xl font-display font-extrabold text-[15.5px] cursor-pointer transition-colors ${FOCUS} ${view === id ? 'bg-[#8B35E8] text-white' : ''}`}>{label}</button>
        ))}
      </div>
      {view === 'overview' ? <Overview /> : view === 'goals' ? <Goals onEdit={(g) => { setEditing(g); setEditOpen(true); }} /> : <Keepsakes />}

      <PlannerDialog open={editOpen} onClose={() => setEditOpen(false)} title={t('Change goal')} locked={editBusy}>
        {editing && <GoalForm key={editing.id} goal={editing} onClose={() => setEditOpen(false)} onBusy={setEditBusy} />}
      </PlannerDialog>
      <Settings open={settings} onClose={() => setSettings(false)} />
    </div>
  );
}
