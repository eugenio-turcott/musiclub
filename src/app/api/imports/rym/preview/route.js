import {NextResponse} from 'next/server';
import {authorize} from '../../../../../server/authorize';
import {getPublicCatalog} from '../../../../../server/catalog';
import {resolveRYMContext} from '../../../../../server/rymImportAccess.mjs';
import {rymUUID} from '../../../../../server/rymImport.mjs';
import {readRYMPreview} from '../../../../../server/rymPreview.mjs';
export const dynamic='force-dynamic';
const reply=(data,status=200)=>NextResponse.json(data,{status,headers:{'Cache-Control':'private, no-store','Vary':'Authorization, X-Musiclub-Account, X-Musiclub-RYM-Target'}});
export async function GET(request){
 const auth=await authorize(request,{admin:true});if(auth.error)return auth.error;
 try{
  const context=await resolveRYMContext(request,auth);
  const reviewId=new URL(request.url).searchParams.get('reviewId');
  if(!rymUUID(reviewId))return reply({error:'Selecciona una reseña pendiente válida.'},400);
  const catalog=await getPublicCatalog();
  return reply({preview:await readRYMPreview(context.db,context.user,catalog.albums,reviewId)});
 }catch(error){return reply({error:error.status?error.message:'No pudimos cargar la vista previa.'},error.status||503);}
}
