// 1v1 friend duel over a Supabase Realtime channel (broadcast + presence, no database tables).
//
// Rules: both players get the same questions. Each round:
//   * the FIRST correct answer takes the point and ends the round for both players at once;
//   * a wrong answer locks that player out; the round then waits for the other player
//     (correct -> they get the point, wrong -> nobody does) or for the clock to run out.
// First to DUEL_WIN_AT points wins; rounds keep coming until someone gets there (both wrong = no point).
// DUEL_TOTAL_ROUNDS is only a safety cap on how many questions one match can use.
//
// The host (the one who made the link) is the referee. It picks the questions, collects both
// players' answers and broadcasts the authoritative result of every round (including the full
// results list, so a guest that missed a message re-syncs). Each answer carries how long the
// player took, measured on their own screen from the moment the question appeared, so network
// lag doesn't favour the host: when the first correct answer arrives the referee waits a short
// grace window for a faster correct answer still in flight, then awards the fastest one.
//
// Robustness:
//   * the guest says 'ready' (repeated until the match starts) so the start message is never
//     sent before the guest is listening; the host re-sends 'start' if asked again;
//   * the guest asks for a re-sync if a round result is overdue;
//   * presence loss (with a short grace for network blips) or an explicit 'bye' ends the match.
//
// Rematch: either player can ask. The other sees an invite (Accept / Leave). A request is
// re-sent every few seconds while waiting and expires after REMATCH_TIMEOUT_MS. Two crossing
// requests count as an accept. The host always starts the new match.

import { useCallback, useEffect, useRef, useState } from 'react';
import type { RealtimeChannel } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '../../../lib/supabase';
import type { ArenaQuestion } from '../types/arena.types';
import { pickQuestions, rememberQuestions } from '../lib/questionPicker';

export const DUEL_TOTAL_ROUNDS = 25;
export const DUEL_WIN_AT = 5;
export const DUEL_ROUND_SECONDS = 15;
export const DUEL_COUNTDOWN_SECONDS = 3;
const REVEAL_MS = 2000;
/** After the first correct answer, how long the referee waits for a faster one still in flight. */
const FIRST_CORRECT_GRACE_MS = 250;
/** Extra time the referee allows after the clock for answers that were sent in time. */
const ROUND_LATE_GRACE_MS = 1200;
/** Guest asks for the result if it hasn't arrived this long after the clock ran out. */
const SYNC_AFTER_MS = 3500;
/** Presence can blink during a network hiccup; wait this long before calling it a disconnect. */
const LEFT_GRACE_MS = 4000;
const REMATCH_TIMEOUT_MS = 30000;
const REMATCH_RESEND_MS = 4000;
const READY_RESEND_MS = 2000;

export type DuelRole = 'host' | 'guest';
export type DuelStatus =
  | 'connecting'
  | 'waiting'
  | 'countdown'
  | 'playing'
  | 'reveal'
  | 'finished'
  | 'opponent_left'
  | 'full'
  | 'error';

export interface DuelPlayer {
  id: string;
  name: string;
  role: DuelRole;
}

export type RematchOutgoing = 'idle' | 'waiting' | 'timeout' | 'declined';

export interface DuelState {
  status: DuelStatus;
  opponent: DuelPlayer | null;
  /** False once the opponent has closed the app / left (after the match). */
  opponentPresent: boolean;
  questions: ArenaQuestion[];
  round: number;
  /** Winner id of each finished round (null = nobody got it). */
  results: (string | null)[];
  myAnswer: { option: string; correct: boolean } | null;
  opponentAnswered: { correct: boolean } | null;
  roundStartedAt: number;
  countdownStartedAt: number;
  rematch: { outgoing: RematchOutgoing; incoming: boolean };
  /** Id of the current / last match (shared by both players). */
  matchId: string;
  /** When this player's outgoing rematch request expires (ms epoch), 0 if none. */
  rematchExpiresAt: number;
  error: string | null;
}

