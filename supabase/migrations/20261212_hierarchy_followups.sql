-- ============================================================================
-- Pyramid hierarchy follow-ups (docs/HIERARCHY_ROLES_PLAN.md, Parts 4-6)
--  1. Parent consent recorded when a student joins a class (invite or class code).
--  2. Class code guessing limit: 10 wrong codes per 15 minutes per user.
--  3. Teachers can turn their class code on/off (RPC; direct table update is principal+).
--  4. Classes are archived, not deleted (memberships removed + audit log); delete = super admin only.
--  5. Every school belongs to an organization (default "Mr Chikoo Direct"); column becomes NOT NULL.
--  6. Legacy get_my_school_id() also understands school_admin memberships.
-- Rollback: supabase/rollbacks/20261212_hierarchy_followups_rollback.sql
-- ============================================================================
begin;

-- 1. Parent consent ------------------------------------------------------------
alter table public.memberships add column if not exists parent_consent_at timestamptz;

drop function if exists public.set_student_class(uuid, uuid, uuid, uuid);
create or replace function public.set_student_class(
    p_user uuid, p_class uuid, p_invitation uuid, p_invited_by uuid, p_consent_at timestamptz default null)
returns void language plpgsql volatile security definer set search_path = public as $$
declare
    v_current public.memberships;
begin
    select * into v_current from public.memberships
     where user_id = p_user and role = 'student' and status = 'active'
     for update;
    if found and v_current.class_id = p_class then
        if p_consent_at is not null and v_current.parent_consent_at is null then
            update public.memberships set parent_consent_at = p_consent_at where id = v_current.id;
        end if;
        return;
    end if;
    if found then
        update public.memberships set status = 'removed' where id = v_current.id;
        perform public.hierarchy_audit('student_left_class', p_user, v_current.organization_id,
                                       v_current.school_id, v_current.class_id, jsonb_build_object('reason', 'moved'));
    end if;
    insert into public.memberships (user_id, role, class_id, invited_by, invitation_id, parent_consent_at)
    values (p_user, 'student', p_class, p_invited_by, p_invitation, p_consent_at);
end $$;
revoke all on function public.set_student_class(uuid, uuid, uuid, uuid, timestamptz) from public, anon, authenticated;

-- accept_invitation: students must confirm parent/guardian consent.
drop function if exists public.accept_invitation(text);
create or replace function public.accept_invitation(p_token text, p_parent_consent boolean default false)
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
    if v.role = 'student' and not coalesce(p_parent_consent, false) then
        raise exception 'parent_consent_required' using errcode = '22023';
    end if;

    if v.role = 'student' then
        perform public.set_student_class(v_uid, v.class_id, v.id, v.invited_by, now());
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
revoke all on function public.accept_invitation(text, boolean) from public, anon;
grant execute on function public.accept_invitation(text, boolean) to authenticated;

-- 2. Class code guessing limit ---------------------------------------------------
create table if not exists public.class_join_attempts (
    id           bigint generated always as identity primary key,
    user_id      uuid not null,
    success      boolean not null,
    attempted_at timestamptz not null default now()
);
create index if not exists idx_class_join_attempts_user on public.class_join_attempts (user_id, attempted_at desc);
alter table public.class_join_attempts enable row level security;   -- no policies: only definer functions touch it
revoke all on public.class_join_attempts from anon, authenticated;

-- A wrong code returns {"error": "..."} instead of raising, so the failed attempt is kept (a raise would roll it back).
drop function if exists public.join_class_by_code(text);
create or replace function public.join_class_by_code(p_code text, p_parent_consent boolean default false)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
    v_uid uuid := auth.uid();
    v_class public.school_classes;
