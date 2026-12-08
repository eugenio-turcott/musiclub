import {NextResponse} from 'next/server';
import {authorize} from '../../../../../server/authorize';
import {getPublicCatalog} from '../../../../../server/catalog';
import {resolveRYMContext,rymTargetId} from '../../../../../server/rymImportAccess.mjs';
import {readRYMPending} from '../../../../../server/rymPending.mjs';
import {rymUUID} from '../../../../../server/rymImport.mjs';
export const dynamic='force-dynamic';
const reply=(value,status=200)=>NextResponse.json(value,{status,headers:{'Cache-Control':'private, no-store','Vary':'Authorization'}});
export async function GET(request){
 const auth=await authorize(request,{admin:Boolean(rymTargetId(request))});if(auth.error)return auth.error;
 try{
  const {db,user}=await resolveRYMContext(request,auth),albumId=new URL(request.url).searchParams.get('albumId');
  if(albumId&&!rymUUID(albumId))return reply({error:'Release no válido.'},400);
  const catalog=await getPublicCatalog(),state=await readRYMPending(db,user,catalog.albums);
  const target=albumId?catalog.albums.find(a=>a.id===albumId||a.edition_member_ids?.includes(albumId)):null;
  const pending=albumId?state.pending.filter(row=>row.albumId===(target?.id||albumId)):state.pending.map(({reviewTitle,reviewText,...row})=>row);
  return reply({pending,unlinked:state.unlinked});
 }catch(error){return reply({error:error.status?error.message:'No pudimos cargar las reseñas pendientes.'},error.status||503);}
}
