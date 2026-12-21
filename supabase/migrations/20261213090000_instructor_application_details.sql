begin;

-- The instructor application is richer than the collaborator one: most answers are
-- choices, several are optional. They live in one validated JSON document so the
-- questions can evolve without a migration per field. Topic and experience stay
-- columns because the admin screens and existing rows already use them.
alter table public.instructor_profiles
  add column details jsonb not null default '{}'::jsonb check (jsonb_typeof(details) = 'object');

-- The example link becomes optional: a first-time instructor may not have content yet.
do $$
declare
  old_check text;
begin
  select conname into old_check from pg_constraint
  where conrelid = 'public.instructor_profiles'::regclass and contype = 'c'
    and pg_get_constraintdef(oid) ilike '%example_url IS NOT NULL%';
  if old_check is null then raise exception 'expected instructor_profiles example_url check not found'; end if;
  execute format('alter table public.instructor_profiles drop constraint %I', old_check);
end;
$$;
alter table public.instructor_profiles add constraint instructor_profiles_submitted_core
  check (status = 'invited' or (topic is not null and experience is not null));

create function public.instructor_choices(p_value jsonb, p_allowed text[], p_min integer)
returns text[] language plpgsql immutable set search_path = '' as $$
declare
  picked text[];
begin
  if p_value is null or jsonb_typeof(p_value) <> 'array' then
    picked := '{}';
  elsif jsonb_array_length(p_value) > 20 then
    raise exception 'too many choices' using errcode = '22023';
  else
    select coalesce(array_agg(distinct x order by x), '{}') into picked from jsonb_array_elements_text(p_value) as x;
  end if;
  if cardinality(picked) < p_min or not (picked <@ p_allowed) then
    raise exception 'invalid choices' using errcode = '22023';
  end if;
  return picked;
end;
$$;

create function public.submit_instructor_application_v2(p_application jsonb)
returns void language plpgsql security definer set search_path = '' as $$
declare
  a jsonb := p_application;
  v_topic text;
  v_experience text;
  v_example text;
  v_outline text;
  v_notes text;
  v_category text;
  v_teaching text;
  v_duration text;
  v_production text;
  v_start text;
  v_levels text[];
  v_formats text[];
  v_languages text[];
  v_audiences text[];
begin
  if a is null or jsonb_typeof(a) <> 'object' then
    raise exception 'invalid application' using errcode = '22023';
  end if;
  v_topic := btrim(coalesce(a ->> 'topic', ''));
  v_experience := btrim(coalesce(a ->> 'experience', ''));
  v_example := nullif(btrim(coalesce(a ->> 'example_url', '')), '');
  v_outline := nullif(btrim(coalesce(a ->> 'outline', '')), '');
  v_notes := nullif(btrim(coalesce(a ->> 'notes', '')), '');
  if char_length(v_topic) not between 3 and 250
    or char_length(v_experience) not between 10 and 2000
    or char_length(coalesce(v_outline, '')) > 1500
    or char_length(coalesce(v_notes, '')) > 1000
    or (v_example is not null and (char_length(v_example) > 500 or v_example !~ '^https://[^[:space:]]+$')) then
    raise exception 'invalid application text' using errcode = '22023';
  end if;
  if a ->> 'rights_confirmed' is distinct from 'true' then
    raise exception 'rights confirmation required' using errcode = '22023';
  end if;

  v_category := a ->> 'category';
  v_teaching := a ->> 'teaching';
  v_duration := nullif(a ->> 'duration', '');
  v_production := nullif(a ->> 'production', '');
  v_start := nullif(a ->> 'start', '');
  if v_category is null or v_category <> all (array['design','branding','video','motion','web','marketing','business','photo','language','other'])
    or v_teaching is null or v_teaching <> all (array['none','informal','regular','years'])
    or (v_duration is not null and v_duration <> all (array['under2','two_to_five','five_to_ten','over10','unknown']))
    or (v_production is not null and v_production <> all (array['self_phone','self_equipment','need_help']))
    or (v_start is not null and v_start <> all (array['month','quarter','later'])) then
    raise exception 'invalid application choice' using errcode = '22023';
  end if;
  v_levels := public.instructor_choices(a -> 'levels', array['beginner','intermediate','advanced'], 1);
  v_formats := public.instructor_choices(a -> 'formats', array['recorded','live','workshop','coaching'], 1);
  v_languages := public.instructor_choices(a -> 'languages', array['fr','en','es','ht','pt','it','de','ar'], 1);
  v_audiences := public.instructor_choices(a -> 'audiences', array['individuals','students','entrepreneurs','professionals','organisations'], 0);

  update public.instructor_profiles p
  set topic = v_topic, experience = v_experience, example_url = v_example,
      details = jsonb_strip_nulls(jsonb_build_object(
        'category', v_category, 'levels', to_jsonb(v_levels), 'formats', to_jsonb(v_formats),
        'languages', to_jsonb(v_languages), 'audiences', to_jsonb(v_audiences), 'teaching', v_teaching,
        'duration', v_duration, 'production', v_production, 'start', v_start,
        'outline', v_outline, 'notes', v_notes, 'rights_confirmed', true)),
      status = 'pending', updated_at = now()
  where p.user_id = auth.uid() and p.status = 'invited'
    and exists (select 1 from public.freelance_profiles f where f.user_id = p.user_id and f.status = 'approved')
    and exists (select 1 from auth.users u where u.id = p.user_id and u.email_confirmed_at is not null);
  if not found then raise exception 'instructor invitation required' using errcode = '42501'; end if;
end;
$$;

revoke all on function public.instructor_choices(jsonb, text[], integer) from public, anon, authenticated;
revoke all on function public.submit_instructor_application_v2(jsonb) from public, anon, authenticated;
grant execute on function public.submit_instructor_application_v2(jsonb) to authenticated;

commit;
