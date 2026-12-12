-- ============================================================================
-- Pyramid hierarchy, Part 1 (docs/HIERARCHY_ROLES_PLAN.md)
--   Super admin -> Organization -> School -> Class (teacher) -> Student
--
-- Adds: organizations, memberships, invitations, hierarchy_audit_log,
--       new columns on schools / school_classes / profiles,
--       permission helpers, RLS, RPCs (invite, accept, join by class code, ...),
--       and keeps profiles.role / school_id / school_class_id / student_code in sync.
-- Rollback: supabase/rollbacks/20261211_hierarchy_roles_rollback.sql
-- ============================================================================
begin;

-- ----------------------------------------------------------------------------
-- 1. Tables and columns
-- ----------------------------------------------------------------------------

create table if not exists public.organizations (
    id              uuid primary key default gen_random_uuid(),
    name            text not null check (length(trim(name)) between 2 and 200),
    org_type        text not null default 'government'
                    check (org_type in ('government', 'private', 'ngo', 'other')),
    state           text,
    district        text,
    contact_name    text,
    contact_email   text,
    contact_phone   text,
    contract_start  date,
    contract_end    date,
    seat_limit      integer check (seat_limit is null or seat_limit >= 0),
    status          text not null default 'active' check (status in ('active', 'inactive')),
    created_by      uuid references public.profiles(id) on delete set null,
    created_at      timestamptz not null default now(),
    updated_at      timestamptz not null default now(),
    constraint organizations_contract_dates_chk
        check (contract_end is null or contract_start is null or contract_end >= contract_start)
);

alter table public.schools
    add column if not exists organization_id uuid references public.organizations(id) on delete restrict,
    add column if not exists district text,
    add column if not exists city text;
create index if not exists idx_schools_organization_id on public.schools(organization_id);

alter table public.school_classes
    add column if not exists section            text,
    add column if not exists academic_year      text,
    add column if not exists join_code          text,
    add column if not exists join_code_enabled  boolean not null default true,
    add column if not exists status             text not null default 'active';
do $$ begin
    if not exists (select 1 from pg_constraint where conname = 'school_classes_status_chk') then
        alter table public.school_classes
            add constraint school_classes_status_chk check (status in ('active', 'archived'));
    end if;
end $$;
create unique index if not exists uq_school_classes_join_code on public.school_classes (join_code);

-- profiles.role = the person's highest role; it decides which UI they get.
-- profiles.student_code = Student ID, given when a student joins a class. Never changes.
alter table public.profiles
    add column if not exists role         text not null default 'student',
    add column if not exists student_code text;
do $$ begin
    if not exists (select 1 from pg_constraint where conname = 'profiles_role_chk') then
        alter table public.profiles add constraint profiles_role_chk
            check (role in ('super_admin', 'org_admin', 'school_admin', 'teacher', 'student'));
    end if;
end $$;
create unique index if not exists uq_profiles_student_code on public.profiles (student_code);
create index if not exists idx_profiles_school_class_id on public.profiles (school_class_id);

create sequence if not exists public.student_code_seq start 1;

create table if not exists public.invitations (
    id               uuid primary key default gen_random_uuid(),
    token_hash       text not null unique,
    invite_type      text not null check (invite_type in ('email', 'link')),
    email            text,
    role             text not null check (role in ('org_admin', 'school_admin', 'teacher', 'student')),
    organization_id  uuid references public.organizations(id) on delete cascade,
    school_id        uuid references public.schools(id) on delete cascade,
    class_id         uuid references public.school_classes(id) on delete cascade,
    max_uses         integer not null default 1 check (max_uses between 1 and 5000),
    use_count        integer not null default 0 check (use_count >= 0),
    expires_at       timestamptz not null,
    status           text not null default 'pending'
                     check (status in ('pending', 'accepted', 'revoked', 'expired')),
    invited_by       uuid references public.profiles(id) on delete set null,
    note             text,
    last_sent_at     timestamptz,
    created_at       timestamptz not null default now(),
    constraint invitations_email_chk check (invite_type <> 'email' or email is not null)
);
create index if not exists idx_invitations_email on public.invitations (lower(email));
create index if not exists idx_invitations_org on public.invitations (organization_id);
create index if not exists idx_invitations_school on public.invitations (school_id);
create index if not exists idx_invitations_class on public.invitations (class_id);

create table if not exists public.memberships (
    id               uuid primary key default gen_random_uuid(),
    user_id          uuid not null references public.profiles(id) on delete cascade,
    role             text not null check (role in ('org_admin', 'school_admin', 'teacher', 'student')),
    organization_id  uuid references public.organizations(id) on delete cascade,
    school_id        uuid references public.schools(id) on delete cascade,
    class_id         uuid references public.school_classes(id) on delete cascade,
    status           text not null default 'active' check (status in ('active', 'removed')),
    invited_by       uuid references public.profiles(id) on delete set null,
    invitation_id    uuid references public.invitations(id) on delete set null,
    created_at       timestamptz not null default now(),
    updated_at       timestamptz not null default now(),
    removed_at       timestamptz,
    constraint memberships_scope_chk check (
           (role = 'org_admin'    and organization_id is not null and school_id is null and class_id is null)
        or (role = 'school_admin' and school_id is not null and class_id is null)
        or (role = 'teacher'      and school_id is not null)
        or (role = 'student'      and school_id is not null and class_id is not null)
    )
);
create unique index if not exists uq_memberships_active
    on public.memberships (user_id, role, organization_id, school_id, class_id) nulls not distinct
    where status = 'active';
