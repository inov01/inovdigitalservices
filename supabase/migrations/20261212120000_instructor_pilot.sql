begin;

create table public.instructor_profiles (
  user_id uuid primary key references public.freelance_profiles(user_id) on delete cascade,
  invited_by uuid references auth.users(id) on delete set null,
  invited_at timestamptz not null default now(),
  status text not null default 'invited' check (status in ('invited','pending','approved','rejected','suspended')),
  topic text check (char_length(topic) between 3 and 250),
  experience text check (char_length(experience) between 10 and 2000),
  example_url text check (char_length(example_url) <= 500 and example_url ~ '^https://[^[:space:]]+$'),
  rate_bps integer check (rate_bps between 0 and 10000),
  updated_at timestamptz not null default now(),
  check (status = 'invited' or (topic is not null and experience is not null and example_url is not null))
);

create table public.instructor_decisions (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.instructor_profiles(user_id) on delete cascade,
  reviewer_id uuid references auth.users(id) on delete set null,
  status text not null check (status in ('approved','rejected','suspended')),
  note text check (char_length(note) <= 1000),
  decided_at timestamptz not null default now()
);

create table public.instructor_terms (
  version text primary key check (version ~ '^[A-Za-z0-9._-]{1,40}$'),
  body text not null check (char_length(btrim(body)) between 1 and 25000),
  published_at timestamptz not null default now()
);

create table public.instructor_settings (
  singleton boolean primary key default true check (singleton),
  active_terms_version text references public.instructor_terms(version),
  default_rate_bps integer not null default 8500 check (default_rate_bps between 0 and 10000)
);
insert into public.instructor_settings default values;

create table public.instructor_acceptances (
  user_id uuid references public.instructor_profiles(user_id) on delete cascade,
  terms_version text references public.instructor_terms(version),
  accepted_at timestamptz not null default now(),
  primary key (user_id, terms_version)
);

-- Private foundations only: this migration intentionally exposes no checkout or payment mutation.
create table learning.marketplace_courses (
  formation_id text primary key references learning.courses(formation_id),
  instructor_id uuid not null references public.instructor_profiles(user_id),
  rate_bps integer check (rate_bps between 0 and 10000),
  sales_enabled boolean not null default false,
  unique (formation_id, instructor_id)
);

create table learning.marketplace_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  formation_id text not null,
  instructor_id uuid not null,
  foreign key (formation_id, instructor_id) references learning.marketplace_courses(formation_id, instructor_id),
  provider text not null default 'paym_plop_plop' check (provider = 'paym_plop_plop'),
  provider_reference text,
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  amount_minor bigint not null check (amount_minor between 1 and 1000000000000),
  commission_base_minor bigint not null check (commission_base_minor between 0 and amount_minor),
  rate_bps integer not null check (rate_bps between 0 and 10000),
  instructor_share_minor bigint generated always as ((commission_base_minor * rate_bps + 5000) / 10000) stored,
  status text not null default 'pending' check (status in ('pending','paid','failed','partially_refunded','refunded')),
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  unique (provider, provider_reference),
  check (status not in ('paid','partially_refunded','refunded') or (provider_reference is not null and paid_at is not null))
);

create function learning.set_marketplace_order_rate()
returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_op = 'UPDATE' then
    if row(new.formation_id, new.instructor_id, new.provider, new.currency, new.amount_minor, new.commission_base_minor, new.rate_bps)
      is distinct from row(old.formation_id, old.instructor_id, old.provider, old.currency, old.amount_minor, old.commission_base_minor, old.rate_bps)
    then raise exception 'commercial snapshot is immutable' using errcode = '22023'; end if;
    return new;
  end if;

  select coalesce(c.rate_bps, p.rate_bps, s.default_rate_bps) into new.rate_bps
  from learning.marketplace_courses c
  join public.instructor_profiles p on p.user_id = c.instructor_id
  join public.freelance_profiles f on f.user_id = p.user_id
  cross join public.instructor_settings s
  join public.instructor_acceptances a on a.user_id = p.user_id and a.terms_version = s.active_terms_version
  where c.formation_id = new.formation_id and c.instructor_id = new.instructor_id and c.sales_enabled
    and p.status = 'approved' and f.status = 'approved';
  if not found then raise exception 'course not available for sale' using errcode = '22023'; end if;
  if new.status <> 'pending' or new.user_id is null then
    raise exception 'new order must be pending and have a buyer' using errcode = '22023';
  end if;
  return new;
end;
$$;
revoke all on function learning.set_marketplace_order_rate() from public, anon, authenticated;
create trigger marketplace_order_rate before insert or update on learning.marketplace_orders
for each row execute function learning.set_marketplace_order_rate();

