import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, RotateCcw } from 'lucide-react';
import ConfettiEffect from '../../components/ConfettiEffect';
import { CARD, MUTED, PAGE_BG } from '../../components/profile/ProfileUi';
import { useTranslation } from '../../lib/translation/TranslationContext';
import { getISTDateString } from '../../lib/questConfig';
import { isPerfLite } from '../../lib/perfMode';
import { haptic } from '../../lib/haptics';
import type { BoardGoal } from './board/boardTypes';
import Celebration, { DONE_LINES, type CelebrationInfo } from './components/Celebration';
import Focus from './components/Focus';
import TaskComplete from './components/TaskComplete';
import type { NoteDraft } from './components/NoteEditor';
import PlannerTabs, { ChunkyButton } from './components/PlannerTabs';
import { PlannerApiError, myId, plannerApi, type PlannerErrorCode } from './lib/api';
import { PlannerContext, plannerBack, usePlannerBack, type PlannerContextValue, type PlannerTab } from './lib/PlannerContext';
import { playMoment } from './lib/plannerSounds';
import { MAX_TASKS_WITH_EXTRA, goalLevel, type MoreBody, type PlannerGoal, type PlannerHome, type PlannerTask, type PlannerWish, type TaskActionBody, type TaskActionResult } from './plannerTypes';
import './plannerI18n';
import { PlannerDialog } from './components/OfferSheet';
import WhoWaits from './components/WhoWaits';
import { ChikooMascot, WINTER_ROOT, WinterSnow } from './winter/Winter';
import Setup from './screens/Setup';
import Home from './screens/Home';
import Today from './screens/Today';

const Board = lazy(() => import('./screens/Board'));
const Steps = lazy(() => import('./screens/Steps'));
const Community = lazy(() => import('./screens/Group'));
const Me = lazy(() => import('./screens/Me'));
const Journal = lazy(() => import('./screens/Journal'));
const NoteEditor = lazy(() => import('./components/NoteEditor'));
const StorySheet = lazy(() => import('./components/StorySheet'));
const OfferSheet = lazy(() => import('./components/OfferSheet'));

const STORY_DAY_KEY = 'chikoo_planner_story_day';
const RISE_MS = 5000;

const codeOf = (e: unknown): PlannerErrorCode => (e instanceof PlannerApiError ? e.code : 'unavailable');

function storyAskedOn(day: string): boolean {
  try { return localStorage.getItem(STORY_DAY_KEY) === day; } catch { return true; }
}
function markStoryAsked(day: string) {
  try { localStorage.setItem(STORY_DAY_KEY, day); } catch { /* private mode: just do not remember */ }
}

/** The task as it should look before the server has answered. */
function guess(task: PlannerTask, body: TaskActionBody): PlannerTask {
  switch (body.action) {
    case 'done': return { ...task, status: 'done', countDone: task.countTarget ?? task.countDone };
    case 'undo': return { ...task, status: 'todo' };
    case 'count': return { ...task, countDone: body.count, status: task.countTarget && body.count >= task.countTarget ? 'done' : task.status };
    default: return task;
  }
}