-- A student is in one class at a time.
create unique index if not exists uq_memberships_one_student_class
    on public.memberships (user_id) where role = 'student' and status = 'active';
create index if not exists idx_memberships_user on public.memberships (user_id) where status = 'active';
create index if not exists idx_memberships_org on public.memberships (organization_id) where status = 'active';
create index if not exists idx_memberships_school on public.memberships (school_id) where status = 'active';
create index if not exists idx_memberships_class on public.memberships (class_id) where status = 'active';

create table if not exists public.hierarchy_audit_log (
    id               bigint generated always as identity primary key,
    actor_id         uuid,
    action           text not null,
    target_user_id   uuid,
    organization_id  uuid,
    school_id        uuid,
    class_id         uuid,
    details          jsonb not null default '{}'::jsonb,
    created_at       timestamptz not null default now()
);
create index if not exists idx_hierarchy_audit_org on public.hierarchy_audit_log (organization_id, created_at desc);
create index if not exists idx_hierarchy_audit_school on public.hierarchy_audit_log (school_id, created_at desc);

-- ----------------------------------------------------------------------------
-- 2. Small helpers
-- ----------------------------------------------------------------------------

create or replace function public.gen_class_join_code()
returns text language plpgsql volatile security definer set search_path = public, extensions as $$
declare
    alphabet constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';  -- no 0/O/1/I/L
    bytes bytea;
    code text;
begin
    loop
        bytes := extensions.gen_random_bytes(6);
        code := '';
        for i in 0..5 loop
            code := code || substr(alphabet, (get_byte(bytes, i) % length(alphabet)) + 1, 1);
        end loop;
        exit when not exists (select 1 from public.school_classes where join_code = code);
    end loop;
    return code;
end $$;

create or replace function public.next_student_code()
returns text language sql volatile security definer set search_path = public as $$
    select 'MC-' || lpad(nextval('public.student_code_seq')::text, 6, '0');
$$;

create or replace function public.set_class_join_code()
returns trigger language plpgsql security definer set search_path = public as $$
begin
    if new.join_code is null then
        new.join_code := public.gen_class_join_code();
    else
        new.join_code := upper(trim(new.join_code));
    end if;
    return new;
end $$;
drop trigger if exists trg_set_class_join_code on public.school_classes;
create trigger trg_set_class_join_code before insert or update of join_code on public.school_classes
    for each row execute function public.set_class_join_code();

create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin new.updated_at := now(); return new; end $$;
drop trigger if exists trg_organizations_updated_at on public.organizations;
create trigger trg_organizations_updated_at before update on public.organizations
    for each row execute function public.touch_updated_at();

create or replace function public.hierarchy_audit(
    p_action text, p_target_user uuid, p_org uuid, p_school uuid, p_class uuid, p_details jsonb default '{}'::jsonb)
returns void language sql volatile security definer set search_path = public as $$
    insert into public.hierarchy_audit_log (actor_id, action, target_user_id, organization_id, school_id, class_id, details)
    values (auth.uid(), p_action, p_target_user, p_org, p_school, p_class, coalesce(p_details, '{}'::jsonb));
$$;

-- ----------------------------------------------------------------------------
-- 3. Membership bookkeeping: fill parent ids, keep profiles in sync
-- ----------------------------------------------------------------------------

create or replace function public.memberships_fill_scope()
returns trigger language plpgsql security definer set search_path = public as $$
declare
    v_school uuid;
begin
    if new.class_id is not null then
        select school_id into v_school from public.school_classes where id = new.class_id;
        if new.school_id is null then
            new.school_id := v_school;
        elsif new.school_id <> v_school then
            raise exception 'Class % does not belong to school %', new.class_id, new.school_id using errcode = '22023';
        end if;
    end if;
    if new.school_id is not null then
        select organization_id into new.organization_id from public.schools where id = new.school_id;
    end if;
    new.updated_at := now();
    if new.status = 'removed' and (tg_op = 'INSERT' or old.status <> 'removed') then
        new.removed_at := now();
    end if;
    return new;
end $$;
drop trigger if exists trg_memberships_fill_scope on public.memberships;
create trigger trg_memberships_fill_scope before insert or update on public.memberships
    for each row execute function public.memberships_fill_scope();

-- When a school moves to another org, its memberships and invites follow.
create or replace function public.schools_propagate_org()
returns trigger language plpgsql security definer set search_path = public as $$
begin
    if new.organization_id is distinct from old.organization_id then
        update public.memberships set organization_id = new.organization_id where school_id = new.id;
        update public.invitations set organization_id = new.organization_id where school_id = new.id;
    end if;
    return null;
end $$;
drop trigger if exists trg_schools_propagate_org on public.schools;
create trigger trg_schools_propagate_org after update of organization_id on public.schools
    for each row execute function public.schools_propagate_org();

create or replace function public.compute_profile_role(p_user uuid, p_is_admin boolean)
returns text language sql stable security definer set search_path = public as $$
    select case
        when coalesce(p_is_admin, false) then 'super_admin'
        when exists (select 1 from public.memberships where user_id = p_user and status = 'active' and role = 'org_admin') then 'org_admin'
        when exists (select 1 from public.memberships where user_id = p_user and status = 'active' and role = 'school_admin') then 'school_admin'
        when exists (select 1 from public.memberships where user_id = p_user and status = 'active' and role = 'teacher') then 'teacher'
        else 'student'
    end;
$$;

