import {authorize} from '../../../../../server/authorize';
import {guideAssets,guideDatabase} from '../../../../../server/pintadiscoGuides';
import {GUIDE_VERSION} from '../../../../../utils/pintadiscoGuides.mjs';
import {drawingArtwork} from '../../../../../utils/coverDrawingSources.mjs';

const reply=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'private, no-store'}});
const size=30;
export async function GET(request){
  const auth=await authorize(request,{admin:true});
  if(auth.error)return auth.error;
  const params=new URL(request.url).searchParams;
  const page=Math.max(0,Math.min(5000,Math.floor(Number(params.get('page'))||0)));
  const search=(params.get('q')||'').trim().slice(0,80);
  const ready=params.get('listas')==='1';
  try{
    const guide=`pintadisco_guides${ready?'!inner':''}(artwork_url,algorithm,asset_prefix,palette_size,level,similarity,readings,error,checked_at)`;
    let query=guideDatabase().from('albums').select(`id,album_name,artist_name,image_url,${guide}`,{count:'exact'})
      .not('image_url','is',null).order('album_name').order('id').range(page*size,(page+1)*size-1);
    if(ready)query=query.eq('pintadisco_guides.algorithm',GUIDE_VERSION).not('pintadisco_guides.asset_prefix','is',null);
    if(search)query=query.ilike('album_name',`%${search.replace(/[\\%_]/g,'\\$&')}%`);
    const {data,count,error}=await query;
    if(error)throw error;
    const rows=data.map(({id,album_name,artist_name,image_url,pintadisco_guides:entry})=>{
      const original=drawingArtwork(image_url);
      const metadata=entry?.artwork_url===(original||image_url)?entry:null;
      return {id,title:album_name,artist:artist_name,original,guide:metadata,assets:guideAssets(metadata)};
    });
    return reply({rows,hasMore:count>(page+1)*size});
  }catch{return reply({error:'No pudimos consultar las guías.'},503);}
}
