// What this phone keeps for the safety features, and how it is removed when the person signs out.
import type { SupportContact } from './types';

const CONTACTS = 'volunteer-contacts';

export function savedContacts(): SupportContact[] | null {
  try { return JSON.parse(localStorage.getItem(CONTACTS) || 'null'); } catch { return null; }
}
export function saveContacts(list: SupportContact[]) {
  try { localStorage.setItem(CONTACTS, JSON.stringify(list)); } catch { /* private mode */ }
}

export async function pushSubscription(): Promise<PushSubscription | null> {
  try { return (await (await navigator.serviceWorker?.getRegistration('/volunteers'))?.pushManager?.getSubscription()) ?? null; } catch { return null; }
}

/** Before signing out: no position, no emergency alerts and no phone numbers of other people stay behind. */
export async function leaveDevice(tellServer: (endpoint: string | null) => Promise<unknown>) {
  try { [CONTACTS, 'volunteer-alarm', 'volunteer-location-granted'].forEach((k) => localStorage.removeItem(k)); } catch { /* private mode */ }
  const work = (async () => {
    const sub = await pushSubscription();
    await Promise.allSettled([tellServer(sub?.endpoint ?? null), sub?.unsubscribe()]);
  })().catch(() => {});
  // Without internet the person must still be able to sign out.
  await Promise.race([work, new Promise((r) => setTimeout(r, 3000))]);
}
