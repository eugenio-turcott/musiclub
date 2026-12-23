import {NextResponse} from 'next/server';
import {authorize} from '../../../../server/authorize';
import {getWeightedReviewScore} from '../../../../utils/ratingUtils';
export const dynamic='force-dynamic';
export async function GET(request){
 const auth=await authorize(request);if(auth.error)return auth.error;
 const headers={'Cache-Control':'private, no-store','Vary':'Authorization'};
 try{
  const rows=[];
  for(let from=0;;from+=500){
   const result=await auth.db.from('reviews').select('id,album_id,rating_general,rating_produccion,rating_composicion,rating_letras,rating_originalidad,rating_cohesion,rating_replay,track_ratings').eq('reviewer_email',auth.user.email).order('id').range(from,from+499);
   if(result.error)throw result.error;rows.push(...(result.data||[]));if((result.data||[]).length<500)break;
  }
  return NextResponse.json({viewerId:auth.user.id,reviews:rows.map(r=>({album_id:r.album_id,rating_general:getWeightedReviewScore(r)}))},{headers});
 }catch{return NextResponse.json({error:'No pudimos cargar tus afinidades. Puedes explorar sin personalización.'},{status:503,headers});}
}
