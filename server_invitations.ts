// Hierarchy invitations: create (+ email) and revoke.
//
// Routes (registered from server.app.ts):
//   POST /api/invitations              (Bearer token)  body {role, organizationId?, schoolId?, classId?, email?,
//                                                       maxUses?, expiresInDays?, note?}
//                                      -> {invitationId, link, expiresAt, emailSent}
//   POST /api/invitations/:id/revoke   (Bearer token)  -> {success: true}
//
// The RPCs check permissions with auth.uid(), so they are called with a Supabase client that carries
// the CALLER's JWT (anon key + Authorization header), never the service role.
//
// Env: SUPABASE_URL / VITE_SUPABASE_URL, SUPABASE_ANON_KEY / VITE_SUPABASE_ANON_KEY,
//      APP_BASE_URL (default https://learn.mrchikoo.com), RESEND_API_KEY (optional; without it no email is sent),
//      INVITE_FROM_EMAIL (default "Mr Chikoo <invites@mrchikoo.com>").

import type { Express, Request, Response } from 'express';
import { createClient } from '@supabase/supabase-js';
import { createAiRateLimiter } from './src/lib/aiRateLimit';
import {
  buildInviteLink,
  extractInviteErrorCode,
  friendlyInviteError,
  httpStatusForInviteError,
  invitePlaceName,
  roleLabel,
  roleWithArticle,
} from './src/features/invite/inviteText';

export const INVITE_RATE_LIMIT = { max: 30, windowSeconds: 10 * 60 };
const DEFAULT_FROM_EMAIL = 'Mr Chikoo <invites@mrchikoo.com>';
const ROLES = new Set(['org_admin', 'school_admin', 'teacher', 'student']);
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function bearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.replace(/^Bearer\s+/i, '').trim();
  return token || null;
}

/** Supabase client acting as the user who sent the request. Null when Supabase is not configured. */
export function createUserSupabaseClient(jwt: string): any | null {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const anonKey = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !anonKey || url.includes('your-project')) return null;
  return createClient(url, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
    global: { headers: { Authorization: `Bearer ${jwt}` } },
  });
}

export interface CreateInvitationBody {
  role: string;
  organizationId: string | null;
  schoolId: string | null;
  classId: string | null;
  email: string | null;
  maxUses: number | null;
  expiresInDays: number | null;
  note: string | null;
}

/** Validates/normalises the request body. Returns an error string for 400s. */
export function parseCreateInvitationBody(body: any): CreateInvitationBody | { error: string } {
  const b = body && typeof body === 'object' ? body : {};
  const role = typeof b.role === 'string' ? b.role.trim() : '';
  if (!ROLES.has(role)) return { error: 'invalid_role' };

  const id = (v: unknown): string | null | false => {
    if (v === undefined || v === null || v === '') return null;
    return typeof v === 'string' && UUID_RE.test(v.trim()) ? v.trim() : false;
  };
  const organizationId = id(b.organizationId);
  const schoolId = id(b.schoolId);
  const classId = id(b.classId);
  if (organizationId === false || schoolId === false || classId === false) return { error: 'invalid_request' };

  let email: string | null = null;
  if (b.email !== undefined && b.email !== null && String(b.email).trim() !== '') {
    if (typeof b.email !== 'string') return { error: 'invalid_email' };
    email = b.email.trim().toLowerCase();
    if (email.length > 254 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: 'invalid_email' };
  }

  const int = (v: unknown, min: number, max: number): number | null | false => {
    if (v === undefined || v === null || v === '') return null;
    const n = Number(v);
    if (!Number.isFinite(n) || !Number.isInteger(n) || n < min || n > max) return false;
    return n;
  };
  const maxUses = int(b.maxUses, 1, 5000);
  const expiresInDays = int(b.expiresInDays, 1, 90);
  if (maxUses === false || expiresInDays === false) return { error: 'invalid_request' };

  let note: string | null = null;
  if (typeof b.note === 'string' && b.note.trim()) note = b.note.trim().slice(0, 500);

  return { role, organizationId, schoolId, classId, email, maxUses, expiresInDays, note };
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));
}