alter table public.instructor_profiles enable row level security;
alter table public.instructor_decisions enable row level security;
alter table public.instructor_terms enable row level security;
alter table public.instructor_settings enable row level security;
alter table public.instructor_acceptances enable row level security;
alter table learning.marketplace_courses enable row level security;
alter table learning.marketplace_orders enable row level security;
revoke all on public.instructor_profiles, public.instructor_decisions, public.instructor_terms,
  public.instructor_settings, public.instructor_acceptances, learning.marketplace_courses,
  learning.marketplace_orders from public, anon, authenticated;
grant select on public.instructor_profiles, public.instructor_settings to service_role;

create function public.get_instructor_account()
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('status', p.status,
    'terms', case when p.status = 'approved' and t.version is not null then
      jsonb_build_object('version', t.version, 'body', t.body, 'accepted', a.accepted_at is not null) end)
  from public.instructor_profiles p
  join public.freelance_profiles f on f.user_id = p.user_id and f.status = 'approved'
  join auth.users u on u.id = p.user_id and u.email_confirmed_at is not null
  cross join public.instructor_settings s
  left join public.instructor_terms t on t.version = s.active_terms_version
  left join public.instructor_acceptances a on a.user_id = p.user_id and a.terms_version = t.version
  where p.user_id = auth.uid();
$$;

create function public.submit_instructor_application(p_topic text, p_experience text, p_example_url text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.instructor_profiles p
  set topic = btrim(p_topic), experience = btrim(p_experience), example_url = btrim(p_example_url),
      status = 'pending', updated_at = now()
  where p.user_id = auth.uid() and p.status = 'invited'
    and exists (select 1 from public.freelance_profiles f where f.user_id = p.user_id and f.status = 'approved')
    and exists (select 1 from auth.users u where u.id = p.user_id and u.email_confirmed_at is not null);
  if not found then raise exception 'instructor invitation required' using errcode = '42501'; end if;
end;
$$;

create function public.accept_instructor_terms(p_version text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from public.instructor_settings where singleton and active_terms_version = p_version for share;
  if not found then raise exception 'current terms required' using errcode = '22023'; end if;
  perform 1 from public.instructor_profiles p
  join public.freelance_profiles f on f.user_id = p.user_id and f.status = 'approved'
  join auth.users u on u.id = p.user_id and u.email_confirmed_at is not null
  where p.user_id = auth.uid() and p.status = 'approved' for share of p, f;
  if not found then raise exception 'approved instructor required' using errcode = '42501'; end if;
  insert into public.instructor_acceptances(user_id, terms_version) values (auth.uid(), p_version) on conflict do nothing;
end;
$$;

create function public.admin_invite_instructor(p_user uuid, p_actor uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  insert into public.instructor_profiles(user_id, invited_by)
  select f.user_id, p_actor from public.freelance_profiles f
  join auth.users u on u.id = f.user_id and u.email_confirmed_at is not null
  where f.user_id = p_user and f.status = 'approved';
  if not found then raise exception 'approved collaborator required' using errcode = '22023'; end if;
end;
$$;

create function public.admin_review_instructor(p_user uuid, p_actor uuid, p_status text, p_expected text, p_note text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.instructor_profiles p set status = p_status, updated_at = now()
  where p.user_id = p_user and p.status = p_expected
    and ((p_expected = 'pending' and p_status in ('approved','rejected'))
      or (p_expected = 'approved' and p_status = 'suspended')
      or (p_expected in ('suspended','rejected') and p_status = 'approved'))
    and (p_status <> 'approved' or exists (select 1 from public.freelance_profiles f
      join auth.users u on u.id = f.user_id and u.email_confirmed_at is not null
      where f.user_id = p_user and f.status = 'approved'));
  if not found then raise exception 'instructor status changed or transition denied' using errcode = '22023'; end if;
  insert into public.instructor_decisions(user_id, reviewer_id, status, note)
  values (p_user, p_actor, p_status, nullif(btrim(p_note), ''));
end;
$$;

create function public.admin_publish_instructor_terms(p_version text, p_body text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  insert into public.instructor_terms(version, body) values (p_version, btrim(p_body));
  update public.instructor_settings set active_terms_version = p_version where singleton;
end;
$$;

revoke all on function public.get_instructor_account(), public.submit_instructor_application(text,text,text),
  public.accept_instructor_terms(text), public.admin_invite_instructor(uuid,uuid),
  public.admin_review_instructor(uuid,uuid,text,text,text), public.admin_publish_instructor_terms(text,text)
  from public, anon, authenticated;
grant execute on function public.get_instructor_account(), public.submit_instructor_application(text,text,text),
  public.accept_instructor_terms(text) to authenticated;
grant execute on function public.admin_invite_instructor(uuid,uuid), public.admin_review_instructor(uuid,uuid,text,text,text),
  public.admin_publish_instructor_terms(text,text) to service_role;

commit;
