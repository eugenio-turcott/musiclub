begin;

alter table public.pintadisco_drawings
  add column revision_grade jsonb check (revision_grade is null or jsonb_typeof(revision_grade) = 'object'),
  add column revising boolean not null default false,
  add column published_at timestamptz,
  add constraint pintadisco_publication_completed check (published_at is null or completed);

create index pintadisco_drawings_exhibited
  on public.pintadisco_drawings(published_at desc, id) where published_at is not null;

create or replace view public.pintadisco_account_history with (security_invoker = true) as
  select d.user_id, d.id, d.album_id, d.mode, d.title, d.artist, d.artwork, d.preview, d.progress,
    d.completed, greatest(d.updated_at, r.completed_at) as updated_at,
    coalesce((d.revision_grade->>'total')::smallint, r.score) as score, r.xp, r.level, r.ruleset, r.id as round_id,
    d.revision, d.published_at
  from public.pintadisco_drawings d
  left join public.pintudisco_rounds r on r.id = d.round_id and r.user_id = d.user_id
  union all
  select r.user_id, r.id, r.album_id, r.mode, a.album_name, a.artist_name, r.artwork_url, null, null,
    true, r.completed_at, r.score, r.xp, r.level, r.ruleset, r.id, null, null
  from public.pintudisco_rounds r
  left join public.albums a on a.id = r.album_id
  where r.completed_at is not null and not exists (
    select 1 from public.pintadisco_drawings d where d.round_id = r.id and d.user_id = r.user_id
  );

create view public.pintadisco_museum_drawings with (security_invoker = true) as
  select d.id, d.album_id, d.title, d.artist, d.mode, p.name as member, d.preview, d.published_at,
    coalesce((d.revision_grade->>'total')::smallint, r.score) as score
  from public.pintadisco_drawings d
  join public.pintudisco_rounds r on r.id = d.round_id and r.user_id = d.user_id
  left join public.public_profiles p on p.id = d.user_id
  where d.published_at is not null and d.completed and r.completed_at is not null;

revoke all on public.pintadisco_museum_drawings from public, anon, authenticated;
grant select on public.pintadisco_museum_drawings to service_role;

commit;
