import {getCoverDrawingRelease} from '../../../../../server/catalog';
import {allowRequest} from '../../../../../server/rateLimit';
import {readDrawingAnalysis, readDrawingArtwork} from '../../../../../server/pintudiscoArtwork';

const headers = {'Cache-Control':'no-store', 'X-Content-Type-Options':'nosniff'};
const error = status => new Response(null, {status, headers});

export async function GET(request, {params}) {
  const {id} = await params;
  if (!/^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(id)) return error(400);
  const ip = request.headers.get('cf-connecting-ip') || request.headers.get('x-forwarded-for')?.split(',')[0] || 'unknown';
  if (!allowRequest('cover-drawing-artwork:' + ip, 95)) return error(429);
  try {
    const album = await getCoverDrawingRelease(id);
    const artwork = await readDrawingArtwork(album);
    if (!artwork) return error(404);
    const outputHeaders = {...headers, 'Content-Type':artwork.mime, 'Content-Length':String(artwork.bytes.length),
      'Cache-Control':'public, max-age=300, s-maxage=900'};
    const variant=new URL(request.url).searchParams.get('juego');
    if (['1','2'].includes(variant)) {
      const analysis = await readDrawingAnalysis(album, artwork,Number(variant)).catch(() => null);
      if (analysis) {
        outputHeaders['X-Pintudisco-Level'] = String(analysis.level);
        if(analysis.palette)outputHeaders['X-Pintadisco-Palette'] = analysis.palette.join(',');
      }
    }
    return new Response(artwork.bytes, {headers:outputHeaders});
  } catch {
    return error(503);
  }
}
