-- Run after the three migrations on a test database; fixtures are rolled back.
begin;
insert into auth.users(id, email, email_confirmed_at) values
  ('a0000000-0000-4000-8000-000000000001','instructor-test@example.test',now()),
  ('a0000000-0000-4000-8000-000000000002','buyer-test@example.test',now()),
  ('a0000000-0000-4000-8000-000000000003','admin-test@example.test',now());

insert into public.freelance_terms(version, body) values ('instructor-fixture-freelance','Fixture only.');
insert into public.freelance_profiles(user_id,display_name,profession,skills,experience_years,portfolio_links,languages,availability,bio,status,terms_version)
values ('a0000000-0000-4000-8000-000000000001','Test formateur','Design','Graphisme',5,
  array['https://example.test'],'Français','En semaine','Une biographie de test.','approved','instructor-fixture-freelance');

set local role authenticated;
select set_config('request.jwt.claim.sub','a0000000-0000-4000-8000-000000000001',true);
do $$
begin
  if has_function_privilege('public.admin_invite_instructor(uuid,uuid)','execute')
    or has_function_privilege('public.admin_review_instructor(uuid,uuid,text,text,text)','execute')
    or has_table_privilege('public.instructor_profiles','select') then
    raise exception 'admin surface exposed';
  end if;
  begin
    perform public.submit_instructor_application('Design','Je donne des cours.','https://example.test');
    raise exception 'accepted without an invitation';
  exception when insufficient_privilege then null;
  end;
end;
$$;
reset role;

set local role service_role;
select public.admin_invite_instructor('a0000000-0000-4000-8000-000000000001','a0000000-0000-4000-8000-000000000003');
select public.admin_publish_instructor_terms('instructor-fixture-v1','Test only.');
reset role;
set local role authenticated;
select public.submit_instructor_application('Design','Je donne des cours.','https://example.test');
select set_config('request.jwt.claim.sub','a0000000-0000-4000-8000-000000000002',true);
do $$ begin
  if public.get_instructor_account() is not null then raise exception 'another account could see an application'; end if;
end $$;
reset role;

set local role service_role;
select public.admin_review_instructor('a0000000-0000-4000-8000-000000000001','a0000000-0000-4000-8000-000000000003','approved','pending','Fixture review');
do $$ begin
  begin
    perform public.admin_review_instructor('a0000000-0000-4000-8000-000000000001','a0000000-0000-4000-8000-000000000003','rejected','pending','Stale decision');
    raise exception 'stale decision accepted';
  exception when invalid_parameter_value then null;
  end;
end $$;
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub','a0000000-0000-4000-8000-000000000001',true);
select public.accept_instructor_terms('instructor-fixture-v1');
do $$ begin
  if public.get_instructor_account() #>> '{terms,accepted}' is distinct from 'true' then
    raise exception 'acceptance was not recorded';
  end if;
end $$;
reset role;

insert into learning.courses(formation_id) values ('instructor-fixture-course');
insert into learning.marketplace_courses(formation_id,instructor_id)
values ('instructor-fixture-course','a0000000-0000-4000-8000-000000000001');
do $$
declare
  instructor constant uuid := 'a0000000-0000-4000-8000-000000000001';
  buyer constant uuid := 'a0000000-0000-4000-8000-000000000002';
  order_id uuid;
  rate integer;
  share bigint;
begin
  begin
    insert into learning.marketplace_orders (user_id, formation_id, instructor_id, currency, amount_minor, commission_base_minor)
    values (buyer,'instructor-fixture-course',instructor,'HTG',10001,10001);
    raise exception 'disabled course could be purchased';
  exception when invalid_parameter_value then null;
  end;
  update learning.marketplace_courses set sales_enabled = true where formation_id = 'instructor-fixture-course';
  insert into learning.marketplace_orders (user_id, formation_id, instructor_id, currency, amount_minor, commission_base_minor, rate_bps)
  values (buyer,'instructor-fixture-course',instructor,'HTG',10001,10001,2500)
  returning id, rate_bps, instructor_share_minor into order_id, rate, share;
  if rate <> 8500 or share <> 8501 then raise exception '85 percent snapshot was not computed server-side'; end if;
  update public.instructor_settings set default_rate_bps = 7000 where singleton;
  if (select instructor_share_minor from learning.marketplace_orders where id = order_id) <> 8501 then
    raise exception 'past order was recalculated';
  end if;
  begin
    update learning.marketplace_orders set rate_bps = 7000 where id = order_id;
    raise exception 'snapshot was writable';
  exception when invalid_parameter_value then null;
  end;
  if exists (select 1 from learning.enrollments where user_id = buyer) then raise exception 'pending order granted access'; end if;
end;
$$;
rollback;
