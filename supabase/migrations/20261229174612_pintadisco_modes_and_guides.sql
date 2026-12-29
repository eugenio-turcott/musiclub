begin;

alter table public.pintudisco_rounds
  add column ruleset smallint not null default 1,
  drop constraint pintudisco_rounds_mode_check;

alter table public.pintudisco_rounds
  add constraint pintudisco_rounds_mode_check check (
    (ruleset = 1 and mode in ('easy', 'hard'))
    or (ruleset = 2 and mode in ('easy-a', 'easy-b', 'easy-c', 'medium', 'hard'))
  ),
  alter column xp set expression as (
    round(((case level when 1 then 500 when 2 then 1000 else 2000 end)
    + (case when ruleset = 1 then case mode when 'easy' then 1000 else 5000 end
       else case mode when 'easy-a' then 250 when 'easy-b' then 500 when 'easy-c' then 1000
            when 'medium' then 3000 else 6000 end end)) * score / 100.0)
  );

create table public.pintadisco_guides (
  album_id uuid primary key references public.albums(id) on delete cascade,
  artwork_url text not null,
  algorithm text not null,
  asset_prefix text,
  palette_size smallint,
  level smallint check (level between 1 and 3),
  similarity smallint check (similarity between 0 and 100),
  readings jsonb not null default '{}',
  error text,
  checked_at timestamptz not null default now()
);
create index pintadisco_guides_asset_idx on public.pintadisco_guides (asset_prefix)
  where asset_prefix is not null;
alter table public.pintadisco_guides enable row level security;
revoke all on public.pintadisco_guides from public, anon, authenticated;
grant select, insert, update on public.pintadisco_guides to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('pintadisco-guides', 'pintadisco-guides', true, 4194304, array['application/json','image/webp']);

commit;
