import {NextResponse} from 'next/server';
import {authorize} from '../../../../../server/authorize';
import {boundedImportBody,validateRYMChoices} from '../../../../../server/rymImport.mjs';
import {resolveRYMContext,rymTargetId,rymRPCContext} from '../../../../../server/rymImportAccess.mjs';
export const dynamic='force-dynamic';
export const runtime='nodejs';
export async function POST(request){
 const auth=await authorize(request,{admin:Boolean(rymTargetId(request))});if(auth.error)return auth.error;
 try{const context=await resolveRYMContext(request,auth);const body=JSON.parse(await boundedImportBody(request,400000)),choices=validateRYMChoices(body);
  const result=await context.db.rpc(context.admin?'musiclub_admin_confirm_rym_import':'musiclub_confirm_rym_import',{p_batch:body.batchId,p_choices:choices,...rymRPCContext(context)});
  if(result.error)throw new Error('No pudimos confirmar la importación. Tus reseñas actuales siguen intactas; puedes volver a intentarlo.');
  return NextResponse.json({result:result.data},{headers:{'Cache-Control':'private, no-store','Vary':'Authorization'}});
 }catch(error){return NextResponse.json({error:error.message||'No pudimos confirmar la importación.'},{status:error.status||400,headers:{'Cache-Control':'private, no-store','Vary':'Authorization'}});}
}
