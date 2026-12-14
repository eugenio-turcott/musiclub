// Google identifies the account. The Musiclub profile owns its presentation.
export async function readAuthProfile(db, account) {
  const read=()=>db.from('profiles').select('*').eq('id',account.id).maybeSingle();
  const first=await read();
  if(first.error)throw first.error; // A failed read is never permission to overwrite.
  if(first.data)return first.data;
  const metadata=account.user_metadata||{};
  const created=await db.from('profiles').upsert({
    id:account.id,email:account.email,
    name:metadata.full_name||metadata.name||account.email?.split('@')[0]||'Usuario',
    avatar_url:metadata.avatar_url||metadata.picture||null,role:'user',
  },{onConflict:'id',ignoreDuplicates:true});
  if(created.error)throw created.error;
  // Another tab or the signup trigger may have created a customized profile.
  const result=await read();
  if(result.error)throw result.error;
  if(!result.data)throw new Error('No pudimos recuperar tu perfil guardado.');
  return result.data;
}

export function profileForSession(profile,account) {
  if(profile.id!==account.id)throw new Error('El perfil no corresponde a esta sesión.');
  return {...profile,email:account.email,avatar:profile.avatar_url||null,
    created_at:profile.created_at||account.created_at,isRegistered:true,profilePending:false};
}

export function cachedAuthProfile(storage,account) {
  try {
    const profile=JSON.parse(storage.getItem('maquina_musical_user')||'null');
    return profile?.id===account.id && profile?.email?.toLowerCase()===account.email?.toLowerCase() && profile.isRegistered===true ? profile : null;
  } catch{return null;}
}
