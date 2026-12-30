begin;

create table public.pintadisco_drawings (
  id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  album_id uuid not null,
  round_id uuid references public.pintudisco_rounds(id) on delete set null,
  title text not null,
  artist text not null,
  artwork text not null,
  mode text not null check (mode in ('easy-a', 'easy-b', 'easy-c', 'medium', 'hard')),
  progress numeric(4,1) not null check (progress between 0 and 100),
  completed boolean not null default false,
  preview text not null check (length(preview) between 1 and 131072),
  drawing jsonb not null check (jsonb_typeof(drawing) = 'object' and octet_length(drawing::text) <= 4600000),
  write_id uuid not null,
  revision integer not null default 1 check (revision >= 1),
  updated_at timestamptz not null default now()
);

create index pintadisco_drawings_profile
  on public.pintadisco_drawings(user_id, updated_at desc, id desc);
create index pintadisco_drawings_in_progress
  on public.pintadisco_drawings(user_id, album_id, mode, updated_at desc) where not completed;

alter table public.pintadisco_drawings enable row level security;
revoke all on public.pintadisco_drawings from public, anon, authenticated;
grant select on public.pintadisco_drawings to authenticated;
grant select, insert, update on public.pintadisco_drawings to service_role;
create policy pintadisco_drawings_owner on public.pintadisco_drawings
  for select to authenticated using (user_id = (select auth.uid()));

commit;
