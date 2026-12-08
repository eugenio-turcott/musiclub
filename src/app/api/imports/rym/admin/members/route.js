import {NextResponse} from 'next/server';
import {authorize} from '../../../../../../server/authorize';
import {rymAccountMatches} from '../../../../../../server/rymImport.mjs';
export const dynamic='force-dynamic';
const reply=(body,status=200)=>NextResponse.json(body,{status,headers:{'Cache-Control':'private, no-store','Vary':'Authorization'}});
export async function GET(request){
 const auth=await authorize(request,{admin:true});if(auth.error)return auth.error;
 if(!rymAccountMatches(request,auth.user))return reply({error:'La cuenta cambió. Vuelve a abrir el importador.'},409);
 const result=await auth.db.from('public_profiles').select('id,name,avatar_url').order('name').limit(1000);
 if(result.error)return reply({error:'No pudimos cargar los integrantes.'},503);
 return reply({members:(result.data||[]).map(({id,name,avatar_url})=>({id,name,avatar_url}))});
}
