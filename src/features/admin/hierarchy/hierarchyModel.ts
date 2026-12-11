// Pure helpers for the hierarchy explorer (no Supabase import, so they are unit-testable).

export type HierarchyLevel = 'all' | 'org' | 'school' | 'class';

/** Where the explorer starts (and the highest point its breadcrumb can go back to). */
export type ExplorerRoot =
  | { level: 'all' }
  | { level: 'org'; id: string }
  | { level: 'school'; id: string }
  | { level: 'class'; id: string };

export type ExplorerNode = ExplorerRoot;

export type ViewerRole = 'super_admin' | 'org_admin' | 'school_admin' | 'teacher';

export type MemberRole = 'org_admin' | 'school_admin' | 'teacher' | 'student';

/** Minimal membership row used for counting. */
export interface MembershipCountRow {
  user_id: string;
  role: MemberRole;
  organization_id: string | null;
  school_id: string | null;
  class_id: string | null;
}

export interface MemberCounts {
  orgAdmins: number;
  schoolAdmins: number;
  teachers: number;
  students: number;
}

export const emptyCounts = (): MemberCounts => ({ orgAdmins: 0, schoolAdmins: 0, teachers: 0, students: 0 });

/**
 * Groups active membership rows by organization / school / class id and counts distinct people per role.
 * A teacher with a school row and two class rows counts once per group.
 */
export function aggregateMemberCounts(
  rows: MembershipCountRow[],
  key: 'organization_id' | 'school_id' | 'class_id',
): Map<string, MemberCounts> {
  const seen = new Map<string, Set<string>>();
  const out = new Map<string, MemberCounts>();
  for (const r of rows) {
    const groupId = r[key];
    if (!groupId) continue;
    const dedupeKey = `${groupId}|${r.role}`;
    let users = seen.get(dedupeKey);
    if (!users) {
      users = new Set();
      seen.set(dedupeKey, users);
    }
    if (users.has(r.user_id)) continue;
    users.add(r.user_id);
    let c = out.get(groupId);
    if (!c) {
      c = emptyCounts();
      out.set(groupId, c);
    }
    if (r.role === 'org_admin') c.orgAdmins++;
    else if (r.role === 'school_admin') c.schoolAdmins++;
    else if (r.role === 'teacher') c.teachers++;
    else if (r.role === 'student') c.students++;
  }
  return out;
}

/** Counts rows per id (e.g. schools per org, classes per school). */
export function countBy<T>(rows: T[], getKey: (row: T) => string | null | undefined): Map<string, number> {
  const out = new Map<string, number>();
  for (const r of rows) {
    const k = getKey(r);
    if (!k) continue;
    out.set(k, (out.get(k) || 0) + 1);
  }
  return out;
}

export type SchoolAdminStatus = 'joined' | 'invited' | 'none';

/** A school is "joined" once a principal accepted, "invited" while a principal invite is pending. */
export function schoolAdminStatus(activeAdmins: number, pendingAdminInvites: number): SchoolAdminStatus {
  if (activeAdmins > 0) return 'joined';
  if (pendingAdminInvites > 0) return 'invited';
  return 'none';
}

export function sumCounts<T>(items: T[], pick: (item: T) => number): number {
  return items.reduce((acc, it) => acc + (pick(it) || 0), 0);
}

// ---------------------------------------------------------------------------
// Navigation / breadcrumb
// ---------------------------------------------------------------------------

export function nodeKey(node: ExplorerNode): string {
  return node.level === 'all' ? 'all' : `${node.level}:${node.id}`;
}

export interface Breadcrumb {
  key: string;
  label: string;
  index: number;
  node: ExplorerNode;
  current: boolean;
}

const LEVEL_FALLBACK: Record<HierarchyLevel, string> = {
  all: 'Organizations',
  org: 'Organization',
  school: 'School',
  class: 'Class',
};

/** Turns the navigation stack into breadcrumb items, using loaded names where we have them. */
export function buildBreadcrumbs(stack: ExplorerNode[], names: Record<string, string>): Breadcrumb[] {
  return stack.map((node, index) => {
    const key = nodeKey(node);
    return {
      key,
      label: node.level === 'all' ? 'Organizations' : names[key] || LEVEL_FALLBACK[node.level],
      index,
      node,
      current: index === stack.length - 1,
    };
  });
}

/** Moves one level down. Drops anything deeper than the current node first. */
export function pushNode(stack: ExplorerNode[], node: ExplorerNode): ExplorerNode[] {
  const top = stack[stack.length - 1];
  if (top && nodeKey(top) === nodeKey(node)) return stack;
  return [...stack, node];
}

/** Goes back to a breadcrumb; the root (index 0) is the lowest index allowed. */
export function popTo(stack: ExplorerNode[], index: number): ExplorerNode[] {
  if (index < 0) return stack.slice(0, 1);
  return stack.slice(0, Math.min(index + 1, stack.length));
}

// ---------------------------------------------------------------------------
// Permissions (UI hints only; RLS and the RPCs are the real check)
// ---------------------------------------------------------------------------

