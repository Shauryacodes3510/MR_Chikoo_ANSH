import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell, Check, ChevronLeft, ChevronRight, Copy, Link2, Loader2, Lock, Search, Share2, Swords,
  Trophy, UserMinus, UserPlus, Users, X, Flame, BookOpen, Target, Clock,
} from 'lucide-react';
import { AVATARS, ALL_BADGES } from '../../constants';
import { getLevelInfo } from '../../lib/level';
import { getBadgeProgress } from '../../lib/profileCosmetics';
import { soundManager } from '../../lib/sounds';
import { roleInfoForScore } from '../../lib/certificate';
import { ScaledCertificate } from '../certificate/CertificateCard';
import { generateDuelCode, buildDuelLink } from '../../features/arena/lib/duelInvite';
import {
  acceptFriendLink, buildFriendLink, cancelFriendRequest, clearPendingFriendCode, getFriendLinkPreview,
  getFriendProfile, getMyFriendLinkCode, listMyFriends, markNotificationsRead, removeFriend,
  respondFriendRequest, searchUsers, sendChallenge, sendFriendRequest, setPendingDuelHost,
  type FriendCard, type FriendLists, type FriendNotification, type FriendProfile, type FriendRelation,
} from '../../lib/friends';
import { notifyFriendsChanged } from '../../hooks/useFriendNotifications';
import { BadgeMedal, CARD, MUTED } from './ProfileUi';

type Screen =
  | { k: 'home' }
  | { k: 'add' }
  | { k: 'challenge'; friend?: FriendCard }
  | { k: 'notifications' }
  | { k: 'requests' }
  | { k: 'profile'; id: string };

/* ── small pieces ────────────────────────────────────────────────────────── */

export function FriendAvatar({ card, size = 44 }: { card: Pick<FriendCard, 'avatar_url' | 'avatar_id' | 'display_name'>; size?: number }) {
  const [broken, setBroken] = useState(false);
  const Icon = (AVATARS.find((a) => a.id === card.avatar_id) || AVATARS[0]).icon;
  return (
    <div
      className="shrink-0 rounded-[14px] overflow-hidden flex items-center justify-center bg-gradient-to-br from-violet-400 to-violet-700"
      style={{ width: size, height: size }}
    >
      {card.avatar_url && !broken ? (
        <img src={card.avatar_url} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" onError={() => setBroken(true)} draggable={false} />
      ) : (
        <Icon size={size * 0.5} className="text-white" />
      )}
    </div>
  );
}

function SubHeader({ title, onBack, right }: { title: string; onBack: () => void; right?: ReactNode }) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <button type="button" onClick={onBack} className={`w-8 h-8 flex items-center justify-center cursor-pointer ${CARD}`} aria-label="Back to friends">
        <ChevronLeft size={17} />
      </button>
      <h2 className="flex-1 text-[17px] font-black">{title}</h2>
      {right}
    </div>
  );
}

function ActionTile({ icon, label, onClick, badge }: { icon: ReactNode; label: string; onClick: () => void; badge?: number }) {
  return (
    <button type="button" onClick={onClick} className={`relative px-3 py-2.5 flex items-center gap-2 text-left cursor-pointer active:scale-[0.98] transition ${CARD}`}>
      <span className="shrink-0">{icon}</span>
      <span className="flex-1 text-[13.5px] font-extrabold">{label}</span>
      {badge ? (
        <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-black flex items-center justify-center">{badge}</span>
      ) : (
        <ChevronRight size={15} className={MUTED} />
      )}
    </button>
  );
}

