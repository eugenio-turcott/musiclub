import 'server-only';
import {unstable_cache} from 'next/cache';
import {guideDatabase} from './pintadiscoGuides';
import {readRelatedRows} from './readRelatedRows.mjs';
import {drawingArtwork} from '../utils/coverDrawingSources.mjs';
import {releasePath} from '../utils/releaseIdentity.cjs';

const ROOM_SIZE = 9;

export const readPintadiscoMuseum = unstable_cache(async room => {
  const db = guideDatabase();
  const start = room * ROOM_SIZE;
  const {data:rows,error} = await db.from('pintadisco_museum_releases')
    .select('album_id,paintings,total_paintings,total_releases')
    .order('last_painted',{ascending:false}).order('album_id').range(start,start+ROOM_SIZE-1);
  if (error) throw new Error('No se pudo abrir el Museo de Pintadisco.');
  const originals = await readRelatedRows(db,'albums','id,album_name,artist_name,image_url,release_type','id',rows.map(row=>row.album_id));
  const albums = new Map(originals.map(album=>[album.id,album]));
  return {
    paintings:Number(rows[0]?.total_paintings || 0),
    releaseCount:Number(rows[0]?.total_releases || 0),
    roomCount:Math.ceil(Number(rows[0]?.total_releases || 0)/ROOM_SIZE),
    releases:rows.map(row=>{
      const album = albums.get(row.album_id);
      return {id:row.album_id,paintings:row.paintings,title:album?.album_name || 'Portada del archivo',
        artist:album?.artist_name,artwork:drawingArtwork(album?.image_url),path:album ? releasePath(album) : null};
    }),
  };
},['pintadisco-museum-v1380', process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.REACT_APP_SUPABASE_URL || process.env.SUPABASE_URL || 'local'],
{revalidate:90});
