import {NextResponse} from 'next/server';
import {authorize} from '../../../../server/authorize';
import {resolveRYMContext,rymTargetId} from '../../../../server/rymImportAccess.mjs';
import {readRYMPending} from '../../../../server/rymPending.mjs';
import {rymHistoryPage} from '../../../../utils/rymPending.mjs';
import {getPublicCatalog} from '../../../../server/catalog';
import {boundedImportBody,prepareRYMImport,readRYMPreview,rymUUID} from '../../../../server/rymImport.mjs';
export const dynamic='force-dynamic';
export const runtime='nodejs';
const reply=(value,status=200)=>NextResponse.json(value,{status,headers:{'Cache-Control':'private, no-store','Vary':'Authorization'}});
export async function POST(request){
 const auth=await authorize(request,{admin:Boolean(rymTargetId(request))});if(auth.error)return auth.error;
 try{const {db,user,actor,admin}=await resolveRYMContext(request,auth);if(!user.email)throw new Error('Tu cuenta necesita un correo confirmado.');const text=await boundedImportBody(request),catalog=await getPublicCatalog();return reply(await prepareRYMImport(db,user,text,catalog.albums,{actorId:admin?actor.id:null}));}
 catch(error){return reply({error:error.message||'No pudimos preparar el CSV.'},error.status||400);}
}
export async function GET(request){
 const auth=await authorize(request,{admin:Boolean(rymTargetId(request))});if(auth.error)return auth.error;
 try{const {db,user}=await resolveRYMContext(request,auth);const q=new URL(request.url).searchParams,batch=q.get('batch');
  if(batch){if(!rymUUID(batch))return reply({error:'Importación no válida.'},400);const result=await db.from('rym_imports').select('*').eq('id',batch).eq('user_id',user.id).maybeSingle();if(result.error)throw result.error;if(!result.data)return reply({error:'No encontramos esta importación.'},404);return reply(await readRYMPreview(db,user,result.data,(await getPublicCatalog()).albums));}
  const page=Math.floor(Math.max(0,Math.min(200,Number(q.get('page'))||0)));
  const catalog=await getPublicCatalog(),state=await readRYMPending(db,user,catalog.albums),view=['pending','archived','all'].includes(q.get('view'))?q.get('view'):'pending';
  const history=rymHistoryPage(state.entries,state.completed,{view,page});

  const drafts=await db.from('rym_imports').select('id,created_at').eq('user_id',user.id).eq('status','draft').order('created_at',{ascending:false}).limit(5);
  return reply({...history,entries:history.entries.map(row=>({...row,albums:(()=>{const a=catalog.albums.find(a=>a.id===row.album_id||a.edition_member_ids?.includes(row.album_id));return a?{id:a.id,album_name:a.album_name,artist_name:a.artist_name,image_url:a.image_url,release_type:a.release_type}:null;})(),is_completed:state.completed.has(row.id)})),drafts:drafts.data||[]});
 }catch(error){return reply({error:error.status?error.message:'No pudimos cargar el historial importado.'},error.status||503);}
}
