-- ============================================================================
-- Pyramid hierarchy RLS test (run after 20261211_hierarchy_roles + 20261212_hierarchy_followups).
-- Paste into the Supabase SQL editor (or execute_sql) and run as postgres.
-- It ALWAYS ends with an error "HIERARCHY TEST (rolled back)" that carries the results, so nothing
-- it creates (10 zz_ test users, 2 orgs, 2 schools, classes, invites) is ever saved.
-- Every line should start with "ok". Matrix expectation:
--   sa 10/2/3/2 | oa1 6/1/2/1 | oa2 2/1/1/1 | sadm 5/1/2/1 | t1 2/1/1/1 | t2 2/1/1/1
--   s1,s2,s3 1/1/1/1 | out 1/0/0/0     (profiles / schools / classes / orgs)
-- ============================================================================

create function pg_temp.act(p uuid, e text) returns void language plpgsql as $f$
begin
    perform set_config('request.jwt.claims', json_build_object('sub', p, 'email', e, 'role', 'authenticated')::text, true);
    execute 'set local role authenticated';
end $f$;

do $t$
declare
    sa uuid := gen_random_uuid(); oa1 uuid := gen_random_uuid(); oa2 uuid := gen_random_uuid();
    sadm uuid := gen_random_uuid(); t1 uuid := gen_random_uuid(); t2 uuid := gen_random_uuid();
    s1 uuid := gen_random_uuid(); s2 uuid := gen_random_uuid(); s3 uuid := gen_random_uuid();
    outsider uuid := gen_random_uuid();
    orgA uuid; orgB uuid; schA uuid; schB uuid; c1 uuid; c2 uuid; cb uuid;
    tok text; code1 text; codeB text; r text := ''; n1 int; n2 int; n3 int; n4 int; j jsonb;
    u record; p record;
