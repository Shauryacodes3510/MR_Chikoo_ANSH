-- ROLLBACK for 20261212_hierarchy_followups.sql (restores the Part 1 versions of the changed functions).
begin;

alter table public.schools alter column organization_id drop not null;
drop trigger if exists trg_schools_default_org on public.schools;
drop function if exists public.schools_default_org();

create or replace function public.get_my_school_id()
returns uuid language sql stable security definer set search_path = public as $$
  select school_id from public.school_admins where user_id = auth.uid() limit 1;
$$;

create policy "hierarchy_delete_classes" on public.school_classes
    for delete to authenticated using (public.can_manage_school(school_id));
drop function if exists public.archive_class(uuid);
drop function if exists public.set_class_join_code_enabled(uuid, boolean);

drop function if exists public.join_class_by_code(text, boolean);
drop table if exists public.class_join_attempts;
drop function if exists public.accept_invitation(text, boolean);
drop function if exists public.set_student_class(uuid, uuid, uuid, uuid, timestamptz);
alter table public.memberships drop column if exists parent_consent_at;

-- Re-create the Part 1 versions of set_student_class, accept_invitation and join_class_by_code
-- by re-running sections 8 of supabase/migrations/20261211_hierarchy_roles.sql for those three
-- functions plus their grants (copy them from that file), before COMMIT.

commit;
