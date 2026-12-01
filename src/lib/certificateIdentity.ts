import { supabase, isSupabaseConfigured, getProfile, updateProfile } from './supabase';
import { readGoogleIdentity } from './googleIdentity';

/**
 * Identity used on the AI Skills Certificate AND as the player's name everywhere
 * (profile.username is what leaderboard / profile already read).
 */
export interface CertificateIdentity {
  name: string;
  photoUrl: string | null;
}

export const NAME_MIN = 2;
export const NAME_MAX = 40;

/** Trim, collapse spaces, strip control chars / angle brackets. */
export function cleanPlayerName(raw: string): string {
  return (raw || '')
    .replace(/[\u0000-\u001F\u007F<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, NAME_MAX);
}

export function validatePlayerName(raw: string): string | null {
  const n = cleanPlayerName(raw);
  if (n.length < NAME_MIN) return `Name must be at least ${NAME_MIN} characters`;
  if (!/[\p{L}\p{N}]/u.test(n)) return 'Name needs at least one letter or number';
  return null;
}

/**
 * Best suggestion to pre-fill the "Is this you?" screen.
 * Priority: what is already saved on the profile (maybe user-edited) -> Google account -> email prefix.
 */
export async function getIdentitySuggestion(email: string, fallbackName?: string): Promise<CertificateIdentity> {
  const cleanEmail = (email || '').toLowerCase().trim();
  let name = '';
  let photoUrl: string | null = null;

  // 1. Google account (Supabase auth user_metadata)
  if (isSupabaseConfigured && supabase) {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const g = readGoogleIdentity(session?.user);
      if (g.name) name = g.name;
      if (g.photoUrl) photoUrl = g.photoUrl;
    } catch (_) {}
  }

  // 2. Saved profile (overrides Google if the user already edited it earlier)
  try {
    const profile = await getProfile(cleanEmail);
    if (profile?.avatar_url) photoUrl = profile.avatar_url;
    if (profile?.display_name) name = profile.display_name;
    else if (!name && profile?.username) name = profile.username;
  } catch (_) {}

  if (!name) name = fallbackName || cleanEmail.split('@')[0] || 'AI Explorer';
  return { name: cleanPlayerName(name), photoUrl };
}

/** Center-crop to a square and downscale so uploads are small and certificate-sharp. */
async function resizeToSquareJpeg(file: File, size = 512): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const side = Math.min(bitmap.width, bitmap.height);
  const sx = (bitmap.width - side) / 2;
  const sy = (bitmap.height - side) / 2;

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas not supported');
  ctx.drawImage(bitmap, sx, sy, side, side, 0, 0, size, size);
  bitmap.close?.();

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Could not process image'))),
      'image/jpeg',
      0.88
    );
  });
}

/** One fixed file per user, so replacing a photo overwrites it and no old files pile up. */
const AVATAR_FILE_NAME = 'avatar.jpg';

/** Uploads a custom photo to `avatars/<uid>/avatar.jpg` (overwrites) and returns its public https URL. */
export async function uploadCertificatePhoto(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('Please choose an image file');
  if (file.size > 10 * 1024 * 1024) throw new Error('Image is too large (max 10 MB)');
  if (!isSupabaseConfigured || !supabase) throw new Error('Uploads are not available right now');

  const { data: { session } } = await supabase.auth.getSession();
  const uid = session?.user?.id;
  if (!uid) throw new Error('Please sign in again to upload a photo');

  const blob = await resizeToSquareJpeg(file);
  const path = `${uid}/${AVATAR_FILE_NAME}`;

  const { error } = await supabase.storage
    .from('avatars')
    .upload(path, blob, { contentType: 'image/jpeg', upsert: true, cacheControl: '3600' });
  if (error) throw new Error(error.message || 'Upload failed');

  const { data } = supabase.storage.from('avatars').getPublicUrl(path);
  if (!data?.publicUrl) throw new Error('Could not get photo link');
  // Same path every time, so add a version to the URL to bypass browser/CDN caches.
  return `${data.publicUrl}?v=${Date.now()}`;
}

/** Deletes the user's uploaded photo file (no-op if they never uploaded one). */
export async function removeProfilePhoto(): Promise<void> {
  if (!isSupabaseConfigured || !supabase) throw new Error('Photos are not available right now');

  const { data: { session } } = await supabase.auth.getSession();
  const uid = session?.user?.id;
  if (!uid) throw new Error('Please sign in again to remove your photo');

  const { error } = await supabase.storage.from('avatars').remove([`${uid}/${AVATAR_FILE_NAME}`]);
  if (error) throw new Error(error.message || 'Could not remove photo');
}

/**
 * Saves the confirmed identity:
 *  - profiles.username      -> player name on leaderboard / profile / everywhere
 *  - profiles.display_name  -> certificate name
 *  - profiles.avatar_url    -> certificate photo
 *  - local nickname cache   -> so the app header updates instantly
 */
export async function saveCertificateIdentity(email: string, identity: CertificateIdentity): Promise<void> {
  const cleanEmail = email.toLowerCase().trim();
  const name = cleanPlayerName(identity.name);
  const err = validatePlayerName(name);
  if (err) throw new Error(err);

  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(`CHIKOO_USER_NICKNAME_${cleanEmail}`, name);
    localStorage.setItem(`chikoo_cert_identity_${cleanEmail}`, JSON.stringify({ name, photoUrl: identity.photoUrl }));
  }

  await updateProfile(cleanEmail, {
    username: name,
    display_name: name,
    avatar_url: identity.photoUrl || null,
  });
}
