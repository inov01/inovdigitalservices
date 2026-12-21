begin;

-- Keep learning data off the public API. Only the narrowly scoped RPCs below
-- are exposed; the existing catalogue and referral profiles are unchanged.
create schema learning;
revoke all on schema learning from public, anon, authenticated;

create table learning.courses (
  formation_id text primary key check (formation_id ~ '^[A-Za-z0-9_-]{1,80}$'),
  allow_self_enrollment boolean not null default false
);

create table learning.enrollments (
  user_id uuid not null references auth.users (id) on delete cascade,
  formation_id text not null references learning.courses (formation_id),
  status text not null default 'active' check (status in ('active', 'revoked')),
  source text not null check (source in ('manual', 'paid', 'free')),
  enrolled_at timestamptz not null default now(),
  primary key (user_id, formation_id)
);

create table learning.chapters (
  id uuid primary key default gen_random_uuid(),
  formation_id text not null references learning.courses (formation_id),
  position integer not null check (position > 0),
  title text not null check (btrim(title) <> ''),
  youtube_video_id text not null check (youtube_video_id ~ '^[A-Za-z0-9_-]{11}$'),
  transcript text,
  published boolean not null default false,
  unique (formation_id, position),
  unique (formation_id, id)
);

create table learning.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid not null references learning.chapters (id) on delete cascade,
  question text not null check (btrim(question) <> ''),
  options text[] not null check (
    array_ndims(options) = 1 and array_lower(options, 1) = 1 and cardinality(options) = 4
    and array_position(options, null) is null
    and btrim(options[1]) <> '' and btrim(options[2]) <> ''
    and btrim(options[3]) <> '' and btrim(options[4]) <> ''
  ),
  correct_index smallint not null check (correct_index between 1 and 4),
  explanation text not null check (btrim(explanation) <> ''),
  status text not null default 'draft' check (status in ('draft', 'published'))
);

create table learning.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  formation_id text not null,
  chapter_id uuid not null,
  -- Server-only snapshot so edits to a question cannot change an open attempt.
  question_snapshot jsonb not null check (
    jsonb_typeof(question_snapshot) = 'array' and jsonb_array_length(question_snapshot) = 10
  ),
  score smallint check (score between 0 and 10),
  passed boolean generated always as (score >= 6.5) stored,
  started_at timestamptz not null default now(),
  submitted_at timestamptz,
  check ((submitted_at is null) = (score is null)),
  foreign key (user_id, formation_id) references learning.enrollments on delete cascade,
  foreign key (formation_id, chapter_id) references learning.chapters (formation_id, id)
);

create table learning.chapter_progress (
  user_id uuid not null,
  formation_id text not null,
  chapter_id uuid not null,
  video_completed_at timestamptz,
  quiz_passed_at timestamptz,
  manually_unlocked_at timestamptz,
  primary key (user_id, chapter_id),
  foreign key (user_id, formation_id) references learning.enrollments on delete cascade,
  foreign key (formation_id, chapter_id) references learning.chapters (formation_id, id)
);

alter table learning.courses enable row level security;
alter table learning.enrollments enable row level security;
alter table learning.chapters enable row level security;
alter table learning.quiz_questions enable row level security;
alter table learning.quiz_attempts enable row level security;
alter table learning.chapter_progress enable row level security;

-- Opt in by stable formation ID. Read title, order and pricing from the same
-- published catalogue as the public site, without exposing its replay links.
create view learning.catalogue as
select c.formation_id, k.value ->> 'title' as title,
       case when jsonb_typeof(k.value -> 'order') = 'number'
            then (k.value ->> 'order')::numeric else 0 end as display_order,
       (c.allow_self_enrollment and k.value -> 'free' = 'true'::jsonb
        and k.value -> 'price' = '0'::jsonb) as self_enroll
from learning.courses c
join public.kv_store_df4bb120 k on k.key = 'formation:' || c.formation_id
where k.value -> 'published' = 'true'::jsonb
  and k.value ->> 'id' = c.formation_id;

revoke all on all tables in schema learning from public, anon, authenticated;

create function public.get_learning_account()
returns jsonb
language plpgsql stable security definer
set search_path = ''
as $$
declare
  caller uuid := auth.uid();
  email_verified boolean;
begin
  if caller is null then
    raise exception 'authentication required' using errcode = '42501';
  end if;

  select coalesce((select u.email_confirmed_at is not null from auth.users u where u.id = caller), false)
    into email_verified;

  return jsonb_build_object(
    'role', case when exists (
      select 1 from learning.enrollments e where e.user_id = caller and e.status = 'active'
    ) then 'student' else 'user' end,
    'emailVerified', email_verified,
    'courses', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'id', c.formation_id, 'title', c.title,
          'status', case when e.status = 'active' then 'enrolled' else 'available' end
        ) order by (e.status is distinct from 'active'), c.display_order, c.formation_id
      )
      from learning.catalogue c
      left join learning.enrollments e on e.formation_id = c.formation_id and e.user_id = caller
      where e.status = 'active' or (e.user_id is null and c.self_enroll)
    ), '[]'::jsonb)
  );
end;
$$;

create function public.join_free_learning_course(course_id text)
returns jsonb
language plpgsql security definer
set search_path = ''
as $$
declare
  caller uuid := auth.uid();
begin
  if caller is null or not exists (
    select 1 from auth.users u where u.id = caller and u.email_confirmed_at is not null
  ) then
    raise exception 'verified account required' using errcode = '42501';
  end if;

  insert into learning.enrollments (user_id, formation_id, source)
  select caller, c.formation_id, 'free'
  from learning.catalogue c
  where c.formation_id = course_id and c.self_enroll
  on conflict (user_id, formation_id) do nothing;

  if not found and not exists (
    select 1 from learning.enrollments e join learning.catalogue c using (formation_id)
    where e.user_id = caller and e.formation_id = course_id and e.status = 'active'
  ) then
    raise exception 'course not available for self-enrollment' using errcode = '42501';
  end if;

  return public.get_learning_account();
end;
$$;

revoke execute on function public.get_learning_account() from public, anon, authenticated;
revoke execute on function public.join_free_learning_course(text) from public, anon, authenticated;
grant execute on function public.get_learning_account() to authenticated;
grant execute on function public.join_free_learning_course(text) to authenticated;

notify pgrst, 'reload schema';
commit;
