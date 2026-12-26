// Account deletion (Google Play "Data deletion" requirement) + AI content reports.
//
// Routes (registered from server.app.ts):
//   POST /api/account/delete              (Bearer token)  deletes the signed-in user's account and data
//   POST /api/account/request-deletion    (public form)   stores a deletion request in account_deletion_requests
//   POST /api/ai/report                   (Bearer token)  stores a report about an AI reply in ai_reports
//
// All three need the Supabase SERVICE ROLE key: without it they return 503 instead of pretending to work.

import crypto from 'node:crypto';
import type { Express, Request, Response } from 'express';

type SupabaseGetter = () => any;

export function hasServiceRoleKey(): boolean {
  return !!(process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY);
}

async function getAuthedUser(req: Request, client: any): Promise<{ id: string; email: string } | null> {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.replace(/^Bearer\s+/i, '').trim();
  if (!token) return null;
  try {
    const { data, error } = await client.auth.getUser(token);
    if (error || !data?.user?.id) return null;
    return { id: data.user.id, email: String(data.user.email || '').toLowerCase().trim() };
  } catch (_) {
    return null;
  }
}

/* ── Account deletion ───────────────────────────────────────────────────────── */

/** Table missing (old database / renamed backup): nothing to delete there. */
function isMissingTable(err: any): boolean {
  const code = String(err?.code || '');
  const msg = String(err?.message || '').toLowerCase();
  return code === '42P01' || code === 'PGRST205' || msg.includes('does not exist') || msg.includes('could not find the table');
}

/**
 * Rows that are NOT removed by ON DELETE CASCADE when the auth user is deleted
 * (checked against the live schema on 2026-12-08). Everything else (profiles, progress, certificates,
 * payments, quiz attempts, Google Play purchases, ai_reports, ...) cascades from auth.users / profiles.
 */
export function nonCascadingDeletes(userId: string, email: string) {
  const ids = email ? [userId, email] : [userId];
  return [
    { table: 'arena_submissions', column: 'user_id', values: [userId] },
    // user_id is a varchar here (no FK); older rows may hold the email
    { table: 'user_celebration_history', column: 'user_id', values: ids },
    { table: 'user_celebration_queue', column: 'user_id', values: ids },
    // backup copies: delete only this user's rows, never the tables
    { table: 'profiles_backup_nov25', column: 'id', values: [userId] },
    { table: 'profiles_backup_20261125_weekly', column: 'id', values: [userId] },
    { table: '_bak_energy_20261125', column: 'id', values: [userId] },
    ...(email ? [{ table: 'redemption_requests', column: 'user_email', values: [email] }] : []),
  ];
}

export interface DeletionStep {
  step: string;
  ok: boolean;
  error?: string;
}

/**
 * Deletes everything for one user. Order: storage + non-cascading rows first, the auth user last,
 * so a failure leaves a still-working account that can simply retry.
 */
export async function deleteUserAccount(client: any, userId: string, email: string): Promise<{ ok: boolean; steps: DeletionStep[] }> {
  const steps: DeletionStep[] = [];

  // 1. Files in Storage: avatars/<uid>/... (certificate / profile photo) and planner-photos/<uid>/... (planner goals)
  for (const name of ['avatars', 'planner-photos']) {
    const label = name === 'avatars' ? 'storage' : `storage:${name}`;
    try {
      const bucket = client.storage.from(name);
      // A journal can hold many photos, so go on until the folder is empty.
      let { data: files, error: listErr } = await bucket.list(userId, { limit: 100 });
      for (let round = 0; round < 50 && !listErr && files?.length === 100; round++) {
        const { error: pageErr } = await bucket.remove(files.map((f: any) => `${userId}/${f.name}`));
        if (pageErr) { steps.push({ step: `${label}:remove`, ok: false, error: pageErr.message }); break; }
        ({ data: files, error: listErr } = await bucket.list(userId, { limit: 100 }));
      }
      if (listErr && !String(listErr.message || '').toLowerCase().includes('not found')) {
        steps.push({ step: `${label}:list`, ok: false, error: listErr.message });
      } else if (Array.isArray(files) && files.length > 0) {
        const paths = files.map((f: any) => `${userId}/${f.name}`);
        const { error: rmErr } = await bucket.remove(paths);
        steps.push({ step: `${label}:remove`, ok: !rmErr, error: rmErr?.message });
      } else {
        steps.push({ step: label, ok: true });
      }
    } catch (err: any) {
      steps.push({ step: label, ok: false, error: err?.message || String(err) });
    }
  }

  // 2. Rows without a cascade
  for (const d of nonCascadingDeletes(userId, email)) {
    try {
      const { error } = await client.from(d.table).delete().in(d.column, d.values);
      if (error && !isMissingTable(error)) steps.push({ step: `table:${d.table}`, ok: false, error: error.message });
      else steps.push({ step: `table:${d.table}`, ok: true });
    } catch (err: any) {
      steps.push({ step: `table:${d.table}`, ok: false, error: err?.message || String(err) });
    }
  }

  if (steps.some((s) => !s.ok)) return { ok: false, steps };

  // 3. The auth user (cascades to profiles and every table that references it)
  try {
    const { error } = await client.auth.admin.deleteUser(userId);
    steps.push({ step: 'auth:deleteUser', ok: !error, error: error?.message });
  } catch (err: any) {
    steps.push({ step: 'auth:deleteUser', ok: false, error: err?.message || String(err) });
  }

  return { ok: steps.every((s) => s.ok), steps };
}

