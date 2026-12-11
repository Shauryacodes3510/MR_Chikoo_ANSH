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

## Status (branch `Deployment`, 2026-12-11)

All of the database is live on Supabase `aibo_web` (the one database used by both `main` and `Deployment`).
Both migrations only add things, so the app on `main` keeps working.

| Part | What | Status |
|---|---|---|
| 1 | Database: orgs, memberships, invitations, roles, Student ID, RLS, RPCs (`20261211_hierarchy_roles.sql`) | ✅ applied |
| 1b | Follow-ups: parent consent, class code attempt limit, archive class, teacher code toggle, every school in an org (`20261212_hierarchy_followups.sql`) | ✅ applied |
| 2 | Invites: `POST /api/invitations` (+ Resend email), revoke, `/invite/:token` page (`server_invitations.ts`, `src/features/invite/`) | ✅ built |
| 3 | Super admin explorer: Admin Panel → Organizations (`src/features/admin/hierarchy/`) | ✅ built |
| 4 | `/dashboard` for org admins, principals, teachers (same explorer from their own level) | ✅ built |
| 5 | Profile identity card (Student ID, class, school, teacher / staff role + dashboard / "Join your class") | ✅ built |
| 6 | RLS test script `supabase/tests/hierarchy_rls_test.sql` | ✅ passes on live DB |

### How to test the whole flow
1. Super admin: Admin Panel → Organizations → create org → "Invite org admin" (email).
2. Org admin opens the link, signs in with that Gmail, accepts → Profile shows "Organization Admin" → "Open my dashboard".
3. Org admin creates a school → invites a principal; principal creates classes → invites teachers.
4. Teacher opens the class → shares the 6-letter class code; a student goes to Profile → "Join your class",
   ticks the parent-consent box, types the code → gets a Student ID (`MC-000123`).
5. Re-run `supabase/tests/hierarchy_rls_test.sql` any time; every line must start with "ok".

### Environment variables (server: Cloud Run and the Vercel test deploy)
- `RESEND_API_KEY`: turns on invite emails. Without it the admin gets the link to copy.
- `INVITE_FROM_EMAIL`: default `Mr Chikoo <invites@mrchikoo.com>` (domain must be verified in Resend).
- `APP_BASE_URL`: where invite links point. Default `https://learn.mrchikoo.com`.
  For the Vercel test deploy set it to the Vercel URL, otherwise links open production.

### Deploying
- Cloud Run (`main`): `npm run build` inside the Dockerfile rebuilds `dist-server/server.js`; nothing to do by hand.
- Vercel (`Deployment` test deploy): runs only `vite build`, so `api/index.js` must be rebuilt with
  `npm run build:api` and committed whenever server code changes (done for this work).

### Left for after `Deployment` is merged into `main` (the database is shared, so not before)
- Drop legacy `school_admins`, `schools.auth_user_id`, the old `SchoolAdminDashboard` / `SchoolsManagement`
  screens and the old `/api/schools` login endpoints. Until then `get_my_school_id()` reads both.
- Remove the duplicate old `profiles` policies (harmless, they overlap).
- QR code for the class code (the code itself works today).
- Speed: counts are done in the browser; add a counting RPC once there are tens of thousands of students.
- Regenerate `database.sql` from the live schema (it is out of date; migrations are the source of truth).

### Plan 2 (later): tracking
Activity per student/class/school/org, progress dashboards, exports for the government.

## Open questions

1. Team Gmails for super admin (today only the 2 existing `is_admin` accounts are super admins).
2. Resend account + domain verification for invite emails (see "Environment variables").
