import {hasCompleteNamedTracks} from '../../src/services/releaseTrackRepair.mjs';
const uuid=value=>typeof value==='string'&&/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(value);
const literal=value=>"'"+JSON.stringify(value).replaceAll("'","''")+"'::jsonb";

// Build a reviewable transaction; this module never connects to a database.
export function grammyCorrectionSql(plan){
 if(plan.eventId!=='grammys-2027'||!Array.isArray(plan.nominees)||!Array.isArray(plan.albums))throw Error('Plan Grammy no válido');
 if(new Set(plan.nominees.map(n=>n.id)).size!==plan.nominees.length)throw Error('Nominados duplicados');
 for(const n of plan.nominees){if(!uuid(n.id)||n.album_id&&!uuid(n.album_id)||n.before_album_id&&!uuid(n.before_album_id))throw Error('Identidad no válida');}
 for(const a of plan.albums){if(!uuid(a.id)||!a.genres?.length||!a.image_url||!hasCompleteNamedTracks(a))throw Error('El release necesita imagen, género y tracklist completo');}
 for(const a of plan.extensions||[]){
  if(!uuid(a.id)||a.tracks?.length!==Number(a.total_tracks)||!Array.isArray(a.before_tracks)||!a.before_tracks.every(old=>old.id&&a.tracks.some(t=>t.id===old.id)))throw Error('La ampliación debe conservar todas las grabaciones existentes');
 }
 for(const a of plan.artworks||[]){if(!uuid(a.id)||!a.image_url||!a.before_image_url)throw Error('Portada no válida');}
 const nominees=literal(plan.nominees),albums=literal(plan.albums),updates=literal(plan.tracklists||[]),extensions=literal(plan.extensions||[]),artworks=literal(plan.artworks||[]);
 let guard='$musiclub_grammy_guard$';while([nominees,albums,updates,extensions,artworks].some(value=>value.includes(guard)))guard=guard.replace('$musiclub_','$musiclub_safe_');
 return `begin;
-- Preserve nominee UUIDs and every prediction/result referencing them.
do ${guard} begin
 if exists(select 1 from jsonb_to_recordset(${nominees}) r(id uuid,before_album_id uuid)
 left join public.grammy_nominees n on n.id=r.id and n.event_id='grammys-2027'
 where n.id is null or n.album_id is distinct from r.before_album_id) then
 raise exception 'Una asociación cambió desde la auditoría. Revisa el plan antes de aplicar.';end if;
end ${guard};
-- Album identifiers are deterministic; a collision must never silently rebind a ballot.
do ${guard} begin
 if exists(select 1 from jsonb_to_recordset(${albums}) r(id uuid,album_name text,artist_name text)
 join public.albums a using(id) where a.album_name is distinct from r.album_name or a.artist_name is distinct from r.artist_name) then
 raise exception 'Una identidad de release ya existe con otros créditos.';end if;
 if exists(select 1 from jsonb_to_recordset(${extensions}) r(id uuid,before_tracks jsonb)
 left join public.albums a using(id) where a.id is null or a.tracks is distinct from r.before_tracks) then
 raise exception 'Un tracklist cambió desde la auditoría.';end if;
 if exists(select 1 from jsonb_to_recordset(${artworks}) r(id uuid,before_image_url text)
 left join public.albums a using(id) where a.id is null or a.image_url is distinct from r.before_image_url) then
 raise exception 'Una portada cambió desde la auditoría.';end if;
end ${guard};
insert into public.albums(id,album_name,artist_name,release_type,release_date,release_year,total_tracks,tracks,genres,image_url,spotify_link,apple_music_link,other_link,reviews_enabled,dominant_colors,palette_image_url)
select id,album_name,artist_name,release_type,release_date,release_year,total_tracks,tracks,genres,image_url,spotify_link,apple_music_link,other_link,true,dominant_colors,palette_image_url
from jsonb_populate_recordset(null::public.albums,${albums}) on conflict(id) do nothing;
-- Never replace existing recordings or their IDs; only complete empty lists.
update public.albums a set tracks=r.tracks,total_tracks=r.total_tracks
from jsonb_to_recordset(${updates}) r(id uuid,tracks jsonb,total_tracks int)
where a.id=r.id and coalesce(jsonb_array_length(a.tracks),0)=0;
-- Explicit, audited completions retain the IDs used by every existing rating.
update public.albums a set tracks=r.tracks,total_tracks=r.total_tracks
from jsonb_to_recordset(${extensions}) r(id uuid,tracks jsonb,total_tracks int)
where a.id=r.id;
update public.albums a set image_url=r.image_url,dominant_colors=r.dominant_colors,palette_image_url=r.image_url
from jsonb_to_recordset(${artworks}) r(id uuid,image_url text,dominant_colors text[])
where a.id=r.id;
update public.grammy_nominees n set album_id=r.album_id,image_url=r.image_url,
 spotify_url=r.spotify_url,apple_music_url=r.apple_music_url,youtube_url=r.youtube_url,deezer_url=r.deezer_url
from jsonb_populate_recordset(null::public.grammy_nominees,${nominees}) r
where n.id=r.id and n.event_id='grammys-2027';
commit;
`;
}