create or replace function public.refresh_profile_hierarchy(p_user uuid)
returns void language plpgsql volatile security definer set search_path = public as $$
declare
    v_is_admin boolean;
    v_role text;
    v_school uuid;
    v_class uuid;
begin
    select is_admin into v_is_admin from public.profiles where id = p_user;
    if not found then return; end if;

    v_role := public.compute_profile_role(p_user, v_is_admin);
    select school_id, class_id into v_school, v_class
      from public.memberships
     where user_id = p_user and role = 'student' and status = 'active'
     limit 1;

    perform set_config('app.trusted_hierarchy_write', 'on', true);
    update public.profiles
       set role = v_role,
           school_id = v_school,
           school_class_id = v_class,
           student_code = case when v_class is not null and student_code is null
                               then public.next_student_code() else student_code end
     where id = p_user
       and (role is distinct from v_role
            or school_id is distinct from v_school
            or school_class_id is distinct from v_class
            or (v_class is not null and student_code is null));
    perform set_config('app.trusted_hierarchy_write', '', true);
end $$;

create or replace function public.memberships_sync_profile()
returns trigger language plpgsql security definer set search_path = public as $$
begin
    if tg_op in ('UPDATE', 'DELETE') then
        perform public.refresh_profile_hierarchy(old.user_id);
    end if;
    if tg_op in ('INSERT', 'UPDATE') and (tg_op = 'INSERT' or new.user_id <> old.user_id) then
        perform public.refresh_profile_hierarchy(new.user_id);
    end if;
    return null;
end $$;
drop trigger if exists trg_memberships_sync_profile on public.memberships;
create trigger trg_memberships_sync_profile after insert or update or delete on public.memberships
    for each row execute function public.memberships_sync_profile();

-- ----------------------------------------------------------------------------
-- 4. Profiles: users cannot set their own role / Student ID / school
--    (same function as 20261102_protect_profile_privileged_fields + hierarchy fields)
-- ----------------------------------------------------------------------------

create or replace function public.protect_profile_privileged_fields()
returns trigger language plpgsql security definer set search_path = public as $$
declare
    is_service_or_admin boolean := false;
begin
    if auth.role() = 'service_role' then
        is_service_or_admin := true;
    elsif auth.uid() is not null then
        if exists (select 1 from public.profiles where id = auth.uid() and is_admin = true) then
            is_service_or_admin := true;
        end if;
    end if;

    if not is_service_or_admin then
        if new.is_admin is distinct from old.is_admin then
            raise exception 'Unauthorized: Direct modification of is_admin is forbidden.' using errcode = '42501';
        end if;
        if new.is_team_member is distinct from old.is_team_member then
            raise exception 'Unauthorized: Direct modification of is_team_member is forbidden.' using errcode = '42501';
        end if;

        if coalesce(current_setting('app.trusted_reward_write', true), '') <> 'on' then
            if new.weekly_xp_week   is distinct from old.weekly_xp_week   then new.weekly_xp_week   := old.weekly_xp_week;   end if;
            if new.xp               is distinct from old.xp               then new.xp               := old.xp;               end if;
            if new.weekly_xp        is distinct from old.weekly_xp        then new.weekly_xp        := old.weekly_xp;        end if;
            if new.gems             is distinct from old.gems             then new.gems             := old.gems;             end if;
            if new.streak           is distinct from old.streak           then new.streak           := old.streak;           end if;
            if new.best_streak      is distinct from old.best_streak      then new.best_streak      := old.best_streak;      end if;
            if new.last_streak_date is distinct from old.last_streak_date then new.last_streak_date := old.last_streak_date; end if;
            if new.energy           is distinct from old.energy           then new.energy           := old.energy;           end if;
            if new.trophies         is distinct from old.trophies         then new.trophies         := old.trophies;         end if;
        end if;

        -- Hierarchy fields only change through memberships (refresh_profile_hierarchy).
        if coalesce(current_setting('app.trusted_hierarchy_write', true), '') <> 'on' then
            new.role            := old.role;
            new.student_code    := old.student_code;
            new.school_id       := old.school_id;
            new.school_class_id := old.school_class_id;
        end if;
    end if;

    -- Keep role in step with is_admin (only admins / service role get this far with a change).
    if new.is_admin is distinct from old.is_admin then
        new.role := public.compute_profile_role(new.id, new.is_admin);
    end if;

    return new;
end $$;

-- New rows: a user creating their own profile cannot give themselves privileges.
create or replace function public.guard_profile_insert()
returns trigger language plpgsql security definer set search_path = public as $$
begin
    if auth.role() = 'service_role'
       or coalesce(current_setting('app.trusted_hierarchy_write', true), '') = 'on'
       or (auth.uid() is not null and exists (select 1 from public.profiles where id = auth.uid() and is_admin = true)) then
        return new;
    end if;
    new.is_admin        := false;
    new.is_team_member  := false;
    new.role            := 'student';
    new.student_code    := null;
    new.school_id       := null;
    new.school_class_id := null;
    return new;
end $$;
drop trigger if exists trg_guard_profile_insert on public.profiles;
create trigger trg_guard_profile_insert before insert on public.profiles
    for each row execute function public.guard_profile_insert();

-- ----------------------------------------------------------------------------
-- 5. Permission helpers (used by RLS and RPCs)
--    A membership only counts while its school and organization are active.
-- ----------------------------------------------------------------------------

