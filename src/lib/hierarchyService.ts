// Data access for the pyramid hierarchy explorer (organizations -> schools -> classes -> students).
// RLS on every table limits each query to what the signed-in user may see, so these are plain selects.
// Membership changes go only through the RPCs from supabase/migrations/20261211_hierarchy_roles.sql.

import { supabase } from './supabase';
import {
  aggregateMemberCounts,
  chunk,
  countBy,
  emptyCounts,
  MemberCounts,
  MemberRole,
  MembershipCountRow,
  personName,
  schoolAdminStatus,
  SchoolAdminStatus,
} from '../features/admin/hierarchy/hierarchyModel';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type OrgType = 'government' | 'private' | 'ngo' | 'other';
export type ActiveStatus = 'active' | 'inactive';

export interface Organization {
  id: string;
  name: string;
  org_type: OrgType;
  state: string | null;
  district: string | null;
  contact_name: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  contract_start: string | null;
  contract_end: string | null;
  seat_limit: number | null;
  status: ActiveStatus;
  created_at: string;
  updated_at: string;
}

export type OrganizationInput = Omit<Organization, 'id' | 'created_at' | 'updated_at'>;

export interface OrgSummary extends Organization {
  counts: MemberCounts & { schools: number };
}

export interface SchoolRecord {
  id: string;
  name: string;
  school_code: string;
  email: string;
  status: ActiveStatus;
  organization_id: string | null;
  district: string | null;
  city: string | null;
  created_at: string;
}

export interface SchoolInput {
  organization_id: string;
  name: string;
  school_code: string;
  email: string;
  district?: string | null;
  city?: string | null;
}

export interface SchoolSummary extends SchoolRecord {
  counts: MemberCounts & { classes: number };
  adminStatus: SchoolAdminStatus;
}

export interface ClassRecord {
  id: string;
  school_id: string;
  class_name: string;
  grade: string | null;
  section: string | null;
  academic_year: string | null;
  join_code: string | null;
  join_code_enabled: boolean;
  status: 'active' | 'archived';
  created_at: string;
}

export interface ClassInput {
  class_name: string;
  grade?: string | null;
  section?: string | null;
  academic_year?: string | null;
}

export interface ClassSummary extends ClassRecord {
  studentCount: number;
  teacherNames: string[];
}

export interface PersonProfile {
  id: string;
  username: string | null;
  display_name: string | null;
  email: string | null;
  avatar_url: string | null;
  student_code: string | null;
  xp: number | null;
  streak: number | null;
  accuracy: number | null;
}

/** One person in a scope, with the membership row that puts them there. */
export interface MemberRow {
  membershipId: string;
  userId: string;
  role: MemberRole;
  organizationId: string | null;
  schoolId: string | null;
  classId: string | null;
  since: string;
  profile: PersonProfile | null;
}

export interface TeacherRow {
  userId: string;
  /** School-level teacher membership (class_id null); removing it removes the teacher from the school. */
  schoolMembershipId: string | null;
  profile: PersonProfile | null;
  classes: { classId: string; membershipId: string; className: string }[];
}

export interface StudentRow extends MemberRow {
  className: string | null;
}

export interface InvitationRow {
  id: string;
  invite_type: 'email' | 'link';
  email: string | null;
  role: MemberRole;
  organization_id: string | null;
  school_id: string | null;
  class_id: string | null;
  max_uses: number;
  use_count: number;
  expires_at: string;
  status: 'pending' | 'accepted' | 'revoked' | 'expired';
  note: string | null;
  created_at: string;
  organizationName: string | null;
  schoolName: string | null;
  className: string | null;
}

export type HierarchyScope =
  | { level: 'all' }
  | { level: 'org'; id: string }
  | { level: 'school'; id: string }
  | { level: 'class'; id: string };

// ---------------------------------------------------------------------------
// Internals
// ---------------------------------------------------------------------------

const PAGE = 1000; // PostgREST max rows per request
const ID_CHUNK = 150; // keeps `in.(...)` filters well below URL length limits

const PROFILE_COLUMNS = 'id, username, display_name, email, avatar_url, student_code, xp, streak, accuracy';
const MEMBER_COLUMNS = `id, user_id, role, organization_id, school_id, class_id, created_at,
  profile:profiles!memberships_user_id_fkey(${PROFILE_COLUMNS})`;