begin
    insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, created_at, updated_at)
    select x.id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
           'zz_' || x.n || '@test.local', jsonb_build_object('username', 'zz_test_' || x.n), now(), now()
      from (values (sa,'sa'),(oa1,'oa1'),(oa2,'oa2'),(sadm,'sadm'),(t1,'t1'),(t2,'t2'),
                   (s1,'s1'),(s2,'s2'),(s3,'s3'),(outsider,'out')) x(id, n);
    perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    update public.profiles set is_admin = true where id = sa;

    perform pg_temp.act(sa, 'zz_sa@test.local');
    insert into public.organizations (name) values ('ZZ Org A') returning id into orgA;
    insert into public.organizations (name) values ('ZZ Org B') returning id into orgB;
    select token into tok from public.create_invitation('org_admin', orgA, null, null, 'zz_oa1@test.local');
    reset role; perform pg_temp.act(outsider, 'zz_out@test.local');
    begin perform public.accept_invitation(tok); r := r || 'FAIL outsider accepted oa1 invite' || E'\n';
    exception when others then r := r || 'ok   wrong email rejected (' || sqlerrm || ')' || E'\n'; end;
    reset role; perform pg_temp.act(oa1, 'zz_oa1@test.local'); perform public.accept_invitation(tok);
    begin perform public.accept_invitation(tok); r := r || 'FAIL invite reused' || E'\n';
    exception when others then r := r || 'ok   reuse rejected (' || sqlerrm || ')' || E'\n'; end;
    reset role; perform pg_temp.act(sa, 'zz_sa@test.local');
    select token into tok from public.create_invitation('org_admin', orgB, null, null, 'zz_oa2@test.local');
    reset role; perform pg_temp.act(oa2, 'zz_oa2@test.local'); perform public.accept_invitation(tok);

    reset role; perform pg_temp.act(oa1, 'zz_oa1@test.local');
    insert into public.schools (name, school_code, email, organization_id, auth_user_id)
    values ('ZZ School A', 'ZZSCHA', 'zz_scha@test.local', orgA, oa1) returning id into schA;
    select count(*) into n1 from public.schools where id = schA and auth_user_id is null;
    r := r || case when n1 = 1 then 'ok  ' else 'FAIL' end || ' org admin cannot set legacy school login' || E'\n';
    begin
        insert into public.schools (name, school_code, email, organization_id) values ('ZZ Bad', 'ZZBAD', 'zz_bad@test.local', orgB);
        r := r || 'FAIL org A admin created school in org B' || E'\n';
    exception when others then r := r || 'ok   cross-org school insert rejected' || E'\n'; end;
    select token into tok from public.create_invitation('school_admin', null, schA, null, 'zz_sadm@test.local');
    reset role; perform pg_temp.act(sadm, 'zz_sadm@test.local'); perform public.accept_invitation(tok);

    insert into public.school_classes (school_id, class_name, grade) values (schA, 'Grade 6 - A', '6') returning id, join_code into c1, code1;
    insert into public.school_classes (school_id, class_name, grade) values (schA, 'Grade 6 - B', '6') returning id into c2;
    begin
        update public.schools set status = 'inactive' where id = schA;
        r := r || 'FAIL principal deactivated own school' || E'\n';
    exception when others then r := r || 'ok   principal cannot deactivate school' || E'\n'; end;
    select token into tok from public.create_invitation('teacher', null, null, c1, 'zz_t1@test.local');
    reset role; perform pg_temp.act(t1, 'zz_t1@test.local'); perform public.accept_invitation(tok);
    reset role; perform pg_temp.act(sadm, 'zz_sadm@test.local');
    select token into tok from public.create_invitation('teacher', null, schA, null, null, 20);
    reset role; perform pg_temp.act(t2, 'zz_t2@test.local'); perform public.accept_invitation(tok);
    reset role; perform pg_temp.act(sadm, 'zz_sadm@test.local');
    perform public.assign_teacher_to_class(t2, c2);

    reset role; perform pg_temp.act(s1, 'zz_s1@test.local');
    j := public.join_class_by_code(code1, false);
    r := r || case when j->>'error' = 'parent_consent_required' then 'ok  ' else 'FAIL' end || ' join without parent consent refused' || E'\n';
    j := public.join_class_by_code(lower(code1), true);
    r := r || case when j->>'student_code' like 'MC-%' then 'ok  ' else 'FAIL' end || ' s1 joined by code, Student ID ' || coalesce(j->>'student_code', '-') || E'\n';
    reset role; perform pg_temp.act(t2, 'zz_t2@test.local');
    select token into tok from public.create_invitation('student', null, null, c2);
    begin
        perform public.create_invitation('student', null, null, c1);
        r := r || 'FAIL t2 invited into t1 class' || E'\n';
    exception when others then r := r || 'ok   teacher cannot invite into another class' || E'\n'; end;
    reset role; perform pg_temp.act(s2, 'zz_s2@test.local'); perform public.accept_invitation(tok, true);

    reset role; perform pg_temp.act(oa2, 'zz_oa2@test.local');
    insert into public.schools (name, school_code, email, organization_id) values ('ZZ School B', 'ZZSCHB', 'zz_schb@test.local', orgB) returning id into schB;
    insert into public.school_classes (school_id, class_name) values (schB, 'Class 7') returning id, join_code into cb, codeB;
    reset role; perform pg_temp.act(s3, 'zz_s3@test.local'); perform public.join_class_by_code(codeB, true);

    reset role; perform pg_temp.act(s1, 'zz_s1@test.local');
    update public.profiles set role = 'super_admin', student_code = 'HACK', school_id = schB, school_class_id = cb where id = s1;
    begin
        insert into public.memberships (user_id, role, school_id) values (s1, 'school_admin', schA);
        r := r || 'FAIL student inserted membership' || E'\n';
    exception when others then r := r || 'ok   direct membership insert rejected' || E'\n'; end;
    reset role;
    select role, student_code into p from public.profiles where id = s1;
    r := r || case when p.role = 'student' and p.student_code like 'MC-%' then 'ok  ' else 'FAIL' end || ' student could not change own role / Student ID' || E'\n';

    r := r || E'\nuser   role          profiles schools classes orgs\n';
    for u in select * from (values (sa,'sa'),(oa1,'oa1'),(oa2,'oa2'),(sadm,'sadm'),(t1,'t1'),(t2,'t2'),
                                   (s1,'s1'),(s2,'s2'),(s3,'s3'),(outsider,'out')) x(id, n) loop
        select role into p from public.profiles where id = u.id;
        perform pg_temp.act(u.id, 'zz_' || u.n || '@test.local');
        select count(*) into n1 from public.profiles where username like 'zz_test_%';
        select count(*) into n2 from public.schools where school_code like 'ZZ%';
        select count(*) into n3 from public.school_classes where school_id in (schA, schB);
        select count(*) into n4 from public.organizations where name like 'ZZ%';
        reset role;
        r := r || rpad(u.n, 7) || rpad(p.role, 14) || rpad(n1::text, 9) || rpad(n2::text, 8) || rpad(n3::text, 8) || n4::text || E'\n';
    end loop;

    perform pg_temp.act(sa, 'zz_sa@test.local');
    update public.organizations set status = 'inactive' where id = orgA;
    reset role; perform pg_temp.act(oa1, 'zz_oa1@test.local');
    select count(*) into n1 from public.schools where school_code like 'ZZ%';
    reset role;
    r := r || E'\n' || case when n1 = 0 then 'ok  ' else 'FAIL' end || ' deactivated org loses access' || E'\n';

    perform pg_temp.act(sa, 'zz_sa@test.local');
    update public.organizations set status = 'active' where id = orgA;
    reset role; perform pg_temp.act(sadm, 'zz_sadm@test.local');
    perform public.archive_class(c1);
    reset role;
    select count(*) into n1 from public.memberships where class_id = c1 and status = 'active';
    r := r || case when n1 = 0 then 'ok  ' else 'FAIL' end || ' archived class has no active members' || E'\n';

    raise exception E'HIERARCHY TEST (rolled back)\n%', r;
end $t$;
