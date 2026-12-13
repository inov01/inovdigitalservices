-- Run after the migration on a test database. All fixtures are rolled back.
begin;

insert into auth.users (id, email, email_confirmed_at) values
  ('4f322540-773d-4db8-bbe6-fd2607741401', 'free-a@example.test', now()),
  ('4f322540-773d-4db8-bbe6-fd2607741402', 'free-b@example.test', now()),
  ('4f322540-773d-4db8-bbe6-fd2607741403', 'free-c@example.test', null),
  ('4f322540-773d-4db8-bbe6-fd2607741404', 'free-admin@example.test', now());

select set_config('test.freelance_application', '{
  "user_id":"4f322540-773d-4db8-bbe6-fd2607741402","status":"approved","rate_bps":10000,
  "display_name":"Graphiste A","profession":"Graphiste","skills":"Illustration","experience_years":"5",
  "portfolio_links":["https://example.test/portfolio"],"languages":"Français","availability":"En semaine",
  "bio":"Identités graphiques et design éditorial.","terms_version":"test-v1","accepted":true
}', true);

set local role anon;
do $$
begin
  if has_function_privilege('public.get_freelance_account()', 'execute')
     or has_function_privilege('public.submit_freelance_application(jsonb)', 'execute') then
    raise exception 'anonymous access';
  end if;
end;
$$;
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub', '4f322540-773d-4db8-bbe6-fd2607741401', true);
do $$
begin
  if (public.get_freelance_account() -> 'terms') is distinct from 'null'::jsonb then
    raise exception 'expected closed applications before terms are published';
  end if;
  begin
    perform public.submit_freelance_application(current_setting('test.freelance_application')::jsonb);
    raise exception 'application accepted without published terms';
  exception when invalid_parameter_value then null;
  end;
end;
$$;
reset role;

set local role service_role;
select public.publish_freelance_terms('test-v1', 'Test conditions, not for production.');
reset role;

set local role authenticated;
do $$
declare
  form jsonb := current_setting('test.freelance_application')::jsonb;
begin
  if (public.get_freelance_account() #>> '{terms,version}') is distinct from 'test-v1' then
    raise exception 'missing active version';
  end if;
  begin
    perform public.submit_freelance_application(form || '{"accepted":false}');
    raise exception 'application accepted without consent';
  exception when invalid_parameter_value then null;
  end;
  begin
    perform public.submit_freelance_application(form || '{"portfolio_links":["javascript:alert(1)"]}');
    raise exception 'non-HTTPS portfolio accepted';
  exception when invalid_parameter_value then null;
  end;
  perform public.submit_freelance_application(form);
  begin
    perform public.submit_freelance_application(form);
    raise exception 'duplicate application accepted';
  exception when unique_violation then null;
  end;
  if (select status from public.freelance_profiles) is distinct from 'pending'
    or (select user_id from public.freelance_profiles) is distinct from auth.uid() then
    raise exception 'submission did not strictly use the caller and pending status';
  end if;
  begin
    update public.freelance_profiles set status = 'approved';
    raise exception 'self approval';
  exception when insufficient_privilege then null;
  end;
  begin
    perform rate_bps from public.freelance_profiles;
    raise exception 'read private profile data';
  exception when insufficient_privilege then null;
  end;
  begin
    perform note from public.freelance_reviews;
    raise exception 'read staff notes';
  exception when insufficient_privilege then null;
  end;
  if has_function_privilege('public.review_freelance_application(uuid,uuid,text,text,integer,text)', 'execute')
     or has_function_privilege('public.publish_freelance_terms(text,text)', 'execute') then
    raise exception 'candidate can use an admin RPC';
  end if;
end;
$$;

select set_config('request.jwt.claim.sub', '4f322540-773d-4db8-bbe6-fd2607741402', true);
do $$
begin
  if exists (select user_id from public.freelance_profiles)
     or public.get_freelance_account() -> 'status' is distinct from 'null'::jsonb then
    raise exception 'another user can see the application';
  end if;
end;
$$;

select set_config('request.jwt.claim.sub', '4f322540-773d-4db8-bbe6-fd2607741403', true);
do $$
begin
  begin
    perform public.submit_freelance_application(current_setting('test.freelance_application')::jsonb);
    raise exception 'unverified user can apply';
  exception when insufficient_privilege then null;
  end;
end;
$$;
reset role;

set local role service_role;
do $$
declare
  applicant constant uuid := '4f322540-773d-4db8-bbe6-fd2607741401';
  reviewer constant uuid := '4f322540-773d-4db8-bbe6-fd2607741404';
  event_id bigint;
begin
  if (select rate_bps from public.freelance_profiles where user_id = applicant) is not null then
    raise exception 'client supplied rate was saved';
  end if;
  event_id := public.review_freelance_application(applicant, reviewer, 'pending', 'approved', 4050, 'Internal.');
  if not exists (select 1 from public.freelance_reviews r where r.id = event_id and r.email_state = 'pending' and r.reviewed_by = reviewer) then
    raise exception 'approval was not audited or notification was not queued';
  end if;
  begin
    perform public.review_freelance_application(applicant, reviewer, 'pending', 'rejected', null, '');
    raise exception 'stale admin decision overwrote a later one';
  exception when invalid_parameter_value then null;
  end;
  if public.review_freelance_application(applicant, reviewer, 'approved', 'approved', 4500, '') is not null then
    raise exception 'rate-only edit generated an email event';
  end if;
  perform public.review_freelance_application(applicant, reviewer, 'approved', 'suspended', 4500, '');
  perform public.publish_freelance_terms('test-v2', 'New conditions.');
  if not exists (select 1 from public.freelance_profiles where user_id = applicant
    and status = 'suspended' and rate_bps = 4500 and terms_version = 'test-v1') then
    raise exception 'profile state, rate, or historical terms not preserved';
  end if;
end;
$$;
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub', '4f322540-773d-4db8-bbe6-fd2607741402', true);
do $$
begin
  begin
    perform public.submit_freelance_application(current_setting('test.freelance_application')::jsonb);
    raise exception 'stale terms accepted';
  exception when invalid_parameter_value then null;
  end;
end;
$$;
rollback;
