import {NextResponse} from 'next/server';
import {authorize} from '../../../../../server/authorize';
import {boundedImportBody,rymUUID} from '../../../../../server/rymImport.mjs';
import {resolveRYMContext,rymTargetId} from '../../../../../server/rymImportAccess.mjs';
export const dynamic='force-dynamic';
export async function POST(request){
 const auth=await authorize(request,{admin:Boolean(rymTargetId(request))});if(auth.error)return auth.error;
 try{
  const {db,user}=await resolveRYMContext(request,auth),body=JSON.parse(await boundedImportBody(request,4096));
  if(!rymUUID(body.id)||typeof body.archived!=='boolean')throw new Error('Selecciona una valoración válida.');
  const result=await db.from('rym_reviews').update({archived_at:body.archived?new Date().toISOString():null}).eq('id',body.id).eq('user_id',user.id).select('id').maybeSingle();
  if(result.error)throw new Error('No pudimos actualizar este pendiente.');
  if(!result.data)return NextResponse.json({error:'No encontramos esa valoración en esta cuenta.'},{status:404,headers:{'Cache-Control':'private, no-store','Vary':'Authorization'}});
  return NextResponse.json({id:result.data.id,archived:body.archived},{headers:{'Cache-Control':'private, no-store','Vary':'Authorization'}});
 }catch(error){return NextResponse.json({error:error.message},{status:error.status||400,headers:{'Cache-Control':'private, no-store'}});}
}
