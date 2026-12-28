begin;

-- A pressed release is a private catalogue reference. Keep the groove even
-- if the catalogue entry is removed or its artwork changes later.
alter table public.user_sound_journey_events
 add column pressed_release_id uuid,
 drop constraint user_sound_journey_events_kind_check,
 drop constraint user_sound_journey_events_check,
 add constraint user_sound_journey_event_shape check(
  (kind='visit' and genre_id is not null and album_id is null and pressed_release_id is null)
  or (kind='open' and genre_id is null and album_id is not null and pressed_release_id is null)
  or (kind='reset' and genre_id is null and album_id is null and pressed_release_id is null)
  or (kind='press' and genre_id is not null and album_id is null and pressed_release_id is not null)
 );
create index user_sound_journey_press on public.user_sound_journey_events(user_id,genre_id,occurred_at,event_id) where kind='press';

create or replace function public.musiclub_sync_sound_journey(p_account uuid,p_events jsonb default '[]') returns jsonb
language plpgsql security invoker set search_path='' as $$
declare owner_id uuid:=auth.uid(); item jsonb; cutoff timestamptz; result jsonb;
begin
 if owner_id is null or owner_id is distinct from p_account then raise exception 'La cuenta cambió. Vuelve a cargar tu recorrido'; end if;
 if jsonb_typeof(p_events) is distinct from 'array' or jsonb_array_length(p_events)>64 or octet_length(p_events::text)>40000 then raise exception 'Recorrido no válido'; end if;
 for item in select value from jsonb_array_elements(p_events) loop
  if item->>'kind' is null or item->>'id' is null or item->>'at' is null or jsonb_typeof(item->'at') is distinct from 'number'
     or item->>'kind' not in ('visit','open','reset','press')
     or (item->>'kind' in ('visit','press') and not exists(select 1 from public.musiclub_genre_registry where id=item->>'genre'))
     or (item->>'kind'='press' and (item->>'albumId' is null or (item->>'albumId') !~* '^[a-f0-9]{8}-([a-f0-9]{4}-){3}[a-f0-9]{12}$'))
     or (item->>'at')::numeric<0 or (item->>'at')::numeric>extract(epoch from now()+interval '5 minutes')*1000 then raise exception 'Evento no válido'; end if;
  -- An old capsule may refer to a release deleted since the device last synced.
  -- Ignore only that stale opening; it must not strand valid genre visits.
  if item->>'kind'='open' and not exists(select 1 from public.albums where id=(item->>'albumId')::uuid) then continue; end if;
  insert into public.user_sound_journey_events(user_id,event_id,kind,genre_id,album_id,pressed_release_id,occurred_at)
  values(owner_id,item->>'id',item->>'kind',case when item->>'kind' in ('visit','press') then item->>'genre' end,
   case when item->>'kind'='open' then (item->>'albumId')::uuid end,case when item->>'kind'='press' then (item->>'albumId')::uuid end,to_timestamp((item->>'at')::double precision/1000))
  on conflict(user_id,event_id) do nothing;
 end loop;
 select max(occurred_at) into cutoff from public.user_sound_journey_events where user_id=owner_id and kind='reset';
 with grooves as (
  select * from (
   select distinct on (genre_id) event_id,genre_id,pressed_release_id,occurred_at
   from public.user_sound_journey_events where user_id=owner_id and kind='press'
   order by genre_id,occurred_at,event_id collate "C"
  ) first_groove order by occurred_at,event_id collate "C" limit 3
 )
 select jsonb_build_object('schemaVersion',3,'account',owner_id,'since',coalesce(extract(epoch from cutoff)*1000,0),
  'explored',coalesce((select jsonb_agg(genre_id order by first_visit,genre_id) from (
   select genre_id,min(occurred_at) first_visit from (
    select genre_id,occurred_at from public.user_sound_journey_events where user_id=owner_id and kind='visit'
    union all select genre_id,occurred_at from grooves
   ) activity group by genre_id
  ) all_genres),'[]'::jsonb),
  'presses',coalesce((select jsonb_agg(jsonb_build_object('id',event_id,'kind','press','genre',genre_id,
   'albumId',pressed_release_id,'at',extract(epoch from occurred_at)*1000) order by occurred_at,event_id collate "C") from grooves),'[]'::jsonb),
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
notify pgrst,'reload schema';
commit;