function timeAgo(iso?: string | null) {
  if (!iso) return '';
  const ms = Date.now() - new Date(iso).getTime();
  const m = Math.round(ms / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  return d < 30 ? `${d}d ago` : new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function lastActiveLabel(dateKey: string | null) {
  if (!dateKey) return 'Not active yet';
  const today = new Date(Date.now() + 5.5 * 3600_000).toISOString().slice(0, 10);
  if (dateKey === today) return 'Active today';
  const days = Math.round((new Date(today).getTime() - new Date(dateKey).getTime()) / 86400_000);
  return days === 1 ? 'Active yesterday' : `Active ${days}d ago`;
}

async function shareOrCopy(url: string, text: string): Promise<'shared' | 'copied' | 'failed'> {
  try {
    if (navigator.share) {
      await navigator.share({ title: 'Mr Chikoo', text, url });
      return 'shared';
    }
  } catch (e: any) {
    if (e?.name === 'AbortError') return 'shared';
  }
  try {
    await navigator.clipboard.writeText(`${text} ${url}`);
    return 'copied';
  } catch {
    return 'failed';
  }
}

function RelationButton({ card, onChanged }: { card: FriendCard; onChanged: (r: FriendRelation) => void }) {
  const [busy, setBusy] = useState(false);
  const rel = card.relation ?? 'none';
  const run = async (fn: () => Promise<FriendRelation | void>, next?: FriendRelation) => {
    setBusy(true);
    try {
      const r = await fn();
      soundManager.play('click');
      onChanged((r as FriendRelation) || next || rel);
      notifyFriendsChanged();
    } catch (e: any) {
      alert(e?.message || 'Something went wrong');
    } finally {
      setBusy(false);
    }
  };
  const base = 'shrink-0 px-3 py-1.5 rounded-xl text-[12px] font-black flex items-center gap-1 cursor-pointer disabled:opacity-60';
  if (busy) return <span className={`${base} ${MUTED}`}><Loader2 size={13} className="animate-spin" /></span>;
  if (rel === 'friend') return <span className={`${base} text-emerald-600 dark:text-emerald-400`}><Check size={13} /> Friends</span>;
  if (rel === 'outgoing')
    return (
      <button type="button" onClick={() => run(() => cancelFriendRequest(card.id), 'none')} className={`${base} bg-slate-100 dark:bg-[#2e2e2e] ${MUTED}`}>
        Requested · Cancel
      </button>
    );
  if (rel === 'incoming')
    return (
      <button type="button" onClick={() => run(() => respondFriendRequest(card.id, true))} className={`${base} bg-emerald-500 text-white`}>
        <Check size={13} /> Accept
      </button>
    );
  return (
    <button type="button" onClick={() => run(() => sendFriendRequest(card.id))} className={`${base} bg-[#8B35E8] text-white`}>
      <UserPlus size={13} /> Add
    </button>
  );
}

function PersonRow({ card, sub, right, onOpen }: { card: FriendCard; sub?: ReactNode; right?: ReactNode; onOpen?: () => void }) {
  return (
    <div className={`px-3 py-2.5 flex items-center gap-2.5 ${CARD}`}>
      <button type="button" onClick={onOpen} disabled={!onOpen} className="flex-1 min-w-0 flex items-center gap-2.5 text-left cursor-pointer disabled:cursor-default">
        <FriendAvatar card={card} size={42} />
        <span className="min-w-0">
          <span className="block text-[14px] font-extrabold truncate">{card.display_name}</span>
          <span className={`block text-[11.5px] font-semibold truncate ${MUTED}`}>@{card.username}{sub ? <> · {sub}</> : null}</span>
        </span>
      </button>
      {right}
    </div>
  );
}

/* ── main ───────────────────────────────────────────────────────────────── */

export default function FriendsPage({
  viewerHandle,
  notifications,
  unread,
  refreshNotifications,
  pendingFriendCode,
  onOpenArena,
  onJoinDuel,
}: {
  viewerHandle: string;
  notifications: FriendNotification[];
  unread: number;
  refreshNotifications: () => void;
  pendingFriendCode: string | null;
  onOpenArena: () => void;
  onJoinDuel: (code: string) => void;
}) {
  const [screen, setScreen] = useState<Screen>({ k: 'home' });
  const [lists, setLists] = useState<FriendLists | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    listMyFriends()
      .then((l) => {
        setLists(l);
        setError(null);
      })
      .catch((e) => setError(e?.message || 'Could not load friends'));
  }, []);

  useEffect(() => {
    load();
    window.addEventListener('chikoo:friends_changed', load);
    return () => window.removeEventListener('chikoo:friends_changed', load);
  }, [load]);
  // A new notification usually means the lists changed too (request / accepted).
  useEffect(load, [notifications.length, load]);

  const go = (s: Screen) => {
    soundManager.play('click');
    setScreen(s);
  };

  return (
    <div>
      {pendingFriendCode && <FriendLinkInvite code={pendingFriendCode} onDone={load} />}

      {screen.k === 'home' && (
        <FriendsHome
          lists={lists}
          error={error}
          unread={unread}
          onAdd={() => go({ k: 'add' })}
          onChallenge={() => go({ k: 'challenge' })}
          onNotifications={() => go({ k: 'notifications' })}
          onRequests={() => go({ k: 'requests' })}
          onOpenProfile={(id) => go({ k: 'profile', id })}
          onChallengeFriend={(f) => go({ k: 'challenge', friend: f })}
          reload={load}
        />
      )}
      {screen.k === 'add' && <AddFriendScreen onBack={() => go({ k: 'home' })} />}
      {screen.k === 'requests' && (
        <RequestsScreen lists={lists} error={error} reload={load} onBack={() => go({ k: 'home' })} onAdd={() => go({ k: 'add' })} />
      )}
      {screen.k === 'challenge' && (
        <ChallengeScreen
          friends={lists?.friends ?? []}
          preselect={screen.friend}
          onBack={() => go({ k: 'home' })}
          onOpenArena={onOpenArena}
        />
      )}
      {screen.k === 'notifications' && (
        <NotificationsScreen
          items={notifications}
          refresh={refreshNotifications}
          onBack={() => go({ k: 'home' })}
          onOpenProfile={(id) => go({ k: 'profile', id })}
          onJoinDuel={onJoinDuel}
        />
      )}
      {screen.k === 'profile' && (
        <FriendProfileScreen
          id={screen.id}
          viewerHandle={viewerHandle}
          onBack={() => go({ k: 'home' })}
          onChallenge={(f) => go({ k: 'challenge', friend: f })}
        />
      )}
    </div>
  );
}

/* ── home: actions, search, requests, list ───────────────────────────────── */

