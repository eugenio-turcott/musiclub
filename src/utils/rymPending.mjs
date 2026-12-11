import {isSingleTrackRelease} from './releaseScoring.cjs';
import identity from './releaseIdentity.cjs';

export const isActivityReview=review=>review?.is_historical!==true;

// Filter before pagination: completed and archived entries must not leave holes
// in the pending list. Unlinked imports remain available for manual matching.
export function rymHistoryPage(entries,completed,{view='pending',page=0}={}){
 const selected=['pending','archived','all'].includes(view)?view:'pending';
 const rows=entries.filter(row=>selected==='archived'?Boolean(row.archived_at):selected==='pending'?!row.archived_at&&!completed.has(row.id):true)
  .sort((a,b)=>String(b.imported_at).localeCompare(String(a.imported_at))||String(a.id).localeCompare(String(b.id)));
 const last=Math.max(0,Math.ceil(rows.length/25)-1),current=Math.min(last,Math.max(0,Math.floor(Number(page)||0)));
 return {entries:rows.slice(current*25,current*25+25),total:rows.length,page:current};
}

export function rymPendingReviews(entries=[],albums=[],reviews=[]){
 const byId=new Map(albums.flatMap(a=>(a.edition_member_ids||[a.id]).map(id=>[id,a])));
 const reviewed=new Set(reviews.map(r=>byId.get(r.album_id)?.id||r.album_id));
 const pending=[],completed=new Set(),archived=new Set();let unlinked=0;
 for(const entry of entries){
  const album=byId.get(entry.album_id);
  if(album&&reviewed.has(album.id))completed.add(entry.id);
  if(entry.archived_at){archived.add(entry.id);continue;}
  if(!entry.album_id||!album){unlinked++;continue;}
  if(reviewed.has(album.id)){completed.add(entry.id);continue;}
  pending.push({id:`continue-review:rym:${entry.id}`,sourceId:entry.id,albumId:album.id,
   title:album.album_name,artist:album.artist_name,image:album.image_url,rating:entry.rating,
   totalTracks:album.tracks?.length||Number(album.total_tracks)||0,singleTrack:isSingleTrackRelease(album),
   link:identity.releasePath(album)+'?review=1',reviewTitle:entry.review_title||'',reviewText:entry.review_text||''});
 }
 return {pending,completed,archived,unlinked};
}

// RYM exports release ratings, never a score for every song or each criterion.
export function rymDraftSeed(entry,release){
 const rating=Number(entry?.rating);
 if(!Number.isInteger(rating)||rating<1||rating>10)return null;
 const single=isSingleTrackRelease(release),track=single?release.tracks[0]:null;
 const key=single?(typeof track==='string'?track:track.id||track.spotify_id||track.name||'0'):null;
 return {ratings:single?{}:{general:rating},trackRatings:single?{[key]:rating}:{},
  comment:[entry.reviewTitle,entry.reviewText].filter(Boolean).join('\n\n'),rating,single};
}

export function mergeRYMDraft(current,seed){
 if(!seed)return current;
 return {...current,ratings:{...seed.ratings,...(current.ratings||{})},trackRatings:{...seed.trackRatings,...(current.trackRatings||{})},
  comment:typeof current.comment==='string'?current.comment:seed.comment};
}
