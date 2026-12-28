begin;

create table public.pintudisco_rounds (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  album_id uuid not null,
  artwork_url text not null,
  mode text not null check (mode in ('easy', 'hard')),
  level smallint not null check (level in (1, 2, 3)),
  score smallint check (score between 0 and 100),
  shape smallint check (shape between 0 and 100),
  color smallint check (color between 0 and 100),
  composition smallint check (composition between 0 and 100),
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  xp int generated always as (
    ((case level when 1 then 500 when 2 then 100 else 2000 end)
    + (case mode when 'easy' then 1000 else 5000 end)) * score / 100
  ) stored,
  check (
    (score is null and shape is null and color is null and composition is null and completed_at is null)
    or (score is not null and shape is not null and color is not null and composition is not null and completed_at is not null)
  )
);

create index pintudisco_rounds_awarded_by_user
  on public.pintudisco_rounds(user_id) where completed_at is not null;
alter table public.pintudisco_rounds enable row level security;
revoke all on public.pintudisco_rounds from anon, authenticated;
grant select on public.pintudisco_rounds to authenticated;
grant select, insert, update on public.pintudisco_rounds to service_role;
create policy pintudisco_rounds_self_read on public.pintudisco_rounds
  for select to authenticated using (user_id = (select auth.uid()));

create view public.public_pintudisco_progress with (security_barrier=true) as
  select user_id, count(*)::int as completed_count, sum(xp)::bigint as total_xp
  from public.pintudisco_rounds where completed_at is not null group by user_id;
revoke all on public.public_pintudisco_progress from public;
grant select on public.public_pintudisco_progress to anon, authenticated, service_role;

commit;
