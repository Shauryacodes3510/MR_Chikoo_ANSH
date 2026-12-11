import { describe, expect, it } from 'vitest';
import {
  aggregateMemberCounts,
  buildBreadcrumbs,
  capabilitiesFor,
  chunk,
  classLabel,
  countBy,
  describeError,
  ExplorerNode,
  formatAccuracy,
  inviteNeedsEmail,
  inviteRolesForLevel,
  isExpired,
  MembershipCountRow,
  personName,
  popTo,
  pushNode,
  schoolAdminStatus,
} from '../hierarchyModel';

const row = (user_id: string, role: MembershipCountRow['role'], org: string | null, school: string | null, cls: string | null = null): MembershipCountRow => ({
  user_id,
  role,
  organization_id: org,
  school_id: school,
  class_id: cls,
});

describe('aggregateMemberCounts', () => {
  const rows = [
    row('t1', 'teacher', 'o1', 's1'),
    row('t1', 'teacher', 'o1', 's1', 'c1'), // same teacher, class row: counted once
    row('t1', 'teacher', 'o1', 's1', 'c2'),
    row('t2', 'teacher', 'o1', 's2'),
    row('st1', 'student', 'o1', 's1', 'c1'),
    row('st2', 'student', 'o1', 's1', 'c2'),
    row('st3', 'student', 'o2', 's3', 'c3'),
    row('a1', 'org_admin', 'o1', null),
    row('p1', 'school_admin', 'o1', 's1'),
  ];

  it('counts distinct people per organization', () => {
    const byOrg = aggregateMemberCounts(rows, 'organization_id');
    expect(byOrg.get('o1')).toEqual({ orgAdmins: 1, schoolAdmins: 1, teachers: 2, students: 2 });
    expect(byOrg.get('o2')).toEqual({ orgAdmins: 0, schoolAdmins: 0, teachers: 0, students: 1 });
  });

  it('counts per school and per class, skipping rows without that id', () => {
    const bySchool = aggregateMemberCounts(rows, 'school_id');
    expect(bySchool.get('s1')?.teachers).toBe(1);
    expect(bySchool.get('s1')?.students).toBe(2);
    expect(bySchool.has('null')).toBe(false);
    const byClass = aggregateMemberCounts(rows, 'class_id');
    expect(byClass.get('c1')).toEqual({ orgAdmins: 0, schoolAdmins: 0, teachers: 1, students: 1 });
  });

  it('a person with two roles counts in both', () => {
    const counts = aggregateMemberCounts([row('x', 'school_admin', 'o', 's'), row('x', 'teacher', 'o', 's')], 'school_id');
    expect(counts.get('s')).toMatchObject({ schoolAdmins: 1, teachers: 1 });
  });
});

describe('countBy / chunk', () => {
  it('counts rows by key and ignores empty keys', () => {
    const m = countBy([{ k: 'a' }, { k: 'a' }, { k: null }, { k: 'b' }], (r) => r.k);
    expect(Object.fromEntries(m)).toEqual({ a: 2, b: 1 });
  });
  it('chunks arrays', () => {
    expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
    expect(chunk([], 3)).toEqual([]);
  });
});

describe('schoolAdminStatus', () => {
  it('joined beats invited beats none', () => {
    expect(schoolAdminStatus(1, 3)).toBe('joined');
    expect(schoolAdminStatus(0, 1)).toBe('invited');
    expect(schoolAdminStatus(0, 0)).toBe('none');
  });
});

describe('breadcrumb navigation', () => {
  const all: ExplorerNode = { level: 'all' };
  const org: ExplorerNode = { level: 'org', id: 'o1' };
  const school: ExplorerNode = { level: 'school', id: 's1' };
  const cls: ExplorerNode = { level: 'class', id: 'c1' };

  it('builds labels from loaded names with level fallbacks', () => {
    const crumbs = buildBreadcrumbs([all, org, school, cls], { 'org:o1': 'Pune ZP', 'school:s1': 'ZP Wagholi' });
    expect(crumbs.map((c) => c.label)).toEqual(['Organizations', 'Pune ZP', 'ZP Wagholi', 'Class']);
    expect(crumbs.map((c) => c.current)).toEqual([false, false, false, true]);
  });

  it('push does not duplicate the current node; popTo keeps the root', () => {
    let s = pushNode([all], org);
    s = pushNode(s, org);
    expect(s).toHaveLength(2);
    s = pushNode(pushNode(s, school), cls);
    expect(popTo(s, 1)).toEqual([all, org]);
    expect(popTo(s, -1)).toEqual([all]);
    expect(popTo(s, 10)).toEqual(s);
  });

  it('works when the explorer starts below the top (Part 4 roots)', () => {
    const crumbs = buildBreadcrumbs([school, cls], { 'school:s1': 'ZP Wagholi', 'class:c1': 'Grade 6 - A' });
    expect(crumbs[0].label).toBe('ZP Wagholi');
    expect(popTo([school, cls], -1)).toEqual([school]);
  });
});

describe('capabilities and invite roles', () => {
  it('super admin can invite org admins at the top and org levels', () => {
    const caps = capabilitiesFor('super_admin');
    expect(inviteRolesForLevel('all', caps)).toEqual(['org_admin']);
    expect(inviteRolesForLevel('org', caps)).toEqual(['org_admin']);
    expect(inviteRolesForLevel('school', caps)).toEqual(['school_admin', 'teacher']);
    expect(inviteRolesForLevel('class', caps)).toEqual(['teacher', 'student']);
  });
  it('a teacher can only invite students to a class', () => {
    const caps = capabilitiesFor('teacher');
    expect(inviteRolesForLevel('school', caps)).toEqual([]);
    expect(inviteRolesForLevel('class', caps)).toEqual(['student']);
  });
  it('admin invites need an email', () => {
    expect(inviteNeedsEmail('org_admin')).toBe(true);
    expect(inviteNeedsEmail('school_admin')).toBe(true);
    expect(inviteNeedsEmail('teacher')).toBe(false);
    expect(inviteNeedsEmail('student')).toBe(false);
  });
});

describe('formatting', () => {
  it('formats accuracy fractions and percentages', () => {
    expect(formatAccuracy(0.354)).toBe('35%');
    expect(formatAccuracy(1.012)).toBe('100%');
    expect(formatAccuracy(87)).toBe('87%');
    expect(formatAccuracy(null)).toBe('—');
  });
  it('names people and classes', () => {
    expect(personName({ display_name: ' ', username: 'riya', email: 'r@x.in' })).toBe('riya');
    expect(personName(null)).toBe('Unknown user');
    expect(classLabel({ class_name: 'Grade 6 - A', grade: '6', section: 'A' })).toBe('Grade 6 - A (Grade 6 · Sec A)');
    expect(classLabel({ class_name: 'Robotics' })).toBe('Robotics');
  });
  it('detects expiry', () => {
    const now = new Date('2026-12-11T00:00:00Z');
    expect(isExpired('2026-12-10T00:00:00Z', now)).toBe(true);
    expect(isExpired('2026-12-12T00:00:00Z', now)).toBe(false);
  });
  it('maps RPC and constraint errors to friendly text', () => {
    expect(describeError({ message: 'not_a_teacher_of_this_school' })).toMatch(/not a teacher/);
    expect(describeError({ message: 'duplicate key value violates unique constraint "schools_school_code_key"', code: '23505' })).toBe('That school code is already used.');
    expect(describeError({ message: 'new row violates row-level security policy' })).toMatch(/permission/);
    expect(describeError(null, 'fallback')).toBe('fallback');
  });
});
