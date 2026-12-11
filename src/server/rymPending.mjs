import {rymPendingReviews} from '../utils/rymPending.mjs';

export async function ownRows(db,table,fields,key,value){
 const rows=[];
 for(let from=0;;from+=500){
  const result=await db.from(table).select(fields).eq(key,value).order('id').range(from,from+499);
  if(result.error)throw new Error('No pudimos cargar tus reseñas pendientes.');
  rows.push(...(result.data||[]));if((result.data||[]).length<500)return rows;
 }
}

export async function readRYMPending(db,user,albums){
 const [entries,reviews]=await Promise.all([
  ownRows(db,'rym_reviews','id,album_id,rating,review_title,review_text,archived_at,source_release_id,source_title,source_artist,source_year,imported_at','user_id',user.id),
  ownRows(db,'reviews','id,album_id','reviewer_email',user.email),
 ]);
 return {...rymPendingReviews(entries,albums,reviews),entries};
}
