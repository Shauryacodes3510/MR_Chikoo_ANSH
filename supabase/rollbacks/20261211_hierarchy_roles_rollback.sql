-- ROLLBACK for 20261211_hierarchy_roles.sql
-- Removes the hierarchy tables, columns, policies, triggers and functions, and restores
-- protect_profile_privileged_fields() exactly as it was before.
-- WARNING: deletes all organizations, memberships, invitations, audit rows and Student IDs.
begin;

-- Policies on pre-existing tables
drop policy if exists "hierarchy_view_profiles"    on public.profiles;
drop policy if exists "hierarchy_view_schools"     on public.schools;
drop policy if exists "org_admins_create_schools"  on public.schools;
drop policy if exists "hierarchy_update_schools"   on public.schools;
drop policy if exists "hierarchy_view_classes"     on public.school_classes;
drop policy if exists "hierarchy_create_classes"   on public.school_classes;
drop policy if exists "hierarchy_update_classes"   on public.school_classes;
drop policy if exists "hierarchy_delete_classes"   on public.school_classes;

-- Triggers on pre-existing tables
drop trigger if exists trg_guard_profile_insert     on public.profiles;
drop trigger if exists trg_protect_school_fields    on public.schools;
drop trigger if exists trg_schools_propagate_org    on public.schools;
drop trigger if exists trg_set_class_join_code      on public.school_classes;

-- RPCs and helpers
drop function if exists public.get_my_hierarchy();
drop function if exists public.regenerate_class_join_code(uuid, boolean);
drop function if exists public.remove_membership(uuid);
drop function if exists public.assign_teacher_to_class(uuid, uuid);
drop function if exists public.join_class_by_code(text);
drop function if exists public.accept_invitation(text);
drop function if exists public.get_invitation_preview(text);
drop function if exists public.revoke_invitation(uuid);
drop function if exists public.create_invitation(text, uuid, uuid, uuid, text, integer, integer, text);
drop function if exists public.set_student_class(uuid, uuid, uuid, uuid);
drop function if exists public.can_invite(text, uuid, uuid, uuid);
drop function if exists public.can_view_profile(uuid);
drop function if exists public.can_view_class(uuid);
drop function if exists public.can_manage_class(uuid);
drop function if exists public.can_view_school(uuid);
drop function if exists public.can_manage_school(uuid);
drop function if exists public.can_view_org(uuid);
drop function if exists public.can_manage_org(uuid);
drop function if exists public.protect_school_fields();
drop function if exists public.guard_profile_insert();
drop function if exists public.set_class_join_code();
drop function if exists public.schools_propagate_org();

-- Tables (memberships first: its triggers call the functions below)
drop table if exists public.memberships;
drop table if exists public.invitations;
drop table if exists public.hierarchy_audit_log;
drop function if exists public.my_active_memberships();
drop function if exists public.memberships_sync_profile();
drop function if exists public.memberships_fill_scope();
drop function if exists public.refresh_profile_hierarchy(uuid);
drop function if exists public.hierarchy_audit(text, uuid, uuid, uuid, uuid, jsonb);
drop function if exists public.gen_class_join_code();
drop function if exists public.next_student_code();

-- Original privileged-fields guard (before this migration)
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
    end if;

    return new;
end $$;
drop function if exists public.compute_profile_role(uuid, boolean);
drop function if exists public.touch_updated_at() cascade;

-- Columns
drop index if exists public.uq_profiles_student_code;
drop index if exists public.idx_profiles_school_class_id;
alter table public.profiles drop constraint if exists profiles_role_chk;
alter table public.profiles drop column if exists role, drop column if exists student_code;
drop sequence if exists public.student_code_seq;

drop index if exists public.uq_school_classes_join_code;
alter table public.school_classes drop constraint if exists school_classes_status_chk;
alter table public.school_classes
    drop column if exists section, drop column if exists academic_year, drop column if exists join_code,
    drop column if exists join_code_enabled, drop column if exists status;

drop index if exists public.idx_schools_organization_id;
alter table public.schools
    drop column if exists organization_id, drop column if exists district, drop column if exists city;

drop table if exists public.organizations;

commit;