const INVITE_COLUMNS = `id, invite_type, email, role, organization_id, school_id, class_id, max_uses, use_count,
  expires_at, status, note, created_at,
  organization:organizations(name), school:schools(name), klass:school_classes(class_name)`;

function db() {
  if (!supabase) throw new Error('Supabase is not configured.');
  return supabase;
}

function fail(error: { message: string; code?: string } | null): void {
  if (error) {
    const e = new Error(error.message) as Error & { code?: string };
    e.code = error.code;
    throw e;
  }
}

/** Reads every row of a query, a page at a time (avoids the 1000-row cap silently truncating counts). */
async function fetchAll<T>(build: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: any }>): Promise<T[]> {
  const out: T[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await build(from, from + PAGE - 1);
    fail(error);
    const rows = data || [];
    out.push(...rows);
    if (rows.length < PAGE) break;
  }
  return out;
}

/** Runs a paged query per chunk of ids and concatenates the results. */
async function fetchByIds<T>(
  ids: string[],
  build: (chunkIds: string[], from: number, to: number) => PromiseLike<{ data: T[] | null; error: any }>,
): Promise<T[]> {
  const unique = Array.from(new Set(ids.filter(Boolean)));
  if (unique.length === 0) return [];
  const results = await Promise.all(chunk(unique, ID_CHUNK).map((c) => fetchAll<T>((from, to) => build(c, from, to))));
  return results.flat();
}

type MembershipFilter = { column: 'organization_id' | 'school_id' | 'class_id'; ids: string[] } | null;

async function activeMembershipRows(filter: MembershipFilter, roles?: MemberRole[]): Promise<MembershipCountRow[]> {
  const cols = 'user_id, role, organization_id, school_id, class_id';
  const base = () => {
    let q = db().from('memberships').select(cols).eq('status', 'active');
    if (roles && roles.length) q = q.in('role', roles);
    return q;
  };
  if (!filter) {
    return fetchAll<MembershipCountRow>((from, to) => base().order('id').range(from, to));
  }
  return fetchByIds<MembershipCountRow>(filter.ids, (c, from, to) => base().in(filter.column, c).order('id').range(from, to));
}

function toMemberRow(r: any): MemberRow {
  return {
    membershipId: r.id,
    userId: r.user_id,
    role: r.role,
    organizationId: r.organization_id,
    schoolId: r.school_id,
    classId: r.class_id,
    since: r.created_at,
    profile: (Array.isArray(r.profile) ? r.profile[0] : r.profile) || null,
  };
}

async function listMembers(column: 'organization_id' | 'school_id' | 'class_id', id: string, roles: MemberRole[]): Promise<MemberRow[]> {
  const rows = await fetchAll<any>((from, to) =>
    db().from('memberships').select(MEMBER_COLUMNS)
      .eq('status', 'active').eq(column, id).in('role', roles)
      .order('created_at', { ascending: true }).order('id').range(from, to));
  return rows.map(toMemberRow);
}

function toInvitationRow(r: any): InvitationRow {
  const one = (v: any) => (Array.isArray(v) ? v[0] : v) || null;
  return {
    id: r.id,
    invite_type: r.invite_type,
    email: r.email,
    role: r.role,
    organization_id: r.organization_id,
    school_id: r.school_id,
    class_id: r.class_id,
    max_uses: r.max_uses,
    use_count: r.use_count,
    expires_at: r.expires_at,
    status: r.status,
    note: r.note,
    created_at: r.created_at,
    organizationName: one(r.organization)?.name ?? null,
    schoolName: one(r.school)?.name ?? null,
    className: one(r.klass)?.class_name ?? null,
  };
}

const nullIfBlank = (v: string | null | undefined) => {
  const t = (v ?? '').toString().trim();
  return t ? t : null;
};

// ---------------------------------------------------------------------------
// Organizations
// ---------------------------------------------------------------------------

