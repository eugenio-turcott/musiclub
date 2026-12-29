import {createHash} from 'node:crypto';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import dotenv from 'dotenv';
import {createClient} from '@supabase/supabase-js';
import {drawingArtwork} from '../src/utils/coverDrawingSources.mjs';
import {GUIDE_BUCKET,GUIDE_VERSION} from '../src/utils/pintadiscoGuides.mjs';
import {prepareGuideAssets} from './lib/pintadisco-assets.mjs';

dotenv.config({path:'.env.local',quiet:true});
dotenv.config({path:'.env',quiet:true});
const db=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL||process.env.REACT_APP_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY||process.env.REACT_APP_SUPABASE_SERVICE_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
const apply=process.argv.includes('--apply');
const backfill=process.env.PINTADISCO_BACKFILL==='1';
const recovery=process.env.PINTADISCO_RECOVERY==='1';
const recoveryIds=new Set(['2287a381-9d2c-4b3b-9e30-e518f3c392d7','79b9a606-824f-8bb7-a48b-b6dd4126e52c']);
const shard=Number(process.env.PINTADISCO_SHARD)||0;
const max=Math.min(800,Math.max(1,Math.floor(Number(process.env.PINTADISCO_DAILY_MAX)||800)));
const byteLimit=2*1024*1024;
const day=86400000;
const now=Date.now();
const deadline=now+48*60000;
const report={scanned:0,saved:0,unchanged:0,remaining:0,failed:[],apply};

async function readArtwork(source){
  if(source.startsWith('/')){
    const bytes=await readFile(new URL(`../public${source}`,import.meta.url));
    if(bytes.length>byteLimit)throw Error('La portada excede el tamaño admitido.');
    return bytes;
  }
  const signal=AbortSignal.timeout(14000);
  let url=source;
  for(let hop=0;hop<4;hop++){
    const response=await fetch(url,{signal,redirect:'manual',headers:{Accept:'image/webp,image/avif,image/jpeg,image/png'}});
    if(response.status>=300&&response.status<400){
      const location=response.headers.get('location');
      await response.body?.cancel();
      url=location?drawingArtwork(new URL(location,url).href):null;
      if(!url||!url.startsWith('https:'))break;
      continue;
    }
    if(!response.ok||!response.headers.get('content-type')?.startsWith('image/')||Number(response.headers.get('content-length'))>byteLimit){
      await response.body?.cancel();
      if(!response.ok)throw Error(`La fuente de la portada respondió HTTP ${response.status}.`);
      if(Number(response.headers.get('content-length'))>byteLimit)throw Error('La portada excede el tamaño admitido.');
      throw Error('La fuente no devolvió una imagen.');
    }
    const chunks=[];
    let size=0;
    for await(const chunk of response.body){
      size+=chunk.length;
      if(size>byteLimit)throw Error('La portada excede el tamaño admitido.');
      chunks.push(chunk);
    }
    return Buffer.concat(chunks,size);
  }
  throw Error('La portada no pudo descargarse desde su fuente.');
}