create or replace function public.my_active_memberships()
returns setof public.memberships language sql stable security definer set search_path = public as $$
    select m.*
      from public.memberships m
      left join public.schools s on s.id = m.school_id
      left join public.organizations o on o.id = m.organization_id
     where m.user_id = (select auth.uid())
       and m.status = 'active'
       and (m.school_id is null or s.status = 'active')
       and (m.organization_id is null or o.status = 'active');
$$;

create or replace function public.can_manage_org(p_org uuid)
returns boolean language sql stable security definer set search_path = public as $$
    select public.is_super_admin()
        or (p_org is not null and exists (
              select 1 from public.my_active_memberships() m
               where m.role = 'org_admin' and m.organization_id = p_org));
$$;

create or replace function public.can_view_org(p_org uuid)
returns boolean language sql stable security definer set search_path = public as $$
    select public.can_manage_org(p_org)
        or (p_org is not null and exists (
              select 1 from public.my_active_memberships() m where m.organization_id = p_org));
$$;

create or replace function public.can_manage_school(p_school uuid)
returns boolean language sql stable security definer set search_path = public as $$
    select public.is_super_admin()
        or (p_school is not null and exists (
              select 1 from public.my_active_memberships() m
               where (m.role = 'school_admin' and m.school_id = p_school)
                  or (m.role = 'org_admin' and m.organization_id =
                        (select s.organization_id from public.schools s where s.id = p_school))));
$$;

create or replace function public.can_view_school(p_school uuid)
returns boolean language sql stable security definer set search_path = public as $$
    select public.can_manage_school(p_school)
        or (p_school is not null and exists (
              select 1 from public.my_active_memberships() m where m.school_id = p_school));
$$;

create or replace function public.can_manage_class(p_class uuid)
returns boolean language sql stable security definer set search_path = public as $$
    select p_class is not null and (
           public.can_manage_school((select c.school_id from public.school_classes c where c.id = p_class))
        or exists (select 1 from public.my_active_memberships() m
                    where m.role = 'teacher' and m.class_id = p_class));
$$;

create or replace function public.can_view_class(p_class uuid)
returns boolean language sql stable security definer set search_path = public as $$
    select public.can_manage_class(p_class)
        or (p_class is not null and exists (
              select 1 from public.my_active_memberships() m where m.class_id = p_class));
$$;

-- Can the caller see this person's profile? Self, super admin, or anyone above them in the pyramid.
create or replace function public.can_view_profile(p_user uuid)
returns boolean language plpgsql stable security definer set search_path = public as $$
begin
    if p_user = (select auth.uid()) then return true; end if;
    if public.is_super_admin() then return true; end if;
    -- Fast exit: students (and plain users) never see other profiles.
    if not exists (select 1 from public.my_active_memberships() m where m.role <> 'student') then
        return false;
    end if;
    return exists (
        select 1 from public.memberships t
         where t.user_id = p_user and t.status = 'active'
           and (   (t.role = 'org_admin' and public.can_manage_org(t.organization_id))
                or (t.role in ('school_admin', 'teacher') and t.class_id is null and public.can_manage_school(t.school_id))
                or (t.class_id is not null and public.can_manage_class(t.class_id))));
end $$;

-- Can the caller invite someone with this role into this scope?
create or replace function public.can_invite(p_role text, p_org uuid, p_school uuid, p_class uuid)
returns boolean language sql stable security definer set search_path = public as $$
    select case p_role
        when 'org_admin'    then public.is_super_admin()
        when 'school_admin' then public.can_manage_org((select organization_id from public.schools where id = p_school))
        when 'teacher'      then public.can_manage_school(p_school)
        when 'student'      then public.can_manage_class(p_class)
        else false
    end;
$$;

-- ----------------------------------------------------------------------------
-- 6. Schools: non-super users cannot move a school to another org or hand out the legacy login
-- ----------------------------------------------------------------------------

create or replace function public.protect_school_fields()
returns trigger language plpgsql security definer set search_path = public as $$
begin
    -- No JWT at all = direct database connection (migrations, SQL editor), not an app user.
    if auth.role() is null or auth.role() = 'service_role' or public.is_super_admin() then
        return new;
    end if;
    if tg_op = 'INSERT' then
        new.auth_user_id := null;
        return new;
    end if;
    if new.organization_id is distinct from old.organization_id then
        raise exception 'Only a super admin can move a school to another organization' using errcode = '42501';
    end if;
    if new.auth_user_id is distinct from old.auth_user_id then
        raise exception 'Only a super admin can change the school login' using errcode = '42501';
    end if;
    if new.status is distinct from old.status and not public.can_manage_org(old.organization_id) then
        raise exception 'Only the organization can activate or deactivate a school' using errcode = '42501';
    end if;
    return new;
end $$;
drop trigger if exists trg_protect_school_fields on public.schools;
create trigger trg_protect_school_fields before insert or update on public.schools
    for each row execute function public.protect_school_fields();

-- ----------------------------------------------------------------------------
-- 7. RLS
-- ----------------------------------------------------------------------------

alter table public.organizations       enable row level security;
alter table public.memberships         enable row level security;
alter table public.invitations         enable row level security;
alter table public.hierarchy_audit_log enable row level security;

-- organizations
drop policy if exists "hierarchy_view_organizations" on public.organizations;
create policy "hierarchy_view_organizations" on public.organizations
    for select to authenticated using (public.can_view_org(id));
drop policy if exists "super_admins_manage_organizations" on public.organizations;
create policy "super_admins_manage_organizations" on public.organizations
    for all to authenticated using (public.is_super_admin()) with check (public.is_super_admin());