const ORG_COLUMNS = 'id, name, org_type, state, district, contact_name, contact_email, contact_phone, contract_start, contract_end, seat_limit, status, created_at, updated_at';
const SCHOOL_COLUMNS = 'id, name, school_code, email, status, organization_id, district, city, created_at';
const CLASS_COLUMNS = 'id, school_id, class_name, grade, section, academic_year, join_code, join_code_enabled, status, created_at';

/** All organizations the user can see, with school / teacher / student counts (4 queries, no per-row loops). */
export async function listOrganizations(): Promise<OrgSummary[]> {
  const [orgs, schools, members] = await Promise.all([
    fetchAll<Organization>((from, to) => db().from('organizations').select(ORG_COLUMNS).order('name').range(from, to)),
    fetchAll<{ id: string; organization_id: string | null }>((from, to) =>
      db().from('schools').select('id, organization_id').order('id').range(from, to)),
    activeMembershipRows(null),
  ]);
  const schoolCounts = countBy(schools, (s) => s.organization_id);
  const memberCounts = aggregateMemberCounts(members, 'organization_id');
  return orgs.map((o) => ({
    ...o,
    counts: { ...(memberCounts.get(o.id) || emptyCounts()), schools: schoolCounts.get(o.id) || 0 },
  }));
}

export async function getOrganization(id: string): Promise<Organization | null> {
  const { data, error } = await db().from('organizations').select(ORG_COLUMNS).eq('id', id).maybeSingle();
  fail(error);
  return (data as Organization) || null;
}

function cleanOrgInput(input: Partial<OrganizationInput>) {
  const out: Record<string, unknown> = {};
  if (input.name !== undefined) out.name = input.name.trim();
  if (input.org_type !== undefined) out.org_type = input.org_type;
  for (const k of ['state', 'district', 'contact_name', 'contact_email', 'contact_phone', 'contract_start', 'contract_end'] as const) {
    if (input[k] !== undefined) out[k] = nullIfBlank(input[k]);
  }
  if (input.seat_limit !== undefined) out.seat_limit = input.seat_limit === null || Number.isNaN(input.seat_limit) ? null : input.seat_limit;
  if (input.status !== undefined) out.status = input.status;
  return out;
}

export async function createOrganization(input: OrganizationInput): Promise<Organization> {
  const { data: auth } = await db().auth.getUser();
  const { data, error } = await db().from('organizations')
    .insert({ ...cleanOrgInput(input), created_by: auth?.user?.id ?? null })
    .select(ORG_COLUMNS).single();
  fail(error);
  return data as Organization;
}

export async function updateOrganization(id: string, input: Partial<OrganizationInput>): Promise<Organization> {
  const { data, error } = await db().from('organizations').update(cleanOrgInput(input)).eq('id', id).select(ORG_COLUMNS).single();
  fail(error);
  return data as Organization;
}

export async function setOrganizationStatus(id: string, status: ActiveStatus): Promise<Organization> {
  return updateOrganization(id, { status });
}

// ---------------------------------------------------------------------------
// Schools
// ---------------------------------------------------------------------------

/** Schools of one organization (or every visible school when orgId is omitted), with counts and principal status. */
export async function listSchools(orgId?: string): Promise<SchoolSummary[]> {
  const schools = await fetchAll<SchoolRecord>((from, to) => {
    let q = db().from('schools').select(SCHOOL_COLUMNS);
    if (orgId) q = q.eq('organization_id', orgId);
    return q.order('name').order('id').range(from, to);
  });
  const ids = schools.map((s) => s.id);
  if (ids.length === 0) return [];

  const [classes, members, adminInvites] = await Promise.all([
    fetchByIds<{ id: string; school_id: string }>(ids, (c, from, to) =>
      db().from('school_classes').select('id, school_id').in('school_id', c).order('id').range(from, to)),
    activeMembershipRows({ column: 'school_id', ids }, ['school_admin', 'teacher', 'student']),
    fetchByIds<{ school_id: string }>(ids, (c, from, to) =>
      db().from('invitations').select('school_id').eq('status', 'pending').eq('role', 'school_admin')
        .gt('expires_at', new Date().toISOString()).in('school_id', c).order('id').range(from, to)),
  ]);
  const classCounts = countBy(classes, (c) => c.school_id);
  const memberCounts = aggregateMemberCounts(members, 'school_id');
  const inviteCounts = countBy(adminInvites, (i) => i.school_id);

  return schools.map((s) => {
    const counts = memberCounts.get(s.id) || emptyCounts();
    return {
      ...s,
      counts: { ...counts, classes: classCounts.get(s.id) || 0 },
      adminStatus: schoolAdminStatus(counts.schoolAdmins, inviteCounts.get(s.id) || 0),
    };
  });
}

