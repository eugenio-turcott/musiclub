import {NextResponse} from 'next/server';
import {authorize} from '../../../../../server/authorize';
import {boundedImportBody,rymUUID,rymAccountMatches} from '../../../../../server/rymImport.mjs';
export const dynamic='force-dynamic';
export async function POST(request){
 const auth=await authorize(request);if(auth.error)return auth.error;if(!rymAccountMatches(request,auth.user))return NextResponse.json({error:'La cuenta cambió. Vuelve a abrir el importador.'},{status:409,headers:{'Cache-Control':'private, no-store'}});
 try{const body=JSON.parse(await boundedImportBody(request,4096));if(!rymUUID(body.id)||!rymUUID(body.albumId))throw new Error('Elige un release del catálogo.');
  const result=await auth.db.rpc('musiclub_link_rym_review',{p_review:body.id,p_album:body.albumId});if(result.error)throw new Error('No pudimos vincular esta valoración.');
  return NextResponse.json({result:result.data},{headers:{'Cache-Control':'private, no-store','Vary':'Authorization'}});
 }catch(error){return NextResponse.json({error:error.message},{status:400,headers:{'Cache-Control':'private, no-store','Vary':'Authorization'}});}
}
