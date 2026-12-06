import { supabase, isSupabaseConfigured } from './supabase';

/**
 * Google OAuth (via Supabase) puts the user's name and photo in `user.user_metadata`.
 * We copy them ONCE into `profiles.display_name` / `profiles.avatar_url` so that
 * profile, leaderboard and the certificate can all read from one place.
 *
 * Rules:
 *  - Never overwrite a value the user already has (they may have edited it).
 *  - Photo must be https (DB constraint enforces this too).
 *  - Safe to call on every app start: it exits early if nothing needs filling.
 */

export interface GoogleIdentity {
  name: string | null;
  photoUrl: string | null;
}

/** Upgrade Google's tiny default thumbnail (s96-c) to a sharp one for certificates. */
export function upscaleGooglePhoto(url: string, size = 400): string {
  try {
    if (/googleusercontent\.com/i.test(url)) {
      return url.replace(/=s\d+(-c)?$/i, `=s${size}-c`);
    }
  } catch (_) {}
  return url;
}

export function readGoogleIdentity(user: any): GoogleIdentity {
  const meta = user?.user_metadata || {};
  const name = (meta.full_name || meta.name || '').toString().trim() || null;
  const rawPhoto = (meta.avatar_url || meta.picture || '').toString().trim();
  const photoUrl = /^https:\/\//i.test(rawPhoto) ? upscaleGooglePhoto(rawPhoto) : null;
  return { name: name ? name.slice(0, 60) : null, photoUrl };
}

const SYNC_FLAG = (userId: string) => `chikoo_google_identity_synced_${userId}`;

/**
 * Fills profiles.display_name / avatar_url from the Google account when they are empty.
 * Returns the identity that is now stored (or null if not signed in / nothing to do).
 */
export async function syncGoogleIdentityToProfile(): Promise<{ display_name: string | null; avatar_url: string | null } | null> {
  if (!isSupabaseConfigured || !supabase) return null;

  try {
    const { data: { session } } = await supabase.auth.getSession();
    const user = session?.user;
    if (!user) return null;

    const google = readGoogleIdentity(user);
    if (!google.name && !google.photoUrl) return null;

    // Cheap local guard so we don't hit the DB on every launch
    if (typeof localStorage !== 'undefined' && localStorage.getItem(SYNC_FLAG(user.id)) === 'true') {
      return null;
    }

    const { data: row, error: readErr } = await supabase
      .from('profiles')
      .select('display_name, avatar_url')
      .eq('id', user.id)
      .maybeSingle();

    if (readErr) {
      // Most likely the migration has not been applied yet. Fail quietly.
      console.warn('[GoogleIdentity] Could not read profile identity columns:', readErr.message);
      return null;
    }
    if (!row) return null; // profile row not created yet; we'll retry next launch

    const patch: Record<string, string> = {};
    if (!row.display_name && google.name) patch.display_name = google.name;
    if (!row.avatar_url && google.photoUrl) patch.avatar_url = google.photoUrl;

    if (Object.keys(patch).length > 0) {
      const { error: updErr } = await supabase.from('profiles').update(patch).eq('id', user.id);
      if (updErr) {
        console.warn('[GoogleIdentity] Could not save Google identity to profile:', updErr.message);
        return null;
      }
    }

    if (typeof localStorage !== 'undefined') localStorage.setItem(SYNC_FLAG(user.id), 'true');

    return {
      display_name: patch.display_name ?? row.display_name ?? null,
      avatar_url: patch.avatar_url ?? row.avatar_url ?? null,
    };
  } catch (err) {
    console.warn('[GoogleIdentity] sync failed:', err);
    return null;
  }
}