type DuelMessage =
  | { type: 'ready'; from: string }
  | { type: 'start'; matchId: string; questions: ArenaQuestion[] }
  | { type: 'answer'; matchId: string; round: number; playerId: string; correct: boolean; elapsedMs: number }
  | { type: 'round'; matchId: string; round: number; winnerId: string | null; results: (string | null)[] }
  | { type: 'sync_req'; matchId: string; round: number }
  | { type: 'rematch_request'; from: string }
  | { type: 'rematch_decline'; from: string }
  | { type: 'rematch_cancel'; from: string }
  | { type: 'bye'; from: string };

const initialState: DuelState = {
  status: 'connecting',
  opponent: null,
  opponentPresent: false,
  questions: [],
  round: 0,
  results: [],
  myAnswer: null,
  opponentAnswered: null,
  roundStartedAt: 0,
  countdownStartedAt: 0,
  rematch: { outgoing: 'idle', incoming: false },
  matchId: '',
  rematchExpiresAt: 0,
  error: null,
};

const IN_MATCH: DuelStatus[] = ['countdown', 'playing', 'reveal'];

export function scoreOf(results: (string | null)[], playerId: string): number {
  return results.filter(r => r === playerId).length;
}

function matchOver(results: (string | null)[], ids: string[], questionCount = DUEL_TOTAL_ROUNDS): boolean {
  // Out of questions (safety cap): most points wins.
  if (results.length >= Math.min(DUEL_TOTAL_ROUNDS, questionCount || DUEL_TOTAL_ROUNDS)) return true;
  return ids.some(id => scoreOf(results, id) >= DUEL_WIN_AT);
}

function newId(): string {
  try {
    return crypto.randomUUID();
  } catch {
    return `p_${Date.now()}_${Math.random().toString(36).slice(2)}`;
  }
}

interface Referee {
  round: number;
  answers: Map<string, { correct: boolean; elapsedMs: number }>;
  resolved: boolean;
  timer: number | null;
  graceTimer: number | null;
}

const freshReferee = (): Referee => ({ round: -1, answers: new Map(), resolved: true, timer: null, graceTimer: null });

