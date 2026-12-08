import {NextResponse} from 'next/server';
import {authorize} from '../../../../../server/authorize';
import {boundedImportBody,rymUUID} from '../../../../../server/rymImport.mjs';
import {resolveRYMContext,rymTargetId,rymRPCContext} from '../../../../../server/rymImportAccess.mjs';
export const dynamic='force-dynamic';
export async function POST(request){
 const auth=await authorize(request,{admin:Boolean(rymTargetId(request))});if(auth.error)return auth.error;
 try{const context=await resolveRYMContext(request,auth);const body=JSON.parse(await boundedImportBody(request,4096));if(!rymUUID(body.id)||!rymUUID(body.albumId))throw new Error('Elige un release del catálogo.');
  const result=await context.db.rpc(context.admin?'musiclub_admin_link_rym_review':'musiclub_link_rym_review',{p_review:body.id,p_album:body.albumId,...rymRPCContext(context)});if(result.error)throw new Error('No pudimos vincular esta valoración.');
  return NextResponse.json({result:result.data},{headers:{'Cache-Control':'private, no-store','Vary':'Authorization'}});
 }catch(error){return NextResponse.json({error:error.message},{status:error.status||400,headers:{'Cache-Control':'private, no-store','Vary':'Authorization'}});}
}