-- schools (existing super admin / legacy policies stay)
drop policy if exists "hierarchy_view_schools" on public.schools;
create policy "hierarchy_view_schools" on public.schools
    for select to authenticated using (
           public.can_view_school(id)
        -- second check works on the row itself, so INSERT ... RETURNING by an org admin passes
        or (organization_id is not null and public.can_manage_org(organization_id)));
drop policy if exists "org_admins_create_schools" on public.schools;
create policy "org_admins_create_schools" on public.schools
    for insert to authenticated with check (organization_id is not null and public.can_manage_org(organization_id));
drop policy if exists "hierarchy_update_schools" on public.schools;
create policy "hierarchy_update_schools" on public.schools
    for update to authenticated using (public.can_manage_school(id)) with check (public.can_manage_school(id));

-- school_classes
drop policy if exists "hierarchy_view_classes" on public.school_classes;
create policy "hierarchy_view_classes" on public.school_classes
    for select to authenticated using (public.can_view_class(id) or public.can_manage_school(school_id));
drop policy if exists "hierarchy_create_classes" on public.school_classes;
create policy "hierarchy_create_classes" on public.school_classes
    for insert to authenticated with check (public.can_manage_school(school_id));
drop policy if exists "hierarchy_update_classes" on public.school_classes;
create policy "hierarchy_update_classes" on public.school_classes
    for update to authenticated using (public.can_manage_school(school_id)) with check (public.can_manage_school(school_id));
drop policy if exists "hierarchy_delete_classes" on public.school_classes;
create policy "hierarchy_delete_classes" on public.school_classes
    for delete to authenticated using (public.can_manage_school(school_id));

-- memberships: read only; all writes go through the RPCs below
drop policy if exists "hierarchy_view_memberships" on public.memberships;
create policy "hierarchy_view_memberships" on public.memberships
    for select to authenticated using (
           user_id = (select auth.uid())
        or public.is_super_admin()
        or (organization_id is not null and public.can_manage_org(organization_id))
        or (school_id is not null and public.can_manage_school(school_id))
        or (class_id is not null and public.can_manage_class(class_id)));

-- invitations: read only (token_hash is useless without the raw token)
drop policy if exists "hierarchy_view_invitations" on public.invitations;
create policy "hierarchy_view_invitations" on public.invitations
    for select to authenticated using (
           invited_by = (select auth.uid())
        or public.can_invite(role, organization_id, school_id, class_id));

-- audit log
drop policy if exists "hierarchy_view_audit" on public.hierarchy_audit_log;
create policy "hierarchy_view_audit" on public.hierarchy_audit_log
    for select to authenticated using (
           public.is_super_admin()
        or (organization_id is not null and public.can_manage_org(organization_id))
        or (school_id is not null and public.can_manage_school(school_id)));

-- profiles: people above you in the pyramid can see your profile
drop policy if exists "hierarchy_view_profiles" on public.profiles;
create policy "hierarchy_view_profiles" on public.profiles
    for select to authenticated using (public.can_view_profile(id));

revoke all on public.organizations, public.memberships, public.invitations, public.hierarchy_audit_log from anon;
revoke insert, update, delete, truncate on public.memberships, public.invitations, public.hierarchy_audit_log from authenticated;
revoke truncate on public.organizations from authenticated;
grant select on public.organizations, public.memberships, public.invitations, public.hierarchy_audit_log to authenticated;
grant insert, update, delete on public.organizations to authenticated;
revoke all on sequence public.student_code_seq from anon, authenticated;

-- ----------------------------------------------------------------------------
-- 8. RPCs
-- ----------------------------------------------------------------------------

-- Puts a student into a class (moves them if they were in another class).
create or replace function public.set_student_class(p_user uuid, p_class uuid, p_invitation uuid, p_invited_by uuid)
returns void language plpgsql volatile security definer set search_path = public as $$
declare
    v_current public.memberships;
begin
    select * into v_current from public.memberships
     where user_id = p_user and role = 'student' and status = 'active'
     for update;
    if found and v_current.class_id = p_class then
        return;
    end if;
    if found then
        update public.memberships set status = 'removed' where id = v_current.id;
        perform public.hierarchy_audit('student_left_class', p_user, v_current.organization_id,
                                       v_current.school_id, v_current.class_id, jsonb_build_object('reason', 'moved'));
    end if;
    insert into public.memberships (user_id, role, class_id, invited_by, invitation_id)
    values (p_user, 'student', p_class, p_invited_by, p_invitation);
end $$;

create or replace function public.create_invitation(
    p_role            text,
    p_organization_id uuid    default null,
    p_school_id       uuid    default null,
    p_class_id        uuid    default null,
    p_email           text    default null,
    p_max_uses        integer default null,
    p_expires_in_days integer default null,
    p_note            text    default null)
returns table (invitation_id uuid, token text, expires_at timestamptz)
language plpgsql volatile security definer set search_path = public, extensions as $$
#variable_conflict use_column
declare
    v_uid    uuid := auth.uid();
    v_org    uuid := p_organization_id;
    v_school uuid := p_school_id;
    v_class  uuid := p_class_id;
    v_email  text := nullif(lower(trim(p_email)), '');
    v_type   text;
    v_max    integer;
    v_exp    timestamptz;
    v_token  text;
    v_id     uuid;
