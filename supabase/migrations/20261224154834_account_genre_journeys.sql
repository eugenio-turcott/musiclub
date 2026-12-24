begin;
-- Private metadata only. No reviews, listening claims, XP or public activity.
create table public.user_sound_journey_events (
 user_id uuid not null references auth.users(id) on delete cascade,
 event_id text not null check(event_id ~ '^[a-zA-Z0-9:._-]{1,180}$'),
 kind text not null check(kind in ('visit','open','reset')),
 genre_id text references public.musiclub_genre_registry(id),
 album_id uuid references public.albums(id) on delete cascade,
 occurred_at timestamptz not null check(occurred_at >= '1970-01-01T00:00:00Z'),
 received_at timestamptz not null default now(),
 primary key(user_id,event_id),
 check((kind='visit' and genre_id is not null and album_id is null)
    or (kind='open' and album_id is not null and genre_id is null)
    or (kind='reset' and album_id is null and genre_id is null))
);
create index user_sound_journey_timeline on public.user_sound_journey_events(user_id,kind,occurred_at desc,event_id);
create index user_sound_journey_album on public.user_sound_journey_events(album_id) where album_id is not null;
create index user_sound_journey_genre on public.user_sound_journey_events(genre_id) where genre_id is not null;
alter table public.user_sound_journey_events enable row level security;
revoke all on public.user_sound_journey_events from public,anon,authenticated;
grant select,insert on public.user_sound_journey_events to authenticated;
grant all on public.user_sound_journey_events to service_role;
create policy own_sound_journey_read on public.user_sound_journey_events for select to authenticated using(user_id=(select auth.uid()));
create policy own_sound_journey_append on public.user_sound_journey_events for insert to authenticated with check(user_id=(select auth.uid()));

create function public.musiclub_sync_sound_journey(p_account uuid,p_events jsonb default '[]') returns jsonb
language plpgsql security invoker set search_path='' as $$
declare owner_id uuid:=auth.uid(); item jsonb; cutoff timestamptz; result jsonb;
begin
 if owner_id is null or owner_id is distinct from p_account then raise exception 'La cuenta cambió. Vuelve a cargar tu recorrido'; end if;
 if jsonb_typeof(p_events) is distinct from 'array' or jsonb_array_length(p_events)>64 or octet_length(p_events::text)>40000 then raise exception 'Recorrido no válido'; end if;
 for item in select value from jsonb_array_elements(p_events) loop
  if item->>'kind' is null or item->>'id' is null or item->>'at' is null or jsonb_typeof(item->'at') is distinct from 'number'
     or item->>'kind' not in ('visit','open','reset')
     or (item->>'kind'='visit' and not exists(select 1 from public.musiclub_genre_registry where id=item->>'genre'))
     or (item->>'at')::numeric<0 or (item->>'at')::numeric>extract(epoch from now()+interval '5 minutes')*1000 then raise exception 'Evento no válido'; end if;
  -- An old capsule may refer to a release deleted since the device last synced.
  -- Ignore only that stale opening; it must not strand valid genre visits.
  if item->>'kind'='open' and not exists(select 1 from public.albums where id=(item->>'albumId')::uuid) then continue; end if;
  insert into public.user_sound_journey_events(user_id,event_id,kind,genre_id,album_id,occurred_at)
  values(owner_id,item->>'id',item->>'kind',case when item->>'kind'='visit' then item->>'genre' end,
   case when item->>'kind'='open' then (item->>'albumId')::uuid end,to_timestamp((item->>'at')::double precision/1000))
  on conflict(user_id,event_id) do nothing;
 end loop;
 select max(occurred_at) into cutoff from public.user_sound_journey_events where user_id=owner_id and kind='reset';
 select jsonb_build_object('schemaVersion',2,'account',owner_id,'since',coalesce(extract(epoch from cutoff)*1000,0),
  'explored',coalesce((select jsonb_agg(genre_id order by first_visit,genre_id) from (
   select genre_id,min(occurred_at) first_visit from public.user_sound_journey_events where user_id=owner_id and kind='visit' group by genre_id
  ) all_genres),'[]'::jsonb),
  'opened',coalesce((select jsonb_agg(jsonb_build_object('id',album_id,'at',extract(epoch from last_open)*1000) order by last_open,album_id) from (
   select album_id,max(occurred_at) last_open from public.user_sound_journey_events where user_id=owner_id and kind='open' and (cutoff is null or occurred_at>cutoff)
   group by album_id order by last_open desc,album_id limit 24
  ) opened),'[]'::jsonb),
  'discoveries',coalesce((select jsonb_agg(jsonb_build_object('id',album_id,'at',extract(epoch from last_open)*1000) order by last_open,album_id) from (
   select album_id,max(occurred_at) last_open from public.user_sound_journey_events where user_id=owner_id and kind='open'
   group by album_id order by last_open desc,album_id limit 24
  ) discoveries),'[]'::jsonb),
  'events',coalesce((select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('id',event_id,'kind',kind,'genre',genre_id,'albumId',album_id,'at',extract(epoch from occurred_at)*1000)) order by occurred_at,event_id) from (
   select * from public.user_sound_journey_events where user_id=owner_id and kind in ('visit','reset') and (cutoff is null or occurred_at>=cutoff) order by occurred_at desc,event_id desc limit 64
  ) recent),'[]'::jsonb)
 ) into result;
 return result;
end $$;
revoke all on function public.musiclub_sync_sound_journey(uuid,jsonb) from public,anon;
grant execute on function public.musiclub_sync_sound_journey(uuid,jsonb) to authenticated;
notify pgrst,'reload schema';
commit;
