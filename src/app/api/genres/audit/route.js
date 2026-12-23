import {NextResponse} from 'next/server';
import {createClient} from '@supabase/supabase-js';
import {revalidateTag} from 'next/cache';
import {authorize} from '../../../../server/authorize';
import {processGenreAudit} from '../../../../services/genreAuditWorker.mjs';
import {hasDiscogsCredentials} from '../../../../services/genreAuditSources.mjs';
export const dynamic='force-dynamic';
const headers={'Cache-Control':'private, no-store','Vary':'Authorization'};
const serviceDb=()=>createClient(process.env.NEXT_PUBLIC_SUPABASE_URL||process.env.REACT_APP_SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY||process.env.REACT_APP_SUPABASE_SERVICE_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
export async function GET(request){
 const auth=await authorize(request,{admin:true});if(auth.error)return auth.error;
 try{
  const db=serviceDb(),url=new URL(request.url),offset=Math.max(0,Math.min(100000,Number(url.searchParams.get('offset'))||0));
  const states=['queued','processing','verified','review','conflict','unmatched','applied','reverted','stale'];
  const counts=await Promise.all(states.map(async status=>{const result=await db.from('musiclub_genre_audit').select('album_id',{count:'exact',head:true}).eq('status',status);if(result.error)throw result.error;return [status,result.count||0];}));
  const status=states.includes(url.searchParams.get('status'))?url.searchParams.get('status'):'verified';
  const result=await db.from('musiclub_genre_audit').select('album_id,status,before_genres,proposed_genres,evidence,flags,confidence,checked_at,reason,albums(id,album_name,artist_name,image_url,release_type)').eq('status',status).order('album_id').range(offset,offset+19);
  if(result.error)throw result.error;
  return NextResponse.json({counts:Object.fromEntries(counts),items:result.data,offset,status,sourceConnected:hasDiscogsCredentials()},{headers});
 }catch{return NextResponse.json({error:'La auditoría de géneros todavía no está disponible.'},{status:503,headers});}
}
export async function POST(request){
 const auth=await authorize(request,{admin:true,cron:true});if(auth.error)return auth.error;
 try{
  const db=serviceDb(),body=await request.json().catch(()=>({}));
  if(!body.action||body.action==='process'){
   const result=await processGenreAudit(db);if(result.results.some(row=>row.applied))revalidateTag('catalog',{expire:0});
   return NextResponse.json(result,{headers});
  }
  if(auth.cron||!['apply','revert','retry'].includes(body.action))return NextResponse.json({error:'Acción no disponible.'},{status:403,headers});
  if(!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(body.albumId||''))return NextResponse.json({error:'Release no válido.'},{status:400,headers});
  if(body.action==='retry'){
   const album=await db.from('albums').select('genres,album_name,artist_name,mbid').eq('id',body.albumId).single();if(album.error)throw album.error;
   const saved=await db.from('musiclub_genre_audit').update({before_genres:album.data.genres||[],identity_snapshot:{title:album.data.album_name,artist:album.data.artist_name,mbid:album.data.mbid},status:'queued',attempts:0,retry_at:new Date().toISOString(),updated_at:new Date().toISOString()}).eq('album_id',body.albumId).in('status',['review','conflict','unmatched','stale']).select('album_id');
   if(saved.error)throw saved.error;if(!saved.data.length)return NextResponse.json({error:'Este release ya está en comprobación o tiene una clasificación aceptada.'},{status:409,headers});
   return NextResponse.json({success:true},{headers});
  }
  const result=await db.rpc('musiclub_apply_genre_audit',{p_album:body.albumId,p_revert:body.action==='revert'});if(result.error)throw result.error;
  if(!result.data)return NextResponse.json({error:'La clasificación cambió o no tiene evidencia suficiente. Actualiza antes de continuar.'},{status:409,headers});
  revalidateTag('catalog',{expire:0});
  return NextResponse.json({success:true},{headers});
 }catch{return NextResponse.json({error:'No se pudo terminar la comprobación. Tus géneros y reseñas se conservan.'},{status:503,headers});}
}
