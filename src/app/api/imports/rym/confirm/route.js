import {NextResponse} from 'next/server';
import {authorize} from '../../../../../server/authorize';
import {boundedImportBody,validateRYMChoices,rymAccountMatches} from '../../../../../server/rymImport.mjs';
export const dynamic='force-dynamic';
export const runtime='nodejs';
export async function POST(request){
 const auth=await authorize(request);if(auth.error)return auth.error;if(!rymAccountMatches(request,auth.user))return NextResponse.json({error:'La cuenta cambió. Vuelve a abrir el importador.'},{status:409,headers:{'Cache-Control':'private, no-store'}});
 try{const body=JSON.parse(await boundedImportBody(request,400000)),choices=validateRYMChoices(body);
  const result=await auth.db.rpc('musiclub_confirm_rym_import',{p_batch:body.batchId,p_choices:choices});
  if(result.error)throw new Error('No pudimos confirmar la importación. Tus reseñas actuales siguen intactas; puedes volver a intentarlo.');
  return NextResponse.json({result:result.data},{headers:{'Cache-Control':'private, no-store','Vary':'Authorization'}});
 }catch(error){return NextResponse.json({error:error.message||'No pudimos confirmar la importación.'},{status:400,headers:{'Cache-Control':'private, no-store','Vary':'Authorization'}});}
}
