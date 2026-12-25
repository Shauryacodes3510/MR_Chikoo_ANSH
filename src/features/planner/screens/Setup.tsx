import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, ChevronLeft, ChevronRight, Flag, Heart, X } from 'lucide-react';
import { ChikooMascot } from '../../../components/ChikooMascot';
import { CARD, MUTED, PAGE_BG } from '../../../components/profile/ProfileUi';
import { useTranslation } from '../../../lib/translation/TranslationContext';
import { isPerfLite } from '../../../lib/perfMode';
import { soundManager } from '../../../lib/sounds';
import { haptic } from '../../../lib/haptics';
import GoalPicture from '../board/GoalPicture';
import { PlannerApiError, plannerApi } from '../lib/api';
import { usePlannerBack } from '../lib/PlannerContext';
import { CARE_MESSAGE, needsCare, plannerPersonalInfo, unsafeForTemplate } from '../lib/textChecks';
import { DREAMS } from '../lib/dreams';
import { EXAMS, examOf } from '../lib/exams';
import { playDream, playMoment } from '../lib/plannerSounds';
import { GOAL_TYPES, type DailyMinutes, type GoalLevel, type GoalType, type PlannerGoal, type PlannerRoadmap } from '../plannerTypes';
import { ChunkyButton } from '../components/PlannerTabs';

const VisionBoard = lazy(() => import('../board/VisionBoard'));

const PICKS = GOAL_TYPES.filter((x) => x !== 'custom');
const LEVELS: { id: GoalLevel; name: string; note: string }[] = [
  { id: 'beginner', name: 'Total beginner', note: 'Perfect. We start from zero.' },
  { id: 'tried', name: "I've tried a little", note: 'Good. We skip the baby steps.' },
  { id: 'doing', name: "I'm already doing it", note: 'Nice. We make it better.' },
];
const MINUTES: DailyMinutes[] = [10, 20, 30, 60];
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MAKING_LINES = [
  'Reading your answers...',
  'Breaking the dream into small steps...',
  'Throwing away the boring tasks...',
  'Hiding your favourite excuses...',
];
/** The server's limit. */
const TITLE_MAX = 60;
const TRIED_MAX = 200;
/** Long enough to read one line, so the plan does not just flash by. */
const MIN_MAKING_MS = 2400;

type Stage = 'pick' | 'title' | 'level' | 'minutes' | 'days' | 'tried' | 'making' | 'care' | 'reveal' | 'board';
const ORDER: Stage[] = ['pick', 'title', 'level', 'minutes', 'days', 'tried'];

