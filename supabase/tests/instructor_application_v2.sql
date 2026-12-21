-- Run after the instructor migrations; all fixtures are rolled back.
begin;
insert into auth.users(id, email, email_confirmed_at) values
  ('a1000000-0000-4000-8000-000000000001','instructor-v2-test@example.test',now()),
  ('a1000000-0000-4000-8000-000000000002','instructor-v2-other@example.test',now());
insert into public.freelance_terms(version, body) values ('instructor-v2-fixture','Fixture only.');
insert into public.freelance_profiles(user_id,display_name,profession,skills,experience_years,portfolio_links,languages,availability,bio,status,terms_version)
values ('a1000000-0000-4000-8000-000000000001','Test formateur v2','Design','Graphisme',5,
  array['https://example.test'],'Français','En semaine','Une biographie de test.','approved','instructor-v2-fixture');

set local role service_role;
select public.admin_invite_instructor('a1000000-0000-4000-8000-000000000001','a1000000-0000-4000-8000-000000000002');
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub','a1000000-0000-4000-8000-000000000001',true);
do $$
declare
  ok jsonb := '{"topic":"Créer un logo","category":"design","levels":["beginner"],"formats":["recorded","live"],
    "languages":["fr","ht"],"teaching":"informal","experience":"Dix ans de pratique en studio.","rights_confirmed":true}';
begin
  if has_function_privilege('public.instructor_choices(jsonb,text[],integer)','execute') then
    raise exception 'helper exposed';
  end if;
  -- every kind of bad input is refused and leaves the invitation untouched
  begin perform public.submit_instructor_application_v2(null); raise exception 'null accepted';
  exception when invalid_parameter_value then null; end;
  begin perform public.submit_instructor_application_v2(ok - 'rights_confirmed'); raise exception 'missing rights accepted';
  exception when invalid_parameter_value then null; end;
  begin perform public.submit_instructor_application_v2(ok || '{"category":"astrology"}'); raise exception 'unknown category accepted';
  exception when invalid_parameter_value then null; end;
  begin perform public.submit_instructor_application_v2(ok || '{"levels":[]}'); raise exception 'empty levels accepted';
  exception when invalid_parameter_value then null; end;
  begin perform public.submit_instructor_application_v2(ok || '{"formats":["recorded","telepathy"]}'); raise exception 'unknown format accepted';
  exception when invalid_parameter_value then null; end;
  begin perform public.submit_instructor_application_v2(ok || '{"example_url":"http://example.test"}'); raise exception 'insecure link accepted';
  exception when invalid_parameter_value then null; end;
  begin perform public.submit_instructor_application_v2(ok || '{"duration":"forever"}'); raise exception 'unknown duration accepted';
  exception when invalid_parameter_value then null; end;
end $$;
reset role;
do $$ begin
  if (select status from public.instructor_profiles where user_id = 'a1000000-0000-4000-8000-000000000001') <> 'invited' then
    raise exception 'a refused application changed the status';
  end if;
end $$;

-- a valid application with every optional question left empty
set local role authenticated;
select set_config('request.jwt.claim.sub','a1000000-0000-4000-8000-000000000001',true);
select public.submit_instructor_application_v2('{"topic":"  Créer un logo  ","category":"design","levels":["beginner","beginner"],
  "formats":["live","recorded"],"languages":["fr"],"teaching":"informal","experience":"Dix ans de pratique en studio.",
  "rights_confirmed":true,"duration":"","outline":"","example_url":"","audiences":[]}'::jsonb);
reset role;
do $$
declare p public.instructor_profiles;
begin
  select * into p from public.instructor_profiles where user_id = 'a1000000-0000-4000-8000-000000000001';
  if p.status <> 'pending' or p.topic <> 'Créer un logo' or p.example_url is not null then raise exception 'application not stored'; end if;
  if p.details -> 'levels' <> '["beginner"]'::jsonb or p.details -> 'formats' <> '["live","recorded"]'::jsonb then
    raise exception 'choices were not normalised';
  end if;
  if p.details ->> 'duration' is not null or p.details ->> 'outline' is not null then raise exception 'empty optional answers were stored'; end if;
  if p.details -> 'rights_confirmed' <> 'true'::jsonb then raise exception 'rights not recorded'; end if;
end $$;

-- the same invitation cannot be submitted twice, and strangers cannot submit
set local role authenticated;
select set_config('request.jwt.claim.sub','a1000000-0000-4000-8000-000000000001',true);
do $$ begin
  begin
    perform public.submit_instructor_application_v2('{"topic":"Autre","category":"design","levels":["beginner"],"formats":["live"],
      "languages":["fr"],"teaching":"none","experience":"Une expérience suffisante.","rights_confirmed":true}'::jsonb);
    raise exception 'resubmission accepted';
  exception when insufficient_privilege then null; end;
end $$;
select set_config('request.jwt.claim.sub','a1000000-0000-4000-8000-000000000002',true);
do $$ begin
  begin
    perform public.submit_instructor_application_v2('{"topic":"Autre","category":"design","levels":["beginner"],"formats":["live"],
      "languages":["fr"],"teaching":"none","experience":"Une expérience suffisante.","rights_confirmed":true}'::jsonb);
    raise exception 'uninvited account accepted';
  exception when insufficient_privilege then null; end;
end $$;
reset role;
rollback;