function FriendsHome({
  lists, error, unread, onAdd, onChallenge, onNotifications, onRequests, onOpenProfile, onChallengeFriend, reload,
}: {
  lists: FriendLists | null;
  error: string | null;
  unread: number;
  onAdd: () => void;
  onChallenge: () => void;
  onNotifications: () => void;
  onRequests: () => void;
  onOpenProfile: (id: string) => void;
  onChallengeFriend: (f: FriendCard) => void;
  reload: () => void;
}) {
  const [q, setQ] = useState('');
  const [found, setFound] = useState<FriendCard[] | null>(null);
  const [searching, setSearching] = useState(false);
  const query = q.trim().replace(/^@/, '');

  // Server search for new people (debounced); existing friends are filtered locally.
  useEffect(() => {
    if (query.length < 2) {
      setFound(null);
      return;
    }
    setSearching(true);
    const t = window.setTimeout(() => {
      searchUsers(query)
        .then((r) => setFound(r.filter((c) => c.relation !== 'friend')))
        .catch(() => setFound([]))
        .finally(() => setSearching(false));
    }, 300);
    return () => window.clearTimeout(t);
  }, [query]);

  const friends = lists?.friends ?? [];
  const shown = query
    ? friends.filter((f) => `${f.username} ${f.display_name}`.toLowerCase().includes(query.toLowerCase()))
    : friends;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        <ActionTile icon={<UserPlus size={18} className="text-violet-500" />} label="Add Friend" onClick={onAdd} />
        <ActionTile icon={<Swords size={18} className="text-amber-500" />} label="Challenge" onClick={onChallenge} />
        <ActionTile icon={<Bell size={18} className="text-sky-500" />} label="Notifications" onClick={onNotifications} badge={unread} />
        <ActionTile icon={<Users size={18} className="text-emerald-500" />} label="Requests" onClick={onRequests} badge={lists?.incoming.length || 0} />
      </div>

      <label className={`flex items-center gap-2 px-3 py-2.5 ${CARD}`}>
        <Search size={17} className={MUTED} />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search friends or a username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          className="flex-1 min-w-0 bg-transparent outline-none text-[14px] font-semibold text-[#172033] dark:text-white caret-[#8B35E8] placeholder:text-slate-400 dark:placeholder:text-slate-500 [color-scheme:light] dark:[color-scheme:dark]"
        />
        {q && (
          <button type="button" onClick={() => setQ('')} aria-label="Clear search" className="cursor-pointer">
            <X size={16} className={MUTED} />
          </button>
        )}
      </label>

      {error && <p className="text-center text-[13px] font-bold text-rose-500">{error}</p>}

      {query.length >= 2 && (
        <section className="space-y-2">
          <h3 className={`px-1 text-[12px] font-black uppercase tracking-wider ${MUTED}`}>Students</h3>
          {searching && !found && <p className={`text-center text-xs font-bold ${MUTED}`}>Searching…</p>}
          {found?.length === 0 && <p className={`text-center text-xs font-bold ${MUTED}`}>No student called “{query}”.</p>}
          {found?.map((c) => (
            <PersonRow
              key={c.id}
              card={c}
              right={<RelationButton card={c} onChanged={(r) => { setFound((list) => list?.map((x) => (x.id === c.id ? { ...x, relation: r } : x)) ?? null); reload(); }} />}
            />
          ))}
        </section>
      )}

      {!!lists?.incoming.length && !query && (
        <section id="friend-requests" className="space-y-2">
          <h3 className={`px-1 text-[12px] font-black uppercase tracking-wider ${MUTED}`}>Friend requests</h3>
          {lists.incoming.map((c) => (
            <PersonRow
              key={c.id}
              card={c}
              sub={timeAgo(c.requested_at)}
              right={<IncomingButtons id={c.id} onDone={reload} />}
            />
          ))}
        </section>
      )}

      <section className="space-y-2">
        <div className="flex items-center gap-2 px-1">
          <h3 className="text-[14px] font-black">Friends</h3>
          <span className="px-1.5 py-px rounded-md bg-slate-200 dark:bg-[#2e2e2e] text-[11px] font-black tabular-nums">{friends.length}</span>
        </div>
        {!lists && !error && (
          <div className="flex justify-center py-6"><Loader2 className="animate-spin text-violet-500" /></div>
        )}
        {lists && friends.length === 0 && !query && (
          <div className={`px-4 py-6 text-center ${CARD}`}>
            <Users size={30} className="mx-auto text-violet-500" />
            <p className="mt-2 text-[14px] font-black">No friends yet</p>
            <p className={`mt-0.5 text-[12.5px] font-semibold ${MUTED}`}>Add a friend by username or share your friend link.</p>
            <button type="button" onClick={onAdd} className="mt-3 px-4 py-2 rounded-xl bg-[#8B35E8] text-white text-[13px] font-black cursor-pointer">
              Add Friend
            </button>
          </div>
        )}
        {shown.map((f) => (
          <PersonRow
            key={f.id}
            card={f}
            sub={lastActiveLabel(f.last_active)}
            onOpen={() => onOpenProfile(f.id)}
            right={
              <button
                type="button"
                onClick={() => onChallengeFriend(f)}
                className="shrink-0 px-3 py-1.5 rounded-xl bg-amber-400 text-slate-900 text-[12px] font-black flex items-center gap-1 cursor-pointer active:scale-95"
              >
                <Swords size={13} /> Play
              </button>
            }
          />
        ))}
        {!!lists?.outgoing.length && !query && (
          <>
            <h3 className={`pt-2 px-1 text-[12px] font-black uppercase tracking-wider ${MUTED}`}>Sent requests</h3>
            {lists.outgoing.map((c) => (
              <PersonRow key={c.id} card={{ ...c, relation: 'outgoing' }} sub={timeAgo(c.requested_at)} right={<RelationButton card={{ ...c, relation: 'outgoing' }} onChanged={reload} />} />
            ))}
          </>
        )}
      </section>
    </div>
  );
}

function IncomingButtons({ id, onDone }: { id: string; onDone: () => void }) {
  const [busy, setBusy] = useState(false);
  const act = async (accept: boolean) => {
    setBusy(true);
    try {
      await respondFriendRequest(id, accept);
      soundManager.play(accept ? 'cheer' : 'click');
      notifyFriendsChanged();
      onDone();
    } catch (e: any) {
      alert(e?.message || 'Something went wrong');
    } finally {
      setBusy(false);
    }
  };
  if (busy) return <Loader2 size={16} className="animate-spin text-violet-500 shrink-0" />;
  return (
    <div className="flex gap-1.5 shrink-0">
      <button type="button" onClick={() => act(true)} className="px-2.5 py-1.5 rounded-xl bg-emerald-500 text-white text-[12px] font-black cursor-pointer" aria-label="Accept">
        <Check size={14} />
      </button>
      <button type="button" onClick={() => act(false)} className="px-2.5 py-1.5 rounded-xl bg-slate-200 dark:bg-[#2e2e2e] text-[12px] font-black cursor-pointer" aria-label="Decline">
        <X size={14} />
      </button>
    </div>
  );
}

/* ── requests: received + sent ─────────────────────────────────────────── */

