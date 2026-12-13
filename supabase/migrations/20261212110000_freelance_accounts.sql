begin;

create table public.freelance_terms (
  version text primary key check (version ~ '^[A-Za-z0-9._-]{1,40}$'),
  body text not null check (length(btrim(body)) between 1 and 25000),
  published_at timestamptz not null default now()
);

create table public.freelance_settings (
  singleton boolean primary key default true check (singleton),
  active_terms_version text references public.freelance_terms (version),
  default_rate_bps smallint check (default_rate_bps between 0 and 10000)
);
insert into public.freelance_settings (singleton) values (true);

create table public.freelance_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (length(btrim(display_name)) between 2 and 120),
  profession text not null check (length(btrim(profession)) between 2 and 100),
  skills text not null check (length(btrim(skills)) between 2 and 500),
  experience_years smallint not null check (experience_years between 0 and 80),
  portfolio_links text[] not null check (cardinality(portfolio_links) between 1 and 5),
  languages text not null check (length(btrim(languages)) between 2 and 200),
  availability text not null check (length(btrim(availability)) between 2 and 180),
  bio text not null check (length(btrim(bio)) between 10 and 800),
  status text not null default 'pending' check (status in ('pending', 'approved', 'suspended', 'rejected')),
  rate_bps smallint check (rate_bps between 0 and 10000),
  terms_version text not null references public.freelance_terms (version),
  terms_accepted_at timestamptz not null default now()
);

create table public.freelance_reviews (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.freelance_profiles (user_id) on delete cascade,
  reviewed_by uuid references auth.users (id) on delete set null,
  status text not null check (status in ('approved', 'suspended', 'rejected')),
  note text check (length(note) <= 1000),
  created_at timestamptz not null default now(),
  email_state text not null default 'pending' check (email_state in ('pending', 'sending', 'sent', 'failed')),
  email_attempted_at timestamptz
);
create index freelance_reviews_user_idx on public.freelance_reviews (user_id, id desc);
create index freelance_profiles_status_idx on public.freelance_profiles (status, terms_accepted_at desc, user_id);

alter table public.freelance_terms enable row level security;
alter table public.freelance_settings enable row level security;
alter table public.freelance_profiles enable row level security;
alter table public.freelance_reviews enable row level security;

revoke all on public.freelance_terms, public.freelance_settings, public.freelance_profiles, public.freelance_reviews
  from public, anon, authenticated;
grant select (user_id, status) on public.freelance_profiles to authenticated;
create policy freelance_own_status on public.freelance_profiles
  for select to authenticated using (user_id = (select auth.uid()));
grant select, update on public.freelance_settings, public.freelance_reviews to service_role;
grant select on public.freelance_profiles, public.freelance_terms to service_role;

create function public.get_freelance_account()
returns jsonb
language sql stable security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'status', p.status,
    'terms', case when t.version is not null
      then jsonb_build_object('version', t.version, 'body', t.body) end
  )
  from auth.users u
  cross join public.freelance_settings s
  left join public.freelance_profiles p on p.user_id = u.id
  left join public.freelance_terms t on t.version = s.active_terms_version
  where u.id = (select auth.uid());
$$;

create function public.submit_freelance_application(application jsonb)
returns void
language plpgsql security definer
set search_path = ''
as $$
declare
  caller uuid := auth.uid();
  current_terms text;
  links text[];
  years text := application ->> 'experience_years';
begin
  if caller is null or not exists (
    select 1 from auth.users u where u.id = caller and u.email_confirmed_at is not null
  ) then
    raise exception 'verified_account_required' using errcode = '42501';
  end if;

  select active_terms_version into current_terms
    from public.freelance_settings where singleton for share;
  if current_terms is null or current_terms is distinct from application ->> 'terms_version'
    or application -> 'accepted' is distinct from 'true'::jsonb then
    raise exception 'current_terms_required' using errcode = '22023';
  end if;

  if jsonb_typeof(application -> 'portfolio_links') is distinct from 'array'
    or years is null or years !~ '^[0-9]{1,2}$' then
    raise exception 'invalid_application' using errcode = '22023';
  end if;
  if jsonb_array_length(application -> 'portfolio_links') not between 1 and 5 then
    raise exception 'invalid_portfolio' using errcode = '22023';
  end if;
  select array_agg(btrim(value)) into links from jsonb_array_elements_text(application -> 'portfolio_links');
  if exists (select 1 from unnest(links) as link
    where link is null or length(link) > 500 or link !~* '^https://[a-z0-9.-]+(:[0-9]{1,5})?([/?#][^[:space:]\\]*)?$') then
    raise exception 'invalid_portfolio' using errcode = '22023';
  end if;

  insert into public.freelance_profiles
    (user_id, display_name, profession, skills, experience_years, portfolio_links, languages, availability, bio, terms_version)
  values (caller, btrim(application ->> 'display_name'), btrim(application ->> 'profession'),
    btrim(application ->> 'skills'), years::smallint, links, btrim(application ->> 'languages'),
    btrim(application ->> 'availability'), btrim(application ->> 'bio'), current_terms);
end;
$$;

create function public.publish_freelance_terms(new_version text, new_body text)
returns void
language plpgsql security definer
set search_path = ''
as $$
begin
  insert into public.freelance_terms (version, body) values (btrim(new_version), btrim(new_body));
  update public.freelance_settings set active_terms_version = btrim(new_version) where singleton;
end;
$$;

create function public.review_freelance_application(
  applicant uuid, reviewer uuid, expected_status text, next_status text, new_rate_bps integer, internal_note text
)
returns bigint
language plpgsql security definer
set search_path = ''
as $$
declare
  prior text;
  event_id bigint;
begin
  select status into prior from public.freelance_profiles where user_id = applicant for update;
  if not found or prior is distinct from expected_status then
    raise exception 'application_changed' using errcode = '22023';
  end if;
  if next_status is null or not (
    next_status = prior
    or (prior = 'pending' and next_status in ('approved', 'rejected'))
    or (prior = 'approved' and next_status = 'suspended')
    or (prior in ('suspended', 'rejected') and next_status = 'approved')
  ) then
    raise exception 'invalid_status_transition' using errcode = '22023';
  end if;
  update public.freelance_profiles set status = next_status, rate_bps = new_rate_bps where user_id = applicant;
  if prior = next_status then return null; end if;

  insert into public.freelance_reviews (user_id, reviewed_by, status, note)
    values (applicant, reviewer, next_status, nullif(btrim(internal_note), ''))
    returning id into event_id;
  return event_id;
end;
$$;

revoke execute on function public.get_freelance_account(),
  public.submit_freelance_application(jsonb), public.publish_freelance_terms(text, text),
  public.review_freelance_application(uuid, uuid, text, text, integer, text) from public, anon, authenticated;
grant execute on function public.get_freelance_account(), public.submit_freelance_application(jsonb) to authenticated;
grant execute on function public.publish_freelance_terms(text, text),
  public.review_freelance_application(uuid, uuid, text, text, integer, text) to service_role;

notify pgrst, 'reload schema';
commit;