/* ── Deletion requests (no login) ───────────────────────────────────────────── */

export const DELETION_RESPONSE_DAYS = 30;
const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;

export function cleanDeletionRequest(body: any):
  | { ok: true; email: string; phone: string | null; reason: string | null }
  | { ok: false; error: string } {
  const email = typeof body?.email === 'string' ? body.email.toLowerCase().trim() : '';
  if (!EMAIL_RE.test(email) || email.length > 254) return { ok: false, error: 'Valid account email is required.' };
  let phone: string | null = null;
  if (typeof body?.phone === 'string' && body.phone.trim()) {
    const digits = body.phone.replace(/\D/g, '');
    if (digits.length < 10 || digits.length > 13) return { ok: false, error: 'Please enter a valid phone number.' };
    phone = digits;
  }
  const reason = typeof body?.reason === 'string' && body.reason.trim() ? body.reason.trim().slice(0, 500) : null;
  return { ok: true, email, phone, reason };
}

/* ── AI reports ─────────────────────────────────────────────────────────────── */

export const AI_REPORT_REASONS = [
  'harmful_or_unsafe',
  'inappropriate_for_kids',
  'mean_or_bullying',
  'wrong_information',
  'other',
] as const;
export type AiReportReason = (typeof AI_REPORT_REASONS)[number];
export const AI_REPORT_SURFACES = ['tutor_chat'] as const;
const MAX_REPORTS_PER_HOUR = 20;

export function cleanAiReport(body: any):
  | { ok: true; value: { surface: string; reason: AiReportReason; details: string | null; aiText: string; userPrompt: string | null; lessonId: string | null } }
  | { ok: false; error: string } {
  const reason = body?.reason;
  if (!AI_REPORT_REASONS.includes(reason)) return { ok: false, error: 'Please pick a reason.' };
  const surface = AI_REPORT_SURFACES.includes(body?.surface) ? body.surface : null;
  if (!surface) return { ok: false, error: 'Unknown screen.' };
  const aiText = typeof body?.aiText === 'string' ? body.aiText.trim().slice(0, 8000) : '';
  if (!aiText) return { ok: false, error: 'Nothing to report.' };
  const str = (v: unknown, max: number) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : null);
  return {
    ok: true,
    value: {
      surface,
      reason,
      details: str(body?.details, 500),
      aiText,
      userPrompt: str(body?.userPrompt, 2000),
      lessonId: str(body?.lessonId, 200),
    },
  };
}

/* ── Routes ─────────────────────────────────────────────────────────────────── */

