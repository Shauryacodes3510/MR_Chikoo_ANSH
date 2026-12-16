import { useCallback, useEffect, useState } from 'react';
import { listMyNotifications, subscribeToNotifications, type FriendNotification } from '../lib/friends';

/** The student's friend notifications, live (Supabase realtime) plus a refresh on focus. */
export function useFriendNotifications(userId?: string | null) {
  const [items, setItems] = useState<FriendNotification[]>([]);
  const [available, setAvailable] = useState(true);

  const refresh = useCallback(() => {
    if (!userId) return;
    listMyNotifications()
      .then((list) => {
        setItems(list);
        setAvailable(true);
      })
      .catch(() => setAvailable(false));
  }, [userId]);

  useEffect(() => {
    if (!userId) return;
    refresh();
    const unsubscribe = subscribeToNotifications(userId, refresh);
    window.addEventListener('focus', refresh);
    window.addEventListener('chikoo:friends_changed', refresh);
    return () => {
      unsubscribe();
      window.removeEventListener('focus', refresh);
      window.removeEventListener('chikoo:friends_changed', refresh);
    };
  }, [userId, refresh]);

  const unread = items.filter((n) => !n.read_at).length;
  return { items, unread, refresh, available, setItems };
}

/** Tell every open friends view (and the nav badge) to reload. */
export function notifyFriendsChanged() {
  window.dispatchEvent(new CustomEvent('chikoo:friends_changed'));
}
