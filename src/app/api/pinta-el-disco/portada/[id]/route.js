import {getCoverDrawingCollection} from '../../../../../server/catalog';
import {allowRequest} from '../../../../../server/rateLimit';
import {drawingArtwork} from '../../../../../utils/coverDrawingSources.mjs';

const limit = 2 * 1024 * 1024;
const formats = new Set(['image/jpeg','image/png','image/webp','image/avif']);
const headers = {'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
const error = status => new Response(null, {status,headers});

function rasterFormat(bytes) {
  const ascii = (from, to) => String.fromCharCode(...bytes.slice(from, to));
  if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return 'image/jpeg';
  if (bytes[0] === 137 && ascii(1,4) === 'PNG') return 'image/png';
  if (ascii(0,4) === 'RIFF' && ascii(8,12) === 'WEBP') return 'image/webp';
  if (ascii(4,8) === 'ftyp' && ['avif','avis'].includes(ascii(8,12))) return 'image/avif';
  return null;
}

export async function GET(request, {params}) {
  const {id} = await params;
  if (!/^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(id)) return error(400);
  const ip = request.headers.get('cf-connecting-ip') || request.headers.get('x-forwarded-for')?.split(',')[0] || 'unknown';
  if (!allowRequest(`cover-drawing-artwork:${ip}`, 50)) return error(429);
  try {
    const album = (await getCoverDrawingCollection()).find(row => row.id === id);
    let url = album?.artworkUrl;
    const signal = AbortSignal.timeout(6000);
    for (let hop = 0; url?.startsWith('https:') && hop < 4; hop++) {
      const result = await fetch(url, {redirect:'manual',signal,headers:{Accept:'image/webp,image/avif,image/jpeg,image/png'}});
      if (result.status >= 300 && result.status < 400) {
        await result.body?.cancel();
        const location = result.headers.get('location');
        url = location ? drawingArtwork(new URL(location, url).href) : null;
        continue;
      }
      const mime = result.headers.get('content-type')?.split(';')[0];
      if (!result.ok || !formats.has(mime) || Number(result.headers.get('content-length')) > limit || !result.body) {
        await result.body?.cancel();
        return error(404);
      }
      const reader = result.body.getReader(), chunks = [];
      let size = 0;
      try {
        for (;;) {
          const {value,done} = await reader.read();
          if (done) break;
          size += value.length;
          if (size > limit) return error(413);
          chunks.push(value);
        }
      } finally { await reader.cancel().catch(() => {}); }
      const bytes = new Uint8Array(size);
      let position = 0;
      for (const chunk of chunks) {bytes.set(chunk,position);position += chunk.length;}
      if (rasterFormat(bytes) !== mime) return error(415);
      return new Response(bytes, {headers:{...headers,'Content-Type':mime,'Cache-Control':'public, max-age=300, s-maxage=900'}});
    }
  } catch { return error(503); }
  return error(404);
}
