import {createRequestCache} from '../services/requestCache.mjs';
import {readAuthProfile,profileForSession,cachedAuthProfile} from '../services/authProfile.mjs';
import {rememberAuthReturn,consumeAuthReturn} from '../services/authReturn.mjs';
import {useState,useEffect,useLayoutEffect,useCallback,useRef,createContext,useContext,createElement} from 'react';
import {useRouter,usePathname} from 'next/navigation';
import {supabase} from '../services/supabaseClient';

const AuthContext=createContext(null);
const adminEmail=email=>['tadeoemiliano@hotmail.com','eugenioturcott@gmail.com'].includes(email?.toLowerCase());
export function AuthProvider({children}) {
  const auth=useAuthState();
  return createElement(AuthContext.Provider,{value:auth},children,auth.profileError&&createElement('div',{
    role:'alert',className:'auth-profile-recovery',
  },createElement('span',null,'No pudimos cargar tu perfil. Tu información guardada sigue intacta.'),
    createElement('button',{type:'button',onClick:auth.refreshProfile},'Reintentar')));
}
export function useAuth() {
  const auth=useContext(AuthContext);
  if(!auth)throw new Error('AuthProvider is required');
  return auth;
}
function useAuthState() {
  const router=useRouter(),pathname=usePathname();
  const [user,setUser]=useState(null),[session,setSession]=useState(null),[loading,setLoading]=useState(true);
  const [isAdmin,setIsAdmin]=useState(false),[isRedirecting,setIsRedirecting]=useState(false),[profileError,setProfileError]=useState(false);
  const account=useRef(null),revision=useRef(0),currentUser=useRef(null),mounted=useRef(false),handleSession=useRef(null),returnTarget=useRef(null);
  const [reads]=useState(()=>createRequestCache({ttl:60000,maxEntries:2}));
  const publish=useCallback(data=>{
    currentUser.current=data;setUser(data);
    if(data?.isRegistered)try{localStorage.setItem('maquina_musical_user',JSON.stringify(data));}catch{}
  },[]);
  const load=useCallback(async(nextSession,force=false)=>{
    const identity=nextSession.user,id=identity.id;
    if(force){revision.current++;reads.invalidate(id);}
    const version=revision.current;
    try {
      const profile=await reads.read(id,()=>readAuthProfile(supabase,identity));
      if(!mounted.current||account.current!==id||version!==revision.current)return {success:false};
      const data=profileForSession(profile,identity);
      data.role=adminEmail(identity.email)?'admin':'user';
      publish(data);setIsAdmin(adminEmail(identity.email));setProfileError(false);
      return {success:true,user:data};
    }catch(error){
      // Preserve a verified account's cached identity, never Google's fallback.
      if(mounted.current&&account.current===id&&version===revision.current){
        setProfileError(true);reads.invalidate(id);
      }
      console.warn('No se pudo consultar el perfil de Musiclub:',error?.message);
      return {success:false,error:error?.message};
    }
  },[reads,publish]);
  handleSession.current=load;
  useLayoutEffect(()=>{
    if(pathname!=='/'){
      returnTarget.current=null;
      document.documentElement.removeAttribute('data-musiclub-auth-return');
      setIsRedirecting(false);
    }
  },[pathname]);
  useEffect(()=>{
    mounted.current=true;
    const clear=()=>{
      revision.current++;account.current=null;reads.clear();currentUser.current=null;returnTarget.current=null;
      setSession(null);setUser(null);setIsAdmin(false);setProfileError(false);setLoading(false);
      document.documentElement.removeAttribute('data-musiclub-auth-return');
      try{localStorage.removeItem('maquina_musical_user');}catch{}
    };
    const accept=async(nextSession,force=false)=>{
      if(!mounted.current)return;
      if(account.current!==nextSession.user.id){
        revision.current++;reads.clear();account.current=nextSession.user.id;
        const cached=cachedAuthProfile(localStorage,nextSession.user);
        publish(cached||{id:nextSession.user.id,email:nextSession.user.email,name:'Mi cuenta',avatar:null,profilePending:true});
      }
      setSession(nextSession);setIsAdmin(adminEmail(nextSession.user.email));
      // Restore the route as soon as Supabase accepts the session. Profile reads
      // run on that destination and never hold navigation or reload the document.
      let path=null;
      if(window.location.pathname==='/')try{path=consumeAuthReturn(sessionStorage,window.location.origin);}catch{}
      if(path&&path!==window.location.pathname+window.location.search+window.location.hash){
        returnTarget.current=path.split(/[?#]/)[0]==='/'?null:path;
        setIsRedirecting(!!returnTarget.current);router.replace(path);
      }else if(!returnTarget.current){
        setIsRedirecting(false);document.documentElement.removeAttribute('data-musiclub-auth-return');
      }
      const result=await handleSession.current(nextSession,force);
      if(!mounted.current||account.current!==nextSession.user.id)return;
      if(!result.success&&!result.error)return; // Superseded by a newer profile read.
      setLoading(false);
    };
    // Auth callbacks cannot await database work while Supabase holds its lock.
    const {data:{subscription}}=supabase.auth.onAuthStateChange((event,nextSession)=>{
      if(!mounted.current)return;
      if(event==='SIGNED_OUT'){clear();return;}
      if(['SIGNED_IN','USER_UPDATED','TOKEN_REFRESHED'].includes(event)&&nextSession?.user)
        queueMicrotask(()=>{if(mounted.current)accept(nextSession,event==='USER_UPDATED');});
    });
    const started=revision.current;
    supabase.auth.getSession().then(({data,error})=>{
      if(!mounted.current||revision.current!==started)return;
      if(error)throw error;
      if(data.session?.user)return accept(data.session);
      clear();setLoading(false);
    }).catch(()=>{if(mounted.current){if(!account.current)clear();setLoading(false);}});
    const retry=()=>{if(mounted.current&&account.current)supabase.auth.getSession().then(({data})=>{if(data.session?.user&&account.current===data.session.user.id)handleSession.current(data.session,true);});};
    window.addEventListener('online',retry);
    return()=>{mounted.current=false;revision.current++;subscription.unsubscribe();window.removeEventListener('online',retry);};
  },[reads,publish,router]);
  const refreshProfile=useCallback(()=>session?.user?load(session,true):Promise.resolve({success:false}),[session,load]);
  const loginWithGoogle=useCallback(async()=>{
    try {
      setIsRedirecting(true);setLoading(true);
      // A single allowlisted callback, with a one-time same-origin destination.
      rememberAuthReturn(sessionStorage,window.location);
      const {error}=await supabase.auth.signInWithOAuth({provider:'google',options:{redirectTo:window.location.origin,queryParams:{access_type:'offline',prompt:'consent'}}});
      if(error)throw error;
      return {success:true,redirecting:true};
    }catch(error){
      try{consumeAuthReturn(sessionStorage,window.location.origin);}catch{}
      setIsRedirecting(false);setLoading(false);return {success:false,error:error.message};
    }
  },[]);
  const logout=useCallback(async()=>{
    setLoading(true);
    try{const {error}=await supabase.auth.signOut();if(error)throw error;return {success:true};}
    catch(error){return {success:false,error:error.message};}
    finally{setLoading(false);}
  },[]);
  const updateProfile=useCallback(async(fields)=>{
    const identity=session?.user,id=identity?.id;
    if(!id||account.current!==id||currentUser.current?.profilePending)return {success:false,error:'Tu perfil todavía no está disponible.'};
    // Invalidate reads before saving so an older response cannot undo the form.
    revision.current++;reads.invalidate(id);setLoading(true);
    try {
      const allowed=['name','bio','favorite_artist','favorite_album','favorite_genres','spotify_url','instagram_url','avatar_url'];
      const patch=Object.fromEntries(allowed.filter(key=>fields[key]!==undefined).map(key=>[key,fields[key]]));
      if(fields.avatar_url===undefined&&fields.avatar!==undefined)patch.avatar_url=fields.avatar;
      const {data,error}=await supabase.from('profiles').update({...patch,updated_at:new Date().toISOString()}).eq('id',id).select('*').single();
      if(error)throw error;
      if(!data)throw new Error('No se guardaron los cambios. Tu borrador sigue disponible.');
      if(account.current!==id)return {success:false,error:'La sesión cambió mientras guardabas.'};
      revision.current++;reads.invalidate(id);
      const updated=profileForSession(data,identity);updated.role=adminEmail(identity.email)?'admin':'user';
      publish(updated);setProfileError(false);
      // Keep historical display names in sync; attribution uses account IDs.
      if(patch.name)await supabase.from('reviews').update({reviewer_name:patch.name}).eq('reviewer_email',identity.email);
      return {success:true,user:updated};
    }catch(error){return {success:false,error:error.message};}
    finally{setLoading(false);}
  },[session,reads,publish]);
  return {user,session,loading,isAdmin,isRedirecting,profileError,refreshProfile,loginWithGoogle,logout,updateProfile,
    isAuthenticated:!!session?.user,checkIsAdmin:adminEmail};
}
