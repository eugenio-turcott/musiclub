import {hasCompleteNamedTracks} from '../../src/services/releaseTrackRepair.mjs';
const uuid=value=>/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(value||'');
export function emptyTrackRepairSql(patches) {
  if(!Array.isArray(patches)||!patches.length||new Set(patches.map(p=>p.id)).size!==patches.length||
    patches.some(p=>!uuid(p.id)||!p.album_name||!p.artist_name||!p.source?.url||!hasCompleteNamedTracks(p)))throw Error('Tracklist repair requires unique releases, complete named tracks and verified evidence');
  const data="'"+JSON.stringify(patches.map(p=>({id:p.id,album_name:p.album_name,artist_name:p.artist_name,tracks:p.tracks,total_tracks:p.tracks.length}))).replaceAll("'","''")+"'::jsonb";
  return `begin;
do $track_repair_guard$ begin
 if exists(select 1 from jsonb_to_recordset(${data}) p(id uuid,album_name text,artist_name text)
 left join public.albums a on a.id=p.id
 where a.id is null or a.album_name is distinct from p.album_name or a.artist_name is distinct from p.artist_name
 or not(a.tracks is null or a.tracks in ('[]'::jsonb,'null'::jsonb))) then
 raise exception 'A release changed since the audit; no tracklists were modified';end if;
end $track_repair_guard$;
update public.albums a set tracks=p.tracks,total_tracks=p.total_tracks
from jsonb_to_recordset(${data}) p(id uuid,tracks jsonb,total_tracks int) where a.id=p.id;
commit;`;
}
