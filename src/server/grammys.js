import 'server-only';
import {createClient} from '@supabase/supabase-js';
import {unstable_cache} from 'next/cache';
import {GRAMMY_EVENT,GRAMMY_CATEGORIES} from '../data/grammys2027.mjs';
import {presentGrammyNominees} from '../utils/grammyMappings.mjs';
export function grammyDb(service=false){return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL||process.env.REACT_APP_SUPABASE_URL,service?(process.env.SUPABASE_SERVICE_ROLE_KEY||process.env.REACT_APP_SUPABASE_SERVICE_KEY):(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY||process.env.REACT_APP_SUPABASE_ANON_KEY),{auth:{persistSession:false,autoRefreshToken:false}});}
export const getGrammyState=unstable_cache(async()=>{
 const db=grammyDb();const [event,nominees,categories]=await Promise.all([db.from('grammy_events').select('id,status,published_at,source_url,nominations_at,closes_at').eq('id',GRAMMY_EVENT.id).single(),db.from('grammy_nominees').select('*,albums(id,album_name,artist_name,release_type)').eq('event_id',GRAMMY_EVENT.id).order('title'),db.from('grammy_categories').select('id,name,field_id')]);
 if(event.error||nominees.error||categories.error)throw new Error('No pudimos consultar la actividad Grammy');
 // One bounded metadata scan, shared by the cached ballot. No individual reviews.
 const albums=[];
 for(let from=0;;from+=1000){
  const result=await db.from('albums').select('id,album_name,artist_name,release_type,release_date,spotify_link,tracks').order('id').range(from,from+999);
  if(result.error)throw new Error('No pudimos verificar los enlaces de los nominados');
  albums.push(...result.data);if(result.data.length<1000)break;
 }
 const byId=new Map(albums.map(a=>[a.id,a]));
 const rows=(nominees.data||[]).map(n=>({...n,albums:byId.get(n.album_id)||n.albums}));
 return {event:event.data,nominees:presentGrammyNominees(rows,GRAMMY_CATEGORIES,albums).map(n=>({...n,albums:n.albums?{id:n.albums.id,album_name:n.albums.album_name,artist_name:n.albums.artist_name,release_type:n.albums.release_type}:null})),categories:categories.data||[]};
},['grammys-2027-v1240'],{revalidate:60,tags:['grammys-2027','catalog']});