export async function getSchool(id: string): Promise<SchoolRecord | null> {
  const { data, error } = await db().from('schools').select(SCHOOL_COLUMNS).eq('id', id).maybeSingle();
  fail(error);
  return (data as SchoolRecord) || null;
}

export async function createSchool(input: SchoolInput): Promise<SchoolRecord> {
  const { data, error } = await db().from('schools').insert({
    organization_id: input.organization_id,
    name: input.name.trim(),
    school_code: input.school_code.trim().toUpperCase(),
    email: input.email.trim().toLowerCase(),
    district: nullIfBlank(input.district),
    city: nullIfBlank(input.city),
    status: 'active',
  }).select(SCHOOL_COLUMNS).single();
  fail(error);
  return data as SchoolRecord;
}

export async function updateSchool(id: string, input: Partial<Omit<SchoolInput, 'organization_id'>> & { status?: ActiveStatus }): Promise<SchoolRecord> {
  const patch: Record<string, unknown> = {};
  if (input.name !== undefined) patch.name = input.name.trim();
  if (input.school_code !== undefined) patch.school_code = input.school_code.trim().toUpperCase();
  if (input.email !== undefined) patch.email = input.email.trim().toLowerCase();
  if (input.district !== undefined) patch.district = nullIfBlank(input.district);
  if (input.city !== undefined) patch.city = nullIfBlank(input.city);
  if (input.status !== undefined) patch.status = input.status;
  const { data, error } = await db().from('schools').update(patch).eq('id', id).select(SCHOOL_COLUMNS).single();
  fail(error);
  return data as SchoolRecord;
}

/** Principals (school admins) of a school. */
export async function listSchoolAdmins(schoolId: string): Promise<MemberRow[]> {
  return listMembers('school_id', schoolId, ['school_admin']);
}

/** Org admins of an organization. */
export async function listOrgAdmins(orgId: string): Promise<MemberRow[]> {
  const rows = await listMembers('organization_id', orgId, ['org_admin']);
  return rows.filter((r) => r.schoolId === null);
}

// ---------------------------------------------------------------------------
// Classes
// ---------------------------------------------------------------------------

/** Classes of a school with student counts and teacher names (3 queries). */
export async function listClasses(schoolId: string): Promise<ClassSummary[]> {
  const [classes, members] = await Promise.all([
    fetchAll<ClassRecord>((from, to) =>
      db().from('school_classes').select(CLASS_COLUMNS).eq('school_id', schoolId).eq('status', 'active')
        .order('grade', { nullsFirst: false }).order('class_name').order('id').range(from, to)),
    listMembers('school_id', schoolId, ['teacher', 'student']),
  ]);
  const students = countBy(members.filter((m) => m.role === 'student'), (m) => m.classId);
  const teachers = new Map<string, string[]>();
  for (const m of members) {
    if (m.role !== 'teacher' || !m.classId) continue;
    const list = teachers.get(m.classId) || [];
    list.push(displayName(m.profile));
    teachers.set(m.classId, list);
  }
  return classes.map((c) => ({ ...c, studentCount: students.get(c.id) || 0, teacherNames: teachers.get(c.id) || [] }));
}

export async function getClass(id: string): Promise<ClassRecord | null> {
  const { data, error } = await db().from('school_classes').select(CLASS_COLUMNS).eq('id', id).maybeSingle();
  fail(error);
  return (data as ClassRecord) || null;
}

export async function createClass(schoolId: string, input: ClassInput): Promise<ClassRecord> {
  const { data, error } = await db().from('school_classes').insert({
    school_id: schoolId,
    class_name: input.class_name.trim(),
    grade: nullIfBlank(input.grade),
    section: nullIfBlank(input.section),
    academic_year: nullIfBlank(input.academic_year),
  }).select(CLASS_COLUMNS).single();
  fail(error);
  return data as ClassRecord;
}