export function registerAccountRoutes(app: Express, getSupabaseServer: SupabaseGetter, getIpHash: (req: Request) => string) {
  app.post('/api/account/delete', async (req: Request, res: Response) => {
    res.setHeader('Content-Type', 'application/json');
    const client = getSupabaseServer();
    if (!client || !hasServiceRoleKey()) {
      return res.status(503).json({ success: false, error: 'Account deletion is temporarily unavailable. Please try again later.' });
    }
    const user = await getAuthedUser(req, client);
    if (!user) return res.status(401).json({ success: false, error: 'Unauthorized: Invalid or expired session.' });

    try {
      const result = await deleteUserAccount(client, user.id, user.email);
      if (!result.ok) {
        console.error('[Account Deletion] failed steps:', result.steps.filter((s) => !s.ok).map((s) => `${s.step}: ${s.error}`).join(' | '));
        return res.status(500).json({ success: false, error: 'We could not delete your account right now. Please try again in a few minutes.' });
      }
      console.log('[Account Deletion] completed for one user');
      return res.json({ success: true, message: 'Account and associated personal data deleted successfully.' });
    } catch (err: any) {
      console.error('[Account Deletion Error]:', err?.message || err);
      return res.status(500).json({ success: false, error: 'Failed to process account deletion.' });
    }
  });

  app.post('/api/account/request-deletion', async (req: Request, res: Response) => {
    res.setHeader('Content-Type', 'application/json');
    const parsed = cleanDeletionRequest(req.body);
    if ('error' in parsed) return res.status(400).json({ success: false, error: parsed.error });

    const client = getSupabaseServer();
    if (!client || !hasServiceRoleKey()) {
      return res.status(503).json({ success: false, error: 'Requests are temporarily unavailable. Please try again later.' });
    }

    try {
      let ipHash = 'unknown';
      try {
        ipHash = getIpHash(req);
      } catch (_) {}

      // Same email within 24 h: return the existing ticket instead of a new row
      const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const { data: existing } = await client
        .from('account_deletion_requests')
        .select('ticket_id')
        .eq('email', parsed.email)
        .gte('created_at', since)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      let ticketId: string = existing?.ticket_id || '';
      if (!ticketId) {
        const { count } = await client
          .from('account_deletion_requests')
          .select('id', { count: 'exact', head: true })
          .eq('ip_hash', ipHash)
          .gte('created_at', since);
        if ((count ?? 0) >= 10) {
          return res.status(429).json({ success: false, error: 'Too many requests. Please try again tomorrow.' });
        }
        ticketId = `DEL-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
        const { error } = await client.from('account_deletion_requests').insert({
          ticket_id: ticketId,
          email: parsed.email,
          phone: parsed.phone,
          reason: parsed.reason,
          ip_hash: ipHash,
        });
        if (error) throw error;
      }

      return res.json({
        success: true,
        ticketId,
        message: `Request received (reference ${ticketId}). We will process it within ${DELETION_RESPONSE_DAYS} days.`,
      });
    } catch (err: any) {
      console.error('[Account Deletion Request] failed:', err?.message || err);
      return res.status(500).json({ success: false, error: 'Could not save your request. Please try again.' });
    }
  });

  app.post('/api/ai/report', async (req: Request, res: Response) => {
    res.setHeader('Content-Type', 'application/json');
    const client = getSupabaseServer();
    if (!client || !hasServiceRoleKey()) {
      return res.status(503).json({ success: false, error: 'Reporting is temporarily unavailable.' });
    }
    const user = await getAuthedUser(req, client);
    if (!user) return res.status(401).json({ success: false, error: 'Please sign in to report.' });

    const parsed = cleanAiReport(req.body);
    if ('error' in parsed) return res.status(400).json({ success: false, error: parsed.error });

    try {
      const hourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
      const { count } = await client
        .from('ai_reports')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .gte('created_at', hourAgo);
      if ((count ?? 0) >= MAX_REPORTS_PER_HOUR) {
        return res.status(429).json({ success: false, error: 'Too many reports. Please try again later.' });
      }

      const v = parsed.value;
      const { error } = await client.from('ai_reports').insert({
        user_id: user.id,
        surface: v.surface,
        reason: v.reason,
        details: v.details,
        ai_text: v.aiText,
        user_prompt: v.userPrompt,
        lesson_id: v.lessonId,
      });
      if (error) throw error;
      return res.json({ success: true });
    } catch (err: any) {
      console.error('[AI Report] failed:', err?.message || err);
      return res.status(500).json({ success: false, error: 'Could not send the report. Please try again.' });
    }
  });
}