export default function PlannerApp({ onExit, initialOffer = false }: { onExit: () => void; initialOffer?: boolean }) {
  const { t } = useTranslation();
  const [home, setHome] = useState<PlannerHome | null>(null);
  const [loadError, setLoadError] = useState<PlannerErrorCode | null>(null);
  const [tab, setTab] = useState<PlannerTab>('home');
  /** The board page, inside Me. */
  const [boardOpen, setBoardOpen] = useState(false);
  /** The community page, inside Me too. */
  const [groupOpen, setGroupOpen] = useState(false);
  const [stepsGoalId, setStepsGoalId] = useState<string | null>(null);
  /** A tap on the open tab goes back to its first page. */
  const [tabTaps, setTabTaps] = useState(0);
  /** The task that fills the screen. */
  const [focusTaskId, setFocusTaskId] = useState<string | null>(null);
  const focusRef = useRef<string | null>(null);
  focusRef.current = focusTaskId;
  const [setupOpen, setSetupOpen] = useState(false);
  const [storyOpen, setStoryOpen] = useState(false);
  const [offerOpen, setOfferOpen] = useState(false);
  const [celebration, setCelebration] = useState<CelebrationInfo | null>(null);
  /** The page after a task. `then` is the bigger moment that follows it. */
  const [finished, setFinished] = useState<{ task: PlannerTask; streak: number; then: CelebrationInfo | null } | null>(null);
  const [journalOpen, setJournalOpen] = useState(false);
  const [note, setNote] = useState<NoteDraft | null>(null);
  const [noteVersion, setNoteVersion] = useState(0);
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  const [burst, setBurst] = useState(0);
  // Must keep its identity: ConfettiEffect starts over when onComplete changes.
  const endBurst = useCallback(() => setBurst(0), []);
  const [riseGoalId, setRiseGoalId] = useState<string | null>(null);
  const [planning, setPlanning] = useState(false);
  const [planFailed, setPlanFailed] = useState(false);
  const [addingMore, setAddingMore] = useState(false);
  const [offerSmallerFor, setOfferSmallerFor] = useState<PlannerTask | null>(null);

  /** null = not known yet. Setup waits for it, to find this person's unfinished answers. */
  const [person, setPerson] = useState<string | null>(null);
  useEffect(() => { void myId().then(setPerson); }, []);

  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  const homeRef = useRef<PlannerHome | null>(null);
  const update = useCallback((fn: (h: PlannerHome) => PlannerHome) => {
    if (!homeRef.current || !alive.current) return;
    homeRef.current = fn(homeRef.current);
    setHome(homeRef.current);
  }, []);

  const notify = useCallback((text: string) => setToast({ id: Date.now() + Math.random(), text }), []);
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 3800);
    return () => clearTimeout(id);
  }, [toast]);

  /* ── Loading ───────────────────────────────────────────────────────────── */

  /** Goes up with every task change, so an answer read before the change is not put on top of it. */
  const changes = useRef(0);
  const inflight = useRef(new Map<string, { action: string; promise: Promise<unknown> }>());

  const fetchHome = useCallback(async (): Promise<PlannerHome> => {
    for (let i = 0; ; i += 1) {
      const before = changes.current;
      const fresh = await plannerApi.home();
      if ((before === changes.current && inflight.current.size === 0) || i >= 2) return fresh;
      await Promise.allSettled([...inflight.current.values()].map((x) => x.promise));
    }
  }, []);

  const planRun = useRef<Promise<void> | null>(null);
  const planTriedOn = useRef('');
  const plan = useCallback(() => {
    if (planRun.current) return planRun.current;
    setPlanning(true);
    setPlanFailed(false);
    planTriedOn.current = homeRef.current?.today ?? '';
    planRun.current = (async () => {
      try {
        await plannerApi.planWeek();
        const fresh = await fetchHome();
        if (!alive.current) return;
        homeRef.current = fresh;
        setHome(fresh);
        setPlanFailed(fresh.needsWeek);
      } catch {
        if (alive.current) setPlanFailed(true);
      } finally {
        planRun.current = null;
        if (alive.current) setPlanning(false);
      }
    })();
    return planRun.current;
  }, [fetchHome]);

  const loadNo = useRef(0);
  const load = useCallback(async (quiet: boolean) => {
    const mine = ++loadNo.current;
    if (!quiet) setLoadError(null);
    try {
      const fresh = await fetchHome();
      if (!alive.current || mine !== loadNo.current) return;
      homeRef.current = fresh;
      setHome(fresh);
      setLoadError(null);
      if (!fresh.needsWeek) setPlanFailed(false);
      // Once a day by itself, after that only when the person taps "Try again".
      else if (fresh.goals.length > 0 && planTriedOn.current !== fresh.today) void plan();
    } catch (e) {
      if (!alive.current || mine !== loadNo.current) return;
      if (!homeRef.current) setLoadError(codeOf(e));
    }
  }, [fetchHome, plan]);

  useEffect(() => { void load(false); }, [load]);
  const reload = useCallback(() => load(true), [load]);

  // A new day started, or the internet came back.
  useEffect(() => {
    const check = () => {
      if (document.visibilityState !== 'visible') return;
      const h = homeRef.current;
      if (!h || h.today !== getISTDateString(new Date())) void load(!!h);
    };
    const timer = setInterval(() => { if (homeRef.current) check(); }, 60_000);
    document.addEventListener('visibilitychange', check);
    window.addEventListener('focus', check);
    window.addEventListener('online', check);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', check);
      window.removeEventListener('focus', check);
      window.removeEventListener('online', check);
    };
  }, [load]);

  // Small numbers (month, group place, totals) follow a moment after the last change.
  const quietTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(quietTimer.current), []);
  const reloadSoon = useCallback(() => {
    clearTimeout(quietTimer.current);
    quietTimer.current = setTimeout(() => void load(true), 1500);
  }, [load]);

  /* ── Tasks ─────────────────────────────────────────────────────────────── */

  const tellError = useCallback((e: unknown) => {
    const code = codeOf(e);
    notify(
      code === 'offline' ? t('No internet. That was not saved, please try again.')
        : code === 'signin' ? t('Please sign in again.')
          // The server's reasons are short and kind, e.g. "That day is full."
          : e instanceof PlannerApiError && (code === 'bad_request' || code === 'not_found') ? t(e.message)
            : t('That did not work. Please try again.'),
    );
  }, [notify, t]);

  const celebrate = useCallback((r: TaskActionResult, levelBefore: number) => {
    const h = homeRef.current;
    if (!h) return;
    // Once a day, and only at a big moment.
    const askStory = (!!r.partFinished || r.allDoneToday) && !storyAskedOn(h.today);
    const inFocus = focusRef.current === r.task.id;
    if (inFocus) setFocusTaskId(null);
    const next = h.tasks.find((x) => x.status === 'todo');
    const goal = h.goals.find((g) => g.id === (r.partFinished?.goalId ?? r.task.goalId));
    if (!r.partFinished && !r.allDoneToday && !inFocus) {
      playMoment('task');
      haptic('correct');
      setBurst((n) => n + 1);
      notify(t(DONE_LINES[Math.floor(Math.random() * DONE_LINES.length)]));
      return;
    }
    if (askStory) markStoryAsked(h.today);
    const then: CelebrationInfo | null = !r.partFinished && !r.allDoneToday ? null : {
      kind: r.partFinished ? 'part' : 'all',
      streak: r.streak,
      partTitle: r.partFinished?.partTitle,
      goal: goal ? { type: goal.type, title: goal.title, level: goalLevel(goal), from: levelBefore, photoUrl: goal.photoUrl ?? undefined } : undefined,
      askStory,
      allDone: r.allDoneToday,
      next: next ? { id: next.id, title: next.title } : null,
      canMore: h.tasks.filter((x) => x.status === 'done').length < MAX_TASKS_WITH_EXTRA,
    };
    if (inFocus) setFinished({ task: r.task, streak: r.streak, then });
    else setCelebration(then);
  }, [notify, t]);

  const actOnTask = useCallback(async (id: string, body: TaskActionBody): Promise<TaskActionResult | null> => {
    // One change per task at a time. The same tap twice is dropped, a different one waits its turn.
    for (let busy = inflight.current.get(id); busy; busy = inflight.current.get(id)) {
      if (busy.action === body.action && body.action !== 'count') return null;
      await busy.promise.catch(() => {});
    }
    const h = homeRef.current;
    const index = h?.tasks.findIndex((x) => x.id === id) ?? -1;
    if (!h || index < 0) return null;
    const before = h.tasks[index];
    if (before.status === 'done' && body.action !== 'undo' && body.action !== 'count') return null;

    const goalBefore = h.goals.find((g) => g.id === before.goalId);
    const levelBefore = goalBefore ? goalLevel(goalBefore) : 0;
    changes.current += 1;
    haptic('tap');
    update((x) => ({
      ...x,
      tasks: body.action === 'tomorrow' ? x.tasks.filter((y) => y.id !== id) : x.tasks.map((y) => (y.id === id ? guess(y, body) : y)),
    }));
    const promise = plannerApi.taskAction(id, body);
    inflight.current.set(id, { action: body.action, promise });
    try {
      const r = await promise;
      update((x) => {
        const stays = r.task.day <= x.today || r.task.status === 'done';
        const has = x.tasks.some((y) => y.id === id);
        return {
          ...x,
          streak: r.streak,
          tasks: !stays ? x.tasks.filter((y) => y.id !== id)
            : has ? x.tasks.map((y) => (y.id === id ? r.task : y))
              : [...x.tasks, r.task],
          goals: x.goals.map((g) => (g.id !== r.task.goalId ? g
            : r.partFinished ? { ...g, partsDone: Math.min(g.partsTotal, g.partsDone + 1), partShare: 0 }
              : r.partShare === null ? g : { ...g, partShare: r.partShare })),
        };
      });
      if (!alive.current) return r;
      if (r.partFinished) setRiseGoalId(r.partFinished.goalId);
      if (before.status === 'todo' && r.task.status === 'done') celebrate(r, levelBefore);
      else if (body.action === 'tomorrow') {
        if (r.offerSmaller && !r.task.isSmall && r.task.smallTitle) setOfferSmallerFor(r.task);
        else notify(t('Moved to the next day. It will be waiting.'));
      } else if (body.action === 'smaller') notify(t('Smaller now. No excuse is that small.'));
      return r;
    } catch (e) {
      update((x) => {
        const rest = x.tasks.filter((y) => y.id !== id);
        rest.splice(Math.min(index, rest.length), 0, before);
        return { ...x, tasks: rest };
      });
      if (alive.current) tellError(e);
      return null;
    } finally {
      inflight.current.delete(id);
      changes.current += 1;
      if (alive.current) reloadSoon();
    }
  }, [celebrate, notify, reloadSoon, t, tellError, update]);

  const shrinkMoved = useCallback(async () => {
    const task = offerSmallerFor;
    setOfferSmallerFor(null);
    if (!task) return;
    try {
      const r = await plannerApi.taskAction(task.id, { action: 'smaller' });
      update((x) => (r.task.day <= x.today && !x.tasks.some((y) => y.id === r.task.id) ? { ...x, tasks: [...x.tasks, r.task] } : x));
      notify(t('Smaller now. No excuse is that small.'));
      reloadSoon();
    } catch (e) {
      tellError(e);
    }
  }, [notify, offerSmallerFor, reloadSoon, t, tellError, update]);

  const moreBusy = useRef(false);
  const pull = useCallback(async (from: MoreBody) => {
    if (moreBusy.current) return;
    moreBusy.current = true;
    setAddingMore(true);
    try {
      const { task } = await plannerApi.more(from);
      if (!task) { notify(t('No more tasks right now. Go and rest.')); return; }
      changes.current += 1;
      update((x) => ({ ...x, tasks: [...x.tasks.filter((y) => y.id !== task.id), task] }));
      if (!alive.current) return;
      setTab('today');
      setFocusTaskId(task.id);
      reloadSoon();
    } catch (e) {
      const code = codeOf(e);
      if (code === 'needs_access') setOfferOpen(true);
      else tellError(e);
    } finally {
      moreBusy.current = false;
      if (alive.current) setAddingMore(false);
    }
  }, [notify, reloadSoon, t, tellError, update]);
  const addMore = useCallback(() => pull({}), [pull]);

  /* ── Moving around ─────────────────────────────────────────────────────── */

  const scroller = useRef<HTMLDivElement>(null);
  const goTab = useCallback((next: PlannerTab) => {
    setGroupOpen(false);
    setFocusTaskId(null);
    setStepsGoalId(null);
    setBoardOpen(false);
    setTabTaps((n) => n + 1);
    setTab(next);
    scroller.current?.scrollTo({ top: 0 });
  }, []);
  const openGoal = useCallback((id: string) => { setBoardOpen(false); setGroupOpen(false); setStepsGoalId(id); setTab('steps'); }, []);
  const openGroup = useCallback(() => { setBoardOpen(false); setGroupOpen(true); setTab('me'); }, []);
  const closeGroup = useCallback(() => setGroupOpen(false), []);
  const openBoard = useCallback(() => { setGroupOpen(false); setTab('me'); setBoardOpen(true); }, []);
  const closeBoard = useCallback(() => setBoardOpen(false), []);
  // The page says "< Today", so that is where Back goes.
  const openTask = useCallback((id: string) => { playMoment('timerStart'); setBoardOpen(false); setGroupOpen(false); setTab('today'); setFocusTaskId(id); }, []);
  const startTask = useCallback(async (goalId: string, taskId?: string) => {
    const here = homeRef.current?.tasks.find((x) => x.status === 'todo' && x.goalId === goalId && (!taskId || x.id === taskId));
    if (here) openTask(here.id);
    else await pull({ goalId, taskId });
  }, [openTask, pull]);
  const openJournal = useCallback(() => setJournalOpen(true), []);
  const closeJournal = useCallback(() => setJournalOpen(false), []);
  const noteTask = useCallback((task: PlannerTask) => setNote({ kind: 'task', day: homeRef.current?.today ?? task.day, task }), []);
  const writeDiary = useCallback(() => { const h = homeRef.current; if (h) setNote({ kind: 'diary', day: h.today }); }, []);
  const closeNote = useCallback(() => setNote(null), []);
  const closeFinished = useCallback(() => {
    if (finished?.then) setCelebration(finished.then);
    setFinished(null);
  }, [finished]);
  const noteSaved = useCallback((change: 'saved' | 'deleted') => {
    setNote(null);
    setNoteVersion((n) => n + 1);
    notify(change === 'saved' ? t('Saved in your journal.') : t('Deleted.'));
    closeFinished();
  }, [closeFinished, notify, t]);
  const closeTask = useCallback(() => setFocusTaskId(null), []);
  useEffect(() => { scroller.current?.scrollTo({ top: 0 }); }, [tab, stepsGoalId, boardOpen, groupOpen]);

  const leaving = useRef<(() => void) | null>(null);
  const exit = useCallback(() => {
    if (leaving.current) return;
    let gone = false;
    const leave = () => {
      if (gone) return;
      gone = true;
      leaving.current = null;
      onExit();
    };
    if (!window.history.state?.plannerGuard) { leave(); return; }
    // Take our extra history entry away first, or Back on the app's home would reopen the planner.
    leaving.current = leave;
    window.history.back();
    setTimeout(leave, 1000);
  }, [onExit]);

  /*
   * Phone Back: while something is open here, one extra history entry sits on top of the planner's own.
   * Back removes it, we close the top page, and App.tsx never hears about it. With nothing open the event
   * goes on to App.tsx (useAppBackNavigation), which returns to the home screen as for every other view.
   */
  useEffect(() => {
    const guard = () => {
      if (window.history.state?.plannerGuard) return;
      try {
        window.history.pushState({ chikoo: true, view: 'planner', depth: 3, plannerGuard: true }, '', window.location.href);
      } catch { /* Back then simply leaves the planner */ }
    };
    const onPop = (e: PopStateEvent) => {
      if (leaving.current) {
        e.stopImmediatePropagation();
        leaving.current();
        return;
      }
      if (e.state?.plannerGuard) { e.stopImmediatePropagation(); return; } // Forward
      if (plannerBack.back()) {
        e.stopImmediatePropagation();
        guard();
      }
    };
    window.addEventListener('popstate', onPop, true);
    const off = plannerBack.onOpen(guard);
    return () => { window.removeEventListener('popstate', onPop, true); off(); };
  }, []);

  const hasGoals = !!home && home.goals.length > 0;
  const closeStory = useCallback(() => setStoryOpen(false), []);
  const closeOffer = useCallback(() => setOfferOpen(false), []);
  usePlannerBack(hasGoals && tab !== 'home', () => goTab('home'));
  usePlannerBack(hasGoals && boardOpen, closeBoard);
  usePlannerBack(hasGoals && groupOpen, closeGroup);
  usePlannerBack(storyOpen, closeStory);
  usePlannerBack(!!offerSmallerFor, () => setOfferSmallerFor(null));

  // Sheets load on first use and then stay mounted, so a running payment is never cut off.
  const storyUsed = useRef(false);
  const offerUsed = useRef(false);
  storyUsed.current ||= storyOpen;
  offerUsed.current ||= offerOpen;

  // Came here to pay (/app?open=planner-offer): once, after setup when there is no goal yet.
  const offerPending = useRef(false);
  const offerAsked = useRef(false);
  if (initialOffer && !offerAsked.current) { offerAsked.current = true; offerPending.current = true; }
  const paid = !!home?.access.paid;
  useEffect(() => {
    if (!offerPending.current || !hasGoals || setupOpen) return;
    offerPending.current = false;
    if (!paid) setOfferOpen(true);
  }, [hasGoals, paid, setupOpen, initialOffer]);

  /* ── The board ─────────────────────────────────────────────────────────── */

  const goals = home?.goals;
  // Running dreams first. Reached ones fill the places that are left.
  const boardKey = JSON.stringify([...(goals ?? []).filter((g) => g.status === 'active'), ...(goals ?? []).filter((g) => g.status === 'done').reverse()].slice(0, 3).map((g) => [g.id, g.type, g.title, goalLevel(g), g.photoUrl]));
  // Same array until something on the board really changes, so the drawing does not start over.
  const boardGoals = useMemo<BoardGoal[]>(
    () => (JSON.parse(boardKey) as [string, BoardGoal['type'], string, number, string | null][])
      .map(([id, type, title, level, photoUrl]) => ({ id, type, title, level, ...(photoUrl ? { photoUrl } : {}) })),
    [boardKey],
  );
  // The story is made to be posted: a goal marked "Only me" keeps its picture but not its words.
  const secretKey = (goals ?? []).filter((g) => g.onlyMe).map((g) => g.id).join();
  const storyGoals = useMemo(() => {
    const secret = secretKey.split(',');
    return boardGoals.map((g) => (secret.includes(g.id) ? { id: g.id, type: g.type, level: g.level, title: t('My secret dream') } : g));
  }, [boardGoals, secretKey, t]);
  useEffect(() => {
    if (!riseGoalId || (tab !== 'home' && !boardOpen) || celebration || finished || storyOpen || offerOpen) return;
    const id = setTimeout(() => setRiseGoalId(null), RISE_MS);
    return () => clearTimeout(id);
  }, [riseGoalId, tab, boardOpen, celebration, finished, storyOpen, offerOpen]);
  // Only shown once nothing covers the board.
  const visibleRise = celebration || finished || storyOpen || focusTaskId ? null : riseGoalId;

  const [setupFrom, setSetupFrom] = useState<{ wish?: PlannerWish; replace?: string }>({});
  const [whoWaits, setWhoWaits] = useState(false);
  const startDream = useCallback((from: { wish?: PlannerWish; replace?: string }) => {
    const h = homeRef.current;
    if (!h) return;
    setSetupFrom(from);
    if (!from.replace && h.goals.filter((g) => g.status === 'active').length >= h.access.maxGoals) {
      if (h.access.paid) setWhoWaits(true);
      else setOfferOpen(true);
      return;
    }
    setSetupOpen(true);
  }, []);
  const openSetup = useCallback(() => startDream({}), [startDream]);

  const finishDream = useCallback(async (goal: PlannerGoal) => {
    try {
      await plannerApi.updateGoal(goal.id, { status: 'done' });
    } catch (e) {
      tellError(e);
      return false;
    }
    await load(true);
    if (!alive.current) return true;
    playMoment('alive');
    haptic('complete');
    setBurst((n) => n + 1);
    notify(t('You reached your dream! A place is free for the next one.'));
    return true;
  }, [load, notify, t, tellError]);

  const finishSetup = useCallback(async () => {
    planTriedOn.current = ''; // the new goal needs its tasks now
    goTab('home');
    await load(true);
    if (!alive.current) return;
    if (homeRef.current?.goals.length) setSetupOpen(false);
    else notify(t('No internet right now. Your plan is saved, try again.'));
  }, [goTab, load, notify, t]);
  // Keeps the first setup open until its last screen, also if the goals are loaded in between.
  const noGoals = !!home && home.goals.length === 0;
  useEffect(() => { if (noGoals) setSetupOpen(true); }, [noGoals]);

  const ctx = useMemo<PlannerContextValue | null>(() => home && ({
    home, reload, actOnTask, openSetup, startDream, finishDream,
    openStory: () => setStoryOpen(true),
    openOffer: () => setOfferOpen(true),
    goTab, exit, riseGoalId: visibleRise, boardGoals, openGoal, openBoard, openGroup, openTask, openJournal, writeDiary, noteTask, notify, addMore, addingMore, startTask,
    planning, planFailed, retryPlan: () => void plan(),
  }), [home, reload, actOnTask, openSetup, startDream, finishDream, goTab, exit, visibleRise, boardGoals, openGoal, openBoard, openGroup, openTask, openJournal, writeDiary, noteTask, notify, addMore, addingMore, startTask, planning, planFailed, plan]);

  /* ── Screens ───────────────────────────────────────────────────────────── */

  const root = `relative h-full w-full overflow-hidden font-sans text-left ${WINTER_ROOT} ${PAGE_BG} text-[#172033] dark:text-white`;

  if (!home || !ctx || person === null) {
    return (
      <div className={root}>
        {loadError ? <LoadProblem code={loadError} onRetry={() => void load(false)} onExit={exit} /> : <Skeleton />}
      </div>
    );
  }

  const showSetup = setupOpen || !hasGoals;
  const focusTask = home.tasks.find((x) => x.id === focusTaskId);
  const todo = home.tasks.filter((x) => x.status === 'todo').length;

  return (
    <PlannerContext.Provider value={ctx}>
      <div className={root}>
        <WinterSnow paused={!!(focusTask || finished || journalOpen || note || celebration || storyOpen || offerOpen)} />
        {!showSetup && (
          <>
            <div ref={scroller} className="relative z-[1] h-full overflow-y-auto overscroll-contain scrollbar-hide">
              <div
                key={`${tab}-${stepsGoalId ?? ''}-${boardOpen}-${groupOpen}`}
                className="w-full max-w-md mx-auto px-4"
                style={{
                  paddingTop: 'calc(env(safe-area-inset-top, 0px) + 16px)',
                  paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 104px)',
                }}
              >
                {tab === 'home' && <Home />}
                {tab === 'today' && <Today />}
                {(tab === 'steps' || tab === 'me') && (
                  <Suspense fallback={<TabSkeleton />}>
                    {tab === 'steps' ? <Steps initialGoalId={stepsGoalId} taps={tabTaps} /> : boardOpen ? <Board onBack={closeBoard} /> : groupOpen ? <Community onBack={closeGroup} /> : <Me />}
                  </Suspense>
                )}
              </div>
            </div>
            <PlannerTabs tab={tab} onChange={goTab} onChikoo={exit} todoCount={todo} />
          </>
        )}

        {showSetup && (
          <Setup
            first={!hasGoals}
            goals={home.goals}
            maxGoals={home.access.maxGoals}
            person={person}
            today={home.today}
            wish={setupFrom.wish}
            replace={setupFrom.replace}
            styleId={home.boardStyle}
            firstName={home.firstName}
            word={home.boardWord ?? ''}
            onClose={() => (hasGoals ? setSetupOpen(false) : exit())}
            onDone={finishSetup}
            onNeedAccess={() => { if (!home.access.paid) setOfferOpen(true); }}
          />
        )}

        <PlannerDialog open={whoWaits && !showSetup} onClose={() => setWhoWaits(false)} title={t('Which dream can wait?')}>
          <WhoWaits
            goals={home.goals.filter((g) => g.status === 'active')}
            onPick={(g) => { haptic('tap'); setWhoWaits(false); startDream({ ...setupFrom, replace: g.id }); }}
          />
        </PlannerDialog>

        {burst > 0 && <ConfettiEffect key={burst} active onComplete={endBurst} />}

        <div className="absolute inset-x-4 z-40 flex justify-center pointer-events-none" style={{ bottom: 'calc(env(safe-area-inset-bottom, 0px) + 92px)' }} role="status" aria-live="polite">
          <AnimatePresence mode="wait">
            {toast && (
              <motion.p
                key={toast.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                transition={{ duration: 0.18 }}
                className="max-w-[360px] rounded-2xl bg-[#172033] dark:bg-white text-white dark:text-[#172033] px-4 py-3 text-center text-[14px] font-display font-extrabold leading-snug shadow-lg"
              >
                {toast.text}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        <AnimatePresence>
          {!showSetup && focusTask && <Focus key={focusTask.id} task={focusTask} onClose={closeTask} />}
          {finished && <TaskComplete key="finished" task={finished.task} streak={finished.streak} onSkip={closeFinished} onWrite={(kind) => setNote({ kind, day: home.today, ...(kind === 'task' ? { task: finished.task } : {}) })} />}
        </AnimatePresence>
        <Suspense fallback={null}>
          <AnimatePresence>
            {journalOpen && <Journal key="journal" version={noteVersion} onWrite={setNote} onClose={closeJournal} />}
            {note && <NoteEditor key="note" draft={note} onClose={closeNote} onSaved={noteSaved} />}
          </AnimatePresence>
        </Suspense>

        <AnimatePresence>
          {celebration && (
            <Celebration
              key="celebration"
              info={celebration}
              onClose={() => setCelebration(null)}
              onStory={() => { setCelebration(null); setStoryOpen(true); }}
              onMore={() => { setCelebration(null); void addMore(); }}
              onNext={(id) => { setCelebration(null); openTask(id); }}
              onSeeBoard={() => { setCelebration(null); openBoard(); }}
              onBoard={() => { setCelebration(null); goTab('home'); }}
            />
          )}
          {offerSmallerFor && (
            <motion.div
              key="smaller"
              className="absolute inset-0 z-40 flex items-end bg-[#172033]/50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              onClick={() => setOfferSmallerFor(null)}
            >
              <div
                role="dialog"
                aria-modal="true"
                aria-label={t('Make it smaller')}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md mx-auto rounded-t-[2rem] bg-white dark:bg-[#242424] px-5 pt-5 text-center"
                style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 20px)' }}
              >
                <ChikooMascot pose="thinking" size="md" animate={!isPerfLite()} />
                <h2 className="mt-1 text-[20px] font-display font-black">{t('This one keeps running away. Catch the 5 minute version?')}</h2>
                <p className={`mt-2 text-[14px] font-semibold ${MUTED}`}>{offerSmallerFor.smallTitle}</p>
                <div className="mt-4 space-y-2">
                  <ChunkyButton className="w-full" onClick={() => void shrinkMoved()}>{t('Make it smaller')}</ChunkyButton>
                  <button type="button" onClick={() => setOfferSmallerFor(null)} className={`w-full min-h-[44px] font-display font-extrabold text-[14px] cursor-pointer ${MUTED}`}>
                    {t('Keep it as it is')}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <Suspense fallback={null}>
          {storyUsed.current && (
            <StorySheet
              open={storyOpen}
              onClose={closeStory}
              goals={storyGoals}
              styleId={home.boardStyle}
              firstName={home.firstName}
              word={home.boardWord ?? ''}
              tasksDone={home.totals.tasksDone}
              todayDone={home.tasks.length - todo}
              todayTotal={home.tasks.length}
              paid={home.access.paid}
              onNeedAccess={() => { setStoryOpen(false); setOfferOpen(true); }}
            />
          )}
          {offerUsed.current && <OfferSheet open={offerOpen} onClose={closeOffer} />}
        </Suspense>
      </div>
    </PlannerContext.Provider>
  );
}

/* ── Loading and problems ────────────────────────────────────────────────── */

const pulse = () => (isPerfLite() ? '' : 'animate-pulse');

function TabSkeleton() {
  return (
    <div className={`space-y-4 ${pulse()}`} aria-hidden>
      <div className="h-8 w-32 rounded-xl bg-slate-200 dark:bg-[#2c2c2c]" />
      <div className={`${CARD} h-40`} />
      <div className={`${CARD} h-64`} />
    </div>
  );
}

function Skeleton() {
  const { t } = useTranslation();
  return (
    <div className="h-full overflow-hidden" role="status" aria-label={t('Loading your planner')}>
      <div className={`w-full max-w-md mx-auto px-4 space-y-4 ${pulse()}`} style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 16px)' }}>
        <div className="flex items-center gap-2.5">
          <div className={`${CARD} w-11 h-11`} />
          <div className="h-7 flex-1 max-w-[180px] rounded-xl bg-slate-200 dark:bg-[#2c2c2c]" />
        </div>
        <div className={`${CARD} p-4 space-y-4`}>
          <div className="h-5 w-40 rounded-lg bg-slate-200 dark:bg-[#333]" />
          <div className="h-2.5 rounded-full bg-slate-200 dark:bg-[#333]" />
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-[#333]" />
              <div className="h-4 flex-1 rounded-lg bg-slate-200 dark:bg-[#333]" />
            </div>
          ))}
        </div>
        <div className={`${CARD} aspect-[4/5]`} />
      </div>
    </div>
  );
}

