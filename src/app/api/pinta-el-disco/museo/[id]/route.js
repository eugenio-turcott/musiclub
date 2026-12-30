import {guideDatabase} from '../../../../../server/pintadiscoGuides';
import {DRAWING_ID} from '../../../../../utils/pintadiscoDrawingDraft.mjs';

const headers = {'Cache-Control':'no-store', 'X-Content-Type-Options':'nosniff'};

export async function GET(_request,{params}) {
  const {id} = await params;
  if (!DRAWING_ID.test(id)) return new Response(null,{status:404,headers});
  try {
    const {data,error} = await guideDatabase().from('pintadisco_museum_drawings').select('preview').eq('id',id).maybeSingle();
    if (error) return new Response(null,{status:503,headers});
    const image = /^data:image\/(webp|png);base64,([A-Za-z0-9+/=]+)$/.exec(data?.preview || '');
    if (!image) return new Response(null,{status:404,headers});
    return new Response(Buffer.from(image[2],'base64'),{headers:{...headers,'Content-Type':`image/${image[1]}`}});
  } catch {return new Response(null,{status:503,headers});}
}
