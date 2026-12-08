import {createClient} from '@supabase/supabase-js';
import {rymAccountMatches,rymUUID} from './rymImport.mjs';

export const rymTargetId=request=>request.headers.get('X-Musiclub-RYM-Target');
function fail(message,status){const error=new Error(message);error.status=status;throw error;}
function serviceDb(){
 const key=process.env.SUPABASE_SERVICE_ROLE_KEY;
 if(!key)fail('La importación administrativa no está disponible.',503);
 return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL||process.env.REACT_APP_SUPABASE_URL||process.env.SUPABASE_URL,key,{auth:{persistSession:false,autoRefreshToken:false}});
}

// The route must call authorize({admin:true}) before resolving another account.
// Never use a browser-supplied name, email, role or actor as the target identity.
export async function resolveRYMContext(request,auth,makeService=serviceDb){
 if(!rymAccountMatches(request,auth.user))fail('La cuenta cambió. Vuelve a abrir el importador.',409);
 const target=rymTargetId(request);
 if(!target||target===auth.user.id)return {...auth,actor:auth.user,admin:false};
 const admins=(process.env.ADMIN_EMAILS||'tadeoemiliano@hotmail.com,eugenioturcott@gmail.com').split(',').map(v=>v.trim().toLowerCase());
 if(!admins.includes(auth.user.email?.toLowerCase()))fail('Sólo un administrador puede importar para otra persona.',403);
 if(!rymUUID(target))fail('Selecciona una cuenta válida.',400);
 const db=makeService();
 const {data,error}=await db.auth.admin.getUserById(target);
 if(error||!data?.user?.email||data.user.id!==target)fail('No encontramos la cuenta seleccionada.',404);
 return {db,user:data.user,actor:auth.user,admin:true};
}

export function rymRPCContext(context){
 return context.admin?{p_target:context.user.id,p_target_email:context.user.email,p_actor:context.actor.id}:{};
}
