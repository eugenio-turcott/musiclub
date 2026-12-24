import {randomUUID} from 'node:crypto';
import {genreAuditBaseline,evaluateGenreEvidence} from '../utils/genreAudit.mjs';
import {collectGenreEvidence,createGenreSourceReader,hasDiscogsCredentials} from './genreAuditSources.mjs';

export async function processGenreAudit(db,{limit=2,fetcher=fetch,now=Date.now,collectEvidence=collectGenreEvidence,providerReady=hasDiscogsCredentials()}={}){
 const seeded=await db.rpc('musiclub_seed_genre_audit');if(seeded.error)throw seeded.error;
 if(!providerReady)return {seeded:seeded.data||0,checked:0,blocked:'discogs-connection',results:[]};
 const clocks=await Promise.all(['MUSICBRAINZ','DISCOGS'].map(provider=>db.from('musiclub_genre_provider_state').select('next_at').eq('provider',provider).maybeSingle()));
 for(const clock of clocks)if(clock.error)throw clock.error;
 if(clocks.every(clock=>Date.parse(clock.data?.next_at)>now()+5000))return {seeded:seeded.data||0,checked:0,pausedUntil:clocks.map(clock=>clock.data.next_at).sort()[0],results:[]};
 const token=randomUUID(),claimed=await db.rpc('musiclub_claim_genre_audit',{p_token:token,p_limit:limit});if(claimed.error)throw claimed.error;
 const read=createGenreSourceReader({db,fetcher,now}),results=[];
 for(const job of claimed.data||[]){
  const result=await db.from('albums').select('id,album_name,artist_name,genres,mbid,release_year,release_date').eq('id',job.album_id).maybeSingle();
  if(result.error)throw result.error;if(!result.data)continue;
  const album=result.data;let audit;
  if(JSON.stringify(album.genres||[])!==JSON.stringify(job.before_genres)||job.identity_snapshot?.title!==album.album_name||job.identity_snapshot?.artist!==album.artist_name||(job.identity_snapshot?.mbid||null)!==(album.mbid||null))audit={status:'stale',reason:'La ficha cambió después de preparar la auditoría. Puedes volver a contrastarla.'};
  else try{audit=evaluateGenreEvidence(album,await collectEvidence(album,read));}
  catch(error){audit={...genreAuditBaseline(album),status:'unmatched',unavailable:true,reason:'La fuente no está disponible. Se conserva la clasificación y se reintentará.',retryAt:Math.max(error.until||0,now()+Math.min(86400000,900000*2**Math.min(job.attempts,6)))};}
  const saved=await db.from('musiclub_genre_audit').update({status:audit.status,attempts:audit.unavailable?Math.max(0,job.attempts-1):job.attempts,proposed_genres:audit.proposed||[],evidence:audit.evidence||[],flags:audit.flags||[],confidence:audit.confidence||0,reason:audit.reason,checked_at:new Date(now()).toISOString(),retry_at:new Date(audit.retryAt||now()+86400000).toISOString(),lease_until:null,lease_token:null,updated_at:new Date(now()).toISOString()}).eq('album_id',album.id).eq('lease_token',token).eq('status','processing').select('album_id');
  if(saved.error)throw saved.error;
  if(saved.data.length===1)for(const link of audit.evidence||[]){
   if(link.provider!=='ZIGZAG'||link.status!=='listed'||link.match!=='exact')continue;
   const linked=await db.from('musiclub_genre_catalog_links').upsert({album_id:album.id,provider:'ZIGZAG',url:link.url,
    identity_snapshot:{title:album.album_name,artist:album.artist_name,year:album.release_year||null},status:'listed',checked_at:link.checkedAt||new Date(now()).toISOString()});
   if(linked.error)throw linked.error;
  }
  let applied=false;
  if(saved.data.length===1&&audit.status==='verified'&&audit.changed){
   const accepted=await db.rpc('musiclub_apply_genre_audit',{p_album:album.id,p_revert:false});
   if(accepted.error)throw accepted.error;applied=accepted.data===true;
  }
  results.push({albumId:album.id,status:applied?'applied':audit.status,saved:saved.data.length===1,applied});
 }
 // Only exact, independently verified proposals may reach the genre-only CAS RPC.
 // All original classifications remain reversible; reviews/tracks never enter this worker.
 return {seeded:seeded.data||0,checked:results.length,results};
}
