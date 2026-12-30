import {createHash} from 'node:crypto';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import dotenv from 'dotenv';
import {createClient} from '@supabase/supabase-js';
import {drawingArtwork} from '../src/utils/coverDrawingSources.mjs';
import {GUIDE_BUCKET,guideVersion} from '../src/utils/pintadiscoGuides.mjs';
import {validateGuideTuning} from '../src/utils/pintadiscoTuning.mjs';
import {prepareGuideAssets} from './lib/pintadisco-assets.mjs';

dotenv.config({path:'.env.local',quiet:true});
dotenv.config({path:'.env',quiet:true});
const db=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL||process.env.REACT_APP_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY||process.env.REACT_APP_SUPABASE_SERVICE_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
const apply=process.argv.includes('--apply');
const backfill=process.env.PINTADISCO_BACKFILL==='1';
const recovery=process.env.PINTADISCO_RECOVERY==='1';
const shard=Number(process.env.PINTADISCO_SHARD||0);
const totalShards=6;
if(backfill&&(!Number.isInteger(shard)||shard<0||shard>=totalShards))throw Error('Partición de portadas inválida.');
const max=Math.min(800,Math.max(1,Math.floor(Number(process.env.PINTADISCO_DAILY_MAX)||800)));
const byteLimit=2*1024*1024;
const day=86400000;
const now=Date.now();
const deadline=now+48*60000;
const report={scanned:0,saved:0,unchanged:0,remaining:0,failed:[],apply};
const {data:profile,error:profileError}=await db.from('pintadisco_guide_profiles').select('id,settings,started_at,completed_at,progress')
  .order('id',{ascending:false}).limit(1).maybeSingle();