export default function Setup({
  first,
  goals,
  styleId,
  firstName,
  word,
  onClose,
  onDone,
  onNeedAccess,
}: {
  /** No goals yet: closing leaves the planner. */
  first: boolean;
  goals: PlannerGoal[];
  styleId: string;
  firstName: string;
  word: string;
  onClose: () => void;
  onDone: (goalId: string) => void;
  onNeedAccess: () => void;
}) {
  const { t } = useTranslation();
  const reduced = !!useReducedMotion();
  const [stage, setStage] = useState<Stage>('pick');
  const [type, setType] = useState<GoalType | null>(null);
  const [title, setTitle] = useState('');
  const [level, setLevel] = useState<GoalLevel | null>(null);
  const [minutes, setMinutes] = useState<DailyMinutes | null>(null);
  const [days, setDays] = useState<number[]>([1, 2, 3, 4, 5]);
  const [tried, setTried] = useState('');
  const [error, setError] = useState('');
  const [goalId, setGoalId] = useState('');
  const [roadmap, setRoadmap] = useState<PlannerRoadmap | null>(null);
  const [lineNo, setLineNo] = useState(0);

  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  /** Goals that were there before, so a retry after a lost answer finds the new one instead of making a second. */
  const knownIds = useRef(new Set(goals.map((g) => g.id)));
  const unsure = useRef(false);
  const sending = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
    heading.current?.focus({ preventScroll: true });
  }, [stage]);

  const at = ORDER.indexOf(stage);
  const go = (next: Stage) => { setError(''); setStage(next); };
  const back = () => {
    if (stage === 'making') return;
    if (stage === 'reveal' || stage === 'board') { onDone(goalId); return; }
    if (stage === 'care') { go('title'); return; }
    if (at > 0) { go(ORDER[at - 1]); return; }
    onClose();
  };
  usePlannerBack(!first || stage !== 'pick', back);

  useEffect(() => {
    if (stage !== 'making') return;
    setLineNo(0);
    const id = setInterval(() => setLineNo((n) => (n + 1) % MAKING_LINES.length), 1800);
    return () => clearInterval(id);
  }, [stage]);

  const create = async () => {
    if (sending.current || !type || !level || !minutes) return;
    sending.current = true;
    setError('');
    setStage('making');
    const started = Date.now();
    try {
      let newId = '';
      if (unsure.current) {
        const home = await plannerApi.home();
        newId = home.goals.find((g) => !knownIds.current.has(g.id) && g.type === type)?.id ?? '';
      }
      if (!newId) {
        const made = await plannerApi.createGoal({ type, title: title.trim(), level, minutes, days, tried: tried.trim() });
        newId = made.goalId;
      }
      unsure.current = false;
      // The goal is saved. If only the roadmap picture fails, go on without it.
      const map = await plannerApi.roadmap(newId).catch(() => null);
      await new Promise((r) => setTimeout(r, Math.max(0, MIN_MAKING_MS - (Date.now() - started))));
      if (!alive.current) return;
      setGoalId(newId);
      setRoadmap(map);
      soundManager.play('complete');
      haptic('complete');
      setStage(map ? 'reveal' : 'board');
    } catch (e) {
      if (!alive.current) return;
      const err = e instanceof PlannerApiError ? e : null;
      if (err?.code === 'care') {
        setStage('care');
        return;
      }
      if (!err || err.code === 'offline' || err.status >= 500) unsure.current = true;
      if (err?.code === 'needs_access' || err?.code === 'goal_limit') onNeedAccess();
      const wrongText = err?.code === 'personal_info' || err?.code === 'bad_request';
      setStage(wrongText && !plannerPersonalInfo(tried) ? 'title' : 'tried');
      setError(
        err && wrongText
          ? t(err.message)
          : err?.code === 'offline'
            ? t('No internet right now. Your answers are safe, try again.')
            : err?.code === 'goal_limit' || err?.code === 'needs_access'
              ? t('You have no free place for another goal right now.')
              : err?.code === 'signin'
                ? t('Please sign in again.')
                : t('Chikoo tripped over something. Please try again.'),
      );
    } finally {
      sending.current = false;
    }
  };

  const titleOk = title.trim().length >= 3;
  const next = () => {
    soundManager.play('click');
    haptic('tap');
    // The server checks again. Here it only saves the person a wait.
    if (stage === 'title' || stage === 'tried') {
      const text = stage === 'title' ? title : tried;
      if (needsCare(text)) { go('care'); return; }
      const reason = unsafeForTemplate(text, { source: 'user' });
      if (reason) { setError(t(reason)); return; }
    }
    if (stage === 'tried') void create();
    else go(ORDER[at + 1]);
  };
  /** Tap answers move on by themselves, after the choice was seen. */
  const pickAndGo = (set: () => void, to: Stage, sound = () => soundManager.play('click')) => {
    sound();
    haptic('tap');
    set();
    setTimeout(() => { if (alive.current) setStage((s) => (ORDER.indexOf(s) === ORDER.indexOf(to) - 1 ? to : s)); }, reduced ? 0 : 220);
  };

  const pickDream = (x: GoalType) => pickAndGo(() => {
    // Your own dream starts empty: the words must be yours.
    if (type !== x || exam) setTitle(x === 'custom' ? '' : t(DREAMS[x].titles[0]));
    setType(x);
  }, 'title', () => playDream(x));

  /** An exam is a study goal whose title says which exam. */
  const pickExam = (e: (typeof EXAMS)[number]) => pickAndGo(() => {
    setTitle(t(e.titles[0]));
    setType('studies');
  }, 'title', () => playDream('studies'));
  const exam = type ? examOf(type, title) : null;

  const h1 = 'text-[25px] font-display font-black tracking-tight leading-tight focus:outline-none';
  const choice = (on: boolean) =>
    `w-full min-h-[60px] rounded-2xl border-2 px-4 py-3 text-left cursor-pointer transition-all active:translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B35E8] ${
      on
        ? 'border-[#8B35E8] bg-[#8B35E8]/10 dark:bg-purple-400/15'
        : 'border-[#E8ECF3] dark:border-slate-700 bg-white dark:bg-[#242424]'
    }`;

  const asking = at >= 0;
  const needsButton = stage === 'title' || stage === 'days' || stage === 'tried';
  const boardGoals = [
    ...goals.filter((g) => g.id !== goalId && g.status !== 'paused').map((g) => ({
      id: g.id, type: g.type, title: g.title, level: g.partsTotal ? g.partsDone / g.partsTotal : 0, photoUrl: g.photoUrl ?? undefined,
    })),
    ...(type ? [{ id: goalId || 'new', type, title: title.trim(), level: 0 }] : []),
  ];

  return (
    <div className={`absolute inset-0 z-40 flex flex-col ${PAGE_BG} text-[#172033] dark:text-white`}>
      {asking && (
        <div className="w-full max-w-md mx-auto px-4 flex items-center gap-3" style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 14px)' }}>
          <button
            type="button"
            onClick={back}
            aria-label={at > 0 ? t('Back') : first ? t('Back to Mr.Chikoo') : t('Close')}
            className={`w-11 h-11 shrink-0 flex items-center justify-center cursor-pointer active:scale-95 transition ${CARD}`}
          >
            {at > 0 || first ? <ChevronLeft size={21} /> : <X size={20} />}
          </button>
          <div
            className="flex-1 h-2.5 rounded-full bg-slate-200 dark:bg-[#333] overflow-hidden"
            role="progressbar"
            aria-label={t('Setup progress')}
            aria-valuemin={1}
            aria-valuemax={ORDER.length}
            aria-valuenow={at + 1}
          >
            <div className="h-full rounded-full bg-[#8B35E8] transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${((at + 1) / ORDER.length) * 100}%` }} />
          </div>
        </div>
      )}

      <div ref={scroller} className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={stage}
            initial={{ opacity: 0, x: reduced ? 0 : 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: reduced ? 0 : -24 }}
            transition={{ duration: reduced ? 0.08 : 0.18 }}
            className="w-full max-w-md mx-auto px-4 pt-5 pb-6 min-h-full flex flex-col"
          >
            {stage === 'pick' && (
              <>
                <h1 ref={heading} tabIndex={-1} className={h1}>{t('What is your dream for 2027?')}</h1>
                <p className={`mt-1 text-[14px] font-semibold ${MUTED}`}>{t('Pick one. Chikoo tells you what to do each day.')}</p>
                <button type="button" onClick={() => pickDream('custom')} className={`mt-4 ${choice(type === 'custom')} !p-2.5 flex items-center gap-3`}>
                  <span className="shrink-0 rounded-xl overflow-hidden"><GoalPicture type="custom" level={1} size={84} still={isPerfLite()} /></span>
                  <span className="min-w-0">
                    <span className="block font-display font-black text-[17px] leading-tight">{t(DREAMS.custom.name)}</span>
                    <span className={`mt-1 block text-[13px] font-semibold leading-snug ${MUTED}`}>{t('Anything you want. You write it, Chikoo plans it.')}</span>
                  </span>
                </button>
                <h2 className="mt-5 text-[18px] font-display font-black">{t('Big exams')}</h2>
                <p className={`text-[13px] font-semibold ${MUTED}`}>{t('A ready path, chapter by chapter.')}</p>
                <div className="mt-2.5 grid grid-cols-2 gap-3">
                  {EXAMS.map((e) => (
                    <button key={e.id} type="button" onClick={() => pickExam(e)} className={`${choice(exam?.id === e.id)} !px-3.5`}>
                      <span className="block font-display font-black text-[17px] leading-tight">{t(e.name)}</span>
                      <span className={`mt-0.5 block text-[13px] font-semibold leading-snug ${MUTED}`}>{t(e.note)}</span>
                    </button>
                  ))}
                </div>
                <h2 className="mt-5 text-[18px] font-display font-black">{t('More dreams')}</h2>
                <div className="mt-2.5 grid grid-cols-2 gap-3">
                  {PICKS.map((x) => (
                    <button key={x} type="button" onClick={() => pickDream(x)} className={`${choice(type === x && !exam)} !p-2.5 flex flex-col items-center gap-2`}>
                      <span className="rounded-xl overflow-hidden"><GoalPicture type={x} level={1} size={112} still={isPerfLite()} /></span>
                      <span className="font-display font-black text-[15px] leading-tight text-center">{t(DREAMS[x].name)}</span>
                    </button>
                  ))}
                </div>
              </>
            )}

            {stage === 'title' && type && (
              <>
                <h1 ref={heading} tabIndex={-1} className={h1}>{t('Say it in your words')}</h1>
                <p className={`mt-1 text-[14px] font-semibold ${MUTED}`}>{t('This goes on your board. Change it any way you like.')}</p>
                <div className="mt-4 self-center rounded-2xl overflow-hidden"><GoalPicture type={type} level={1} size={132} /></div>
                <label className="mt-4 block">
                  <span className="sr-only">{t('My goal')}</span>
                  <input
                    value={title}
                    maxLength={TITLE_MAX}
                    onChange={(e) => { setTitle(e.target.value); setError(''); }}
                    onKeyDown={(e) => { if (e.key === 'Enter' && titleOk && !e.nativeEvent.isComposing) next(); }}
                    enterKeyHint="next"
                    autoComplete="off"
                    placeholder={type === 'custom' ? t('I want to...') : undefined}
                    aria-invalid={!!error}
                    className="w-full h-14 rounded-2xl border-2 border-[#E8ECF3] dark:border-slate-700 bg-white dark:bg-[#242424] px-4 text-[17px] font-display font-extrabold placeholder:text-slate-400 focus:outline-none focus:border-[#8B35E8]"
                  />
                </label>
                {exam && (
                  <p className="mt-3 rounded-2xl bg-[#8B35E8]/10 dark:bg-purple-400/15 px-4 py-3 text-[14px] font-semibold leading-snug" aria-live="polite">
                    {t('Chikoo has a ready {exam} path: 7 main steps, chapter by chapter.', { exam: t(exam.name) })}
                  </p>
                )}
                <p className={`mt-4 text-[13px] font-bold ${MUTED}`}>{type === 'custom' ? t('Need an idea? Tap one.') : t('Or tap one of these')}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {(exam ? exam.titles : DREAMS[type].titles).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => { soundManager.play('click'); setTitle(t(s)); setError(''); }}
                      className={`min-h-[44px] rounded-full px-4 py-2 text-[13px] font-display font-extrabold cursor-pointer active:scale-95 transition ${CARD} !rounded-full`}
                    >
                      {t(s)}
                    </button>
                  ))}
                </div>
              </>
            )}

            {stage === 'level' && (
              <>
                <h1 ref={heading} tabIndex={-1} className={h1}>{t('Where are you now?')}</h1>
                <p className={`mt-1 text-[14px] font-semibold ${MUTED}`}>{t('Be honest. Every answer is a good one.')}</p>
                <div className="mt-5 space-y-3" role="radiogroup" aria-label={t('Where are you now?')}>
                  {LEVELS.map((l) => (
                    <button key={l.id} type="button" role="radio" aria-checked={level === l.id} onClick={() => pickAndGo(() => setLevel(l.id), 'minutes')} className={choice(level === l.id)}>
                      <span className="block font-display font-black text-[17px]">{t(l.name)}</span>
                      <span className={`block mt-0.5 text-[13px] font-semibold ${MUTED}`}>{t(l.note)}</span>
                    </button>
                  ))}
                </div>
              </>
            )}

            {stage === 'minutes' && (
              <>
                <h1 ref={heading} tabIndex={-1} className={h1}>{t('How much time a day?')}</h1>
                <p className={`mt-1 text-[14px] font-semibold ${MUTED}`}>{exam ? t('This is on top of school and coaching.') : t('Small and daily beats big and never.')}</p>
                <div className="mt-5 grid grid-cols-2 gap-3" role="radiogroup" aria-label={t('How much time a day?')}>
                  {MINUTES.map((m) => (
                    <button key={m} type="button" role="radio" aria-checked={minutes === m} onClick={() => pickAndGo(() => setMinutes(m), 'days')} className={`${choice(minutes === m)} min-h-[96px] !text-center`}>
                      <span className="block font-display font-black text-[30px] leading-none tabular-nums">{m}</span>
                      <span className={`block mt-1 text-[13px] font-bold ${MUTED}`}>{t('minutes')}</span>
                    </button>
                  ))}
                </div>
              </>
            )}

            {stage === 'days' && (
              <>
                <h1 ref={heading} tabIndex={-1} className={h1}>{t('Which days?')}</h1>
                <p className={`mt-1 text-[14px] font-semibold ${MUTED}`}>{t('The other days are rest days. Rest is allowed.')}</p>
                <div className="mt-5 grid grid-cols-4 gap-2.5">
                  {DAYS.map((d, i) => {
                    const on = days.includes(i + 1);
                    return (
                      <button
                        key={d}
                        type="button"
                        aria-pressed={on}
                        onClick={() => {
                          soundManager.play('click');
                          haptic('tap');
                          setDays(on ? days.filter((x) => x !== i + 1) : [...days, i + 1].sort((a, b) => a - b));
                        }}
                        className={`min-h-[64px] rounded-2xl border-2 flex flex-col items-center justify-center gap-1 font-display font-black text-[15px] cursor-pointer active:scale-95 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#8B35E8] ${
                          on ? 'bg-[#8B35E8] border-[#8B35E8] text-white' : 'bg-white dark:bg-[#242424] border-[#E8ECF3] dark:border-slate-700'
                        }`}
                      >
                        {t(d)}
                        <Check size={15} strokeWidth={4} className={on ? '' : 'invisible'} aria-hidden />
                      </button>
                    );
                  })}
                </div>
                <p className={`mt-4 text-[14px] font-display font-extrabold ${days.length ? MUTED : 'text-amber-700 dark:text-amber-300'}`} aria-live="polite">
                  {days.length === 0 ? t('Pick at least one day.') : days.length === 1 ? t('1 day a week') : t('{count} days a week', { count: days.length })}
                </p>
              </>
            )}

            {stage === 'tried' && (
              <>
                <h1 ref={heading} tabIndex={-1} className={h1}>{t('What have you already tried?')}</h1>
                <p className={`mt-1 text-[14px] font-semibold ${MUTED}`}>{t('You can skip this one. Nobody else sees it.')}</p>
                <textarea
                  value={tried}
                  maxLength={TRIED_MAX}
                  rows={4}
                  onChange={(e) => { setTried(e.target.value); setError(''); }}
                  aria-label={t('What have you already tried?')}
                  placeholder={t('Example: I made two videos but stopped.')}
                  className="mt-4 w-full rounded-2xl border-2 border-[#E8ECF3] dark:border-slate-700 bg-white dark:bg-[#242424] p-4 text-[16px] leading-snug resize-none focus:outline-none focus:border-[#8B35E8] placeholder:text-slate-400"
                />
                <p className={`mt-1 text-right text-[12px] font-semibold tabular-nums ${MUTED}`}>{tried.length}/{TRIED_MAX}</p>
              </>
            )}

            {stage === 'making' && (
              <div className="flex-1 flex flex-col items-center justify-center text-center" role="status">
                <ChikooMascot pose="thinking" size="xl" animate={!reduced} />
                <h1 ref={heading} tabIndex={-1} className={`${h1} mt-4`}>{t('Chikoo is making your plan')}</h1>
                <p className={`mt-2 min-h-[44px] text-[15px] font-semibold ${MUTED}`}>{t(MAKING_LINES[lineNo])}</p>
                <div className="mt-2 flex gap-2" aria-hidden>
                  {MAKING_LINES.map((_, i) => (
                    <span key={i} className={`w-2.5 h-2.5 rounded-full transition-colors duration-300 ${i === lineNo ? 'bg-[#8B35E8]' : 'bg-slate-300 dark:bg-slate-700'}`} />
                  ))}
                </div>
              </div>
            )}

            {stage === 'care' && (
              <div className="flex-1 flex flex-col justify-center" style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}>
                <span className="w-14 h-14 rounded-2xl bg-sky-500 text-white flex items-center justify-center"><Heart size={28} aria-hidden /></span>
                <h1 ref={heading} tabIndex={-1} className={`${h1} mt-4`}>{t(CARE_MESSAGE.title)}</h1>
                <p className="mt-3 text-[16px] leading-relaxed whitespace-pre-line">{t(CARE_MESSAGE.body)}</p>
                <div className="mt-6 space-y-3">
                  <ChunkyButton tone="white" className="w-full" onClick={onClose}>{t('Close')}</ChunkyButton>
                  <button type="button" onClick={() => go('title')} className={`w-full min-h-[44px] font-display font-extrabold text-[14px] cursor-pointer ${MUTED}`}>
                    {t('Change my answers')}
                  </button>
                </div>
              </div>
            )}

            {stage === 'reveal' && roadmap && (
              <div style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}>
                <div className="flex items-center gap-3">
                  <ChikooMascot pose="pointing" size="md" animate={!isPerfLite()} className="shrink-0" />
                  <div className="min-w-0">
                    <h1 ref={heading} tabIndex={-1} className={h1}>{t('Here is your path')}</h1>
                    <p className={`mt-1 text-[14px] font-semibold ${MUTED} break-words`}>{roadmap.goal.title}</p>
                  </div>
                </div>
                <ol className="mt-5">
                  {roadmap.steps.map((s, i) => (
                    <motion.li
                      key={s.id}
                      initial={reduced ? false : { opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.15 + i * 0.16, duration: 0.28 }}
                      className="relative flex gap-3 pb-3.5"
                    >
                      {i < roadmap.steps.length - 1 && <span className="absolute left-[19px] top-10 bottom-0 w-1 rounded-full bg-[#8B35E8]/20" aria-hidden />}
                      <span className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center font-display font-black text-[16px] ${i === 0 ? 'bg-[#8B35E8] text-white' : 'bg-[#8B35E8]/10 dark:bg-purple-400/20 text-[#8B35E8] dark:text-purple-300'}`}>
                        {i === roadmap.steps.length - 1 ? <Flag size={18} aria-hidden /> : i + 1}
                      </span>
                      <div className={`${CARD} flex-1 min-w-0 px-4 py-2.5`}>
                        <p className="font-display font-black text-[16px] leading-snug break-words">{s.title}</p>
                        {i === 0
                          ? s.parts.map((p) => <p key={p.id} className={`mt-1 text-[13px] font-semibold leading-snug ${MUTED} break-words`}>{p.title}</p>)
                          : <p className={`text-[12px] font-semibold ${MUTED}`}>{s.parts.length === 1 ? t('1 small step') : t('{count} small steps', { count: s.parts.length })}</p>}
                      </div>
                    </motion.li>
                  ))}
                </ol>
              </div>
            )}

            {stage === 'board' && (
              <div className="flex-1 flex flex-col justify-center" style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}>
                <h1 ref={heading} tabIndex={-1} className={`${h1} text-center`}>{t('Your board is alive!')}</h1>
                <p className={`mt-1 mb-4 text-center text-[14px] font-semibold ${MUTED}`}>{t('This is how it looks at the finish. Every step you do adds colour.')}</p>
                <Suspense fallback={<div className={`${CARD} aspect-[4/5]`} />}>
                  <VisionBoard goals={boardGoals} styleId={styleId} firstName={firstName} word={word} mode="dream" className="w-full" />
                </Suspense>
              </div>
            )}

            {error && (
              <p role="alert" className="mt-3 rounded-2xl bg-amber-50 dark:bg-amber-500/10 px-4 py-3 text-[14px] font-semibold text-amber-800 dark:text-amber-200">{error}</p>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {(needsButton || stage === 'reveal' || stage === 'board') && (
        <div className="w-full max-w-md mx-auto px-4 pt-2" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 20px)' }}>
          {needsButton && (
            <ChunkyButton className="w-full" onClick={next} disabled={(stage === 'title' && !titleOk) || (stage === 'days' && days.length === 0)}>
              {stage === 'tried' ? t('Make my plan') : t('Next')} <ChevronRight size={19} strokeWidth={3} aria-hidden />
            </ChunkyButton>
          )}
          {stage === 'reveal' && <ChunkyButton className="w-full" onClick={() => { playMoment('alive'); setStage('board'); }}>{t('Show my board')}</ChunkyButton>}
          {stage === 'board' && <ChunkyButton tone="green" className="w-full" onClick={() => { soundManager.play('click'); onDone(goalId); }}>{t('See my first task')}</ChunkyButton>}
        </div>
      )}
    </div>
  );
}
