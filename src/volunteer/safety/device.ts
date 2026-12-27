// What this phone keeps for the safety features, and how it is removed when the person signs out.
import type { SupportContact } from './types';

const CONTACTS = 'volunteer-contacts';

export function savedContacts(): SupportContact[] | null {
  try { return JSON.parse(localStorage.getItem(CONTACTS) || 'null'); } catch { return null; }
}
export function saveContacts(list: SupportContact[]) {
  try { localStorage.setItem(CONTACTS, JSON.stringify(list)); } catch { /* private mode */ }
}

/** Before signing out: the shift ends, and no phone numbers of other people stay behind. */
export async function leaveDevice(tellServer: () => Promise<unknown>) {
  try { [CONTACTS, 'volunteer-location-granted'].forEach((k) => localStorage.removeItem(k)); } catch { /* private mode */ }
  const work = tellServer().catch(() => {});
  // Without internet the person must still be able to sign out.
  await Promise.race([work, new Promise((r) => setTimeout(r, 3000))]);
}
