/**
 * Main app admins (Mr Chikoo team). These accounts can open any lesson of any world:
 * every world, unit, lesson and revision/chest node is unlocked for them.
 * Profiles with `is_admin = true` in the database get the same bypass.
 */
export const APP_ADMIN_EMAILS: ReadonlyArray<string> = [
  'anshvasvani764@gmail.com',
  'anshvasvani764@gmail.com',
  'shauryatalks25@gmail.com',
];

export function isAppAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const e = email.trim().toLowerCase();
  return APP_ADMIN_EMAILS.includes(e);
}
