import { describe, expect, it } from 'vitest';
import { primaryRoleLabel, staffScopes, studentMembership } from '../staffScopes';
import type { HierarchyMembership, MyHierarchy } from '../../../lib/invitations';

function m(p: Partial<HierarchyMembership>): HierarchyMembership {
  return {
    id: Math.random().toString(36).slice(2),
    role: 'student',
    organization_id: 'org1',
    organization_name: 'Govt of X',
    school_id: 'sch1',
    school_name: 'Sunrise School',
    class_id: null,
    class_name: null,
    grade: null,
    section: null,
    class_teachers: null,
    since: '2026-12-11T00:00:00Z',
    ...p,
  };
}

function h(memberships: HierarchyMembership[], extra: Partial<MyHierarchy> = {}): MyHierarchy {
  return { user_id: 'u1', role: 'student', is_admin: false, student_code: null, memberships, ...extra };
}

describe('staffScopes', () => {
  it('gives a plain student no dashboard', () => {
    const r = staffScopes(h([m({ role: 'student', class_id: 'c1', class_name: '6-A' })]));
    expect(r.scopes).toEqual([]);
    expect(r.waitingForClass).toEqual([]);
  });

  it('starts an org admin at their organization', () => {
    const r = staffScopes(h([m({ role: 'org_admin', school_id: null, school_name: null })], { role: 'org_admin' }));
    expect(r.scopes).toHaveLength(1);
    expect(r.scopes[0].root).toEqual({ level: 'org', id: 'org1' });
    expect(r.scopes[0].viewerRole).toBe('org_admin');
  });

  it('gives a teacher one scope per class, and flags schools without a class', () => {
    const r = staffScopes(h([
      m({ role: 'teacher' }),
      m({ role: 'teacher', class_id: 'c1', class_name: '6-A' }),
      m({ role: 'teacher', class_id: 'c2', class_name: '6-B' }),
      m({ role: 'teacher', school_id: 'sch2', school_name: 'Hill School' }),
    ], { role: 'teacher' }));
    expect(r.scopes.map((s) => s.root)).toEqual([{ level: 'class', id: 'c1' }, { level: 'class', id: 'c2' }]);
    expect(r.waitingForClass).toEqual(['Hill School']);
  });

  it('does not repeat a class for a principal who also teaches it', () => {
    const r = staffScopes(h([
      m({ role: 'teacher', class_id: 'c1', class_name: '6-A' }),
      m({ role: 'school_admin' }),
    ], { role: 'school_admin' }));
    expect(r.scopes.map((s) => s.key)).toEqual(['school:sch1']);
  });

  it('gives a super admin the whole pyramid first', () => {
    const r = staffScopes(h([], { role: 'super_admin', is_admin: true }));
    expect(r.scopes[0].root).toEqual({ level: 'all' });
  });
});

describe('labels', () => {
  it('names the main role', () => {
    expect(primaryRoleLabel(h([], { role: 'school_admin' }))).toBe('Principal');
    expect(primaryRoleLabel(h([m({ role: 'student', class_id: 'c1' })]))).toBe('Student');
    expect(primaryRoleLabel(h([]))).toBeNull();
  });

  it('finds the student membership', () => {
    expect(studentMembership(h([m({ role: 'teacher' }), m({ role: 'student', class_id: 'c9' })]))?.class_id).toBe('c9');
  });
});