function RequestsScreen({
  lists, error, reload, onBack, onAdd,
}: {
  lists: FriendLists | null;
  error: string | null;
  reload: () => void;
  onBack: () => void;
  onAdd: () => void;
}) {
  const incoming = lists?.incoming ?? [];
  const outgoing = lists?.outgoing ?? [];
  return (
    <div className="space-y-3">
      <SubHeader title="Friend requests" onBack={onBack} />
      {error && <p className="text-center text-[13px] font-bold text-rose-500">{error}</p>}
      {!lists && !error && <div className="flex justify-center py-6"><Loader2 className="animate-spin text-violet-500" /></div>}
      {lists && (
        <>
          <section className="space-y-2">
            <h3 className={`px-1 text-[12px] font-black uppercase tracking-wider ${MUTED}`}>Received ({incoming.length})</h3>
            {incoming.length === 0 && (
              <div className={`px-4 py-5 text-center ${CARD}`}>
                <p className="text-[13.5px] font-black">No requests right now</p>
                <p className={`mt-0.5 text-[12px] font-semibold ${MUTED}`}>When someone adds you, you can accept them here.</p>
              </div>
            )}
            {incoming.map((c) => (
              <PersonRow key={c.id} card={c} sub={timeAgo(c.requested_at)} right={<IncomingButtons id={c.id} onDone={reload} />} />
            ))}
          </section>
          <section className="space-y-2">
            <h3 className={`px-1 text-[12px] font-black uppercase tracking-wider ${MUTED}`}>Sent ({outgoing.length})</h3>
            {outgoing.length === 0 && (
              <button type="button" onClick={onAdd} className={`w-full px-4 py-3 text-[13px] font-black text-[#8B35E8] dark:text-violet-300 cursor-pointer ${CARD}`}>
                + Add a friend
              </button>
            )}
            {outgoing.map((c) => (
              <PersonRow key={c.id} card={{ ...c, relation: 'outgoing' }} sub={timeAgo(c.requested_at)} right={<RelationButton card={{ ...c, relation: 'outgoing' }} onChanged={reload} />} />
            ))}
          </section>
        </>
      )}
    </div>
  );
}

/* ── add friend: username + my friend link ──────────────────────────────── */

function LinkBox({ url, shareText, label, error }: { url: string | null; shareText: string; label: string; error?: string | null }) {
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => {
    if (!msg) return;
    const t = window.setTimeout(() => setMsg(null), 2200);
    return () => window.clearTimeout(t);
  }, [msg]);
  return (
    <section className={`p-3.5 ${CARD}`}>
      <div className="flex items-center gap-2">
        <Link2 size={17} className="text-violet-500" />
        <span className="text-[14px] font-black">{label}</span>
      </div>
      <div className={`mt-2 px-3 py-2 rounded-xl ${'bg-[#F1F3F7] dark:bg-[#2e2e2e] text-[#172033] dark:text-white border border-[#E2E6EE] dark:border-slate-700'} text-[12.5px] font-mono font-semibold truncate select-all`}>
        {url ?? (error ? <span className="font-sans font-bold text-rose-500">{error}</span> : 'Creating your link…')}
      </div>
      <div className="mt-2.5 grid grid-cols-3 gap-2">
        <button
          type="button"
          disabled={!url}
          onClick={async () => url && setMsg((await shareOrCopy(url, shareText)) === 'copied' ? 'Link copied!' : null)}
          className="py-2 rounded-xl bg-[#8B35E8] text-white text-[12.5px] font-black flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
        >
          <Share2 size={14} /> Share
        </button>
        <button
          type="button"
          disabled={!url}
          onClick={() => url && window.open(`https://wa.me/?text=${encodeURIComponent(`${shareText} ${url}`)}`, '_blank', 'noopener,noreferrer')}
          className="py-2 rounded-xl bg-[#25D366] text-white text-[12.5px] font-black cursor-pointer disabled:opacity-50"
        >
          WhatsApp
        </button>
        <button
          type="button"
          disabled={!url}
          onClick={async () => {
            if (!url) return;
            try {
              await navigator.clipboard.writeText(url);
              setMsg('Link copied!');
            } catch {
              setMsg('Could not copy');
            }
          }}
          className="py-2 rounded-xl bg-[#172033] dark:bg-white text-white dark:text-[#172033] text-[12.5px] font-black flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
        >
          <Copy size={14} /> Copy
        </button>
      </div>
      {msg && <p className="mt-2 text-center text-[12px] font-bold text-emerald-600 dark:text-emerald-400">{msg}</p>}
    </section>
  );
}