export function useFriendDuel(opts: {
  code: string;
  role: DuelRole;
  playerName: string;
  questionPool: ArenaQuestion[];
}) {
  const { code, role, playerName } = opts;
  const [me] = useState<DuelPlayer>(() => ({ id: newId(), name: playerName || 'Player', role }));
  const [state, setStateRaw] = useState<DuelState>(initialState);

  const stateRef = useRef(state);
  const setState = useCallback((update: (prev: DuelState) => DuelState) => {
    // stateRef is the source of truth, updated synchronously so timers and channel handlers
    // always see the latest state.
    const next = update(stateRef.current);
    stateRef.current = next;
    setStateRaw(next);
  }, []);

  const poolRef = useRef(opts.questionPool);
  poolRef.current = opts.questionPool;

  const channelRef = useRef<RealtimeChannel | null>(null);
  const matchIdRef = useRef<string>('');
  const timersRef = useRef<number[]>([]);
  const refereeRef = useRef<Referee>(freshReferee());
  const lastStartRef = useRef<DuelMessage | null>(null);
  const lastRoundRef = useRef<DuelMessage | null>(null);
  const leftTimerRef = useRef<number | null>(null);
  const joinedRef = useRef(false);
  const rematchTimersRef = useRef<{ resend: number | null; expire: number | null }>({ resend: null, expire: null });

  const later = (fn: () => void, ms: number) => {
    const t = window.setTimeout(fn, ms);
    timersRef.current.push(t);
    return t;
  };
  const clearRefereeTimers = () => {
    const ref = refereeRef.current;
    if (ref.timer) window.clearTimeout(ref.timer);
    if (ref.graceTimer) window.clearTimeout(ref.graceTimer);
    ref.timer = null;
    ref.graceTimer = null;
  };
  const clearRematchTimers = () => {
    const r = rematchTimersRef.current;
    if (r.resend) window.clearInterval(r.resend);
    if (r.expire) window.clearTimeout(r.expire);
    r.resend = null;
    r.expire = null;
  };
  const clearTimers = () => {
    timersRef.current.forEach(t => window.clearTimeout(t));
    timersRef.current = [];
    clearRefereeTimers();
    clearRematchTimers();
  };

  const send = useCallback((msg: DuelMessage) => {
    channelRef.current?.send({ type: 'broadcast', event: 'duel', payload: msg });
  }, []);

  // ---- round flow (both sides) ---------------------------------------------------------------

  // Declared with function hoisting so the referee helpers and round flow can call each other.
  function beginRound(round: number) {
    setState(prev => ({
      ...prev,
      status: 'playing',
      round,
      myAnswer: null,
      opponentAnswered: null,
      roundStartedAt: Date.now(),
    }));
    if (role === 'host') {
      clearRefereeTimers();
      const ref = refereeRef.current;
      ref.round = round;
      ref.answers = new Map();
      ref.resolved = false;
      ref.timer = window.setTimeout(() => decideRound(round), DUEL_ROUND_SECONDS * 1000 + ROUND_LATE_GRACE_MS);
    } else {
      scheduleSyncCheck(round);
    }
  }

  /** Guest: if the round result is overdue, ask the host to send it again. */
  function scheduleSyncCheck(round: number) {
    later(() => {
      const s = stateRef.current;
      if (s.status === 'playing' && s.round === round && s.results.length <= round) {
        send({ type: 'sync_req', matchId: matchIdRef.current, round });
        scheduleSyncCheck(round);
      }
    }, DUEL_ROUND_SECONDS * 1000 + SYNC_AFTER_MS);
  }

  /** Both sides: show the result of `round` using the authoritative results list. */
  function applyRoundResult(round: number, results: (string | null)[]) {
    const prev = stateRef.current;
    if (!['playing', 'reveal'].includes(prev.status)) return;
    if (results.length <= prev.results.length || results.length !== round + 1) return;
    setState(p => ({ ...p, status: 'reveal', round, results }));
    const ids = [me.id, prev.opponent?.id || ''];
    later(() => {
      const s = stateRef.current;
      if (s.status !== 'reveal' || s.results.length !== results.length) return;
      if (matchOver(results, ids, s.questions.length)) setState(p => ({ ...p, status: 'finished' }));
      else beginRound(round + 1);
    }, REVEAL_MS);
  }

  // ---- referee (host only) ---------------------------------------------------------------------

  function decideRound(round: number) {
    const ref = refereeRef.current;
    if (ref.resolved || ref.round !== round) return;
    ref.resolved = true;
    clearRefereeTimers();
    // Fastest correct answer by each player's own on-screen time; ties go to the lower id.
    let winnerId: string | null = null;
    let best = Infinity;
    ref.answers.forEach((a, id) => {
      if (!a.correct) return;
      if (a.elapsedMs < best || (a.elapsedMs === best && winnerId !== null && id < winnerId)) {
        best = a.elapsedMs;
        winnerId = id;
      }
    });
    const results = [...stateRef.current.results.slice(0, round), winnerId];
    const msg: DuelMessage = { type: 'round', matchId: matchIdRef.current, round, winnerId, results };
    lastRoundRef.current = msg;
    send(msg);
    applyRoundResult(round, results);
  }

  function refereeAnswer(round: number, playerId: string, correct: boolean, elapsedMs: number) {
    const ref = refereeRef.current;
    if (ref.resolved || ref.round !== round || ref.answers.has(playerId)) return;
    const inTime = elapsedMs <= DUEL_ROUND_SECONDS * 1000 + 250;
    ref.answers.set(playerId, { correct: correct && inTime, elapsedMs });
    const anyCorrect = Array.from(ref.answers.values()).some(a => a.correct);
    if (ref.answers.size >= 2) {
      decideRound(round); // both have answered: nothing else can change the result
    } else if (anyCorrect && !ref.graceTimer) {
      ref.graceTimer = window.setTimeout(() => decideRound(round), FIRST_CORRECT_GRACE_MS);
    }
  }

  // ---- match start -----------------------------------------------------------------------------

  function applyStart(matchId: string, questions: ArenaQuestion[]) {
    clearTimers();
    matchIdRef.current = matchId;
    refereeRef.current = freshReferee();
    lastRoundRef.current = null;
    setState(prev => ({
      ...prev,
      status: 'countdown',
      questions,
      round: 0,
      results: [],
      myAnswer: null,
      opponentAnswered: null,
      countdownStartedAt: Date.now(),
      rematch: { outgoing: 'idle', incoming: false },
      matchId,
      rematchExpiresAt: 0,
    }));
    later(() => beginRound(0), DUEL_COUNTDOWN_SECONDS * 1000);
  }

  function startMatch() {
    if (role !== 'host') return;
    // Random, non-repeating questions with shuffled options. The exact list (incl. option
    // order) goes to the guest in the 'start' message, so both players see the same thing.
    const questions = pickQuestions(poolRef.current, DUEL_TOTAL_ROUNDS, 'duel');
    if (!questions.length) return;
    const matchId = newId();
    const msg: DuelMessage = { type: 'start', matchId, questions };
    lastStartRef.current = msg;
    send(msg);
    applyStart(matchId, questions);
  }

  // ---- opponent leaving ----------------------------------------------------------------------

  function markOpponentGone() {
    if (leftTimerRef.current) window.clearTimeout(leftTimerRef.current);
    leftTimerRef.current = null;
    const s = stateRef.current;
    if (IN_MATCH.includes(s.status)) {
      clearTimers();
      setState(p => ({ ...p, status: 'opponent_left', opponentPresent: false }));
    } else if (s.status === 'finished') {
      clearRematchTimers();
      setState(p => ({ ...p, opponentPresent: false, rematch: { ...p.rematch, incoming: false } }));
    } else if (s.status === 'waiting' || s.status === 'connecting') {
      setState(p => ({ ...p, opponent: null, opponentPresent: false }));
    } else {
      setState(p => ({ ...p, opponentPresent: false }));
    }
  }

  // ---- rematch ---------------------------------------------------------------------------------

  function startRematchWait() {
    clearRematchTimers();
    setState(p => ({ ...p, rematch: { ...p.rematch, outgoing: 'waiting' }, rematchExpiresAt: Date.now() + REMATCH_TIMEOUT_MS }));
    send({ type: 'rematch_request', from: me.id });
    rematchTimersRef.current.resend = window.setInterval(() => {
      if (stateRef.current.rematch.outgoing === 'waiting') send({ type: 'rematch_request', from: me.id });
    }, REMATCH_RESEND_MS);
    rematchTimersRef.current.expire = window.setTimeout(() => {
      clearRematchTimers();
      send({ type: 'rematch_cancel', from: me.id }); // the friend's stale invite disappears
      setState(p => (p.rematch.outgoing === 'waiting' ? { ...p, rematch: { ...p.rematch, outgoing: 'timeout' } } : p));
    }, REMATCH_TIMEOUT_MS);
  }

  // ---- channel ---------------------------------------------------------------------------------

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setState(p => ({ ...p, status: 'error', error: 'unavailable' }));
      return;
    }

    const channel = supabase.channel(`chikoo-duel-${code}`, {
      config: { broadcast: { self: false }, presence: { key: me.id } },
    });
    channelRef.current = channel;

    channel.on('presence', { event: 'sync' }, () => {
      const presence = channel.presenceState<{ id: string; name: string; role: DuelRole; joinedAt: number }>();
      const players = Object.values(presence)
        .map(list => list[0])
        .filter(Boolean)
        .sort((a, b) => a.joinedAt - b.joinedAt);

      const mine = players.findIndex(p => p.id === me.id);
      if (mine >= 2) {
        setState(p => ({ ...p, status: 'full' }));
        return;
      }
      const other = players.slice(0, 2).find(p => p.id !== me.id) || null;
      const prev = stateRef.current;

      if (!other) {
        if (prev.opponent && prev.opponentPresent && !leftTimerRef.current) {
          leftTimerRef.current = window.setTimeout(markOpponentGone, LEFT_GRACE_MS);
        }
        return;
      }

      // A different person mid-match (e.g. the friend reloaded and got a new id) can't resume.
      if (prev.opponent && other.id !== prev.opponent.id && IN_MATCH.includes(prev.status)) {
        markOpponentGone();
        return;
      }
      if (leftTimerRef.current) {
        window.clearTimeout(leftTimerRef.current);
        leftTimerRef.current = null;
      }
      if (prev.opponent && other.id !== prev.opponent.id && prev.status !== 'waiting' && prev.status !== 'connecting') {
        return; // a stranger in a finished room: ignore
      }
      const opponent: DuelPlayer = { id: other.id, name: other.name, role: other.role };
      setState(p => ({
        ...p,
        opponent,
        opponentPresent: true,
        status: p.status === 'connecting' ? 'waiting' : p.status,
      }));
    });

    channel.on('broadcast', { event: 'duel' }, ({ payload }) => {
      const msg = payload as DuelMessage;
      if (!msg || typeof msg !== 'object') return;
      const s = stateRef.current;
      switch (msg.type) {
        case 'ready':
          if (role !== 'host' || msg.from === me.id) return;
          if (s.status === 'waiting' && s.opponent) startMatch();
          else if (s.status === 'countdown' && lastStartRef.current) send(lastStartRef.current);
          break;
        case 'start':
          if (role === 'guest' && msg.matchId !== matchIdRef.current && Array.isArray(msg.questions) && msg.questions.length) {
            rememberQuestions('duel', msg.questions);
            applyStart(msg.matchId, msg.questions);
          }
          break;
        case 'answer':
          if (msg.matchId !== matchIdRef.current || msg.playerId === me.id) return;
          if (s.round === msg.round && s.status === 'playing') {
            setState(p => ({ ...p, opponentAnswered: { correct: msg.correct } }));
          }
          if (role === 'host') refereeAnswer(msg.round, msg.playerId, msg.correct, Number(msg.elapsedMs) || 0);
          break;
        case 'round':
          if (role === 'guest' && msg.matchId === matchIdRef.current && Array.isArray(msg.results)) {
            applyRoundResult(msg.round, msg.results);
          }
          break;
        case 'sync_req':
          if (role !== 'host') return;
          if (msg.matchId !== matchIdRef.current) {
            if (lastStartRef.current) send(lastStartRef.current);
          } else if (lastRoundRef.current) {
            send(lastRoundRef.current);
          }
          break;
        case 'rematch_request':
          if (msg.from === me.id) return;
          if (role === 'host' && s.status === 'countdown' && lastStartRef.current) {
            send(lastStartRef.current); // guest missed the new start
            return;
          }
          if (s.status !== 'finished' && s.status !== 'opponent_left') return;
          if (s.rematch.outgoing === 'waiting') {
            // Both want a rematch: the host starts it; the guest nudges the host.
            if (role === 'host') startMatch();
            else send({ type: 'rematch_request', from: me.id });
          } else if (!s.rematch.incoming) {
            setState(p => ({ ...p, rematch: { ...p.rematch, incoming: true } }));
          }
          break;
        case 'rematch_cancel':
          if (msg.from === me.id) return;
          setState(p => ({ ...p, rematch: { ...p.rematch, incoming: false } }));
          break;
        case 'rematch_decline':
          if (msg.from === me.id) return;
          clearRematchTimers();
          setState(p => ({ ...p, rematch: { outgoing: 'declined', incoming: false } }));
          break;
        case 'bye':
          if (msg.from !== me.id && s.opponent && msg.from === s.opponent.id) markOpponentGone();
          break;
      }
    });

    channel.subscribe(async status => {
      if (status === 'SUBSCRIBED') {
        joinedRef.current = true;
        await channel.track({ id: me.id, name: me.name, role, joinedAt: Date.now() });
        setState(p => (p.status === 'connecting' ? { ...p, status: 'waiting' } : p));
      } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        setState(p => (IN_MATCH.includes(p.status) || p.status === 'finished' ? p : { ...p, status: 'error', error: 'connect' }));
      }
    });

    // Guest: keep telling the host we're listening until the match starts.
    const readyTimer = role === 'guest'
      ? window.setInterval(() => {
          const s = stateRef.current;
          if (s.status === 'waiting' && s.opponent) send({ type: 'ready', from: me.id });
        }, READY_RESEND_MS)
      : null;

    const sayBye = () => {
      if (joinedRef.current) send({ type: 'bye', from: me.id });
    };
    window.addEventListener('pagehide', sayBye);

    return () => {
      if (readyTimer) window.clearInterval(readyTimer);
      window.removeEventListener('pagehide', sayBye);
      if (leftTimerRef.current) window.clearTimeout(leftTimerRef.current);
      leftTimerRef.current = null;
      sayBye();
      joinedRef.current = false;
      clearTimers();
      channel.untrack().catch(() => {});
      supabase?.removeChannel(channel);
      channelRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code, me.id, role]);

  // ---- player actions --------------------------------------------------------------------------

  const answer = useCallback((option: string) => {
    const s = stateRef.current;
    if (s.status !== 'playing' || s.myAnswer) return;
    const q = s.questions[s.round];
    if (!q) return;
    const elapsedMs = Date.now() - s.roundStartedAt;
    if (elapsedMs > DUEL_ROUND_SECONDS * 1000) return;
    const correct = option === q.correctAnswer;
    setState(p => ({ ...p, myAnswer: { option, correct } }));
    send({ type: 'answer', matchId: matchIdRef.current, round: s.round, playerId: me.id, correct, elapsedMs });
    if (role === 'host') refereeAnswer(s.round, me.id, correct, elapsedMs);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [me.id, role, send, setState]);

  /** Ask for a rematch, or accept the friend's invite if there is one. */
  const requestRematch = useCallback(() => {
    const s = stateRef.current;
    if (!s.opponent || !s.opponentPresent) return;
    if (s.rematch.incoming && role === 'host') {
      startMatch();
      return;
    }
    // Guest accepting: our request reaches a host that is already waiting, which starts the match.
    startRematchWait();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role]);

  /** Stop waiting for the friend; their invite disappears too. */
  const cancelRematch = useCallback(() => {
    clearRematchTimers();
    setState(p => ({ ...p, rematch: { ...p.rematch, outgoing: 'idle' }, rematchExpiresAt: 0 }));
    send({ type: 'rematch_cancel', from: me.id });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [me.id, send, setState]);

  const declineRematch = useCallback(() => {
    send({ type: 'rematch_decline', from: me.id });
    send({ type: 'bye', from: me.id });
  }, [me.id, send]);

  /** Call before leaving the screen so the friend finds out right away. */
  const leave = useCallback(() => {
    send({ type: 'bye', from: me.id });
  }, [me.id, send]);

  return {
    me,
    state,
    myScore: scoreOf(state.results, me.id),
    opponentScore: state.opponent ? scoreOf(state.results, state.opponent.id) : 0,
    answer,
    requestRematch,
    cancelRematch,
    declineRematch,
    leave,
  };
}