begin
    if v_uid is null then
        raise exception 'not_authenticated' using errcode = '42501';
    end if;
    if p_role not in ('org_admin', 'school_admin', 'teacher', 'student') then
        raise exception 'invalid_role' using errcode = '22023';
    end if;

    -- Resolve the scope from the most specific id given.
    if v_class is not null then
        select school_id into v_school from public.school_classes where id = v_class and status = 'active';
        if v_school is null then raise exception 'class_not_found' using errcode = '22023'; end if;
    end if;
    if v_school is not null then
        if not exists (select 1 from public.schools where id = v_school) then
            raise exception 'school_not_found' using errcode = '22023';
        end if;
        select organization_id into v_org from public.schools where id = v_school;
    end if;

    if (p_role = 'org_admin'    and (v_org is null or v_school is not null))
    or (p_role = 'school_admin' and (v_school is null or v_class is not null))
    or (p_role = 'teacher'      and v_school is null)
    or (p_role = 'student'      and v_class is null) then
        raise exception 'invalid_scope_for_role' using errcode = '22023';
    end if;

    if not public.can_invite(p_role, v_org, v_school, v_class) then
        raise exception 'not_allowed' using errcode = '42501';
    end if;

    v_type := case when v_email is null then 'link' else 'email' end;
    if v_type = 'link' and p_role in ('org_admin', 'school_admin') then
        raise exception 'email_required_for_admin_invites' using errcode = '22023';
    end if;
    if v_email is not null and v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
        raise exception 'invalid_email' using errcode = '22023';
    end if;

    v_max := case when v_type = 'email' then 1 else least(greatest(coalesce(p_max_uses, 500), 1), 5000) end;
    v_exp := now() + make_interval(days => least(greatest(coalesce(p_expires_in_days,
                     case when v_type = 'email' then 7 else 30 end), 1), 90));

    -- A new email invite for the same person and place replaces the old pending one.
    if v_type = 'email' then
        update public.invitations i set status = 'revoked'
         where i.status = 'pending' and lower(i.email) = v_email and i.role = p_role
           and i.organization_id is not distinct from v_org
           and i.school_id is not distinct from v_school
           and i.class_id is not distinct from v_class;
    end if;

    v_token := encode(extensions.gen_random_bytes(24), 'hex');
    insert into public.invitations (token_hash, invite_type, email, role, organization_id, school_id, class_id,
                                    max_uses, expires_at, invited_by, note, last_sent_at)
    values (encode(extensions.digest(v_token, 'sha256'), 'hex'), v_type, v_email, p_role, v_org, v_school, v_class,
            v_max, v_exp, v_uid, nullif(trim(p_note), ''), now())
    returning id into v_id;

    perform public.hierarchy_audit('invitation_created', null, v_org, v_school, v_class,
        jsonb_build_object('invitation_id', v_id, 'role', p_role, 'type', v_type, 'email', v_email));

    return query select v_id, v_token, v_exp;
end $$;

create or replace function public.revoke_invitation(p_invitation_id uuid)
returns void language plpgsql volatile security definer set search_path = public as $$
declare
    v public.invitations;
begin
    select * into v from public.invitations where id = p_invitation_id for update;
    if not found then raise exception 'invitation_not_found' using errcode = '22023'; end if;
    if v.invited_by is distinct from auth.uid()
       and not public.can_invite(v.role, v.organization_id, v.school_id, v.class_id) then
        raise exception 'not_allowed' using errcode = '42501';
    end if;
    update public.invitations set status = 'revoked' where id = v.id and status = 'pending';
    perform public.hierarchy_audit('invitation_revoked', null, v.organization_id, v.school_id, v.class_id,
                                   jsonb_build_object('invitation_id', v.id));
end $$;

-- What the /invite/:token page shows before the person signs in.
create or replace function public.get_invitation_preview(p_token text)
returns jsonb language plpgsql stable security definer set search_path = public, extensions as $$
declare
    v public.invitations;
    v_reason text;
begin
    select * into v from public.invitations
     where token_hash = encode(extensions.digest(coalesce(p_token, ''), 'sha256'), 'hex');
    if not found then
        return jsonb_build_object('valid', false, 'reason', 'not_found');
    end if;
    v_reason := case
        when v.status = 'revoked' then 'revoked'
        when v.status = 'accepted' or v.use_count >= v.max_uses then 'already_used'
        when v.expires_at <= now() or v.status = 'expired' then 'expired'
        else null end;
    return jsonb_build_object(
        'valid',             v_reason is null,
        'reason',            v_reason,
        'role',              v.role,
        'invite_type',       v.invite_type,
        'email_hint',        case when v.email is null then null
                                  else left(v.email, 2) || '***' || substr(v.email, position('@' in v.email)) end,
        'organization_name', (select name from public.organizations where id = v.organization_id),
        'school_name',       (select name from public.schools where id = v.school_id),
        'class_name',        (select class_name from public.school_classes where id = v.class_id),
        'grade',             (select grade from public.school_classes where id = v.class_id),
        'expires_at',        v.expires_at);
end $$;

create or replace function public.accept_invitation(p_token text)
returns jsonb language plpgsql volatile security definer set search_path = public, extensions as $$
declare
    v_uid uuid := auth.uid();
    v public.invitations;