function AddFriendScreen({ onBack }: { onBack: () => void }) {
  const [username, setUsername] = useState('');
  const [results, setResults] = useState<FriendCard[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [link, setLink] = useState<string | null>(null);
  const [linkErr, setLinkErr] = useState<string | null>(null);

  useEffect(() => {
    getMyFriendLinkCode()
      .then((c) => setLink(buildFriendLink(c)))
      .catch((e) => setLinkErr(e?.message || 'Could not make your link'));
  }, []);

  const find = async () => {
    const q = username.trim().replace(/^@/, '');
    if (q.length < 2) return;
    setBusy(true);
    setErr(null);
    try {
      setResults(await searchUsers(q));
    } catch (e: any) {
      setErr(e?.message || 'Search failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      <SubHeader title="Add Friend" onBack={onBack} />
      <section className={`p-3.5 ${CARD}`}>
        <span className="text-[14px] font-black">Add by username</span>
        <form
          className="mt-2 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            void find();
          }}
        >
          <div className="flex-1 min-w-0 flex items-center gap-1 px-3 rounded-xl bg-[#F1F3F7] dark:bg-[#2e2e2e] text-[#172033] dark:text-white border border-[#E2E6EE] dark:border-slate-700 focus-within:border-[#8B35E8]">
            <span className={`font-bold ${MUTED}`}>@</span>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="username"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              className="flex-1 min-w-0 py-2.5 bg-transparent outline-none text-[14px] font-semibold text-[#172033] dark:text-white caret-[#8B35E8] placeholder:text-slate-400 dark:placeholder:text-slate-500 [color-scheme:light] dark:[color-scheme:dark]"
            />
          </div>
          <button type="submit" disabled={busy || username.trim().length < 2} className="px-4 rounded-xl bg-[#8B35E8] text-white text-[13px] font-black cursor-pointer disabled:opacity-50">
            {busy ? <Loader2 size={15} className="animate-spin" /> : 'Find'}
          </button>
        </form>
        {err && <p className="mt-2 text-[12px] font-bold text-rose-500">{err}</p>}
        {results && (
          <div className="mt-2.5 space-y-2">
            {results.length === 0 && <p className={`text-[12.5px] font-bold ${MUTED}`}>No student with that username.</p>}
            {results.map((c) => (
              <PersonRow
                key={c.id}
                card={c}
                right={<RelationButton card={c} onChanged={(r) => setResults((l) => l?.map((x) => (x.id === c.id ? { ...x, relation: r } : x)) ?? null)} />}
              />
            ))}
          </div>
        )}
      </section>

      <LinkBox url={link} error={linkErr} label="Your friend link" shareText="Be my friend on Mr Chikoo! Tap to add me:" />
      <p className={`px-1 text-[12px] font-semibold ${MUTED}`}>
        Anyone who opens your link and taps Accept becomes your friend. You get a notification when they do.
      </p>
    </div>
  );
}

/* ── challenge: create a duel room, share the link, ping friends ────────── */

function ChallengeScreen({
  friends, preselect, onBack, onOpenArena,
}: {
  friends: FriendCard[];
  preselect?: FriendCard;
  onBack: () => void;
  onOpenArena: () => void;
}) {
  const [code] = useState(() => generateDuelCode());
  const [sent, setSent] = useState<Record<string, 'busy' | 'sent'>>({});
  const url = useMemo(() => {
    try {
      const u = new URL(buildDuelLink(code));
      u.pathname = '/app';
      return u.toString();
    } catch {
      return buildDuelLink(code);
    }
  }, [code]);

  const ping = async (f: FriendCard) => {
    setSent((s) => ({ ...s, [f.id]: 'busy' }));
    try {
      await sendChallenge(f.id, code);
      soundManager.play('charge');
      setSent((s) => ({ ...s, [f.id]: 'sent' }));
    } catch (e: any) {
      setSent((s) => {
        const n = { ...s };
        delete n[f.id];
        return n;
      });
      alert(e?.message || 'Could not send');
    }
  };

  useEffect(() => {
    if (preselect) void ping(preselect);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startRoom = () => {
    setPendingDuelHost(code);
    onOpenArena();
  };

  return (
    <div className="space-y-3">
      <SubHeader title="Challenge" onBack={onBack} />
      <section className={`p-3.5 text-center ${CARD}`}>
        <Swords size={28} className="mx-auto text-amber-500" />
        <p className="mt-1 text-[14px] font-black">Room code</p>
        <p className="mt-0.5 font-mono text-[24px] font-black tracking-[0.25em]">{code}</p>
        <p className={`mt-1 text-[12px] font-semibold ${MUTED}`}>
          Anyone with this link joins your quiz battle, friend or not.
        </p>
        <button
          type="button"
          onClick={startRoom}
          className="mt-3 w-full py-2.5 rounded-xl bg-amber-400 text-slate-900 text-[14px] font-black flex items-center justify-center gap-1.5 cursor-pointer shadow-[0_3px_0_#b07a06] active:translate-y-0.5 active:shadow-none"
        >
          <Swords size={16} /> Open battle room
        </button>
      </section>

      <LinkBox url={url} label="Challenge link" shareText="I challenge you to an AI quiz battle on Mr Chikoo! ⚔️" />

      {friends.length > 0 && (
        <section className="space-y-2">
          <h3 className={`px-1 text-[12px] font-black uppercase tracking-wider ${MUTED}`}>Send to a friend</h3>
          {friends.map((f) => (
            <PersonRow
              key={f.id}
              card={f}
              right={
                sent[f.id] === 'sent' ? (
                  <span className="shrink-0 text-[12px] font-black text-emerald-600 dark:text-emerald-400 flex items-center gap-1"><Check size={13} /> Sent</span>
                ) : (
                  <button
                    type="button"
                    disabled={sent[f.id] === 'busy'}
                    onClick={() => ping(f)}
                    className="shrink-0 px-3 py-1.5 rounded-xl bg-[#8B35E8] text-white text-[12px] font-black cursor-pointer disabled:opacity-60"
                  >
                    {sent[f.id] === 'busy' ? <Loader2 size={13} className="animate-spin" /> : 'Send'}
                  </button>
                )
              }
            />
          ))}
          <p className={`px-1 text-[12px] font-semibold ${MUTED}`}>Your friend gets a notification. Then tap “Open battle room” and wait for them.</p>
        </section>
      )}
    </div>
  );
}

/* ── notifications ──────────────────────────────────────────────────────── */

function NotificationsScreen({
  items, refresh, onBack, onOpenProfile, onJoinDuel,
}: {
  items: FriendNotification[];
  refresh: () => void;
  onBack: () => void;
  onOpenProfile: (id: string) => void;
  onJoinDuel: (code: string) => void;
}) {
  useEffect(() => {
    // Seen: clear the badge (a moment later, so the "new" dots are visible first).
    const t = window.setTimeout(() => {
      markNotificationsRead().then(refresh).catch(() => {});
    }, 1200);
    return () => window.clearTimeout(t);
  }, [refresh]);

  return (
    <div className="space-y-2">
      <SubHeader title="Notifications" onBack={onBack} />
      {items.length === 0 && (
        <div className={`px-4 py-8 text-center ${CARD}`}>
          <Bell size={28} className="mx-auto text-sky-500" />
          <p className="mt-2 text-[14px] font-black">No notifications yet</p>
          <p className={`mt-0.5 text-[12.5px] font-semibold ${MUTED}`}>Friend requests and challenges show up here.</p>
        </div>
      )}
      {items.map((n) => {
        const a = n.actor;
        if (!a) return null;
        const text =
          n.kind === 'friend_request' ? 'sent you a friend request' : n.kind === 'friend_accepted' ? 'is now your friend 🎉' : 'challenged you to a quiz battle ⚔️';
        return (
          <div key={n.id} className={`px-3 py-2.5 flex items-center gap-2.5 ${CARD}`}>
            <button type="button" onClick={() => n.relation === 'friend' && onOpenProfile(a.id)} className="shrink-0 cursor-pointer">
              <FriendAvatar card={a} size={40} />
            </button>
            <div className="flex-1 min-w-0">
              <p className="text-[13px] leading-snug">
                <span className="font-black">{a.display_name}</span> <span className="font-semibold">{text}</span>
              </p>
              <span className={`text-[11px] font-semibold ${MUTED}`}>{timeAgo(n.created_at)}</span>
            </div>
            {!n.read_at && <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />}
            {n.kind === 'friend_request' && n.relation === 'incoming' && <IncomingButtons id={a.id} onDone={refresh} />}
            {n.kind === 'challenge' && n.payload?.code && (
              <button
                type="button"
                onClick={() => onJoinDuel(n.payload.code!)}
                className="shrink-0 px-3 py-1.5 rounded-xl bg-amber-400 text-slate-900 text-[12px] font-black cursor-pointer"
              >
                Join
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ── someone's friend link ──────────────────────────────────────────────── */

function FriendLinkInvite({ code, onDone }: { code: string; onDone: () => void }) {
  const [card, setCard] = useState<FriendCard | null | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    getFriendLinkPreview(code)
      .then((c) => setCard(c))
      .catch(() => setCard(null));
  }, [code]);

  if (hidden) return null;
  const close = () => {
    clearPendingFriendCode();
    setHidden(true);
  };

  return (
    <motion.section initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className={`mb-3 p-3.5 border-violet-400 dark:border-violet-500/70 ${CARD}`}>
      {card === undefined && <div className="flex justify-center py-3"><Loader2 className="animate-spin text-violet-500" /></div>}
      {card === null && (
        <div className="flex items-center gap-2">
          <p className="flex-1 text-[13px] font-bold">This friend link is not valid any more.</p>
          <button type="button" onClick={close} className="cursor-pointer" aria-label="Dismiss"><X size={16} /></button>
        </div>
      )}
      {card && (
        <div className="flex items-center gap-2.5">
          <FriendAvatar card={card} size={46} />
          <div className="flex-1 min-w-0">
            <p className="text-[14px] font-black truncate">{card.display_name}</p>
            <p className={`text-[12px] font-semibold ${MUTED}`}>
              {done ?? (card.relation === 'friend' ? 'is already your friend' : card.relation === 'self' ? 'This is your own link' : 'wants to be your friend')}
            </p>
          </div>
          {!done && card.relation !== 'friend' && card.relation !== 'self' ? (
            <div className="flex gap-1.5">
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  try {
                    await acceptFriendLink(code);
                    soundManager.play('cheer');
                    setDone('is now your friend 🎉');
                    clearPendingFriendCode();
                    notifyFriendsChanged();
                    onDone();
                  } catch (e: any) {
                    alert(e?.message || 'Something went wrong');
                  } finally {
                    setBusy(false);
                  }
                }}
                className="px-3 py-1.5 rounded-xl bg-emerald-500 text-white text-[12px] font-black cursor-pointer disabled:opacity-60"
              >
                {busy ? <Loader2 size={13} className="animate-spin" /> : 'Accept'}
              </button>
              <button type="button" onClick={close} className="px-2 py-1.5 rounded-xl bg-slate-200 dark:bg-[#2e2e2e] cursor-pointer" aria-label="Not now">
                <X size={14} />
              </button>
            </div>
          ) : (
            <button type="button" onClick={close} className="cursor-pointer" aria-label="Dismiss"><X size={16} /></button>
          )}
        </div>
      )}
    </motion.section>
  );
}

/* ── a friend's profile ─────────────────────────────────────────────────── */

function MiniStat({ icon, label, value }: { icon: ReactNode; label: string; value: ReactNode }) {
  return (
    <div className={`px-3 py-2.5 ${CARD}`}>
      <div className="flex items-center gap-1.5">
        {icon}
        <span className={`text-[11.5px] font-semibold ${MUTED}`}>{label}</span>
      </div>
      <span className="mt-0.5 block text-[17px] font-black tabular-nums">{value}</span>
    </div>
  );
}

function FriendProfileScreen({
  id, viewerHandle, onBack, onChallenge,
}: {
  id: string;
  viewerHandle: string;
  onBack: () => void;
  onChallenge: (f: FriendCard) => void;
}) {
  const [p, setP] = useState<FriendProfile | null | undefined>(undefined);
  const [err, setErr] = useState<string | null>(null);
  const [showCert, setShowCert] = useState(false);

  useEffect(() => {
    getFriendProfile(id)
      .then(setP)
      .catch((e) => {
        setErr(e?.message || 'Could not load profile');
        setP(null);
      });
  }, [id]);

  if (p === undefined) {
    return (
      <div>
        <SubHeader title="Friend" onBack={onBack} />
        <div className="flex justify-center py-16"><Loader2 className="animate-spin text-violet-500" /></div>
      </div>
    );
  }
  if (!p) {
    return (
      <div>
        <SubHeader title="Friend" onBack={onBack} />
        <p className="text-center text-[13px] font-bold text-rose-500">{err || 'Profile not found'}</p>
      </div>
    );
  }

  const level = getLevelInfo(p.xp);
  const accuracyPct = Math.round(p.accuracy <= 1 ? p.accuracy * 100 : p.accuracy);
  const earned = ALL_BADGES.filter(
    (b) =>
      getBadgeProgress(b.id, {
        completedCount: p.lessons,
        accuracy: p.accuracy,
        earnedBadgesCount: 0,
        xp: p.xp,
        streak: p.streak,
        bestStreak: p.best_streak,
        chests: p.chests,
        bookmarksCount: p.bookmarks,
        isEarned: false,
      }).ratio >= 1
  );
  const earnedIds = new Set(earned.map((b) => b.id));
  const won = p.all_time.battles_won;
  const lost = Math.max(0, p.all_time.battles_played - won);
  const joined = new Date(p.joined_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

  return (
    <div className="space-y-3">
      <SubHeader
        title={p.display_name}
        onBack={onBack}
        right={
          p.relation === 'friend' ? (
            <button
              type="button"
              onClick={async () => {
                if (!window.confirm(`Remove ${p.display_name} from your friends?`)) return;
                try {
                  await removeFriend(p.id);
                  notifyFriendsChanged();
                  onBack();
                } catch (e: any) {
                  alert(e?.message || 'Could not remove');
                }
              }}
              className={`w-8 h-8 flex items-center justify-center cursor-pointer ${CARD}`}
              aria-label="Remove friend"
              title="Remove friend"
            >
              <UserMinus size={15} className={MUTED} />
            </button>
          ) : null
        }
      />

      {/* card */}
      <section className={`p-3.5 ${CARD}`}>
        <div className="flex items-center gap-3">
          <FriendAvatar card={p} size={64} />
          <div className="flex-1 min-w-0">
            <p className="text-[18px] font-black truncate">{p.display_name}</p>
            <p className={`text-[12.5px] font-semibold truncate ${MUTED}`}>@{p.username} · Joined {joined}</p>
            {p.space_title && (
              <span className="mt-1 inline-block px-2 py-0.5 rounded-full border border-amber-400 text-amber-700 dark:text-amber-300 text-[11px] font-bold">
                {p.space_title}
              </span>
            )}
          </div>
        </div>
        <div className="mt-3 flex items-baseline justify-between">
          <span className="text-[14px] font-black">Level {level.level}</span>
          <span className={`text-[11.5px] font-semibold tabular-nums ${MUTED}`}>{level.xpIntoLevel} / {level.nextLevelThreshold} XP</span>
        </div>
        <div className="mt-1.5 h-2 rounded-full bg-slate-200 dark:bg-[#333333] overflow-hidden">
          <div className="h-full rounded-full bg-gradient-to-r from-amber-300 to-amber-500" style={{ width: `${Math.max(3, level.progressRatio * 100)}%` }} />
        </div>
        <button
          type="button"
          onClick={() => onChallenge(p)}
          className="mt-3 w-full py-2.5 rounded-xl bg-amber-400 text-slate-900 text-[14px] font-black flex items-center justify-center gap-1.5 cursor-pointer shadow-[0_3px_0_#b07a06] active:translate-y-0.5 active:shadow-none"
        >
          <Swords size={16} /> Challenge {p.display_name.split(' ')[0]}
        </button>
      </section>

      {/* stats */}
      <div className="grid grid-cols-3 gap-2">
        <MiniStat icon={<BookOpen size={15} className="text-violet-500" />} label="Lessons" value={p.lessons} />
        <MiniStat icon={<Flame size={15} className="text-orange-500" />} label="Streak" value={`${p.streak}d`} />
        <MiniStat icon={<Trophy size={15} className="text-amber-500" />} label="Trophies" value={p.trophies} />
        <MiniStat icon={<Target size={15} className="text-rose-500" />} label="Accuracy" value={`${accuracyPct}%`} />
        <MiniStat icon={<Flame size={15} className="text-orange-400" />} label="Best streak" value={`${p.best_streak}d`} />
        <MiniStat icon={<Clock size={15} className="text-sky-500" />} label="XP this week" value={p.week.xp.toLocaleString()} />
      </div>

      {/* arena */}
      <section className={`p-3.5 ${CARD}`}>
        <div className="flex items-center gap-2">
          <Swords size={17} className="text-sky-500" />
          <span className="flex-1 text-[14px] font-black">Arena record</span>
          <span className="text-[13px] font-black tabular-nums">{won}W · {lost}L</span>
        </div>
        <div className="mt-2 h-2 rounded-full overflow-hidden flex bg-slate-200 dark:bg-[#333333]">
          {p.all_time.battles_played > 0 && (
            <>
              <div className="h-full bg-emerald-400" style={{ width: `${(won / p.all_time.battles_played) * 100}%` }} />
              <div className="h-full bg-rose-400 flex-1" />
            </>
          )}
        </div>
        <h4 className={`mt-3 mb-1.5 text-[11.5px] font-black uppercase tracking-wider ${MUTED}`}>Recent matches</h4>
        {p.matches.length === 0 ? (
          <p className={`text-[12.5px] font-semibold ${MUTED}`}>No matches yet.</p>
        ) : (
          <ul className="space-y-1.5">
            {p.matches.map((m, i) => (
              <li key={i} className="flex items-center gap-2 text-[12.5px]">
                <span
                  className={`w-12 shrink-0 text-center py-0.5 rounded-md text-[11px] font-black ${
                    m.result === 'win'
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                      : m.result === 'loss'
                        ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                        : 'bg-slate-100 text-slate-600 dark:bg-[#2e2e2e] dark:text-slate-300'
                  }`}
                >
                  {m.result === 'win' ? 'WON' : m.result === 'loss' ? 'LOST' : 'DRAW'}
                </span>
                <span className="flex-1 min-w-0 truncate font-bold">
                  vs {m.opponent_name || (m.mode === 'ai' ? 'AI' : 'Friend')}
                  <span className={`font-semibold ${MUTED}`}> · {m.mode === 'ai' ? 'AI race' : 'Duel'}</span>
                </span>
                <span className="tabular-nums font-black">{m.my_score}–{m.opponent_score}</span>
                <span className={`w-14 text-right text-[11px] font-semibold ${MUTED}`}>{timeAgo(m.created_at)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* achievements */}
      <section className={`p-3.5 ${CARD}`}>
        <div className="flex items-center justify-between">
          <span className="text-[14px] font-black">Achievements</span>
          <span className={`text-[12px] font-bold ${MUTED}`}>{earned.length}/{ALL_BADGES.length}</span>
        </div>
        <div className="mt-2.5 grid grid-cols-4 gap-2">
          {ALL_BADGES.map((b) => (
            <div key={b.id} className="flex flex-col items-center text-center" title={b.requirement}>
              <BadgeMedal badge={b} earned={earnedIds.has(b.id)} size={48} />
              <span className={`mt-0.5 text-[10px] font-bold leading-tight line-clamp-2 ${earnedIds.has(b.id) ? '' : MUTED}`}>{b.name}</span>
            </div>
          ))}
        </div>
      </section>

      {/* certificate */}
      <section className={`p-3.5 ${CARD}`}>
        <div className="flex items-center gap-2">
          <span className="flex-1 text-[14px] font-black">AI Certificate</span>
          {p.certificate.status === 'unlocked' && (
            <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[11px] font-black">Unlocked ✓</span>
          )}
          {p.certificate.status === 'taken' && (
            <span className="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 text-[11px] font-black">Test done · not unlocked</span>
          )}
          {p.certificate.status === 'not_taken' && (
            <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-[#2e2e2e] text-[11px] font-black text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <Lock size={10} /> Test not taken
            </span>
          )}
        </div>
        {p.certificate.status === 'taken' && (
          <p className={`mt-1 text-[12.5px] font-semibold ${MUTED}`}>
            Scored {p.certificate.score_percent}% ({roleInfoForScore(p.certificate.score_percent).title}) but hasn’t unlocked the certificate yet.
          </p>
        )}
        {p.certificate.status === 'not_taken' && (
          <p className={`mt-1 text-[12.5px] font-semibold ${MUTED}`}>Hasn’t taken the AI test yet.</p>
        )}
        {p.certificate.status === 'unlocked' && (
          <>
            <p className={`mt-1 text-[12.5px] font-semibold ${MUTED}`}>
              Scored {p.certificate.score_percent}% · {roleInfoForScore(p.certificate.score_percent).title}
            </p>
            <button type="button" onClick={() => setShowCert(true)} className="mt-2.5 w-full py-2 rounded-xl bg-[#8B35E8] text-white text-[13px] font-black cursor-pointer">
              View certificate
            </button>
          </>
        )}
      </section>

      <AnimatePresence>
        {showCert && p.certificate.status === 'unlocked' && (
          <ProtectedCertificate cert={p.certificate} viewerHandle={viewerHandle} onClose={() => setShowCert(false)} />
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * Someone else's certificate: view only. No download/share buttons, no long-press save or
 * right-click, a watermark with the viewer's handle, and blurred whenever the app loses focus.
 * (A web page can't fully stop a phone screenshot; this makes copies useless and traceable.)
 */
function ProtectedCertificate({
  cert, viewerHandle, onClose,
}: {
  cert: Extract<FriendProfile['certificate'], { status: 'unlocked' }>;
  viewerHandle: string;
  onClose: () => void;
}) {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    const hide = () => setHidden(true);
    const vis = () => setHidden(document.visibilityState !== 'visible');
    window.addEventListener('blur', hide);
    document.addEventListener('visibilitychange', vis);
    const key = (e: KeyboardEvent) => {
      if (e.key === 'PrintScreen' || ((e.ctrlKey || e.metaKey) && ['s', 'p'].includes(e.key.toLowerCase()))) {
        e.preventDefault();
        setHidden(true);
      }
    };
    window.addEventListener('keydown', key);
    return () => {
      window.removeEventListener('blur', hide);
      document.removeEventListener('visibilitychange', vis);
      window.removeEventListener('keydown', key);
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[700] bg-black/85 flex flex-col items-center justify-center p-4 select-none"
      onContextMenu={(e) => e.preventDefault()}
      style={{ WebkitTouchCallout: 'none', WebkitUserSelect: 'none' } as React.CSSProperties}
      onClick={() => setHidden(false)}
    >
      <button type="button" onClick={onClose} className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/15 text-white flex items-center justify-center cursor-pointer" aria-label="Close">
        <X size={18} />
      </button>
      <div className="relative w-full max-w-md" onDragStart={(e) => e.preventDefault()}>
        <div style={{ filter: hidden ? 'blur(18px)' : undefined, transition: 'filter .2s' }}>
          <ScaledCertificate
            data={{
              name: cert.holder_name,
              photoUrl: cert.holder_photo_url,
              scorePercent: cert.score_percent,
              certCode: cert.cert_code,
              issuedAtIso: cert.issued_at,
            }}
          />
        </div>
        {/* watermark + touch shield (blocks long-press "save image") */}
        <div className="absolute inset-0 overflow-hidden rounded-xl pointer-events-auto" aria-hidden>
          <div className="absolute -inset-1/2 flex flex-wrap content-start gap-x-10 gap-y-12 rotate-[-24deg] opacity-[0.16]">
            {Array.from({ length: 60 }).map((_, i) => (
              <span key={i} className="text-[13px] font-black text-slate-900 whitespace-nowrap">
                VIEW ONLY · @{viewerHandle}
              </span>
            ))}
          </div>
        </div>
        {hidden && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="px-3 py-1.5 rounded-full bg-black/70 text-white text-[12px] font-bold">Tap to view</span>
          </div>
        )}
      </div>
      <p className="mt-3 text-white/70 text-[12px] font-semibold">View only · this certificate belongs to your friend</p>
    </motion.div>
  );
}
