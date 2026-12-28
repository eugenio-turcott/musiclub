import {ANNUAL_SOUNDTRACK} from '../data/annual2026Soundtrack.mjs';
import {customTrackId,readAnnualSoundtrack,trackStorageKey} from '../utils/annualSoundtrackConfig.mjs';

const tracks=new Map(ANNUAL_SOUNDTRACK.map(track=>[track.src,track]));
export const isAnnualAudioPath=pathname=>tracks.has(pathname)||Boolean(customTrackId(pathname));

export function audioByteRange(value,size){
  if(!value||!/^bytes=/i.test(value.trim())||value.includes(','))return null;
  const match=value.trim().match(/^bytes=(\d*)-(\d*)$/i);
  if(!match||(!match[1]&&!match[2]))return {invalid:true};
  let start,end;
  if(!match[1]){const suffix=Number(match[2]);if(!Number.isSafeInteger(suffix)||suffix<=0)return {invalid:true};start=Math.max(0,size-suffix);end=size-1;}
  else{start=Number(match[1]);end=match[2]?Number(match[2]):size-1;}
  if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>=size||start>end)return {invalid:true};
  return {start,end:Math.min(end,size-1)};
}
function sliceBody(body,start,end){
  const reader=body.getReader();let offset=0,remaining=end-start+1,cancelled=false;
  return new ReadableStream({
    async pull(controller){
      try{
        while(remaining>0){
          const {done,value}=await reader.read();if(cancelled)return;
          if(done){controller.error(new Error('Incomplete audio asset'));return;}
          const from=Math.max(0,start-offset),to=Math.min(value.byteLength,end+1-offset);offset+=value.byteLength;
          if(to<=from)continue;
          controller.enqueue(value.subarray(from,to));remaining-=to-from;
          if(!remaining){controller.close();reader.cancel().catch(()=>{});}return;
        }
      }catch(error){if(!cancelled)controller.error(error);}
    },
    cancel(reason){cancelled=true;return reader.cancel(reason);},
  });
}
function fixedBody(body,length){
  // Workers infers Content-Length from this stream; Node tests use the standard stream.
  if(typeof FixedLengthStream==='undefined')return body;
  const fixed=new FixedLengthStream(length);body.pipeTo(fixed.writable).catch(()=>{});return fixed.readable;
}
function rangeValidatorMatches(value,headers){
  if(!value)return true;
  if(value.startsWith('"'))return value===headers.get('etag');
  if(value.startsWith('W/'))return false;
  const modified=Date.parse(headers.get('last-modified')),requested=Date.parse(value);
  return Number.isFinite(modified)&&Number.isFinite(requested)&&modified<=requested;
}
export async function annualAudioResponse(request,env){
  const path=new URL(request.url).pathname;
  if(!isAnnualAudioPath(path))return new Response(null,{status:404});
  if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405,headers:{Allow:'GET, HEAD'}});
  const customId=customTrackId(path);
  if(customId)return uploadedAudioResponse(request,env.NEXT_INC_CACHE_R2_BUCKET,customId);
  const track=tracks.get(path);
  const assetHeaders=new Headers(request.headers);assetHeaders.delete('range');assetHeaders.delete('if-range');assetHeaders.set('accept-encoding','identity');
  const asset=await env.ASSETS.fetch(new Request(request,{headers:assetHeaders}));
  if(asset.status!==200)return asset;
  const headers=new Headers(asset.headers),size=Number(headers.get('content-length'))||track.bytes;
  headers.set('accept-ranges','bytes');headers.set('content-length',String(size));
  const range=request.method==='GET'&&rangeValidatorMatches(request.headers.get('if-range'),headers)?audioByteRange(request.headers.get('range'),size):null;
  if(range?.invalid){await asset.body?.cancel();headers.set('content-range',`bytes */${size}`);headers.set('content-length','0');headers.set('cache-control','no-store');return new Response(null,{status:416,headers});}
  if(!range)return new Response(request.method==='HEAD'?null:fixedBody(asset.body,size),{status:200,headers});
  const length=range.end-range.start+1;headers.set('content-range',`bytes ${range.start}-${range.end}/${size}`);headers.set('content-length',String(length));
  return new Response(fixedBody(sliceBody(asset.body,range.start,range.end),length),{status:206,headers});
}

async function uploadedAudioResponse(request,bucket,id){
  try{
    const soundtrack=await readAnnualSoundtrack(bucket);
    if(!soundtrack.tracks.some(track=>track.id===id))return new Response(null,{status:404,headers:{'Cache-Control':'no-store'}});
    const key=trackStorageKey(id),asset=await bucket.head(key);
    if(!asset)return new Response(null,{status:404,headers:{'Cache-Control':'no-store'}});
    const headers=new Headers({
      'content-type':'audio/mpeg','accept-ranges':'bytes','content-length':String(asset.size),
      etag:asset.httpEtag,'last-modified':asset.uploaded.toUTCString(),'cache-control':'public, max-age=300',
      'x-content-type-options':'nosniff',
    });
    if(request.method==='HEAD')return new Response(null,{headers});
    const range=rangeValidatorMatches(request.headers.get('if-range'),headers)?audioByteRange(request.headers.get('range'),asset.size):null;
    if(range?.invalid){
      headers.set('content-range',`bytes */${asset.size}`);headers.set('content-length','0');headers.set('cache-control','no-store');
      return new Response(null,{status:416,headers});
    }
    const length=range?range.end-range.start+1:asset.size;
    const result=range?await bucket.get(key,{range:{offset:range.start,length}}):await bucket.get(key);
    if(!result?.body)return new Response(null,{status:404,headers:{'Cache-Control':'no-store'}});
    if(range){
      headers.set('content-range',`bytes ${range.start}-${range.end}/${asset.size}`);
      headers.set('content-length',String(length));
    }
    return new Response(fixedBody(result.body,length),{status:range?206:200,headers});
  }catch{return new Response(null,{status:503,headers:{'Cache-Control':'no-store'}});}
}
