import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Flag, Heart, X } from 'lucide-react';
import { CARD, MUTED, PAGE_BG } from '../../../components/profile/ProfileUi';
import { useTranslation } from '../../../lib/translation/TranslationContext';
import { isPerfLite } from '../../../lib/perfMode';
import { haptic } from '../../../lib/haptics';
import GoalPicture from '../board/GoalPicture';
import { PlannerApiError, plannerApi } from '../lib/api';
import { usePlannerBack } from '../lib/PlannerContext';
import { CARE_MESSAGE, needsCare, unsafeForTemplate } from '../lib/textChecks';
import { ANSWER_LEVELS, questionFor } from '../lib/dreamQuestions';
import { playKey, playMoment, playPick, playReady, playUnpick } from '../lib/plannerSounds';
import { clearDraft, openPicks, readDraft, saveDraft, type Pick } from '../lib/setupDraft';
import { scaleTime, setPart, splitTime } from '../lib/timeSplit';
import { examOf } from '../lib/exams';
import { type PlannerGoal, type PlannerRoadmap, type PlannerWish } from '../plannerTypes';
import DreamPicker from './DreamPicker';
import { DreamChips, DateQuestion, LevelQuestion, RoutineQuestion, TitleQuestion } from './DreamQuestions';
import ChikooArt from '../components/ChikooArt';
import { Ornament } from '../winter/Winter';
import { ChunkyButton } from '../components/PlannerTabs';

const VisionBoard = lazy(() => import('../board/VisionBoard'));

const MAKING_LINES = [
  'Reading your answers...',
  'Breaking the dream into small steps...',
  'Throwing away the boring tasks...',
  'Hiding your favourite excuses...',
];
/** Long enough to read one line, so the plan does not just flash by. */
const MIN_MAKING_MS = 2400;

/** title:0, level:0 and date:0 are the three questions about the first dream, and so on. */
type Stage = 'pick' | `title:${number}` | `level:${number}` | `date:${number}` | 'time' | 'making' | 'care' | 'reveal' | 'board';
const orderFor = (count: number): Stage[] =>
  ['pick', ...Array.from({ length: count }, (_, i): Stage[] => [`title:${i}`, `level:${i}`, `date:${i}`]).flat(), 'time'];

const wishPick = (w: PlannerWish): Pick => {
  const exam = examOf(w.type, w.title);
  const key = exam ? `exam-${exam.id}` : w.type === 'custom' ? 'own-1' : w.type;
  return { key, type: exam && w.type === 'custom' ? 'studies' : w.type, title: w.title, answer: null, minutes: null, wishId: w.id };
};