export async function updateClass(id: string, input: Partial<ClassInput> & { status?: 'active' | 'archived' }): Promise<ClassRecord> {
  const patch: Record<string, unknown> = {};
  if (input.class_name !== undefined) patch.class_name = input.class_name.trim();
  if (input.grade !== undefined) patch.grade = nullIfBlank(input.grade);
  if (input.section !== undefined) patch.section = nullIfBlank(input.section);
  if (input.academic_year !== undefined) patch.academic_year = nullIfBlank(input.academic_year);
  if (input.status !== undefined) patch.status = input.status;
  const { data, error } = await db().from('school_classes').update(patch).eq('id', id).select(CLASS_COLUMNS).single();
  fail(error);
  return data as ClassRecord;
}

/**
 * Archives a class: hides it, turns its code off, removes its students/teachers and revokes its invites
 * (all in one database call, written to the audit log). Students keep their Student ID.
 */
export async function archiveClass(id: string): Promise<void> {
  const { error } = await db().rpc('archive_class', { p_class: id });
  fail(error);
}

/** Issues a new class code (the old one stops working) and/or turns joining by code on or off. */
export async function regenerateJoinCode(classId: string, enabled = true): Promise<string> {
  const { data, error } = await db().rpc('regenerate_class_join_code', { p_class: classId, p_enabled: enabled });
  fail(error);
  return data as string;
}

/** Turns joining by code on or off without changing the code. */
export async function setJoinCodeEnabled(classId: string, enabled: boolean): Promise<ClassRecord> {
  // RPC (not a direct update) so class teachers can do it too.
  const { error } = await db().rpc('set_class_join_code_enabled', { p_class: classId, p_enabled: enabled });
  fail(error);
  const updated = await getClass(classId);
  if (!updated) throw new Error('That class could not be found.');
  return updated;
}

// ---------------------------------------------------------------------------
// People
// ---------------------------------------------------------------------------

export const displayName = (p: PersonProfile | null | undefined): string => personName(p);

/** Teachers of a school, each with the classes they teach. */
export async function listSchoolTeachers(schoolId: string): Promise<TeacherRow[]> {
  const [rows, classes] = await Promise.all([
    listMembers('school_id', schoolId, ['teacher']),
    fetchAll<{ id: string; class_name: string }>((from, to) =>
      db().from('school_classes').select('id, class_name').eq('school_id', schoolId).order('id').range(from, to)),
  ]);
  const classNames = new Map(classes.map((c) => [c.id, c.class_name]));
  const byUser = new Map<string, TeacherRow>();
  for (const r of rows) {
    let t = byUser.get(r.userId);
    if (!t) {
      t = { userId: r.userId, schoolMembershipId: null, profile: r.profile, classes: [] };
      byUser.set(r.userId, t);
    }
    if (r.classId) t.classes.push({ classId: r.classId, membershipId: r.membershipId, className: classNames.get(r.classId) || 'Class' });
    else t.schoolMembershipId = r.membershipId;
  }
  return Array.from(byUser.values()).sort((a, b) => displayName(a.profile).localeCompare(displayName(b.profile)));
}

/** Students of a whole school, with their class name. */
export async function listSchoolStudents(schoolId: string): Promise<StudentRow[]> {
  const [rows, classes] = await Promise.all([
    listMembers('school_id', schoolId, ['student']),
    fetchAll<{ id: string; class_name: string }>((from, to) =>
      db().from('school_classes').select('id, class_name').eq('school_id', schoolId).order('id').range(from, to)),
  ]);
  const classNames = new Map(classes.map((c) => [c.id, c.class_name]));
  return rows
    .map((r) => ({ ...r, className: r.classId ? classNames.get(r.classId) || null : null }))
    .sort((a, b) => displayName(a.profile).localeCompare(displayName(b.profile)));
}

/** Students of one class with Student ID, XP, streak and accuracy. */
export async function listClassStudents(classId: string): Promise<StudentRow[]> {
  const rows = await listMembers('class_id', classId, ['student']);
  return rows
    .map((r) => ({ ...r, className: null }))
    .sort((a, b) => displayName(a.profile).localeCompare(displayName(b.profile)));
}

