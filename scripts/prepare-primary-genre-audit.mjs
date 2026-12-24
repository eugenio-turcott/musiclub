// Read-only plan. No Spotify requests, no writes to production.
import fs from 'node:fs/promises';
import catalog from '../src/utils/genreCatalog.cjs';
import {restoreCatalogTransport} from '../src/utils/publicCatalogTransport.mjs';
import {zigzagArtistIndex} from '../src/utils/zigzagCatalog.mjs';
import identity from '../src/utils/releaseIdentity.cjs';
const root='outputs/v12160';await fs.mkdir(root,{recursive:true});
const response=await fetch('https://www.musiclub.org/api/catalog?view=compact',{signal:AbortSignal.timeout(30000)});
if(!response.ok)throw Error('No se pudo leer el catálogo público');
const payload=restoreCatalogTransport(await response.json()),albums=payload.albums||payload;
if(!Array.isArray(albums))throw Error('Formato de catálogo inesperado');
const index=zigzagArtistIndex(await fs.readFile(`${root}/zigzag-artist-sitemap.xml`,'utf8'));
const rows=albums.map(album=>({id:album.id,title:album.album_name||album.album,artist:album.artist_name||album.artista,
 before:album.genres||[],proposed:catalog.primaryReleaseGenres(album.genres),
 year:Number(album.release_year)||null,mbid:album.mbid||null,
 zigzagArtistCandidates:index.artists[identity.slugify(album.artist_name||album.artista)]||[],
 verification:'pending-independent-release-evidence'}));
const counts=new Map();for(const row of rows)for(const name of row.proposed)counts.set(name,(counts.get(name)||0)+1);
const summary={releases:rows.length,multipleBefore:rows.filter(r=>r.before.length>1).length,multipleAfter:rows.filter(r=>r.proposed.length>1).length,
 missing:rows.filter(r=>!r.proposed.length).length,popBefore:rows.filter(r=>r.before.some(g=>catalog.genreKey(g)==='pop')).length,
 popAfter:counts.get('Pop')||0,distinctPrimaryGenres:counts.size,zigzagArtistCandidates:new Set(rows.flatMap(r=>r.zigzagArtistCandidates)).size,
 spotifyRequests:0,productionWrites:0};
await fs.writeFile(`${root}/primary-genre-plan.json`,JSON.stringify({createdAt:new Date().toISOString(),readOnly:true,summary,rows},null,2));
console.log(JSON.stringify(summary,null,2));
