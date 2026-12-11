# Pyramid hierarchy: roles, invites, profile views

Plan 1 = the structure (who belongs where, who can see what, how people get invited).
Plan 2 = tracking/analytics on top of it (not in this document).

```
Super Admin (Mr Chikoo team, profiles.is_admin)
  └── Organization (Government / private / NGO) ........ org_admin
        └── School ..................................... school_admin (principal / coordinator)
              └── Class (e.g. "Grade 6 - A") ........... teacher (class teacher)
                    └── Student (gets a Student ID) .... student
```

**Rule:** you see everything below you and nothing beside you.
A super admin sees everything. An org admin sees all schools, teachers, classes and students of their own org only.
A school admin sees all teachers, classes and students of that school. A teacher sees the students of the classes
they teach. A student sees only themselves.

## What exists today (live DB `aibo_web`, checked 2026-12-11)

- `profiles`: 779 users, `is_admin` (2 super admins), `is_team_member`, `school_id`, `school_class_id`.
- `schools` (1 row, with legacy `auth_user_id` login), `school_admins` (0 rows), `school_classes` (0 rows),
  view `school_student_overview`.
- No organizations, no teacher accounts, no invites.
- `database.sql` is out of date (it describes `users`, `school_teachers`, `school_students`, which do not exist
  in the live DB). Trust the migrations folder and the live schema.

So there is almost no school data to migrate. We extend the live tables instead of starting over.

## Data model

| Table | Purpose |
|---|---|
| `organizations` | Govt/NGO/private customer: name, type, state, district, contact, contract dates, seat limit, status |
| `schools` (+`organization_id`, `district`, `city`) | School belongs to one org |
| `school_classes` (+`section`, `academic_year`, `join_code`, `join_code_enabled`, `status`) | Class inside a school; `join_code` is what students type to join |
| `memberships` | **Who is what, where.** `user_id, role, organization_id, school_id, class_id, status`. One person can have several rows (teacher in 2 schools, principal who also teaches a class) |
| `invitations` | Email invites and shareable join links: role + scope, hashed token, expiry, max uses |
| `hierarchy_audit_log` | Who invited, added, moved or removed whom, and when |
| `profiles` (+`role`, `student_code`) | `role` = the person's highest role (drives which UI they get). `student_code` = Student ID, e.g. `MC-000123` |

How a membership row looks for each role:

| role | organization_id | school_id | class_id |
|---|---|---|---|
| org_admin | required | – | – |
| school_admin | auto-filled | required | – |
| teacher | auto-filled | required | optional (set = teaches that class) |
| student | auto-filled | auto-filled | required (one active class at a time) |

`profiles.role`, `profiles.school_id`, `profiles.school_class_id` and `profiles.student_code` are **kept in sync by
the database** from `memberships`. Users cannot change them from the app (a trigger blocks it).

## How people get in (invites)

| Who | Invited by | How |
|---|---|---|
| Org admin (govt officer) | Super admin | Email invite, one use, expires in 7 days. They sign in with Google; the Google email must match the invite |
| School admin (principal) | Org admin or super admin | Email invite (same as above) |
| Teacher | School admin (or above) | Email invite, or a school join link (many uses, 30 days) |
| Student | Teacher (or above) | **Class code** (6 characters, e.g. `K7P4QX`) the teacher writes on the board or prints as a QR. Students sign up normally, then type the code in their profile. No email needed from the school |

- The raw invite token is shown only once (in the email/link). The DB keeps only its SHA-256 hash.
- Accepting an invite, joining a class, and removing a member all happen inside database functions (RPCs) that
  check permissions. The app never writes `memberships` directly.
- Children's data: students under 18 need parental consent under India's DPDP Act. Add a consent checkbox/flow at
  class join (Part 5) before we ship to a govt contract.

## What each person sees (UI)

**Everyone, on their profile page: an "Identity" card**
- Student: Student ID, school, class, class teacher, organization. Rest of the app unchanged (normal learner UI).
  If not in a class: "Join your class" box (enter class code).
- Teacher: school(s), classes they teach, and a **"My classes"** view inside the profile: class list, then student
  list with Student IDs, plus the class code and QR to share.