begin
    if v_uid is null then
        raise exception 'not_authenticated' using errcode = '42501';
    end if;
    if (select count(*) from public.class_join_attempts
         where user_id = v_uid and not success and attempted_at > now() - interval '15 minutes') >= 10 then
        return jsonb_build_object('error', 'too_many_attempts');
    end if;
    if not coalesce(p_parent_consent, false) then
        return jsonb_build_object('error', 'parent_consent_required');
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
        insert into public.class_join_attempts (user_id, success) values (v_uid, false);
        delete from public.class_join_attempts where user_id = v_uid and attempted_at < now() - interval '1 day';
        return jsonb_build_object('error', 'invalid_class_code');
    end if;

    insert into public.class_join_attempts (user_id, success) values (v_uid, true);
    perform public.set_student_class(v_uid, v_class.id, null, null, now());
    perform public.hierarchy_audit('student_joined_class_by_code', v_uid,
        (select organization_id from public.schools where id = v_class.school_id), v_class.school_id, v_class.id);
    return public.get_my_hierarchy();
end $$;
revoke all on function public.join_class_by_code(text, boolean) from public, anon;
grant execute on function public.join_class_by_code(text, boolean) to authenticated;

-- 3. Teachers can switch their class code on/off --------------------------------
create or replace function public.set_class_join_code_enabled(p_class uuid, p_enabled boolean)
returns void language plpgsql volatile security definer set search_path = public as $$
begin
    if not public.can_manage_class(p_class) then
        raise exception 'not_allowed' using errcode = '42501';
    end if;
    update public.school_classes set join_code_enabled = coalesce(p_enabled, false) where id = p_class;
end $$;
revoke all on function public.set_class_join_code_enabled(uuid, boolean) from public, anon;
grant execute on function public.set_class_join_code_enabled(uuid, boolean) to authenticated;

-- 4. Archive instead of delete ------------------------------------------------------
create or replace function public.archive_class(p_class uuid)
returns void language plpgsql volatile security definer set search_path = public as $$
declare
    v_class public.school_classes;
    v_removed integer;
begin
    select * into v_class from public.school_classes where id = p_class for update;
    if not found then raise exception 'class_not_found' using errcode = '22023'; end if;
    if not public.can_manage_school(v_class.school_id) then
        raise exception 'not_allowed' using errcode = '42501';
    end if;
    update public.school_classes set status = 'archived', join_code_enabled = false where id = p_class;
    update public.memberships set status = 'removed' where class_id = p_class and status = 'active';
    get diagnostics v_removed = row_count;
    update public.invitations set status = 'revoked' where class_id = p_class and status = 'pending';
    perform public.hierarchy_audit('class_archived', null,
        (select organization_id from public.schools where id = v_class.school_id), v_class.school_id, p_class,
        jsonb_build_object('class_name', v_class.class_name, 'memberships_removed', v_removed));
end $$;
revoke all on function public.archive_class(uuid) from public, anon;
grant execute on function public.archive_class(uuid) to authenticated;

drop policy if exists "hierarchy_delete_classes" on public.school_classes;   -- super admin policy still allows delete

-- 5. Every school has an organization ------------------------------------------------
create or replace function public.schools_default_org()
returns trigger language plpgsql security definer set search_path = public as $$
declare
    v_org uuid;
begin
    if new.organization_id is null then
        select id into v_org from public.organizations where name = 'Mr Chikoo Direct' order by created_at limit 1;
        if v_org is null then
            insert into public.organizations (name, org_type) values ('Mr Chikoo Direct', 'other') returning id into v_org;
        end if;
        new.organization_id := v_org;
    end if;
    return new;
end $$;
revoke all on function public.schools_default_org() from public, anon, authenticated;
drop trigger if exists trg_schools_default_org on public.schools;
create trigger trg_schools_default_org before insert on public.schools
    for each row execute function public.schools_default_org();

update public.schools set organization_id = (select id from public.organizations where name = 'Mr Chikoo Direct' order by created_at limit 1)
 where organization_id is null;
alter table public.schools alter column organization_id set not null;

-- 6. Legacy helper understands memberships ---------------------------------------------
create or replace function public.get_my_school_id()
returns uuid language sql stable security definer set search_path = public as $$
    select school_id from (
        select m.school_id, 1 as pri from public.memberships m
         where m.user_id = auth.uid() and m.role = 'school_admin' and m.status = 'active'
        union all
        select sa.school_id, 2 from public.school_admins sa where sa.user_id = auth.uid()
    ) x order by pri limit 1;
$$;

commit;