begin
    if v_uid is null then
        raise exception 'not_authenticated' using errcode = '42501';
    end if;
    if not exists (select 1 from public.profiles where id = v_uid) then
        raise exception 'profile_missing' using errcode = '22023';
    end if;

    select * into v from public.invitations
     where token_hash = encode(extensions.digest(coalesce(p_token, ''), 'sha256'), 'hex')
     for update;
    if not found then raise exception 'invitation_not_found' using errcode = '22023'; end if;
    if v.status = 'revoked' then raise exception 'invitation_revoked' using errcode = '22023'; end if;
    if v.status = 'accepted' or v.use_count >= v.max_uses then
        raise exception 'invitation_already_used' using errcode = '22023';
    end if;
    if v.expires_at <= now() then
        update public.invitations set status = 'expired' where id = v.id;
        raise exception 'invitation_expired' using errcode = '22023';
    end if;
    if v.invite_type = 'email' and lower(coalesce(auth.email(), '')) <> lower(v.email) then
        raise exception 'email_mismatch' using errcode = '42501',
            hint = 'Sign in with the email address the invite was sent to.';
    end if;
    if (v.organization_id is not null and not exists (select 1 from public.organizations where id = v.organization_id and status = 'active'))
    or (v.school_id is not null and not exists (select 1 from public.schools where id = v.school_id and status = 'active'))
    or (v.class_id is not null and not exists (select 1 from public.school_classes where id = v.class_id and status = 'active')) then
        raise exception 'scope_inactive' using errcode = '22023';
    end if;

    if v.role = 'student' then
        perform public.set_student_class(v_uid, v.class_id, v.id, v.invited_by);
    elsif not exists (
        select 1 from public.memberships
         where user_id = v_uid and role = v.role and status = 'active'
           and organization_id is not distinct from v.organization_id
           and school_id is not distinct from v.school_id
           and class_id is not distinct from v.class_id) then
        insert into public.memberships (user_id, role, organization_id, school_id, class_id, invited_by, invitation_id)
        values (v_uid, v.role,
                case when v.role = 'org_admin' then v.organization_id end,
                v.school_id, v.class_id, v.invited_by, v.id);
        -- A teacher invited straight into a class also belongs to the school.
        if v.role = 'teacher' and v.class_id is not null and not exists (
            select 1 from public.memberships
             where user_id = v_uid and role = 'teacher' and status = 'active'
               and school_id = v.school_id and class_id is null) then
            insert into public.memberships (user_id, role, school_id, invited_by, invitation_id)
            values (v_uid, 'teacher', v.school_id, v.invited_by, v.id);
        end if;
    end if;

    update public.invitations
       set use_count = use_count + 1,
           status = case when use_count + 1 >= max_uses then 'accepted' else status end
     where id = v.id;

    perform public.hierarchy_audit('invitation_accepted', v_uid, v.organization_id, v.school_id, v.class_id,
                                   jsonb_build_object('invitation_id', v.id, 'role', v.role));
    return public.get_my_hierarchy();
end $$;

-- Student types the class code shown by their teacher.
create or replace function public.join_class_by_code(p_code text)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
    v_uid uuid := auth.uid();
    v_class public.school_classes;
begin
    if v_uid is null then
        raise exception 'not_authenticated' using errcode = '42501';
    end if;
    select c.* into v_class
      from public.school_classes c
      join public.schools s on s.id = c.school_id
      left join public.organizations o on o.id = s.organization_id
     where c.join_code = upper(trim(coalesce(p_code, '')))
       and c.join_code_enabled and c.status = 'active'
       and s.status = 'active'
       and (s.organization_id is null or o.status = 'active');
    if not found then
        raise exception 'invalid_class_code' using errcode = '22023';
    end if;
    perform public.set_student_class(v_uid, v_class.id, null, null);
    perform public.hierarchy_audit('student_joined_class_by_code', v_uid,
        (select organization_id from public.schools where id = v_class.school_id), v_class.school_id, v_class.id);
    return public.get_my_hierarchy();
end $$;

create or replace function public.assign_teacher_to_class(p_teacher uuid, p_class uuid)
returns void language plpgsql volatile security definer set search_path = public as $$
declare
    v_school uuid;
begin
    select school_id into v_school from public.school_classes where id = p_class and status = 'active';
    if v_school is null then raise exception 'class_not_found' using errcode = '22023'; end if;
    if not public.can_manage_school(v_school) then
        raise exception 'not_allowed' using errcode = '42501';
    end if;
    if not exists (select 1 from public.memberships
                    where user_id = p_teacher and role = 'teacher' and status = 'active'
                      and school_id = v_school and class_id is null) then
        raise exception 'not_a_teacher_of_this_school' using errcode = '22023';
    end if;
    if not exists (select 1 from public.memberships
                    where user_id = p_teacher and role = 'teacher' and status = 'active' and class_id = p_class) then
        insert into public.memberships (user_id, role, school_id, class_id, invited_by)
        values (p_teacher, 'teacher', v_school, p_class, auth.uid());
        perform public.hierarchy_audit('teacher_assigned_to_class', p_teacher,
            (select organization_id from public.schools where id = v_school), v_school, p_class);
    end if;
end $$;

create or replace function public.remove_membership(p_membership_id uuid)
returns void language plpgsql volatile security definer set search_path = public as $$
declare
    m public.memberships;
    v_ok boolean;
begin
    select * into m from public.memberships where id = p_membership_id and status = 'active' for update;
    if not found then raise exception 'membership_not_found' using errcode = '22023'; end if;

    v_ok := case m.role
        when 'org_admin'    then public.is_super_admin()
        when 'school_admin' then public.can_manage_org(m.organization_id)
        when 'teacher'      then public.can_manage_school(m.school_id)
        when 'student'      then public.can_manage_class(m.class_id) or m.user_id = auth.uid()
        else false end;
    if not v_ok then
        raise exception 'not_allowed' using errcode = '42501';
    end if;

    update public.memberships set status = 'removed' where id = m.id;
    -- Leaving a school as a teacher also ends their class assignments there.
    if m.role = 'teacher' and m.class_id is null then
        update public.memberships set status = 'removed'
         where user_id = m.user_id and role = 'teacher' and status = 'active' and school_id = m.school_id;
    end if;
    perform public.hierarchy_audit('membership_removed', m.user_id, m.organization_id, m.school_id, m.class_id,
                                   jsonb_build_object('membership_id', m.id, 'role', m.role));
