// 1v1 friend duel over a Supabase Realtime channel (broadcast + presence, no database tables).
//
// Rules: both players get the same questions. Each round, the FIRST correct answer takes the
// point; a wrong answer locks you out of that round. First to WIN_AT points (or most points
// after TOTAL_ROUNDS) wins.
//
// The host (the one who made the link) is the referee: it picks the questions, decides who was
// first each round and broadcasts the result. The guest only sends its answers.

import { useCallback, useEffect, useRef, useState } from 'react';
import type { RealtimeChannel } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '../../../lib/supabase';
import type { ArenaQuestion } from '../types/arena.types';

export const DUEL_TOTAL_ROUNDS = 7;
export const DUEL_WIN_AT = 4;
export const DUEL_ROUND_SECONDS = 15;
export const DUEL_COUNTDOWN_SECONDS = 3;
const REVEAL_MS = 1800;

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

export interface DuelState {
  status: DuelStatus;
  opponent: DuelPlayer | null;
  questions: ArenaQuestion[];
  round: number;
  /** Winner id of each finished round (null = nobody got it). */
  results: (string | null)[];
  myAnswer: { option: string; correct: boolean } | null;
  opponentAnswered: { correct: boolean } | null;
  roundStartedAt: number;
  countdownStartedAt: number;
  error: string | null;
}

type DuelMessage =
  | { type: 'start'; matchId: string; questions: ArenaQuestion[] }
  | { type: 'answer'; matchId: string; round: number; playerId: string; correct: boolean }
  | { type: 'round'; matchId: string; round: number; winnerId: string | null }
  | { type: 'rematch' };

const initialState: DuelState = {
  status: 'connecting',
  opponent: null,
  questions: [],
  round: 0,
  results: [],
  myAnswer: null,
  opponentAnswered: null,
  roundStartedAt: 0,
  countdownStartedAt: 0,
  error: null,
};

