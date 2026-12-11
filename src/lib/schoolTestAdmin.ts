import { supabase } from './supabase';

/**
 * Admin-only reads/writes for the team "School Test".
 * free_test_certificates is closed by RLS, so everything goes through SECURITY DEFINER RPCs
 * that check public.is_admin() on the server.
 */

export interface SchoolSummaryRow {
  schoolName: string;
  students: number;
  issued: number;
  pending: number;
  lastTestAt: string | null;
}

export interface SchoolStudentRow {
  id: string;
  name: string;
  classLevel: number;
  phone: string;
  correct: number;
  total: number;
  scorePercent: number;
  certIssued: boolean;
  certCode: string;
  createdAt: string;
}

export type AdminResult<T> = { ok: true; data: T } | { ok: false; message: string };

function toMessage(raw: unknown): string {
  const text = typeof raw === 'string' ? raw : '';
  if (text.includes('not_admin')) return 'Admin access chahiye';
  if (/failed to fetch|network|timeout|load failed/i.test(text)) return 'Internet check karo aur dobara try karo';
  return 'Kuch gadbad hui. Dobara try karo';
}

export async function getSchoolSummary(): Promise<AdminResult<SchoolSummaryRow[]>> {
  if (!supabase) return { ok: false, message: 'Service available nahi hai' };
  try {
    const { data, error } = await supabase.rpc('admin_school_test_summary');
    if (error) return { ok: false, message: toMessage(error.message) };
    const rows = (Array.isArray(data) ? data : []).map((r: any) => ({
      schoolName: String(r.school_name ?? ''),
      students: Number(r.students) || 0,
      issued: Number(r.issued) || 0,
      pending: Number(r.pending) || 0,
      lastTestAt: r.last_test_at ?? null,
    }));
    return { ok: true, data: rows };
  } catch (e) {
    return { ok: false, message: toMessage(e instanceof Error ? e.message : String(e)) };
  }
}

export async function getSchoolStudents(school: string): Promise<AdminResult<SchoolStudentRow[]>> {
  if (!supabase) return { ok: false, message: 'Service available nahi hai' };
  try {
    const { data, error } = await supabase.rpc('admin_school_test_list', { p_school: school });
    if (error) return { ok: false, message: toMessage(error.message) };
    const rows = (Array.isArray(data) ? data : []).map((r: any) => ({
      id: String(r.id),
      name: String(r.holder_name ?? ''),
      classLevel: Number(r.class_level) || 0,
      phone: String(r.whatsapp_number ?? ''),
      correct: Number(r.correct_count) || 0,
      total: Number(r.total_questions) || 0,
      scorePercent: Number(r.score_percent) || 0,
      certIssued: r.cert_issued === true,
      certCode: String(r.cert_code ?? ''),
      createdAt: String(r.created_at ?? ''),
    }));
    return { ok: true, data: rows };
  } catch (e) {
    return { ok: false, message: toMessage(e instanceof Error ? e.message : String(e)) };
  }
}

export async function setCertsIssued(ids: string[], issued: boolean): Promise<AdminResult<number>> {
  if (!supabase) return { ok: false, message: 'Service available nahi hai' };
  if (ids.length === 0) return { ok: true, data: 0 };
  try {
    const { data, error } = await supabase.rpc('admin_set_school_certs_issued', { p_ids: ids, p_issued: issued });
    if (error) return { ok: false, message: toMessage(error.message) };
    return { ok: true, data: Number(data) || 0 };
  } catch (e) {
    return { ok: false, message: toMessage(e instanceof Error ? e.message : String(e)) };
  }
}

// ---------------------------------------------------------------------- CSV
/** Prefix cells that Excel/Sheets could run as a formula (= + - @ tab CR). */
function csvCell(value: string | number | boolean): string {
  let s = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function buildSchoolCsv(school: string, rows: SchoolStudentRow[]): string {
  const header = ['School', 'Student', 'Class', 'WhatsApp', 'Correct', 'Total', 'Percent', 'Certificate issued', 'Date (IST)'];
  const lines = [header.map(csvCell).join(',')];
  for (const r of rows) {
    lines.push(
      [
        school, r.name, r.classLevel, r.phone, r.correct, r.total, r.scorePercent,
        r.certIssued ? 'Yes' : 'No', formatIst(r.createdAt),
      ].map(csvCell).join(','),
    );
  }
  return '\uFEFF' + lines.join('\r\n'); // BOM so Excel reads UTF-8 names correctly
}

export function formatIst(iso: string | null): string {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}
