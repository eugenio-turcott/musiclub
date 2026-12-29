import {NextResponse} from 'next/server';
import {getCoverDrawingCollection} from '../../../server/catalog';
import {allowRequest} from '../../../server/rateLimit';
import {slugify} from '../../../utils/releaseIdentity.cjs';
import genreCatalog from '../../../utils/genreCatalog.cjs';
import {sampleDrawingField} from '../../../utils/pintudiscoRules.mjs';
import {drawingThumbnail} from '../../../utils/coverDrawingSources.mjs';
import {preparedLevels} from '../../../server/pintadiscoGuides';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const ip = request.headers.get('cf-connecting-ip') || request.headers.get('x-forwarded-for')?.split(',')[0] || 'unknown';
  const headers = {'Cache-Control':'no-store'};
  if (!allowRequest(`cover-drawing:${ip}`, 40)) return NextResponse.json({error:'Intenta de nuevo en un momento.'}, {status:429,headers});
  const query = new URL(request.url).searchParams;
  const exclude = new Set((query.get('omitir') || '').slice(0, 7400).split(','));
  const genreId = name => genreCatalog.genreKey(name) || slugify(name);
  const genre = genreId((query.get('genero') || '').slice(0, 120));
  try {
    const collection = await getCoverDrawingCollection();
    const albums = genre ? collection.filter(album => album.genres.some(name => genreId(name) === genre)) : collection;
    if (genre && !albums.length) return NextResponse.json({error:'Aún no hay portadas disponibles para este género.'}, {status:404,headers});
    const alternatives = albums.filter(album => !exclude.has(album.id));
    const pool = alternatives.length ? alternatives : albums;
    if (query.get('campo') === '1' && pool.length) {
      const choices=sampleDrawingField(pool,200);
      const levels=await preparedLevels(choices).catch(()=>new Map());
      const releases=choices.map(({id,title,artist,format,colors,links,path,artworkUrl}) =>
        ({id,title,artist,format,colors,links,path,level:levels.get(id),thumb:drawingThumbnail(artworkUrl),cover:`/api/pinta-el-disco/portada/${id}?juego=2`}));
      return NextResponse.json({releases}, {headers});
    }
    const album = pool[Math.floor(Math.random() * pool.length)];
    if (!album) throw new Error('Sin discos disponibles');
    const {artworkUrl,genres,...metadata} = album;
    const cover = artworkUrl.startsWith('/') ? artworkUrl : `/api/pinta-el-disco/portada/${album.id}`;
    return NextResponse.json({...metadata,cover}, {headers});
  } catch { /* The player can request another release. */ }
  return NextResponse.json({error:'No pudimos preparar una portada. Inténtalo de nuevo.'}, {status:503,headers});
}
