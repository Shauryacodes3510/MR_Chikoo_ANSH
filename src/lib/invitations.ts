// Client API for the pyramid hierarchy invites (Part 2).
// createInvitation / revokeInvitation go through our server (it sends the email);
// everything else calls the Supabase RPCs directly as the signed-in user.
// Errors thrown here have a friendly English `message` and the RPC error `code`.

import { supabase, isSupabaseConfigured } from './supabase';
import { extractInviteErrorCode, friendlyInviteError } from '../features/invite/inviteText';

export type HierarchyRole = 'org_admin' | 'school_admin' | 'teacher' | 'student';

export interface CreateInvitationInput {
  role: HierarchyRole;
  organizationId?: string;
  schoolId?: string;
  classId?: string;
  email?: string;
  maxUses?: number;
  expiresInDays?: number;
  note?: string;
}

export interface CreatedInvitation {
  invitationId: string;
  link: string;
  expiresAt: string;
  emailSent: boolean;
}

export type InvitationInvalidReason = 'not_found' | 'revoked' | 'already_used' | 'expired';

export interface InvitationPreview {
  valid: boolean;
  reason: InvitationInvalidReason | null;
  role?: HierarchyRole;
  invite_type?: 'email' | 'link';
  email_hint?: string | null;
  organization_name?: string | null;
  school_name?: string | null;
  class_name?: string | null;
  grade?: string | number | null;
  expires_at?: string;
}

export interface HierarchyMembership {
  id: string;
  role: HierarchyRole;
  organization_id: string | null;
  organization_name: string | null;
  school_id: string | null;
  school_name: string | null;
  class_id: string | null;
  class_name: string | null;
  grade: string | number | null;
  section: string | null;
  /** Only for student memberships: names of the class teachers. */
  class_teachers: string[] | null;
  since: string;
}

export interface MyHierarchy {
  user_id: string;
  /** profiles.role: highest role ('super_admin' for Mr Chikoo team, 'student' when no staff role). */
  role: HierarchyRole | 'super_admin' | null;
  is_admin: boolean;
  student_code: string | null;
  memberships: HierarchyMembership[];
}

export class InvitationError extends Error {
  code: string;
  constructor(code: string, message?: string) {
    super(message || friendlyInviteError(code));
    this.name = 'InvitationError';
    this.code = code;
  }
}

function toInvitationError(err: unknown): InvitationError {
  if (err instanceof InvitationError) return err;
  return new InvitationError(extractInviteErrorCode(err));
}

function requireSupabase() {
  if (!isSupabaseConfigured || !supabase) throw new InvitationError('server_not_configured');
  return supabase;
}

async function getAccessToken(): Promise<string> {
  const client = requireSupabase();
  const { data } = await client.auth.getSession();
  const token = data?.session?.access_token;
  if (!token) throw new InvitationError('not_authenticated');
  return token;
}

async function postToServer(path: string, body: unknown): Promise<any> {
  const token = await getAccessToken();
  let res: Response;
  try {
    res = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(body ?? {}),
    });
  } catch (_) {
    throw new InvitationError('network_error');
  }
  let json: any = null;
  try {
    json = await res.json();
  } catch (_) {}
  if (!res.ok || !json || json.success === false) {
    const code = typeof json?.code === 'string' ? json.code : res.status === 401 ? 'not_authenticated' : 'unknown_error';
    throw new InvitationError(code, typeof json?.error === 'string' ? json.error : undefined);
  }
  return json;
}

async function callRpc<T>(fn: string, args?: Record<string, unknown>): Promise<T> {
  const client = requireSupabase();
  let result: { data: any; error: any };
  try {
    result = await client.rpc(fn, args);
  } catch (err) {
    throw toInvitationError(err);
  }
  if (result.error) throw toInvitationError(result.error);
  return result.data as T;
}

function normalizeHierarchy(data: any): MyHierarchy {
  const h = data && typeof data === 'object' ? data : {};
  return {
    user_id: h.user_id ?? '',
    role: h.role ?? null,
    is_admin: h.is_admin === true,
    student_code: h.student_code ?? null,
    memberships: Array.isArray(h.memberships) ? h.memberships : [],
  };
}

export async function createInvitation(input: CreateInvitationInput): Promise<CreatedInvitation> {
  const json = await postToServer('/api/invitations', input);
  return {
    invitationId: json.invitationId,
    link: json.link,
    expiresAt: json.expiresAt,
    emailSent: json.emailSent === true,
  };
}

export async function revokeInvitation(invitationId: string): Promise<void> {
  await postToServer(`/api/invitations/${encodeURIComponent(invitationId)}/revoke`, {});
}

export async function getInvitationPreview(token: string): Promise<InvitationPreview> {
  const data = await callRpc<any>('get_invitation_preview', { p_token: token });
  if (!data || typeof data !== 'object') return { valid: false, reason: 'not_found' };
  return { ...data, valid: data.valid === true, reason: data.reason ?? null } as InvitationPreview;
}

/** Student invites need `parentConsent: true` (the database refuses with `parent_consent_required`). */
export async function acceptInvitation(token: string, parentConsent = false): Promise<MyHierarchy> {
  return normalizeHierarchy(
    await callRpc<any>('accept_invitation', { p_token: token, p_parent_consent: parentConsent }),
  );
}

/**
 * Joins the class with this code. A wrong code comes back as `{error}` (not a raised error) so the
 * database can count wrong attempts: 10 in 15 minutes -> `too_many_attempts`.
 */
export async function joinClassByCode(code: string, parentConsent = false): Promise<MyHierarchy> {
  const clean = String(code || '').trim().toUpperCase();
  if (!clean) throw new InvitationError('invalid_class_code');
  const data = await callRpc<any>('join_class_by_code', { p_code: clean, p_parent_consent: parentConsent });
  if (data && typeof data === 'object' && typeof data.error === 'string') {
    throw new InvitationError(data.error);
  }
  return normalizeHierarchy(data);
}

export async function getMyHierarchy(): Promise<MyHierarchy> {
  return normalizeHierarchy(await callRpc<any>('get_my_hierarchy'));
}