export interface InviteEmailInput {
  inviterName: string;
  role: string;
  placeName: string;
  link: string;
  expiresAt: string;
}

export function buildInviteEmail(input: InviteEmailInput): { subject: string; html: string; text: string } {
  const role = roleLabel(input.role);
  const place = input.placeName || 'Mr Chikoo';
  const subject = `${input.inviterName} invited you to join ${place} on Mr Chikoo`;
  let expires = '';
  try {
    expires = new Date(input.expiresAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  } catch (_) {}

  const text = [
    `${input.inviterName} invited you to join ${place} as ${roleWithArticle(input.role)} on Mr Chikoo.`,
    '',
    `Accept the invite: ${input.link}`,
    '',
    'Sign in with this email address (Google sign-in works) to accept.',
    expires ? `This invite expires on ${expires}.` : '',
    '',
    'If you were not expecting this, you can ignore this email.',
  ].filter((l, i, a) => l !== '' || a[i - 1] !== '').join('\n');

  const e = escapeHtml;
  const html = `<!DOCTYPE html>
<html><body style="margin:0;padding:0;background:#FFFDF5;font-family:Nunito,Arial,Helvetica,sans-serif;color:#172033;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FFFDF5;padding:24px 12px;">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border:1px solid #F1E7C9;border-radius:20px;overflow:hidden;">
<tr><td style="background:#FBBF24;padding:18px 24px;font-size:20px;font-weight:900;color:#172033;">Mr Chikoo</td></tr>
<tr><td style="padding:24px;">
<p style="margin:0 0 8px;font-size:14px;color:#64748B;">You're invited</p>
<h1 style="margin:0 0 12px;font-size:22px;line-height:1.3;font-weight:900;">${e(input.inviterName)} invited you to join ${e(place)}</h1>
<p style="margin:0 0 20px;font-size:15px;line-height:1.5;">Your role: <strong>${e(role)}</strong></p>
<a href="${e(input.link)}" style="display:inline-block;background:#172033;color:#ffffff;text-decoration:none;font-weight:800;font-size:15px;padding:14px 28px;border-radius:16px;">Accept invite</a>
<p style="margin:20px 0 0;font-size:13px;line-height:1.5;color:#64748B;">Sign in with this email address (Google sign-in works) to accept.${expires ? ` This invite expires on ${e(expires)}.` : ''}</p>
<p style="margin:12px 0 0;font-size:12px;line-height:1.5;color:#94A3B8;word-break:break-all;">Or open this link: <a href="${e(input.link)}" style="color:#B45309;">${e(input.link)}</a></p>
</td></tr>
<tr><td style="padding:14px 24px;border-top:1px solid #F1E7C9;font-size:12px;color:#94A3B8;">If you were not expecting this, you can ignore this email.</td></tr>
</table>
</td></tr></table>
</body></html>`;
  return { subject, html, text };
}

/** Sends through the Resend HTTP API. Returns false (never throws) when not configured or on failure. */
export async function sendInviteEmail(to: string, mail: { subject: string; html: string; text: string }): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return false;
  const from = process.env.INVITE_FROM_EMAIL || DEFAULT_FROM_EMAIL;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10_000);
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to: [to], subject: mail.subject, html: mail.html, text: mail.text }),
      signal: controller.signal,
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      console.error(`[Invitations] Resend returned ${res.status}: ${detail.slice(0, 300)}`);
      return false;
    }
    return true;
  } catch (err: any) {
    console.error('[Invitations] Email send failed:', err?.message || err);
    return false;
  } finally {
    clearTimeout(timer);
  }
}

function sendRpcError(res: Response, err: any) {
  const code = extractInviteErrorCode(err);
  const status = httpStatusForInviteError(code, err?.code);
  if (status >= 500) console.error('[Invitations] RPC error:', err?.code, err?.message);
  return res.status(status).json({ success: false, code, error: friendlyInviteError(code) });
}

