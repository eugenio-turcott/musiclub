import {buildPersonalAnnual} from '../utils/annualRecap.mjs';
import {PUBLIC_REVIEW_FIELDS} from '../utils/publicData.js';

// Available before launch, but limited to a yes/no answer about the verified viewer.
export async function readAnnualParticipation(db,user,{now=Date.now()}={}){
  if(!user?.id||!user?.email)throw new Error('Sesión no disponible');
  const result=await db.from('reviews').select('id',{head:true,count:'exact'}).eq('reviewer_email',user.email).eq('is_historical',false)
    .gte('created_at','2026-01-01T06:00:00Z').lt('created_at','2027-01-01T06:00:00Z').lte('created_at',new Date(now).toISOString());
  if(result.error||!Number.isInteger(result.count))throw new Error('No pudimos consultar tu participación');
  return {hasReviews:result.count>0};
}

export async function readPersonalAnnual(db,user,{now=Date.now()}={}){
  if(!user?.id||!user?.email)throw new Error('Sesión no disponible');
  const rows=[];
  // Normally session-scoped; admin previews resolve the account on the server first.
  for(let offset=0;;offset+=500){
    const result=await db.from('reviews')
      .select(`${PUBLIC_REVIEW_FIELDS},albums(id,album_name,artist_name,image_url,genres,tracks,total_tracks,release_type,release_year,release_date)`)
      .eq('reviewer_email',user.email).eq('is_historical',false).gte('created_at','2026-01-01T06:00:00Z').lt('created_at','2027-01-01T06:00:00Z')
      .order('created_at').order('id').range(offset,offset+499);
    if(result.error)throw new Error('No pudimos consultar tus reseñas de 2026');
    rows.push(...(result.data||[]));if((result.data||[]).length<500)break;
  }
  const profile=await db.from('profiles').select('name,avatar_url').eq('id',user.id).maybeSingle();
  if(profile.error)throw new Error('No pudimos consultar tu perfil');
  const albums=[...new Map(rows.filter(r=>r.albums).map(r=>[r.albums.id,r.albums])).values()];
  return buildPersonalAnnual(rows,albums,{now,name:profile.data?.name||'Mi año en Musiclub',avatar:profile.data?.avatar_url||null});
}