function LoadProblem({ code, onRetry, onExit }: { code: PlannerErrorCode; onRetry: () => void; onExit: () => void }) {
  const { t } = useTranslation();
  const [title, text] =
    code === 'offline' ? [t('No internet'), t('Chikoo cannot reach your plan. Check your internet and try again.')]
      : code === 'signin' ? [t('Please sign in again'), t('Then your plan will be right here.')]
        : [t('Your planner is taking a nap'), t('Nothing is lost. Please try again in a moment.')];
  return (
    <div className="h-full overflow-y-auto flex flex-col items-center justify-center text-center px-6 py-8" role="alert">
      <ChikooMascot pose="encouraging" size="lg" animate={!isPerfLite()} />
      <h1 className="mt-3 text-[24px] font-display font-black">{title}</h1>
      <p className={`mt-1.5 max-w-[300px] text-[15px] font-semibold ${MUTED}`}>{text}</p>
      <div className="mt-6 w-full max-w-[300px] space-y-3">
        <ChunkyButton className="w-full" onClick={onRetry}><RotateCcw size={17} aria-hidden /> {t('Try again')}</ChunkyButton>
        <ChunkyButton tone="white" className="w-full" onClick={onExit}><ChevronLeft size={18} aria-hidden /> {t('Back to Mr.Chikoo')}</ChunkyButton>
      </div>
    </div>
  );
}
