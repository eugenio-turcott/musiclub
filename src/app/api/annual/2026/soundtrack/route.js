import {getCloudflareContext} from '@opennextjs/cloudflare';
import {authorize} from '../../../../../server/authorize';
import {annualSoundtrackTrack,annualSoundtrackTracks,customTrackId,isAnnualMp3,MAX_ANNUAL_AUDIO_BYTES,readAnnualSoundtrack,soundtrackKey,trackStorageKey} from '../../../../../utils/annualSoundtrackConfig.mjs';

export const dynamic='force-dynamic';
export const runtime='nodejs';

const json=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
const fail=(error,status)=>json({error},status);
function soundtrackBucket(){
  try{return getCloudflareContext().env.NEXT_INC_CACHE_R2_BUCKET;}
  catch{return null;}
}

export async function GET(){
  try{return json(await readAnnualSoundtrack(soundtrackBucket()));}
  catch{return fail('No pudimos cargar la música del recorrido.',503);}
}

export async function POST(request){
  const auth=await authorize(request,{admin:true});
  if(auth.error)return auth.error;
  const bucket=soundtrackBucket();
  if(!bucket)return fail('El almacenamiento de audio no está disponible.',503);
  if(Number(request.headers.get('content-length'))>MAX_ANNUAL_AUDIO_BYTES+65536)return fail('Cada MP3 puede pesar hasta 20 MB.',413);
  const form=await request.formData().catch(()=>null);
  const file=form?.get('file');
  if(!file||typeof file==='string')return fail('Selecciona un archivo MP3.',400);
  if(file.size>MAX_ANNUAL_AUDIO_BYTES)return fail('Cada MP3 puede pesar hasta 20 MB.',413);
  if(!await isAnnualMp3(file))return fail('El archivo no contiene audio MP3 válido.',400);
  const track=annualSoundtrackTrack({
    id:crypto.randomUUID(),
    title:form.get('title')||file.name.replace(/\.mp3$/i,'').trim()||'Pista sin título',
    artist:form.get('artist'),
  });
  if(!track)return fail('Escribe el título de la pista.',400);
  try{
    await bucket.put(trackStorageKey(track.id),await file.arrayBuffer(),{httpMetadata:{contentType:'audio/mpeg'}});
    return json({track},201);
  }catch{return fail('No pudimos subir este archivo.',503);}
}

export async function PUT(request){
  const auth=await authorize(request,{admin:true});
  if(auth.error)return auth.error;
  const bucket=soundtrackBucket();
  if(!bucket)return fail('El almacenamiento de audio no está disponible.',503);
  const draft=await request.json().catch(()=>null);
  const tracks=annualSoundtrackTracks(draft?.tracks);
  if(!tracks||!(draft.version===null||typeof draft.version==='string'&&/^[a-f0-9]{32}$/i.test(draft.version))){
    return fail('Elige hasta cinco pistas distintas.',400);
  }
  try{
    const uploads=tracks.filter(track=>customTrackId(track.src));
    const files=await Promise.all(uploads.map(track=>bucket.head(trackStorageKey(track.id))));
    if(files.some(file=>!file))return fail('Uno de los archivos ya no está disponible.',400);
    const revision=await bucket.put(soundtrackKey,JSON.stringify(tracks),{
      httpMetadata:{contentType:'application/json'},
      onlyIf:draft.version?{etagMatches:draft.version}:{etagDoesNotMatch:'*'},
    });
    if(!revision)return fail('La música cambió en otra sesión. Vuelve a abrir el panel para cargar la lista actual.',409);
    return json({version:revision.etag,tracks});
  }catch{return fail('No pudimos guardar la música del recorrido.',503);}
}