export interface ExplorerCapabilities {
  manageOrgs: boolean;        // create / edit / deactivate organizations, invite org admins
  createSchools: boolean;
  manageSchool: boolean;      // edit school, classes, invite teachers, assign teachers
  invitePrincipal: boolean;
  manageClass: boolean;       // join code, invite students, remove students
  removeTeachers: boolean;
}

export function capabilitiesFor(role: ViewerRole): ExplorerCapabilities {
  switch (role) {
    case 'super_admin':
      return { manageOrgs: true, createSchools: true, manageSchool: true, invitePrincipal: true, manageClass: true, removeTeachers: true };
    case 'org_admin':
      return { manageOrgs: false, createSchools: true, manageSchool: true, invitePrincipal: true, manageClass: true, removeTeachers: true };
    case 'school_admin':
      return { manageOrgs: false, createSchools: false, manageSchool: true, invitePrincipal: false, manageClass: true, removeTeachers: true };
    case 'teacher':
    default:
      return { manageOrgs: false, createSchools: false, manageSchool: false, invitePrincipal: false, manageClass: true, removeTeachers: false };
  }
}

/** Roles that can be invited from each level, first one is the default. */
export function inviteRolesForLevel(level: HierarchyLevel, caps: ExplorerCapabilities): MemberRole[] {
  switch (level) {
    case 'all':
    case 'org':
      return caps.manageOrgs ? ['org_admin'] : [];
    case 'school': {
      const roles: MemberRole[] = [];
      if (caps.invitePrincipal) roles.push('school_admin');
      if (caps.manageSchool) roles.push('teacher');
      return roles;
    }
    case 'class': {
      const roles: MemberRole[] = [];
      if (caps.manageSchool) roles.push('teacher');
      if (caps.manageClass) roles.push('student');
      return roles;
    }
  }
}

// ---------------------------------------------------------------------------
// Labels and formatting
// ---------------------------------------------------------------------------

export const ROLE_LABELS: Record<MemberRole, string> = {
  org_admin: 'Org admin',
  school_admin: 'Principal',
  teacher: 'Teacher',
  student: 'Student',
};

export const ORG_TYPE_LABELS: Record<string, string> = {
  government: 'Government',
  private: 'Private',
  ngo: 'NGO',
  other: 'Other',
};

/** Roles whose invite must go to a specific email address. */
export function inviteNeedsEmail(role: MemberRole): boolean {
  return role === 'org_admin' || role === 'school_admin';
}

export function personName(p: { display_name?: string | null; username?: string | null; email?: string | null } | null | undefined): string {
  if (!p) return 'Unknown user';
  return (p.display_name || '').trim() || (p.username || '').trim() || (p.email || '').trim() || 'Unnamed user';
}

export function classLabel(c: { class_name: string; grade?: string | null; section?: string | null }): string {
  const extra = [c.grade ? `Grade ${c.grade.replace(/^grade\s*/i, '')}` : '', c.section ? `Sec ${c.section}` : '']
    .filter(Boolean)
    .join(' · ');
  return extra ? `${c.class_name} (${extra})` : c.class_name;
}

export function isExpired(expiresAt: string, now: Date = new Date()): boolean {
  const t = Date.parse(expiresAt);
  return Number.isFinite(t) && t <= now.getTime();
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

const ERROR_TEXT: Record<string, string> = {
  not_allowed: "You don't have permission to do that.",
  not_authenticated: 'Please sign in again.',
  class_not_found: 'That class no longer exists or is archived.',
  school_not_found: 'That school no longer exists.',
  not_a_teacher_of_this_school: 'This person is not a teacher of this school yet. Invite them to the school first.',
  membership_not_found: 'This member was already removed.',
  invitation_not_found: 'This invite no longer exists.',
  email_required_for_admin_invites: 'Admin invites must be sent to an email address.',
  invalid_email: 'That email address does not look right.',
  invalid_scope_for_role: 'That role cannot be invited at this level.',
};

/** Turns Supabase / RPC errors into a short sentence for a toast. */
export function describeError(err: unknown, fallback = 'Something went wrong.'): string {
  const anyErr = err as { message?: string; code?: string; details?: string } | null | undefined;
  const msg = (anyErr && typeof anyErr.message === 'string' ? anyErr.message : typeof err === 'string' ? err : '') || '';
  for (const [code, text] of Object.entries(ERROR_TEXT)) {
    if (msg.includes(code)) return text;
  }
  if (anyErr?.code === '23505' || /duplicate key/i.test(msg)) {
    if (/school_code/i.test(msg)) return 'That school code is already used.';
    if (/email/i.test(msg)) return 'That email is already used by another school.';
    return 'That value is already used.';
  }
  if (anyErr?.code === '42501' || /row-level security/i.test(msg)) return ERROR_TEXT.not_allowed;
  return msg || fallback;
}

export function chunk<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

/** profiles.accuracy is stored as a 0..1 fraction (older rows may be 0..100). */
export function formatAccuracy(value: number | string | null | undefined): string {
  if (value === null || value === undefined || value === '') return '—';
  const n = Number(value);
  if (!Number.isFinite(n)) return '—';
  const pct = n <= 1.5 ? n * 100 : n;
  return `${Math.round(Math.min(100, Math.max(0, pct)))}%`;
}