const queue=[];
for(let offset=0;;offset+=500){
  const {data,error}=await db.from('albums').select('id,album_name,artist_name,image_url,pintadisco_guides(artwork_url,algorithm,asset_prefix,error,checked_at)')
    .not('image_url','is',null).order('id').range(offset,offset+499);
  if(error)throw error;
  for(const row of data){
    const prior=row.pintadisco_guides,source=drawingArtwork(row.image_url);
    // Keep identical sources together so the four runners share prior results without racing the same album.
    if(backfill&&createHash('sha256').update(source||row.id).digest()[0]%4!==shard)continue;
    report.scanned++;
    const valid=prior?.algorithm===GUIDE_VERSION&&prior.artwork_url===(source||row.image_url);
    if(recovery){
      const retryable=prior?.error&&(/fetch failed|<none>|timed? out|HTTP 50[0234]/i.test(prior.error)||recoveryIds.has(row.id));
      if(retryable&&valid&&!prior.asset_prefix){
        queue.push({id:row.id,title:row.album_name,artist:row.artist_name,source,raw:row.image_url,prior,priority:0});
      }
      continue;
    }
    if(backfill&&prior?.algorithm===GUIDE_VERSION&&prior.asset_prefix&&!prior.error){report.unchanged++;continue;}
    const age=now-Date.parse(prior?.checked_at||0);
    if(valid&&age<(prior.error?3:30)*day){report.unchanged++;continue;}
    const priority=!valid?(prior?.error&&source?-1:0):prior.error?1:2;
    queue.push({id:row.id,title:row.album_name,artist:row.artist_name,source,raw:row.image_url,prior:valid?prior:null,priority});
  }
  if(data.length<500)break;
}
queue.sort((a,b)=>a.priority-b.priority||String(a.prior?.checked_at||'').localeCompare(String(b.prior?.checked_at||'')));
const batch=backfill?queue:queue.slice(0,max);
const bucket=db.storage.from(GUIDE_BUCKET);
const save=async row=>{
  if(!apply)return true;
  const table=db.from('pintadisco_guides');
  const result=recovery
    ?await table.update(row).eq('album_id',row.album_id).eq('algorithm',GUIDE_VERSION).is('asset_prefix',null).select('album_id')
    :await table.upsert(row);
  if(result.error)throw result.error;
  return !recovery||result.data.length>0;
};
async function processCover(item){
  const base={album_id:item.id,artwork_url:item.source||item.raw,algorithm:GUIDE_VERSION,checked_at:new Date().toISOString()};
  try{
    if(!item.source)throw Error('La portada requiere una fuente compatible.');
    let artwork=item.source;
    if(recovery&&item.id==='2287a381-9d2c-4b3b-9e30-e518f3c392d7'){
      const url=new URL(artwork);
      if(url.hostname!=='shop.echobase.com'||!url.pathname.startsWith('/cdn/shop/files/'))throw Error('La fuente de la portada cambió.');
      url.searchParams.set('width','1600');
      artwork=url.href;
    }
    const bytes=await readArtwork(artwork),digest=createHash('sha256').update(bytes).digest('hex');
    const prefix=`${GUIDE_VERSION}/${digest}`;
    if(item.prior?.asset_prefix===prefix){
      if(apply){
        const {error}=await db.from('pintadisco_guides').update({error:null,checked_at:base.checked_at})
          .eq('album_id',item.id).eq('asset_prefix',prefix);
        if(error)throw error;
      }
      report.unchanged++;return;
    }
    const {data:existing,error:lookupError}=await db.from('pintadisco_guides').select('level,palette_size,similarity,readings')
      .eq('asset_prefix',prefix).limit(1).maybeSingle();
    if(lookupError)throw lookupError;
    if(existing){
      if(await save({...base,...existing,asset_prefix:prefix,error:null}))report.saved++;
      else report.unchanged++;
      return;
    }
    const prepared=await prepareGuideAssets(bytes);
    if(apply){
      const files=[['manifest.json',JSON.stringify(prepared.manifest),'application/json'],
        ...Object.entries(prepared.previews).map(([key,data])=>[`${key}.webp`,data,'image/webp'])];
      for(const [name,data,contentType] of files){
        const {error}=await bucket.upload(`${prefix}/${name}`,data,{contentType,upsert:true,cacheControl:'31536000'});
        if(error)throw error;
      }
    }
    if(await save({...base,asset_prefix:prefix,palette_size:prepared.palette.length,level:prepared.level,
      similarity:prepared.similarity,readings:prepared.readings,error:null}))report.saved++;
    else report.unchanged++;
  }catch(error){
    const detail=String(error.message||error).slice(0,220);
    report.failed.push({id:item.id,title:item.title,artist:item.artist,reason:detail});
    if(item.prior?.asset_prefix){
      if(apply){
        const result=await db.from('pintadisco_guides').update({error:detail,checked_at:base.checked_at})
          .eq('album_id',item.id).eq('asset_prefix',item.prior.asset_prefix);
        if(result.error)throw result.error;
      }
    }else await save({...base,asset_prefix:null,level:null,palette_size:null,similarity:null,readings:{},error:detail});
  }
}

let index=0;
try{
  await Promise.all(Array.from({length:backfill?2:4},async()=>{
    while(index<batch.length&&Date.now()<deadline){
      await processCover(batch[index++]);
      if((report.saved+report.failed.length)%100===0&&report.saved+report.failed.length>0){
        console.log(`Preparadas: ${report.saved}. Requieren revisión: ${report.failed.length}.`);
      }
    }
  }));
}finally{
  report.remaining=queue.length-index;
  await mkdir('outputs/pintadisco',{recursive:true});
  await writeFile('outputs/pintadisco/guide-report.json',JSON.stringify(report,null,2));
  console.log(JSON.stringify({...report,failed:report.failed.length}));
}
