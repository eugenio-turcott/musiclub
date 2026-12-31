import 'server-only';
import {guideDatabase} from './pintadiscoGuides';
import {readRelatedRows} from './readRelatedRows.mjs';
import {releasePath} from '../utils/releaseIdentity.cjs';

const ROOM_SIZE = 9;

export async function readPintadiscoMuseum(room) {
  const db = guideDatabase();
  const start = room * ROOM_SIZE;
  const [display,progress] = await Promise.all([
    db.from('pintadisco_museum_drawings').select('id,album_id,title,artist,mode,member,score,ruleset',{count:'exact'})
      .order('published_at',{ascending:false}).order('id').range(start,start+ROOM_SIZE-1),
    db.from('pintadisco_museum_releases').select('total_paintings,total_releases').limit(1),
  ]);
  if (display.error || progress.error) throw new Error('No se pudo abrir el Museo de Pintadisco.');
  const ids = [...new Set(display.data.map(row=>row.album_id))];
  const originals = await readRelatedRows(db,'albums','id,album_name,artist_name,release_type','id',ids);
  const albums = new Map(originals.map(album=>[album.id,album]));
  return {
    paintings:Number(progress.data[0]?.total_paintings || 0),
    releaseCount:Number(progress.data[0]?.total_releases || 0),
    roomCount:Math.ceil((display.count || 0)/ROOM_SIZE),
    releases:display.data.map(({id,title,artist,mode,member,score,ruleset,album_id})=>{
      const album = albums.get(album_id);
      return {id,title,artist,mode,member,score,ruleset,drawing:`/api/pinta-el-disco/museo/${id}`,path:album ? releasePath(album) : null};
    }),
  };
}