if(profileError)throw profileError;
const version=guideVersion(profile?.id);
if(backfill&&version!=='pintadisco-5')throw Error('La versión de las guías cambió antes de iniciar el lote.');
const profileStarted=profile?.progress?.version===version;
const profileCompleted=profileStarted&&Boolean(profile?.completed_at);
const tuning=validateGuideTuning(profile?.settings||{});
report.version=version;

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
const failures=new Set();
const ready=new Set();
for(let offset=0;;offset+=500){
  const {data,error}=await db.from('albums').select('id,album_name,artist_name,image_url,pintadisco_guides(artwork_url,algorithm,asset_prefix,error,checked_at,attempted_algorithm,attempted_error,attempted_at)')
    .not('image_url','is',null).order('id').range(offset,offset+499);
  if(error)throw error;
  for(const row of data){
    const prior=row.pintadisco_guides,source=drawingArtwork(row.image_url);
    // Keep releases using the same artwork in the same job.
    if(backfill&&!recovery&&createHash('sha256').update(source||row.id).digest()[0]%totalShards!==shard)continue;
    report.scanned++;
    if(backfill&&prior?.algorithm===version&&prior.asset_prefix&&!prior.error&&prior.artwork_url===(source||row.image_url)){
      ready.add(row.id);report.unchanged++;continue;
    }
    if(recovery){
      const previousError=prior?.attempted_algorithm===version?prior.attempted_error:prior?.algorithm===version?prior.error:null;
      if(!source||!previousError||!/<none>|fetch failed|no respondió a tiempo|HTTP (429|50[0234])/i.test(previousError))continue;
    }
    const artworkMatches=prior?.artwork_url===(source||row.image_url);
    const valid=prior?.algorithm===version&&artworkMatches;
    const age=now-Date.parse(prior?.checked_at||0);
    if(valid&&prior.asset_prefix&&!prior.error&&prior.artwork_url===(source||row.image_url)){
      ready.add(row.id);
      if(age<30*day||(profile&&!profileCompleted)){report.unchanged++;continue;}
    }
    const recentFailure=(valid&&prior.error&&age<3*day)||
      (prior?.attempted_algorithm===version&&now-Date.parse(prior.attempted_at)<3*day);
    const previousError=prior?.attempted_algorithm===version?prior.attempted_error:prior?.algorithm===version?prior.error:null;
    const transient=backfill&&previousError&&/<none>|fetch failed|no respondió a tiempo|HTTP (429|50[0234])/i.test(previousError);
    if(recentFailure&&!recovery&&!transient&&artworkMatches){if(!ready.has(row.id))failures.add(row.id);continue;}
    const priority=!valid?(prior?.error&&source?-1:0):prior.error?1:2;
    queue.push({id:row.id,title:row.album_name,artist:row.artist_name,source,raw:row.image_url,prior:artworkMatches?prior:null,priority});
  }
  if(data.length<500)break;
}
queue.sort((a,b)=>a.priority-b.priority||String(a.prior?.checked_at||'').localeCompare(String(b.prior?.checked_at||'')));
const batch=backfill||(profile&&!profileCompleted)?queue:queue.slice(0,max);
const bucket=db.storage.from(GUIDE_BUCKET);
const save=async row=>{if(apply){const {error}=await db.from('pintadisco_guides').upsert(row);if(error)throw error;}};
async function processCover(item){
  const base={album_id:item.id,artwork_url:item.source||item.raw,algorithm:version,checked_at:new Date().toISOString(),
    attempted_algorithm:null,attempted_error:null,attempted_at:null};
  let stage='Descarga de la portada';
  try{
    if(!item.source)throw Error('La portada requiere una fuente compatible.');
    let artwork=item.source;
    if(backfill&&item.id==='2287a381-9d2c-4b3b-9e30-e518f3c392d7'&&artwork.startsWith('https://shop.echobase.com/cdn/shop/files/')){
      const url=new URL(artwork);
      url.searchParams.set('width','1600');
      artwork=url.href;
    }
    const bytes=await readArtwork(artwork).catch(async error=>{
      if(!backfill||!(error.name==='TimeoutError'||/fetch failed|HTTP 50[0234]/i.test(error.message)))throw error;
      await new Promise(resolve=>setTimeout(resolve,700));
      return readArtwork(artwork);
    });
    const digest=createHash('sha256').update(bytes).digest('hex');
    const prefix=`${version}/${digest}`;
    stage='Consulta de las guías existentes';
    if(item.prior?.asset_prefix===prefix){
      if(apply){
        const {error}=await db.from('pintadisco_guides').update({
          checked_at:base.checked_at,error:null,attempted_algorithm:null,attempted_error:null,attempted_at:null,
        }).eq('album_id',item.id).eq('asset_prefix',prefix);
        if(error)throw error;
      }
      ready.add(item.id);
      report.unchanged++;
      return;
    }
    const {data:existing,error:lookupError}=await db.from('pintadisco_guides').select('level,palette_size,similarity,readings')
      .eq('asset_prefix',prefix).limit(1).maybeSingle();
    if(lookupError)throw lookupError;
    if(existing){
      await save({...base,...existing,asset_prefix:prefix,error:null});
      ready.add(item.id);
      report.saved++;return;
    }
    stage='Generación de las guías';
    const prepared=await prepareGuideAssets(bytes,{version,tuning});
    if(apply){
      const files=[['manifest.json',JSON.stringify(prepared.manifest),'application/json'],
        ...Object.entries(prepared.previews).map(([key,data])=>[`${key}.webp`,data,'image/webp'])];
      for(const [name,data,contentType] of files){
        stage='Subida de '+name;
        const {error}=await bucket.upload(`${prefix}/${name}`,data,{contentType,upsert:true,cacheControl:'31536000'});
        if(error)throw error;
      }
    }
    stage='Registro de la guía';
    await save({...base,asset_prefix:prefix,palette_size:prepared.palette.length,level:prepared.level,
      similarity:prepared.similarity,readings:prepared.readings,error:null});
    ready.add(item.id);
    report.saved++;
  }catch(error){
    const message=error.name==='TimeoutError'?'La fuente no respondió a tiempo.':String(error.message||error);
    const detail=(backfill||recovery?stage+': '+message:message).slice(0,220);
    report.failed.push({id:item.id,title:item.title,artist:item.artist,reason:detail});
    if(!ready.has(item.id))failures.add(item.id);
    if(item.prior?.asset_prefix){
      if(apply){
        const result=await db.from('pintadisco_guides').update({attempted_error:detail,attempted_algorithm:version,attempted_at:base.checked_at})
          .eq('album_id',item.id).eq('asset_prefix',item.prior.asset_prefix);
        if(result.error)throw result.error;
      }
    }else await save({...base,asset_prefix:null,level:null,palette_size:null,similarity:null,readings:{},error:detail});
  }
}

let index=0;
async function saveProgress(phase='running'){
  if(!apply||backfill||!profile||(!queue.length&&profileCompleted))return;
  const timestamp=new Date().toISOString();
  const {error}=await db.from('pintadisco_guide_profiles').update({
    started_at:(profileStarted&&profile.started_at)||timestamp,
    completed_at:phase==='done'?timestamp:null,
    run_id:process.env.GITHUB_RUN_ID||null,
    progress:{version,phase,total:report.scanned,ready:ready.size,failed:failures.size,remaining:report.scanned-ready.size-failures.size},
  }).eq('id',profile.id);
  if(error)throw error;
}

try{
  await saveProgress();
  while(index<batch.length&&Date.now()<deadline){
    const end=Math.min(index+40,batch.length);
    await Promise.all(Array.from({length:recovery?1:backfill?2:4},async()=>{
      while(index<end&&Date.now()<deadline)await processCover(batch[index++]);
    }));
    await saveProgress();
    console.log(`Preparadas: ${report.saved}. Requieren revisión: ${report.failed.length}.`);
  }
  await saveProgress(index===queue.length?'done':'waiting');
}catch(error){
  await saveProgress('interrupted').catch(()=>{});
  throw error;
}finally{
  report.remaining=queue.length-index;
  await mkdir('outputs/pintadisco',{recursive:true});
  await writeFile(`outputs/pintadisco/guide-report-${shard}.json`,JSON.stringify(report,null,2));
  console.log(JSON.stringify({...report,failed:report.failed.length}));
}