- School admin: school, org, and a **"My school"** view: teachers, classes, students, invite teacher, create class.
- Org admin: org and a **"My organization"** view: schools (invited vs joined), drill into any school.
- Super admin: everything in the Admin Panel.

**Admin Panel: one drill-down "Organizations" explorer**
`Organizations → Org → Schools → School → Classes / Teachers → Class → Students`, with a breadcrumb, overview count
cards at each level, an Invite button at each level, and a Pending invites list (resend / revoke).
The same explorer component is reused in the profile views above; each role just starts at their own level.

## Work split (run one part at a time)

### Part 1: Database (written; dry run on the live DB passed 2026-12-11; not applied yet)
`supabase/migrations/20261211_hierarchy_roles.sql` (+ rollback in `supabase/rollbacks/`)
- New tables: `organizations`, `memberships`, `invitations`, `hierarchy_audit_log`; new columns on `schools`,
  `school_classes`, `profiles`.
- Permission helpers: `can_view_org`, `can_manage_org`, `can_view_school`, `can_manage_school`, `can_view_class`,
  `can_manage_class`, `can_view_profile`.
- RLS on every hierarchy table + "hierarchy can view profiles" policy on `profiles`.
- RPCs: `create_invitation`, `revoke_invitation`, `get_invitation_preview`, `accept_invitation`,
  `join_class_by_code`, `assign_teacher_to_class`, `remove_membership`, `regenerate_class_join_code`,
  `get_my_hierarchy`.
- Sync trigger: memberships → `profiles.role/school_id/school_class_id/student_code`.
- Protect trigger extended so users cannot set their own role, Student ID or school.
- Existing school moved into a default org; legacy `school_admins` rows copied into `memberships`.
- **Done when:** migration dry-run passes, and simulated users (super admin, org admin, school admin, teacher,
  student, and an outsider) each see exactly their part of the pyramid.

### Part 2: Invite delivery (server)
- `POST /api/invitations` on our server: calls `create_invitation` as the logged-in user, then sends the email
  (Resend, or Supabase Auth `inviteUserByEmail`) with the link `https://learn.mrchikoo.com/invite/<token>`.
- `/invite/:token` page: shows `get_invitation_preview` ("You're invited as Teacher at XYZ School"), Google sign-in,
  then `accept_invitation`.
- Resend / revoke endpoints. Rate limit invites per user.
- **Done when:** an email invite goes out and the invited Gmail lands in the app with the right role.

### Part 3: Super admin explorer in the Admin Panel
- Organizations list + create/edit/deactivate org; invite org admin.
- Drill-down explorer (orgs → schools → classes/teachers → students), breadcrumb, count cards, pending invites.
- Replace the old `SchoolsManagement` screen; new schools are always created under an org.

### Part 4: Org admin, school admin and teacher views
- Reuse the explorer, starting at the user's own level, opened from their profile page.
- School admin: create classes, invite teachers, assign teachers to classes.
- Teacher: class list, students, class code + QR, remove/move a student.
- Replace `SchoolAdminDashboard` and the legacy `schools.auth_user_id` login.

### Part 5: Profile identity card + student join flow
- Identity card for every role (Student ID, school, class, teacher, org).
- "Join your class" with class code (+ QR scan) and parent consent step.
- Login routing by `profiles.role` (staff get their view; students get the normal app).

### Part 6: Cleanup and tests
- Drop `school_admins`, `schools.auth_user_id`, `get_my_school_id` once nothing uses them; make
  `schools.organization_id` NOT NULL.
- Remove duplicate old `profiles` policies; update `database.sql` to match the live schema.
- Automated RLS tests per role (same scenarios as the Part 1 dry-run).
- Performance check once real schools join: the `hierarchy_view_profiles` policy runs `can_view_profile()` per
  row; staff dashboards should use RPCs/joins on `memberships` instead of scanning `profiles`.
- Rate-limit `join_class_by_code` (server side) against code guessing.

### Plan 2 (later): tracking
Activity per student/class/school/org, progress dashboards, exports for the government.

## Open questions

1. Team Gmails for super admin (today only the 2 existing `is_admin` accounts are super admins).
2. Email provider for invites: Resend (recommended, simple) or Supabase built-in invite emails.
3. Student ID format: `MC-000123` (global, never changes even if the student changes school) is what Part 1 uses.