end $$;

create or replace function public.regenerate_class_join_code(p_class uuid, p_enabled boolean default true)
returns text language plpgsql volatile security definer set search_path = public as $$
declare
    v_code text;
begin
    if not public.can_manage_class(p_class) then
        raise exception 'not_allowed' using errcode = '42501';
    end if;
    v_code := public.gen_class_join_code();
    update public.school_classes set join_code = v_code, join_code_enabled = coalesce(p_enabled, true)
     where id = p_class;
    return v_code;
end $$;

-- Everything the profile "Identity" card needs about the logged-in user.
create or replace function public.get_my_hierarchy()
returns jsonb language sql stable security definer set search_path = public as $$
    select jsonb_build_object(
        'user_id',      p.id,
        'role',         p.role,
        'is_admin',     p.is_admin,
        'student_code', p.student_code,
        'memberships',  coalesce((
            select jsonb_agg(jsonb_build_object(
                'id',                m.id,
                'role',              m.role,
                'organization_id',   m.organization_id,
                'organization_name', o.name,
                'school_id',         m.school_id,
                'school_name',       s.name,
                'class_id',          m.class_id,
                'class_name',        c.class_name,
                'grade',             c.grade,
                'section',           c.section,
                'class_teachers',    case when m.role = 'student' then (
                    select coalesce(jsonb_agg(coalesce(tp.display_name, tp.username) order by tp.username), '[]'::jsonb)
                      from public.memberships t
                      join public.profiles tp on tp.id = t.user_id
                     where t.class_id = m.class_id and t.role = 'teacher' and t.status = 'active') end,
                'since',             m.created_at)
                order by array_position(array['org_admin','school_admin','teacher','student'], m.role), s.name, c.class_name)
              from public.memberships m
              left join public.organizations o on o.id = m.organization_id
              left join public.schools s on s.id = m.school_id
              left join public.school_classes c on c.id = m.class_id
             where m.user_id = p.id and m.status = 'active'), '[]'::jsonb))
      from public.profiles p
     where p.id = auth.uid();
$$;

-- Function privileges: nothing for anon except the invite preview.
do $$
declare
    f text;
begin
    foreach f in array array[
        'gen_class_join_code()', 'next_student_code()',
        'hierarchy_audit(text, uuid, uuid, uuid, uuid, jsonb)',
        'compute_profile_role(uuid, boolean)', 'refresh_profile_hierarchy(uuid)',
        'set_student_class(uuid, uuid, uuid, uuid)']
    loop
        execute format('revoke all on function public.%s from public, anon, authenticated', f);
    end loop;

    foreach f in array array[
        'my_active_memberships()', 'can_manage_org(uuid)', 'can_view_org(uuid)',
        'can_manage_school(uuid)', 'can_view_school(uuid)', 'can_manage_class(uuid)', 'can_view_class(uuid)',
        'can_view_profile(uuid)', 'can_invite(text, uuid, uuid, uuid)',
        'create_invitation(text, uuid, uuid, uuid, text, integer, integer, text)',
        'revoke_invitation(uuid)', 'accept_invitation(text)', 'join_class_by_code(text)',
        'assign_teacher_to_class(uuid, uuid)', 'remove_membership(uuid)',
        'regenerate_class_join_code(uuid, boolean)', 'get_my_hierarchy()']
    loop
        execute format('revoke all on function public.%s from public, anon', f);
        execute format('grant execute on function public.%s to authenticated', f);
    end loop;

    revoke all on function public.get_invitation_preview(text) from public;
    grant execute on function public.get_invitation_preview(text) to anon, authenticated;
end $$;

-- ----------------------------------------------------------------------------
-- 9. Existing data
-- ----------------------------------------------------------------------------

-- Schools created before organizations existed go into one default org.
do $$
declare
    v_org uuid;
begin
    if exists (select 1 from public.schools where organization_id is null) then
        select id into v_org from public.organizations where name = 'Mr Chikoo Direct' limit 1;
        if v_org is null then
            insert into public.organizations (name, org_type) values ('Mr Chikoo Direct', 'other')
            returning id into v_org;
        end if;
        update public.schools set organization_id = v_org where organization_id is null;
    end if;
end $$;

-- Legacy school admins and school login accounts become school_admin memberships.
insert into public.memberships (user_id, role, school_id)
select distinct x.user_id, 'school_admin', x.school_id
  from (select user_id, school_id from public.school_admins
        union
        select auth_user_id, id from public.schools where auth_user_id is not null) x
  join public.profiles p on p.id = x.user_id
 where not exists (select 1 from public.memberships m
                    where m.user_id = x.user_id and m.role = 'school_admin'
                      and m.school_id = x.school_id and m.status = 'active');

-- Super admins.
select set_config('app.trusted_hierarchy_write', 'on', true);
update public.profiles set role = 'super_admin' where is_admin and role <> 'super_admin';
select set_config('app.trusted_hierarchy_write', '', true);

-- Classes that existed before join codes.
update public.school_classes set join_code = public.gen_class_join_code() where join_code is null;

commit;
