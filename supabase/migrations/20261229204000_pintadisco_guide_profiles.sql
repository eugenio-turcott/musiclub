begin;

set local lock_timeout = '4s';

create table public.pintadisco_guide_profiles (
  id integer generated always as identity primary key,
  previous_id integer references public.pintadisco_guide_profiles(id),
  settings jsonb not null check (jsonb_typeof(settings) = 'object'),
  note text not null default '' check (char_length(note) <= 180),
  created_by uuid not null,
  created_at timestamptz not null default now(),
  started_at timestamptz,
  completed_at timestamptz,
  run_id text,
  progress jsonb
);

create unique index pintadisco_guide_profiles_previous_idx
  on public.pintadisco_guide_profiles (coalesce(previous_id, 0));

alter table public.pintadisco_guide_profiles enable row level security;
revoke all on public.pintadisco_guide_profiles from public, anon, authenticated;
grant select, insert, update on public.pintadisco_guide_profiles to service_role;

alter table public.pintadisco_guides
  add column attempted_algorithm text,
  add column attempted_error text,
  add column attempted_at timestamptz;

commit;
