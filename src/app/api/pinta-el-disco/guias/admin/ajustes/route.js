import {authorize} from '../../../../../../server/authorize';
import {dispatchPintadiscoGuides,latestGuideProfile,profileFields} from '../../../../../../server/pintadiscoGuideProfiles';
import {guideDatabase} from '../../../../../../server/pintadiscoGuides';
import {readDrawingArtwork} from '../../../../../../server/pintudiscoArtwork';
import {drawingArtwork} from '../../../../../../utils/coverDrawingSources.mjs';
import {guideVersion} from '../../../../../../utils/pintadiscoGuides.mjs';
import {validateGuideTuning} from '../../../../../../utils/pintadiscoTuning.mjs';

const headers={'Cache-Control':'private, no-store'};
const reply=(body,status=200)=>Response.json(body,{status,headers});
const coverId=/^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i;

export async function GET(request) {
  const auth=await authorize(request,{admin:true});
  if(auth.error)return auth.error;
  try {
    const db=guideDatabase(),cover=new URL(request.url).searchParams.get('cover');
    if(cover===null)return reply({...await latestGuideProfile(db),instantDispatch:Boolean(process.env.PINTADISCO_GITHUB_TOKEN)});
    if(!coverId.test(cover))return reply({error:'Portada inválida.'},400);
    const {data,error}=await db.from('albums').select('image_url').eq('id',cover).maybeSingle();
    if(error)throw error;
    let artworkUrl=drawingArtwork(data?.image_url);
    if(artworkUrl?.startsWith('https://shop.echobase.com/cdn/shop/files/')){
      const source=new URL(artworkUrl);
      source.searchParams.set('width','1600');
      artworkUrl=source.href;
    }
    const artwork=artworkUrl&&await readDrawingArtwork({artworkUrl});
    if(!artwork)return reply({error:'La fuente no entregó una portada compatible.'},404);
    return new Response(artwork.bytes,{headers:{...headers,'Content-Type':artwork.mime,'X-Content-Type-Options':'nosniff'}});
  } catch {
    return reply({error:'No se pudo abrir el laboratorio. Vuelve a intentarlo.'},503);
  }
}

export async function POST(request) {
  const auth=await authorize(request,{admin:true});
  if(auth.error)return auth.error;
  let payload,settings;
  try {
    const body=await request.text();
    if(body.length>4096)return reply({error:'Los ajustes exceden el tamaño permitido.'},413);
    payload=JSON.parse(body);
    if(payload?.verifyConnection===true){
      const result=await dispatchPintadiscoGuides({verifyConnection:true});
      if(result.dispatch!=='github')return reply({error:'GitHub Actions no aceptó la prueba de conexión.'},503);
      return reply(result,202);
    }
    if(!Number.isSafeInteger(payload.previousId)||payload.previousId<0||!payload.settings||
      (payload.note!=null&&typeof payload.note!=='string'))return reply({error:'Ajustes inválidos.'},400);
    settings=validateGuideTuning(payload.settings);
  } catch(error) {
    return reply({error:error instanceof SyntaxError?'Los ajustes son inválidos.':error.message},400);
  }
  const note=(payload.note||'').trim();
  if(note.length>180)return reply({error:'La nota puede tener hasta 180 caracteres.'},400);
  const conflict=()=>reply({error:'Se guardaron otros ajustes mientras probabas. Abre de nuevo el laboratorio para revisarlos.'},409);
  try {
    const db=guideDatabase(),current=await latestGuideProfile(db);
    if(payload.previousId!==current.id)return conflict();
    if(JSON.stringify(settings)===JSON.stringify(validateGuideTuning(current.settings))) {
      return reply({error:'Cambia al menos un parámetro antes de guardar.'},400);
    }
    const {data,error}=await db.from('pintadisco_guide_profiles').insert({
      previous_id:current.id||null,created_by:auth.user.id,settings,note,
    }).select(profileFields).single();
    if(error?.code==='23505')return conflict();
    if(error)throw error;
    return reply({profile:{...data,version:guideVersion(data.id),instantDispatch:Boolean(process.env.PINTADISCO_GITHUB_TOKEN)},
      ...(await dispatchPintadiscoGuides())},201);
  } catch {
    return reply({error:'No se pudieron guardar los ajustes.'},503);
  }
}