function shuffle<T>(list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function scoreOf(results: (string | null)[], playerId: string): number {
  return results.filter(r => r === playerId).length;
}

function matchOver(results: (string | null)[], ids: string[]): boolean {
  if (results.length >= DUEL_TOTAL_ROUNDS) return true;
  return ids.some(id => scoreOf(results, id) >= DUEL_WIN_AT);
}

function newId(): string {
  try {
    return crypto.randomUUID();
  } catch {
    return `p_${Date.now()}_${Math.random().toString(36).slice(2)}`;
  }
}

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
  // Host-only referee bookkeeping for the current round.
  const refereeRef = useRef<{ round: number; answers: Map<string, boolean>; resolved: boolean; timer: number | null }>({
    round: -1,
    answers: new Map(),
    resolved: true,
    timer: null,
  });

  const later = (fn: () => void, ms: number) => {
    const t = window.setTimeout(fn, ms);
    timersRef.current.push(t);
    return t;
  };
  const clearTimers = () => {
    timersRef.current.forEach(t => window.clearTimeout(t));
    timersRef.current = [];
    if (refereeRef.current.timer) window.clearTimeout(refereeRef.current.timer);
    refereeRef.current.timer = null;
  };

  const send = useCallback((msg: DuelMessage) => {
    channelRef.current?.send({ type: 'broadcast', event: 'duel', payload: msg });
  }, []);

  // ---- round flow (both sides) ---------------------------------------------------------------

  const beginRound = useCallback((round: number) => {
    setState(prev => ({
      ...prev,
      status: 'playing',
      round,
      myAnswer: null,
      opponentAnswered: null,
      roundStartedAt: Date.now(),
    }));
    if (role === 'host') {
      const ref = refereeRef.current;
      ref.round = round;
      ref.answers = new Map();
      ref.resolved = false;
      if (ref.timer) window.clearTimeout(ref.timer);
      ref.timer = window.setTimeout(() => resolveRound(round, null), DUEL_ROUND_SECONDS * 1000 + 300);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role, setState]);

  const applyRoundResult = useCallback((round: number, winnerId: string | null) => {
    const prev = stateRef.current;
    if (prev.round !== round || prev.results.length !== round) return;
    const results = [...prev.results, winnerId];
    setState(p => ({ ...p, status: 'reveal', results }));
    const ids = [me.id, prev.opponent?.id || ''];
    later(() => {
      if (matchOver(results, ids)) {
        setState(p => ({ ...p, status: p.status === 'reveal' ? 'finished' : p.status }));
      } else if (stateRef.current.status === 'reveal') {
        beginRound(round + 1);
      }
    }, REVEAL_MS);
  }, [beginRound, me.id, setState]);

  function resolveRound(round: number, winnerId: string | null) {
    const ref = refereeRef.current;
    if (ref.resolved || ref.round !== round) return;
    ref.resolved = true;
    if (ref.timer) window.clearTimeout(ref.timer);
    ref.timer = null;
    send({ type: 'round', matchId: matchIdRef.current, round, winnerId });
    applyRoundResult(round, winnerId);
  }

  const refereeAnswer = (round: number, playerId: string, correct: boolean) => {
    const ref = refereeRef.current;
    if (ref.resolved || ref.round !== round || ref.answers.has(playerId)) return;
    ref.answers.set(playerId, correct);
    if (correct) {
      resolveRound(round, playerId);
    } else if (ref.answers.size >= 2) {
      resolveRound(round, null); // both wrong
    }
  };

  const applyStart = useCallback((matchId: string, questions: ArenaQuestion[]) => {
    clearTimers();
    matchIdRef.current = matchId;
    refereeRef.current = { round: -1, answers: new Map(), resolved: true, timer: null };
    setState(prev => ({
      ...prev,
      status: 'countdown',
      questions,
      round: 0,
      results: [],
      myAnswer: null,
      opponentAnswered: null,
      countdownStartedAt: Date.now(),
    }));
    later(() => beginRound(0), DUEL_COUNTDOWN_SECONDS * 1000);
  }, [beginRound, setState]);

  const startMatch = useCallback(() => {
    if (role !== 'host') return;
    const questions = shuffle(poolRef.current)
      .slice(0, DUEL_TOTAL_ROUNDS)
      .map(q => ({ ...q, options: shuffle(q.options) }));
    const matchId = newId();
    send({ type: 'start', matchId, questions });
    applyStart(matchId, questions);
  }, [applyStart, role, send]);

  // ---- channel ---------------------------------------------------------------------------------

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setState(p => ({ ...p, status: 'error', error: 'Multiplayer is not available right now.' }));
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
        if (prev.opponent && ['countdown', 'playing', 'reveal'].includes(prev.status)) {
          clearTimers();
          setState(p => ({ ...p, status: 'opponent_left' }));
        } else if (prev.status === 'connecting' || prev.status === 'waiting') {
          setState(p => ({ ...p, status: 'waiting', opponent: null }));
        }
        return;
      }

      const opponent: DuelPlayer = { id: other.id, name: other.name, role: other.role };
      setState(p => ({ ...p, opponent, status: p.status === 'connecting' ? 'waiting' : p.status }));
      if (role === 'host' && stateRef.current.status === 'waiting') {
        // Give the guest a moment to finish subscribing before the start message goes out.
        later(() => {
          const s = stateRef.current;
          if (s.status === 'waiting' && s.opponent) startMatch();
        }, 900);
      }
    });

    channel.on('broadcast', { event: 'duel' }, ({ payload }) => {
      const msg = payload as DuelMessage;
      if (!msg || typeof msg !== 'object') return;
      switch (msg.type) {
        case 'start':
          if (role === 'guest' && Array.isArray(msg.questions) && msg.questions.length) {
            applyStart(msg.matchId, msg.questions);
          }
          break;
        case 'answer':
          if (msg.matchId !== matchIdRef.current || msg.playerId === me.id) return;
          if (stateRef.current.round === msg.round) {
            setState(p => ({ ...p, opponentAnswered: { correct: msg.correct } }));
          }
          if (role === 'host') refereeAnswer(msg.round, msg.playerId, msg.correct);
          break;
        case 'round':
          if (role === 'guest' && msg.matchId === matchIdRef.current) {
            applyRoundResult(msg.round, msg.winnerId);
          }
          break;
        case 'rematch':
          if (role === 'host' && ['finished', 'opponent_left'].includes(stateRef.current.status)) startMatch();
          break;
      }
    });

    channel.subscribe(async status => {
      if (status === 'SUBSCRIBED') {
        await channel.track({ id: me.id, name: me.name, role, joinedAt: Date.now() });
        setState(p => (p.status === 'connecting' ? { ...p, status: 'waiting' } : p));
      } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        setState(p => ({ ...p, status: 'error', error: 'Could not connect to the battle room. Check your internet and try again.' }));
      }
    });

    return () => {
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
    const correct = option === q.correctAnswer;
    setState(p => ({ ...p, myAnswer: { option, correct } }));
    send({ type: 'answer', matchId: matchIdRef.current, round: s.round, playerId: me.id, correct });
    if (role === 'host') refereeAnswer(s.round, me.id, correct);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [me.id, role, send, setState]);

  const requestRematch = useCallback(() => {
    if (role === 'host') startMatch();
    else send({ type: 'rematch' });
  }, [role, send, startMatch]);

  return {
    me,
    state,
    myScore: scoreOf(state.results, me.id),
    opponentScore: state.opponent ? scoreOf(state.results, state.opponent.id) : 0,
    answer,
    requestRematch,
  };
}
