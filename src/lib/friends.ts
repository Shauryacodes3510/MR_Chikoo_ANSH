import { supabase, isSupabaseConfigured } from './supabase';

/**
 * Friends system client (RPCs from supabase/migrations/20261216_friends_system.sql).
 * Other students' data only ever comes back through these RPCs, never from table reads.
 */

export type FriendRelation = 'self' | 'friend' | 'outgoing' | 'incoming' | 'none';

export interface FriendCard {
  id: string;
  username: string;
  display_name: string;
  avatar_id: string | null;
  avatar_url: string | null;
  xp: number;
  streak: number;
  relation?: FriendRelation;
}

export interface FriendListEntry extends FriendCard {
  since: string;
  last_active: string | null;
  weekly_xp: number;
}

export interface FriendLists {
  friends: FriendListEntry[];
  incoming: (FriendCard & { requested_at: string })[];
  outgoing: (FriendCard & { requested_at: string })[];
}

export interface FriendNotification {
  id: string;
  kind: 'friend_request' | 'friend_accepted' | 'challenge';
  payload: { code?: string };
  read_at: string | null;
  created_at: string;
  actor: FriendCard | null;
  relation: FriendRelation | null;
}

export interface FriendMatch {
  mode: 'ai' | 'friend';
  result: 'win' | 'loss' | 'draw';
  my_score: number;
  opponent_score: number;
  opponent_name: string | null;
  created_at: string;
}

export type FriendCertificate =
  | { status: 'not_taken' }
  | { status: 'taken'; score_percent: number }
  | {
      status: 'unlocked';
      holder_name: string;
      holder_photo_url: string | null;
      score_percent: number;
      cert_code: string;
      issued_at: string;
    };

export interface FriendProfile extends FriendCard {
  joined_at: string;
  space_title: string | null;
  best_streak: number;
  trophies: number;
  accuracy: number;
  lessons: number;
  bookmarks: number;
  chests: number;
  weekly_xp: number;
  week: { xp: number; lessons: number; battles_played: number; battles_won: number; active_days: number };
  all_time: { battles_played: number; battles_won: number; active_days: number };
  matches: FriendMatch[];
  certificate: FriendCertificate;
}

const FRIENDLY_ERRORS: Record<string, string> = {
  not_signed_in: 'Please sign in first.',
  user_not_found: 'No student with that username.',
  too_many_requests: 'You sent a lot of requests today. Try again tomorrow.',
  invalid_friend_link: 'This friend link is not valid.',
  not_friends: 'You can only do this with friends.',
};

async function rpc<T>(fn: string, args?: Record<string, unknown>): Promise<T> {
  if (!isSupabaseConfigured || !supabase) throw new Error('Friends need an internet connection.');
  const { data, error } = await supabase.rpc(fn, args);
  if (error) {
    const key = Object.keys(FRIENDLY_ERRORS).find((k) => error.message?.includes(k));
    if (error.code === 'PGRST202' || /function .* does not exist/i.test(error.message || '')) {
      throw new Error('Friends are not set up on the server yet.');
    }
    throw new Error(key ? FRIENDLY_ERRORS[key] : error.message || 'Something went wrong.');
  }
  return data as T;
}

export const searchUsers = (query: string) => rpc<FriendCard[]>('search_users', { p_query: query }).then((d) => d || []);
export const sendFriendRequest = (userId: string) => rpc<FriendRelation>('send_friend_request', { p_to: userId });
export const respondFriendRequest = (fromUserId: string, accept: boolean) =>
  rpc<FriendRelation>('respond_friend_request', { p_from: fromUserId, p_accept: accept });
