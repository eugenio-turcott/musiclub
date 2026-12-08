import {readRYMPending} from './rymPending.mjs';
import {rymDraftSeed} from '../utils/rymPending.mjs';

function fail(message,status){const error=new Error(message);error.status=status;throw error;}

// A minimal read-only representation, never a ReviewSystem draft or write payload.
export async function readRYMPreview(db,user,albums,reviewId){
 const result=await db.from('rym_reviews').select('id,album_id').eq('id',reviewId).eq('user_id',user.id).maybeSingle();
 if(result.error)fail('No pudimos cargar esta reseña pendiente.',503);
 if(!result.data)fail('No encontramos esa valoración para el integrante seleccionado.',404);
 const state=await readRYMPending(db,user,albums);
 if(state.completed.has(reviewId))fail('Este integrante ya tiene una reseña de Musiclub. Se conserva su reseña actual.',409);
 const pending=state.pending.find(row=>row.sourceId===reviewId);
 if(!pending)fail('Esta valoración todavía no tiene un release vinculado.',409);
 const release=albums.find(a=>a.id===pending.albumId),seed=rymDraftSeed(pending,release);
 if(!seed)fail('La valoración importada no tiene una nota válida.',409);
 return {sourceId:reviewId,title:pending.title,artist:pending.artist,image:pending.image,
  single:seed.single,general:seed.single?null:seed.ratings.general,comment:seed.comment,
  totalTracks:pending.totalTracks,tracks:(release.tracks||[]).map((track,index)=>({
   number:Number(track?.track_number)||index+1,disc:Number(track?.disc_number)||1,
   name:typeof track==='string'?track:track.name||track.track_name||`Pista ${index+1}`,
   rating:seed.single?seed.rating:null,
  }))};
}