export default function Setup({
  first,
  goals: allGoals,
  maxGoals,
  person,
  today,
  wish,
  replace,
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
  /** How many dreams can run at the same time. */
  maxGoals: number;
  /** Whose unfinished answers to look for on this device. '' = do not remember. */
  person: string;
  today: string;
  /** Start with this one from the wishlist. */
  wish?: PlannerWish;
  /** The new dream takes the place of this active goal. */
  replace?: string;
  styleId: string;
  firstName: string;
  word: string;
  onClose: () => void;
  onDone: () => void;
  onNeedAccess: () => void;
}) {
  const { t } = useTranslation();
  const reduced = !!useReducedMotion();
  const goals = allGoals.filter((g) => g.id !== replace);
  const free = replace ? 1 : Math.max(1, maxGoals - goals.filter((g) => g.status === 'active').length);
  // Picks up where the person left off, so no question comes twice.
  const [kept] = useState(() => (wish ? { stage: 'title:0', picks: [wishPick(wish)], days: [1, 2, 3, 4, 5] } : readDraft(person)));
  const [stage, setStage] = useState<Stage>(() => {
    const list = openPicks(kept, goals, free);
    const order = orderFor(list.length);
    const at = kept ? order.indexOf(kept.stage as Stage) : -1;
    if (!list.length || at < 1) return 'pick';
    // Never past a question that has no answer yet.
    const open = list.findIndex((p) => p.title.trim().length < 3 || p.answer === null || p.deadline === undefined || !!(p.deadline && p.deadline <= today));
    const last = open < 0 ? order.length - 1 : 1 + open * 3 + (list[open].title.trim().length < 3 ? 0 : list[open].answer === null ? 1 : 2);
    return order[Math.min(at, last)];
  });
  const [picks, setPicks] = useState<Pick[]>(() => openPicks(kept, goals, free)
    .map((p) => (p.deadline && p.deadline <= today ? { ...p, deadline: undefined } : p))); // a draft from last week
  const [days, setDays] = useState<number[]>(kept?.days ?? [1, 2, 3, 4, 5]);
  const [error, setError] = useState('');
  /** A dream with no place left: offer the wishlist. */
  const [extra, setExtra] = useState<Pick | null>(null);
  const [note, setNote] = useState('');
  useEffect(() => { if (!error) setExtra(null); else setNote(''); }, [error]);
  /** Dreams the server already has, by pick key, so a retry only makes the missing ones. */
  const [made, setMade] = useState<Record<string, string>>({});
  const [roadmaps, setRoadmaps] = useState<PlannerRoadmap[]>([]);
  /** Dreams whose path does not fit before their date. */
  const [tight, setTight] = useState<string[]>([]);
  const [makingNo, setMakingNo] = useState(0);
  const [lineNo, setLineNo] = useState(0);

  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  /** Goals that were there before, so a retry after a lost answer finds the new one instead of making a second. */
  const knownIds = useRef(new Set(allGoals.map((g) => g.id)));
  const unsure = useRef(false);
  const sending = useRef(false);
  /** The person changed the suggested split, so a new total keeps it. */
  const ownSplit = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
    heading.current?.focus({ preventScroll: true });
  }, [stage]);

  const many = picks.length > 1;
  const one = picks.length === 1 ? picks[0] : null;
  const ORDER = orderFor(Math.max(1, picks.length));
  const change = (key: string, answer: Partial<Pick>) => setPicks((list) => list.map((p) => (p.key === key ? { ...p, ...answer } : p)));
  const at = ORDER.indexOf(stage);
  /** The dream this page is about, -1 on the other pages. */
  const now = /^(title|level|date):/.test(stage) ? Number(stage.split(':')[1]) : -1;
  const pick = picks[now];
  /** Where to go back to after the care page. */
  const [careFrom, setCareFrom] = useState<Stage>('pick');

  useEffect(() => {
    if (stage === 'reveal' || stage === 'board') { clearDraft(person); return; }
    const page = stage === 'care' ? careFrom : stage === 'making' ? ORDER[ORDER.length - 1] : stage;
    saveDraft(person, { stage: page, picks: picks.filter((p) => !made[p.key]), days });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [person, stage, picks, made, days]);

  const go = (next: Stage) => { setError(''); setStage(next); };
  /** Some dreams may be saved already when the person gives up halfway. */
  const close = () => (Object.keys(made).length ? onDone() : onClose());
  const back = () => {
    if (stage === 'making') return;
    if (stage === 'reveal' || stage === 'board') { onDone(); return; }
    if (stage === 'care') { go(careFrom); return; }
    if (at > 0) { go(ORDER[at - 1]); return; }
    close();
  };
  usePlannerBack(!first || stage !== 'pick', back);

  useEffect(() => {
    if (stage !== 'making') return;
    setLineNo(0);
    const id = setInterval(() => setLineNo((n) => (n + 1) % MAKING_LINES.length), 1800);
    return () => clearInterval(id);
  }, [stage]);

  const create = async () => {
    if (sending.current || !picks.length || picks.some((p) => p.answer === null || !p.minutes)) return;
    sending.current = true;
    setError('');
    setStage('making');
    const started = Date.now();
    const ids = { ...made };
    let current = picks[0];
    try {
      for (const [i, p] of picks.entries()) {
        current = p;
        setMakingNo(i);
        if (ids[p.key]) continue;
        const title = p.title.trim();
        if (unsure.current) {
          const home = await plannerApi.home();
          const taken = new Set([...knownIds.current, ...Object.values(ids)]);
          const found = home.goals.filter((g) => !taken.has(g.id) && g.type === p.type);
          const sameType = picks.filter((x) => x.type === p.type && !ids[x.key]).length;
          const mine = found.find((g) => g.title === title) ?? (sameType === 1 ? found[0] : undefined);
          unsure.current = false;
          if (mine) ids[p.key] = mine.id;
        }
        if (!ids[p.key]) {
          const out = await plannerApi.createGoal({ type: p.type, title, level: ANSWER_LEVELS[p.answer!], minutes: p.minutes!, days, tried: questionFor(p.type, title).answers[p.answer!], deadline: p.deadline ?? null, replaceGoalId: replace, wishId: p.wishId });
          ids[p.key] = out.goalId;
          if (out.tight && alive.current) setTight((list) => [...list, title]);
        }
        if (alive.current) setMade({ ...ids });
      }
      // The goals are saved. If only a roadmap picture fails, go on without it.
      const maps = (await Promise.all(picks.map((p) => plannerApi.roadmap(ids[p.key]).catch(() => null)))).filter((m) => m !== null);
      await new Promise((r) => setTimeout(r, Math.max(0, MIN_MAKING_MS - (Date.now() - started))));
      if (!alive.current) return;
      setRoadmaps(maps);
      playReady();
      haptic('complete');
      setStage(maps.length ? 'reveal' : 'board');
    } catch (e) {
      if (!alive.current) return;
      const err = e instanceof PlannerApiError ? e : null;
      const titlePage: Stage = `title:${Math.max(0, picks.indexOf(current))}`;
      if (err?.code === 'care') {
        setCareFrom(titlePage);
        setStage('care');
        return;
      }
      if (!err || err.code === 'offline' || err.status >= 500) unsure.current = true;
      if (err?.code === 'needs_access' || err?.code === 'goal_limit') onNeedAccess();
      const wrongText = err?.code === 'personal_info' || err?.code === 'bad_request';
      // Open the page the server means, so the message and its answer are together.
      const about = err?.message ?? '';
      const page: Stage = !wrongText || /minutes|day a week|one day/i.test(about) ? 'time'
        : /pick a da(y|te)/i.test(about) ? `date:${Math.max(0, picks.indexOf(current))}` : titlePage;
      setStage(page);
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

  const answered = stage === 'pick' ? picks.length > 0
    : stage === 'time' ? days.length > 0 && picks.every((p) => p.minutes)
      : stage.startsWith('title:') ? !!pick && pick.title.trim().length >= 3
        : stage.startsWith('date:') ? !!pick && pick.deadline !== undefined
          : !!pick && pick.answer !== null;
  const next = () => {
    if (!answered) return;
    playKey(at);
    haptic('tap');
    // The server checks again. Here it only saves the person a wait.
    if (pick && stage.startsWith('title:')) {
      if (needsCare(pick.title)) { setCareFrom(stage); go('care'); return; }
      const reason = unsafeForTemplate(pick.title, { source: 'user' });
      if (reason) { setError(t(reason)); return; }
    }
    if (at === ORDER.length - 1) void create();
    else go(ORDER[at + 1]);
  };
  /** One dream's own time. The total on top stays, so the others give or take. */
  const setOne = (key: string, minutes: number) => {
    ownSplit.current = true;
    playKey(Math.min(7, Math.floor(minutes / 15)));
    haptic('tap');
    setError('');
    const parts = setPart(picks.map((p) => p.minutes ?? 0), picks.findIndex((p) => p.key === key), minutes, picks.map((p) => !!made[p.key]));
    setPicks(picks.map((p, i) => ({ ...p, minutes: parts[i] })));
  };
  const setTotal = (total: number) => {
    const parts = ownSplit.current && picks.every((p) => p.minutes) ? scaleTime(total, picks.map((p) => p.minutes!)) : splitTime(total, picks);
    playKey(Math.min(7, Math.floor(total / 30)));
    haptic('tap');
    setError('');
    setPicks(picks.map((p, i) => ({ ...p, minutes: parts[i] })));
  };

  const remove = (key: string) => {
    haptic('tap');
    setError('');
    if (made[key]) return;
    playUnpick();
    setPicks(picks.filter((p) => p.key !== key));
  };
  const add = (p: Pick) => {
    haptic('tap');
    setError('');
    if (picks.length >= free && (free > 1 || made[picks[0].key])) {
      playUnpick();
      setError(t('You can pick {count} dreams at a time. Tap one to remove it.', { count: free }));
      setExtra(p.title.trim().length >= 3 ? p : null);
      return;
    }
    // With one free place a new tap simply changes the choice.
    const list = free === 1 ? [p] : [...picks, p];
    playPick(free === 1 ? 1 : list.length);
    setPicks(list);
  };
  const keepForLater = async (p: Pick) => {
    setExtra(null);
    setError('');
    try {
      await plannerApi.addWish({ type: p.type, title: p.title.trim() });
      if (!alive.current) return;
      playPick(1);
      setNote(t('Saved in your wishlist. You find it in Me.'));
    } catch (e) {
      if (alive.current) setError(t(e instanceof Error && e.message ? e.message : 'Something went wrong. Please try again.'));
    }
  };
  /** Tap to take a dream, tap again to put it back. */
  const toggle = (p: Pick) => (picks.some((x) => x.key === p.key) ? remove(p.key) : add(p));
  /** Your own dream starts empty, or with what was searched: the words must be yours. */
  const addOwn = (title: string) => {
    let n = 1;
    while (picks.some((p) => p.key === `own-${n}`)) n += 1;
    add({ key: `own-${n}`, type: 'custom', title, answer: null, minutes: null });
  };
  const h1 = 'text-[25px] font-display font-black tracking-tight leading-tight focus:outline-none';
  const asking = at >= 0;
  const newIds = Object.values(made);
  const roadmap = roadmaps.length === 1 ? roadmaps[0] : null;
  const boardGoals = [
    ...goals.filter((g) => !newIds.includes(g.id) && g.status !== 'paused').map((g) => ({
      id: g.id, type: g.type, title: g.title, level: g.partsTotal ? g.partsDone / g.partsTotal : 0, photoUrl: g.photoUrl ?? undefined,
    })),
    ...picks.map((p) => ({ id: made[p.key] ?? p.key, type: p.type, title: p.title.trim(), level: 0 })),
  ];

  return (
    <div className={`absolute inset-0 z-40 flex flex-col winter-clear ${PAGE_BG} text-[#172033] dark:text-white`}>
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
            <div className="h-full rounded-full bg-[#8B35E8] transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${at === 0 ? 10 : ((at + 1) / ORDER.length) * 100}%` }} />
          </div>
          <Ornament name="bells" width={40} className="-my-1" />
        </div>
      )}

      <div ref={scroller} className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
        {/* No exit animation: waiting for one could leave the old page on screen with a dead button. */}
          <motion.div
            key={stage}
            initial={{ opacity: 0, x: reduced ? 0 : 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: reduced ? 0.08 : 0.18 }}
            className="w-full max-w-md mx-auto px-4 pt-5 pb-6 min-h-full flex flex-col"
          >
            {stage === 'pick' && (
              <DreamPicker heading={heading} picks={picks} goals={goals} places={maxGoals} free={free} saved={made} onToggle={toggle} onOwn={addOwn} onRemove={remove} />
            )}

            {pick && <DreamChips picks={picks} now={now} onOpen={(i) => { playKey(i); go(`title:${i}`); }} />}
            {stage === 'time' && <DreamChips picks={picks} now={-1} onOpen={(i) => { playKey(i); go(`title:${i}`); }} />}
            {pick && stage.startsWith('title:') && (
              <TitleQuestion
                heading={heading}
                pick={pick}
                locked={!!made[pick.key]}
                onTitle={(title) => { change(pick.key, { title }); setError(''); }}
                onIdea={(title) => { playKey(2); haptic('tap'); change(pick.key, { title }); setError(''); }}
                onNext={next}
              />
            )}
            {pick && stage.startsWith('level:') && (
              <LevelQuestion heading={heading} pick={pick} locked={!!made[pick.key]} onAnswer={(answer) => { playKey(answer * 2); haptic('tap'); change(pick.key, { answer }); }} />
            )}
            {pick && stage.startsWith('date:') && (
              <DateQuestion heading={heading} pick={pick} today={today} locked={!!made[pick.key]} onDeadline={(deadline) => { playKey(5); change(pick.key, { deadline }); }} />
            )}
            {stage === 'time' && (
              <RoutineQuestion
                heading={heading}
                picks={picks}
                saved={made}
                days={days}
                onTotal={setTotal}
                onOne={setOne}
                onDay={(d) => { playKey(d - 1); haptic('tap'); setDays(days.includes(d) ? days.filter((x) => x !== d) : [...days, d].sort((a, b) => a - b)); }}
              />
            )}

            {stage === 'making' && (
              <div className="flex-1 flex flex-col items-center justify-center text-center" role="status">
                <ChikooArt pose="think1" width={170} />
                <h1 ref={heading} tabIndex={-1} className={`${h1} mt-4`}>{t('Chikoo is making your plan')}</h1>
                {many && <p className="mt-2 font-display font-extrabold text-[16px] text-[#7A28D3] dark:text-purple-300 break-words">{t('Dream {number} of {total}', { number: makingNo + 1, total: picks.length })}: {picks[makingNo]?.title}</p>}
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
                  <ChunkyButton tone="white" className="w-full" onClick={close}>{t('Close')}</ChunkyButton>
                  <button type="button" onClick={() => go(careFrom)} className={`w-full min-h-[44px] font-display font-extrabold text-[14px] cursor-pointer ${MUTED}`}>
                    {t('Change my answers')}
                  </button>
                </div>
              </div>
            )}

            {stage === 'reveal' && roadmaps.length > 1 && (
              <div style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}>
                <div className="flex items-center gap-3">
                  <ChikooArt pose="talk1" width={84} />
                  <h1 ref={heading} tabIndex={-1} className={h1}>{t('Here are your {count} paths', { count: roadmaps.length })}</h1>
                </div>
                <ul className="mt-5 space-y-3">
                  {roadmaps.map((r, i) => (
                    <motion.li key={r.goal.id} initial={reduced ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.2, duration: 0.28 }} className={`${CARD} p-3.5`}>
                      <div className="flex items-center gap-3">
                        <span className="shrink-0 rounded-xl overflow-hidden"><GoalPicture type={r.goal.type} title={r.goal.title} level={1} size={64} still={isPerfLite()} /></span>
                        <div className="min-w-0">
                          <p className="font-display font-black text-[17px] leading-snug break-words">{r.goal.title}</p>
                          <p className={`mt-0.5 text-[13px] font-semibold ${MUTED}`}>{t('{count} main steps', { count: r.steps.length })}</p>
                        </div>
                      </div>
                      {r.steps[0] && <p className="mt-2.5 text-[14px] font-semibold leading-snug break-words"><span className="font-black">{t('First')}:</span> {r.steps[0].title}</p>}
                    </motion.li>
                  ))}
                </ul>
                <p className={`mt-4 text-[14px] font-semibold leading-snug ${MUTED}`}>{t('Chikoo mixes them for you: 3 tasks a day, and up to 5 when a date is close.')}</p>
              </div>
            )}

            {stage === 'reveal' && roadmap && (
              <div style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}>
                <div className="flex items-center gap-3">
                  <ChikooArt pose="talk1" width={84} />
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

            {stage === 'reveal' && tight.length > 0 && (
              <p className="mt-4 rounded-2xl bg-amber-50 dark:bg-amber-500/10 px-4 py-3 text-[14px] font-semibold leading-snug text-amber-800 dark:text-amber-200 break-words">
                {t('The date is close for: {dream}. You may not finish every step, so start with the first ones. You can change the date in Me.', { dream: tight.join(', ') })}
              </p>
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

          </motion.div>
      </div>

      {(asking || stage === 'reveal' || stage === 'board') && (
        <div className="w-full max-w-md mx-auto px-4 pt-2" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 20px)' }}>
          {/* Next to the button, so it is seen without scrolling. */}
          {error && (
            <div role="alert" className="mb-2.5 rounded-2xl bg-amber-50 dark:bg-[#33280F] px-4 py-2.5 text-[14px] font-semibold text-amber-800 dark:text-amber-200">
              {error}
              {extra && <button type="button" onClick={() => void keepForLater(extra)} className="block min-h-[44px] font-display font-black text-[15px] underline cursor-pointer">{t('Keep it in my wishlist')}</button>}
            </div>
          )}
          {note && stage === 'pick' && <p role="status" className="mb-2.5 rounded-2xl bg-emerald-50 dark:bg-[#10291F] px-4 py-2.5 text-[14px] font-semibold text-emerald-800 dark:text-emerald-200">{note}</p>}
          {asking && (
            <ChunkyButton className="w-full" onClick={next} disabled={!answered}>
              {stage === 'time' ? t('Build my plan')
                : stage === 'pick' ? (many ? t('Continue with {count} dreams', { count: picks.length }) : one ? t('Continue with 1 dream') : t('Pick a dream'))
                  : stage.startsWith('date:') && now < picks.length - 1 ? t('Next dream') : t('Continue')} <ChevronRight size={19} strokeWidth={3} aria-hidden />
            </ChunkyButton>
          )}
          {stage === 'reveal' && <ChunkyButton className="w-full" onClick={() => { playMoment('alive'); setStage('board'); }}>{t('Show my board')}</ChunkyButton>}
          {stage === 'board' && <ChunkyButton tone="green" className="w-full" onClick={() => { playKey(4); onDone(); }}>{t('See my first task')}</ChunkyButton>}
        </div>
      )}
    </div>
  );
}