export const cancelFriendRequest = (toUserId: string) => rpc<void>('cancel_friend_request', { p_to: toUserId });
export const removeFriend = (userId: string) => rpc<void>('remove_friend', { p_user: userId });
export const getMyFriendLinkCode = () => rpc<string>('get_my_friend_link');
export const getFriendLinkPreview = (code: string) => rpc<FriendCard | null>('get_friend_link_preview', { p_code: code });
export const acceptFriendLink = (code: string) => rpc<FriendRelation>('accept_friend_link', { p_code: code });
export const listMyFriends = () =>
  rpc<FriendLists>('list_my_friends').then((d) => ({
    friends: d?.friends || [],
    incoming: d?.incoming || [],
    outgoing: d?.outgoing || [],
  }));
export const listMyNotifications = () => rpc<FriendNotification[]>('list_my_notifications', { p_limit: 40 }).then((d) => d || []);
export const markNotificationsRead = () => rpc<void>('mark_notifications_read');
export const sendChallenge = (userId: string, code: string) => rpc<void>('send_challenge', { p_to: userId, p_code: code });
export const getFriendProfile = (userId: string) => rpc<FriendProfile | null>('get_friend_profile', { p_user: userId });

/** Saves a finished arena match (AI race or friend duel) for the match history. Never throws. */
export function recordArenaMatch(m: {
  mode: 'ai' | 'friend';
  result: 'win' | 'loss' | 'draw';
  myScore: number;
  opponentScore: number;
  opponentName?: string | null;
  opponentId?: string | null;
  matchKey?: string | null;
}) {
  if (!isSupabaseConfigured || !supabase) return;
  void supabase
    .rpc('record_arena_match', {
      p_mode: m.mode,
      p_result: m.result,
      p_my_score: Math.round(m.myScore || 0),
      p_opponent_score: Math.round(m.opponentScore || 0),
      p_opponent_name: m.opponentName ?? null,
      p_opponent_id: m.opponentId ?? null,
      p_match_key: m.matchKey ?? null,
    })
    .then(({ error }) => {
      if (error) console.warn('[friends] record_arena_match:', error.message);
    });
}

/** Live: calls back whenever a new notification row arrives for this user. */
export function subscribeToNotifications(userId: string, onNew: () => void): () => void {
  if (!isSupabaseConfigured || !supabase || !userId) return () => {};
  const client = supabase;
  const channel = client
    .channel(`notifications:${userId}:${Date.now()}`)
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${userId}` }, () => onNew())
    .subscribe();
  return () => {
    client.removeChannel(channel);
  };
}

/* ── friend link in the URL: /app?friend=CODE (kept through the login screens) ── */

const PARAM = 'friend';
const STORAGE_KEY = 'chikoo_pending_friend_code';
const CODE_RE = /^[A-Z0-9]{6,10}$/;

export function buildFriendLink(code: string): string {
  return `${window.location.origin}/app?${PARAM}=${encodeURIComponent(code)}`;
}

export function captureFriendInviteFromUrl(): void {
  if (typeof window === 'undefined') return;
  try {
    const params = new URLSearchParams(window.location.search);
    if (!params.has(PARAM)) return;
    const code = (params.get(PARAM) || '').trim().toUpperCase();
    if (CODE_RE.test(code)) sessionStorage.setItem(STORAGE_KEY, code);
    params.delete(PARAM);
    const qs = params.toString();
    window.history.replaceState(null, '', `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`);
  } catch {
    /* ignore */
  }
}

export function peekPendingFriendCode(): string | null {
  try {
    return sessionStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function clearPendingFriendCode() {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}

/* ── "challenge a friend" hand-off to the arena ── */

const HOST_KEY = 'chikoo_pending_duel_host';
/** Arena opens straight into a hosted friend duel with this room code. */
export function setPendingDuelHost(code: string) {
  try {
    sessionStorage.setItem(HOST_KEY, code);
  } catch {
    /* ignore */
  }
}
export function peekPendingDuelHost(): string | null {
  try {
    return sessionStorage.getItem(HOST_KEY);
  } catch {
    return null;
  }
}
export function clearPendingDuelHost() {
  try {
    sessionStorage.removeItem(HOST_KEY);
  } catch {
    /* ignore */
  }
}
