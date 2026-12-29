import {authorize} from '../../../../../server/authorize';
import {guideAssets,guideDatabase} from '../../../../../server/pintadiscoGuides';
import {latestGuideProfile} from '../../../../../server/pintadiscoGuideProfiles';
import {drawingArtwork} from '../../../../../utils/coverDrawingSources.mjs';

const reply=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'private, no-store'}});

const sortOrders = {
  newest:{column:'pintadisco_guides(checked_at)',ascending:false},
  'score-high':{column:'pintadisco_guides(similarity)',ascending:false},
  'score-low':{column:'pintadisco_guides(similarity)',ascending:true},
};

export async function GET(request){
  const auth=await authorize(request,{admin:true});
  if(auth.error)return auth.error;
  const params=new URL(request.url).searchParams;
  const page=Math.max(0,Math.min(5000,Math.floor(Number(params.get('page'))||0)));
  const requestedSize=Number(params.get('porPagina'));
  const size=[15,30,60].includes(requestedSize)?requestedSize:30;
  const search=(params.get('q')||'').trim().slice(0,80);
  const field=params.get('campo')==='artista'?'artist_name':'album_name';
  const status=params.get('estado')||(params.get('listas')==='1'?'actual':'todos');
  const sort=sortOrders[params.get('orden')];
  const useScores=status!=='pendiente'&&status!=='error';
  const minimum=useScores?Math.max(0,Math.min(100,Math.floor(Number(params.get('minimo'))||0))):0;
  const level=useScores?Number(params.get('nivel')):0;
  const withLevel=[1,2,3].includes(level);
  try{
    const useInner=['actual','anterior','error'].includes(status)||minimum>0||withLevel;
    const guide=`pintadisco_guides${useInner?'!inner':''}(artwork_url,algorithm,asset_prefix,palette_size,level,similarity,readings,error,checked_at,attempted_algorithm,attempted_error,attempted_at)`;
    const db=guideDatabase();
    const {version,settings}=await latestGuideProfile(db);
    let query=db.from('albums').select(`id,album_name,artist_name,image_url,${guide}`,{count:'exact'})
      .not('image_url','is',null);
    if(status==='actual')query=query.eq('pintadisco_guides.algorithm',version).not('pintadisco_guides.asset_prefix','is',null).is('pintadisco_guides.error',null);
    if(status==='anterior')query=query.neq('pintadisco_guides.algorithm',version).not('pintadisco_guides.asset_prefix','is',null);
    if(status==='error')query=query.or(`error.not.is.null,and(attempted_algorithm.eq.${version},attempted_error.not.is.null)`,{referencedTable:'pintadisco_guides'});
    if(status==='pendiente')query=query.is('pintadisco_guides',null);
    if(minimum)query=query.gte('pintadisco_guides.similarity',minimum).not('pintadisco_guides.asset_prefix','is',null);
    if(withLevel)query=query.eq('pintadisco_guides.level',level).not('pintadisco_guides.asset_prefix','is',null);
    if(search)query=query.ilike(field,`%${search.replace(/[\\%_]/g,'\\$&')}%`);
    if(sort?.column)query=query.order(sort.column,{ascending:sort.ascending,nullsFirst:false});
    query=query.order('album_name').order('id').range(page*size,(page+1)*size-1);
    const {data,count,error}=await query;
    if(error)throw error;
    const rows=data.map(({id,album_name,artist_name,image_url,pintadisco_guides:entry})=>{
      const original=drawingArtwork(image_url);
      const metadata=entry?.artwork_url===(original||image_url)?entry:null;
      const attempt=metadata?.attempted_algorithm===version?metadata.attempted_error:null;
      return {id,title:album_name,artist:artist_name,original,guide:metadata,attempt,
        current:Boolean(metadata?.algorithm===version),sourceChanged:Boolean(entry&&!metadata),
        assets:guideAssets(metadata,{includeHistory:true})};
    });
    return reply({rows,total:count,hasMore:count>(page+1)*size,tuning:settings});
  }catch{return reply({error:'No pudimos consultar las guías.'},503);}
}