export function registerInvitationRoutes(app: Express) {
  const limiter = createAiRateLimiter({ getRedis: () => null, windowSeconds: INVITE_RATE_LIMIT.windowSeconds });

  /** Verifies the bearer token. Sends 401/503 and returns null when the request cannot go on. */
  async function authenticate(req: Request, res: Response): Promise<{ client: any; user: any } | null> {
    const jwt = bearerToken(req);
    if (!jwt) {
      res.status(401).json({ success: false, code: 'not_authenticated', error: friendlyInviteError('not_authenticated') });
      return null;
    }
    const client = createUserSupabaseClient(jwt);
    if (!client) {
      res.status(503).json({ success: false, code: 'server_not_configured', error: friendlyInviteError('server_not_configured') });
      return null;
    }
    try {
      const { data, error } = await client.auth.getUser(jwt);
      if (error || !data?.user?.id) throw error || new Error('no user');
      return { client, user: data.user };
    } catch (_) {
      res.status(401).json({ success: false, code: 'not_authenticated', error: 'Your session has expired. Please sign in again.' });
      return null;
    }
  }

  app.post('/api/invitations', async (req: Request, res: Response) => {
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Cache-Control', 'no-store');

    const parsed = parseCreateInvitationBody(req.body);
    if ('error' in parsed) {
      return res.status(400).json({ success: false, code: parsed.error, error: friendlyInviteError(parsed.error) });
    }

    const auth = await authenticate(req, res);
    if (!auth) return;
    const { client, user } = auth;

    const { allowed } = await limiter.check(`invite:user:${user.id}`, INVITE_RATE_LIMIT.max);
    if (!allowed) {
      return res.status(429).json({ success: false, code: 'rate_limited', error: friendlyInviteError('rate_limited') });
    }

    try {
      const { data, error } = await client.rpc('create_invitation', {
        p_role: parsed.role,
        p_organization_id: parsed.organizationId,
        p_school_id: parsed.schoolId,
        p_class_id: parsed.classId,
        p_email: parsed.email,
        p_max_uses: parsed.maxUses,
        p_expires_in_days: parsed.expiresInDays,
        p_note: parsed.note,
      });
      if (error) return sendRpcError(res, error);
      const row = Array.isArray(data) ? data[0] : data;
      if (!row?.token || !row?.invitation_id) {
        console.error('[Invitations] create_invitation returned no row');
        return res.status(500).json({ success: false, code: 'unknown_error', error: friendlyInviteError('unknown_error') });
      }

      const link = buildInviteLink(process.env.APP_BASE_URL, row.token);
      const expiresAt = new Date(row.expires_at).toISOString();

      let emailSent = false;
      if (parsed.email && process.env.RESEND_API_KEY) {
        try {
          const { data: preview } = await client.rpc('get_invitation_preview', { p_token: row.token });
          let inviterName = '';
          const { data: profile } = await client
            .from('profiles')
            .select('display_name, username')
            .eq('id', user.id)
            .maybeSingle();
          const meta = user.user_metadata || {};
          inviterName = String(profile?.display_name || meta.full_name || meta.name || profile?.username || '').trim()
            || String(user.email || '').trim() || 'Your school';
          const mail = buildInviteEmail({
            inviterName: inviterName.slice(0, 80),
            role: parsed.role,
            placeName: invitePlaceName(preview),
            link,
            expiresAt,
          });
          emailSent = await sendInviteEmail(parsed.email, mail);
        } catch (err: any) {
          console.error('[Invitations] Could not prepare invite email:', err?.message || err);
          emailSent = false;
        }
      }

      return res.json({ success: true, invitationId: row.invitation_id, link, expiresAt, emailSent });
    } catch (err: any) {
      return sendRpcError(res, err);
    }
  });

  app.post('/api/invitations/:id/revoke', async (req: Request, res: Response) => {
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Cache-Control', 'no-store');
    const id = String(req.params.id || '').trim();
    if (!UUID_RE.test(id)) {
      return res.status(400).json({ success: false, code: 'invitation_not_found', error: friendlyInviteError('invitation_not_found') });
    }
    const auth = await authenticate(req, res);
    if (!auth) return;
    try {
      const { error } = await auth.client.rpc('revoke_invitation', { p_invitation_id: id });
      if (error) return sendRpcError(res, error);
      return res.json({ success: true });
    } catch (err: any) {
      return sendRpcError(res, err);
    }
  });
}
