// Pure helpers for invitations, shared by the browser (src/lib/invitations.ts, the /invite page)
// and the server (server_invitations.ts). No imports: safe to bundle on both sides.

export type InviteRole = 'org_admin' | 'school_admin' | 'teacher' | 'student';

export const DEFAULT_APP_BASE_URL = 'https://learn.mrchikoo.com';

/** Where the invited person lands: `<base>/invite/<token>`. Trailing slashes on the base are dropped. */
export function buildInviteLink(baseUrl: string | undefined | null, token: string): string {
  const base = (baseUrl || '').trim().replace(/\/+$/, '') || DEFAULT_APP_BASE_URL;
  return `${base}/invite/${encodeURIComponent(token)}`;
}

export const ROLE_LABELS: Record<InviteRole, string> = {
  org_admin: 'Organization Admin',
  school_admin: 'Principal',
  teacher: 'Teacher',
  student: 'Student',
};

export function roleLabel(role: string | null | undefined): string {
  return (role && (ROLE_LABELS as Record<string, string>)[role]) || 'Member';
}

/** "a Teacher" / "an Organization Admin" */
export function roleWithArticle(role: string | null | undefined): string {
  const label = roleLabel(role);
  return `${/^[aeiou]/i.test(label) ? 'an' : 'a'} ${label}`;
}

/** Friendly English text per database error code (RPC `raise exception '<code>'`). */
export const INVITE_ERROR_MESSAGES: Record<string, string> = {
  not_authenticated: 'Please sign in first.',
  profile_missing: 'Your account is still being set up. Please finish signing up, then open the invite again.',
  invalid_role: 'That role is not valid.',
  class_not_found: 'That class could not be found.',
  school_not_found: 'That school could not be found.',
  invalid_scope_for_role: 'Pick the right organization, school or class for this role.',
  not_allowed: 'You do not have permission to do that.',
  email_required_for_admin_invites: 'Principal and organization admin invites need an email address.',
  invalid_email: 'That email address does not look right.',
  invitation_not_found: 'This invite link is not valid.',
  invitation_revoked: 'This invite was cancelled. Ask for a new one.',
  invitation_already_used: 'This invite has already been used.',
  invitation_expired: 'This invite has expired. Ask for a new one.',
  email_mismatch: 'This invite was sent to a different email address. Sign in with that account.',
  scope_inactive: 'This school or class is no longer active.',
  invalid_class_code: 'That class code is not right. Check it with your teacher.',
  parent_consent_required: 'Please tick the box to confirm your parent or guardian agrees.',
  too_many_attempts: 'Too many wrong codes. Please wait 15 minutes and try again.',
  rate_limited: 'Too many invites in a short time. Please wait a few minutes and try again.',
  invalid_request: 'Some details are missing or not valid.',
  server_not_configured: 'Invites are not available right now. Please try again later.',
  network_error: 'Could not reach the server. Check your internet and try again.',
  unknown_error: 'Something went wrong. Please try again.',
};

export function friendlyInviteError(code: string | null | undefined): string {
  return (code && INVITE_ERROR_MESSAGES[code]) || INVITE_ERROR_MESSAGES.unknown_error;
}

/**
 * Pulls the error code out of a Supabase/PostgREST error. The hierarchy RPCs raise
 * `raise exception 'snake_case_code'`, which arrives as `error.message`.
 */
export function extractInviteErrorCode(err: unknown): string {
  const e = (err || {}) as { message?: unknown; code?: unknown };
  const msg = typeof e.message === 'string' ? e.message.trim() : '';
  if (/^[a-z][a-z0-9_]{2,60}$/.test(msg)) return msg;
  // A code embedded in a longer message, e.g. 'ERROR: email_mismatch'
  for (const code of Object.keys(INVITE_ERROR_MESSAGES)) {
    if (msg.includes(code)) return code;
  }
  if (typeof e.code === 'string' && /^[a-z][a-z0-9_]{2,60}$/.test(e.code)) return e.code;
  if (/failed to fetch|network/i.test(msg)) return 'network_error';
  return 'unknown_error';
}

/** HTTP status the server returns for an RPC error code. */
export function httpStatusForInviteError(code: string, pgCode?: string | null): number {
  if (code === 'not_authenticated') return 401;
  if (code === 'not_allowed' || code === 'email_mismatch' || pgCode === '42501') return 403;
  if (code === 'unknown_error') return 500;
  return 400;
}

export interface InvitePlace {
  organization_name?: string | null;
  school_name?: string | null;
  class_name?: string | null;
  grade?: string | number | null;
}

/** The most specific place an invite points at, e.g. "Grade 6 - A, Sunrise School". */
export function invitePlaceName(p: InvitePlace | null | undefined): string {
  if (!p) return '';
  const where = p.school_name || p.organization_name || '';
  if (p.class_name) return where ? `${p.class_name}, ${where}` : String(p.class_name);
  return where;
}
