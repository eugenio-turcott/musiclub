import {getCoverDrawingRelease} from '../../../../../server/catalog';
import {preparedGuide} from '../../../../../server/pintadiscoGuides';
import {allowRequest} from '../../../../../server/rateLimit';

export async function GET(request,{params}){
  const {id}=await params;
  if(!/^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(id))return new Response(null,{status:400});
  const ip=request.headers.get('cf-connecting-ip')||request.headers.get('x-forwarded-for')?.split(',')[0]||'unknown';
  if(!allowRequest('pintadisco-guides:'+ip,60))return new Response(null,{status:429,headers:{'Cache-Control':'no-store'}});
  try{
    const guide=await preparedGuide(await getCoverDrawingRelease(id));
    if(guide)return Response.json(guide,{headers:{'Cache-Control':'public, max-age=120, s-maxage=300'}});
  }catch{/* The board can generate a guide from the original cover. */}
  return new Response(null,{status:404,headers:{'Cache-Control':'no-store'}});
}
