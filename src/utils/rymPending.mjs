import {isSingleTrackRelease} from './releaseScoring.cjs';
import identity from './releaseIdentity.cjs';

export const isActivityReview=review=>review?.is_historical!==true;

export function rymPendingReviews(entries=[],albums=[],reviews=[]){
 const byId=new Map(albums.flatMap(a=>(a.edition_member_ids||[a.id]).map(id=>[id,a])));
 const reviewed=new Set(reviews.map(r=>byId.get(r.album_id)?.id||r.album_id));
 const pending=[],completed=new Set();let unlinked=0;
 for(const entry of entries){
  const album=byId.get(entry.album_id);
  if(!entry.album_id||!album){unlinked++;continue;}
  if(reviewed.has(album.id)){completed.add(entry.id);continue;}
  pending.push({id:`continue-review:rym:${entry.id}`,sourceId:entry.id,albumId:album.id,
   title:album.album_name,artist:album.artist_name,image:album.image_url,rating:entry.rating,
   totalTracks:album.tracks?.length||Number(album.total_tracks)||0,singleTrack:isSingleTrackRelease(album),
   link:identity.releasePath(album)+'?review=1',reviewTitle:entry.review_title||'',reviewText:entry.review_text||''});
 }
 return {pending,completed,unlinked};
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
