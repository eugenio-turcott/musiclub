import {createClient} from '@supabase/supabase-js';
import {NextResponse} from 'next/server';
import {rymUUID} from '../../../../../server/rymImport.mjs';
import {getPublicCatalog} from '../../../../../server/catalog';
export const dynamic='force-dynamic';
export async function GET(request){
 const q=new URL(request.url).searchParams,album=q.get('album'),member=q.get('member');
 if((!album&&!member)||(album&&!rymUUID(album))||(member&&!rymUUID(member)))return NextResponse.json({error:'Elige un release o integrante válido.'},{status:400});
 try{const db=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL||process.env.REACT_APP_SUPABASE_URL||process.env.SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY||process.env.REACT_APP_SUPABASE_ANON_KEY||process.env.SUPABASE_ANON_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
  const page=Math.floor(Math.max(0,Math.min(200,Number(q.get('page'))||0)));let query=db.from('public_rym_reviews').select('id,user_id,album_id,reviewer_name,reviewer_avatar,source_title,source_artist,source_year,rating,review_title,review_text',{count:'exact'});
  if(album){const catalog=await getPublicCatalog(),release=catalog.albums.find(a=>a.id===album||(a.edition_member_ids||[]).includes(album));query=query.in('album_id',release?.edition_member_ids||[album]);}if(member)query=query.eq('user_id',member);
  const result=await query.order('id').range(page*12,page*12+11);if(result.error)throw result.error;
  return NextResponse.json({entries:result.data||[],total:result.count||0,page},{headers:{'Cache-Control':'public, s-maxage=60'}});
 }catch{return NextResponse.json({error:'El historial importado no está disponible.'},{status:503});}
}