/** Teachers assigned to one class (membership id = the class assignment). */
export async function listClassTeachers(classId: string): Promise<MemberRow[]> {
  return listMembers('class_id', classId, ['teacher']);
}

export async function assignTeacher(teacherUserId: string, classId: string): Promise<void> {
  const { error } = await db().rpc('assign_teacher_to_class', { p_teacher: teacherUserId, p_class: classId });
  fail(error);
}

/** Ends a membership. Removing a school-level teacher row also ends their class assignments in that school. */
export async function removeMembership(membershipId: string): Promise<void> {
  const { error } = await db().rpc('remove_membership', { p_membership_id: membershipId });
  fail(error);
}

// ---------------------------------------------------------------------------
// Invitations (read only; create / revoke live in ./invitations)
// ---------------------------------------------------------------------------

/** Pending invites in a scope. Org scope includes invites to its schools and classes. */
export async function listPendingInvitations(scope: HierarchyScope): Promise<InvitationRow[]> {
  const rows = await fetchAll<any>((from, to) => {
    let q = db().from('invitations').select(INVITE_COLUMNS).eq('status', 'pending');
    if (scope.level === 'org') q = q.eq('organization_id', scope.id);
    else if (scope.level === 'school') q = q.eq('school_id', scope.id);
    else if (scope.level === 'class') q = q.eq('class_id', scope.id);
    return q.order('created_at', { ascending: false }).order('id').range(from, to);
  });
  return rows.map(toInvitationRow);
}

// ---------------------------------------------------------------------------
// Overview numbers
// ---------------------------------------------------------------------------

export interface ScopeOverview {
  organizations?: number;
  schools?: number;
  classes?: number;
  teachers: number;
  students: number;
  pendingInvites: number;
}

/** Head-only count queries (no rows transferred). */
async function countRows(table: string, apply: (q: any) => any): Promise<number> {
  const { count, error } = await apply(db().from(table).select('id', { count: 'exact', head: true }));
  fail(error);
  return count || 0;
}

/** Distinct teachers in a scope (a teacher with several class rows counts once). */
async function countTeachers(column: 'organization_id' | 'school_id' | 'class_id' | null, id?: string): Promise<number> {
  const rows = column && id
    ? await activeMembershipRows({ column, ids: [id] }, ['teacher'])
    : await activeMembershipRows(null, ['teacher']);
  return new Set(rows.map((r) => r.user_id)).size;
}

export async function getScopeOverview(scope: HierarchyScope): Promise<ScopeOverview> {
  const pendingFilter = (q: any) => {
    q = q.eq('status', 'pending');
    if (scope.level === 'org') return q.eq('organization_id', scope.id);
    if (scope.level === 'school') return q.eq('school_id', scope.id);
    if (scope.level === 'class') return q.eq('class_id', scope.id);
    return q;
  };
  const studentFilter = (q: any) => {
    q = q.eq('status', 'active').eq('role', 'student');
    if (scope.level === 'org') return q.eq('organization_id', scope.id);
    if (scope.level === 'school') return q.eq('school_id', scope.id);
    if (scope.level === 'class') return q.eq('class_id', scope.id);
    return q;
  };
  const column = scope.level === 'all' ? null : scope.level === 'org' ? 'organization_id' : scope.level === 'school' ? 'school_id' : 'class_id';
  const id = scope.level === 'all' ? undefined : scope.id;

  const [students, teachers, pendingInvites, organizations, schools, classes] = await Promise.all([
    countRows('memberships', studentFilter),
    countTeachers(column as any, id),
    countRows('invitations', pendingFilter),
    scope.level === 'all' ? countRows('organizations', (q) => q) : Promise.resolve(undefined),
    scope.level === 'all' ? countRows('schools', (q) => q)
      : scope.level === 'org' ? countRows('schools', (q) => q.eq('organization_id', scope.id)) : Promise.resolve(undefined),
    scope.level === 'school' ? countRows('school_classes', (q) => q.eq('school_id', scope.id)) : Promise.resolve(undefined),
  ]);
  return { students, teachers, pendingInvites, organizations, schools, classes };
}
