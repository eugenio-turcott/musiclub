import {emptyTrackRepairSql} from './empty-track-repair-sql.mjs';
const literal=value=>"'"+JSON.stringify(value).replaceAll("'","''")+"'::jsonb";
export function spokenContentRepairSql(patches) {
 if(patches.some(p=>!['AUDIOLIBRO','COMEDIA','EXPERIENCIA_SONORA'].includes(p.release_type)||!['ALBUM','SENCILLO'].includes(p.previous_release_type)||
  !Number.isInteger(p.release_year)||p.release_date&&!/^\d{4}-\d{2}-\d{2}$/.test(p.release_date)))throw Error('Invalid spoken release classification');
 const metadata=literal(patches.map(({id,release_type,previous_release_type,release_date,release_year})=>({id,release_type,previous_release_type,release_date,release_year})));
 const guard=`do $spoken_guard$ begin if exists(select 1 from jsonb_to_recordset(${metadata}) p(id uuid,previous_release_type text) join public.albums a on a.id=p.id where a.release_type is distinct from p.previous_release_type) then raise exception 'Spoken edition changed since audit';end if;end $spoken_guard$;`;
 return emptyTrackRepairSql(patches).replace('update public.albums a set tracks=',guard+'\nupdate public.albums a set tracks=').replace('commit;',`update public.albums a set release_type=p.release_type,release_date=coalesce(a.release_date,p.release_date),release_year=coalesce(a.release_year,p.release_year) from jsonb_to_recordset(${metadata}) p(id uuid,release_type text,release_date text,release_year int) where a.id=p.id;\ncommit;`);
}
