// Which dashboards a signed-in person gets, from get_my_hierarchy() (Part 4).
// Pure: no React, no Supabase, so it is unit-tested.

import type { ExplorerRoot, ViewerRole } from '../admin/hierarchy/hierarchyModel';
import type { HierarchyMembership, MyHierarchy } from '../../lib/invitations';

export interface StaffScope {
  key: string;
  label: string;
  sublabel: string;
  root: ExplorerRoot;
  viewerRole: ViewerRole;
}

export interface StaffScopes {
  scopes: StaffScope[];
  /** Schools where the person is a teacher but has no class yet. */
  waitingForClass: string[];
}

const ROLE_ORDER: Record<string, number> = { org_admin: 0, school_admin: 1, teacher: 2 };

export function staffScopes(h: MyHierarchy | null | undefined): StaffScopes {
  const scopes: StaffScope[] = [];
  const waitingForClass: string[] = [];
  if (!h) return { scopes, waitingForClass };

  if (h.is_admin || h.role === 'super_admin') {
    scopes.push({ key: 'all', label: 'All organizations', sublabel: 'Mr Chikoo team', root: { level: 'all' }, viewerRole: 'super_admin' });
  }

  const rows = [...h.memberships]
    .filter((m) => m.role !== 'student')
    .sort((a, b) => (ROLE_ORDER[a.role] ?? 9) - (ROLE_ORDER[b.role] ?? 9));

  const managedSchools = new Set(rows.filter((m) => m.role === 'school_admin').map((m) => m.school_id));
  const classTeacherSchools = new Set(rows.filter((m) => m.role === 'teacher' && m.class_id).map((m) => m.school_id));

  for (const m of rows) {
    if (m.role === 'org_admin' && m.organization_id) {
      scopes.push({
        key: `org:${m.organization_id}`,
        label: m.organization_name || 'Organization',
        sublabel: 'Organization admin',
        root: { level: 'org', id: m.organization_id },
        viewerRole: 'org_admin',
      });
    } else if (m.role === 'school_admin' && m.school_id) {
      scopes.push({
        key: `school:${m.school_id}`,
        label: m.school_name || 'School',
        sublabel: m.organization_name ? `Principal · ${m.organization_name}` : 'Principal',
        root: { level: 'school', id: m.school_id },
        viewerRole: 'school_admin',
      });
    } else if (m.role === 'teacher' && m.class_id) {
      // A principal of the same school already sees this class from the school view.
      if (managedSchools.has(m.school_id)) continue;
      scopes.push({
        key: `class:${m.class_id}`,
        label: m.class_name || 'Class',
        sublabel: m.school_name ? `Teacher · ${m.school_name}` : 'Teacher',
        root: { level: 'class', id: m.class_id },
        viewerRole: 'teacher',
      });
    } else if (m.role === 'teacher' && !m.class_id && m.school_id) {
      if (!classTeacherSchools.has(m.school_id) && !managedSchools.has(m.school_id)) {
        waitingForClass.push(m.school_name || 'your school');
      }
    }
  }

  const seen = new Set<string>();
  return { scopes: scopes.filter((s) => (seen.has(s.key) ? false : (seen.add(s.key), true))), waitingForClass };
}

export function studentMembership(h: MyHierarchy | null | undefined): HierarchyMembership | null {
  return h?.memberships.find((m) => m.role === 'student') || null;
}

/** Label for the profile chip, e.g. "Principal" / "Teacher" / "Student". */
export function primaryRoleLabel(h: MyHierarchy | null | undefined): string | null {
  if (!h) return null;
  if (h.is_admin || h.role === 'super_admin') return 'Mr Chikoo Admin';
  switch (h.role) {
    case 'org_admin': return 'Organization Admin';
    case 'school_admin': return 'Principal';
    case 'teacher': return 'Teacher';
    default: return studentMembership(h) ? 'Student' : null;
  }
}
