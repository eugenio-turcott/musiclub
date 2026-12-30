begin;

create index pintadisco_drawings_round on public.pintadisco_drawings(round_id) where round_id is not null;

-- The caller sees only the rows permitted by the existing owner policies.
create view public.pintadisco_account_history with (security_invoker = true) as
  select d.user_id, d.id, d.album_id, d.mode, d.title, d.artist, d.artwork, d.preview, d.progress,
    d.completed or r.completed_at is not null as completed, greatest(d.updated_at, r.completed_at) as updated_at,
    r.score, r.xp, r.level, r.ruleset, r.id as round_id
  from public.pintadisco_drawings d
  left join public.pintudisco_rounds r on r.id = d.round_id and r.user_id = d.user_id
  union all
  select r.user_id, r.id, r.album_id, r.mode, a.album_name, a.artist_name, r.artwork_url, null, null,
    true, r.completed_at, r.score, r.xp, r.level, r.ruleset, r.id
  from public.pintudisco_rounds r
  left join public.albums a on a.id = r.album_id
  where r.completed_at is not null and not exists (
    select 1 from public.pintadisco_drawings d where d.round_id = r.id and d.user_id = r.user_id
  );

revoke all on public.pintadisco_account_history from public, anon, authenticated;
grant select on public.pintadisco_account_history to authenticated, service_role;

-- The server can exhibit releases and counts without fetching any member's drawing or identity.
create view public.pintadisco_museum_releases with (security_invoker = true) as
  select album_id, count(*)::int as paintings, max(completed_at) as last_painted,
    sum(count(*)) over () as total_paintings, count(*) over () as total_releases
  from public.pintudisco_rounds where completed_at is not null group by album_id;

revoke all on public.pintadisco_museum_releases from public, anon, authenticated;
grant select on public.pintadisco_museum_releases to service_role;

commit;
