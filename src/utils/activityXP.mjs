import {XP_CONFIG,releaseXP,releaseXPType} from './xpConfig.mjs';
import {splitArtists} from './ratingUtils.js';
import genres from './genreCatalog.cjs';

const fold=v=>String(v??'').normalize('NFC').trim().toLocaleLowerCase('es').replace(/\s+/g,' ');
const key=v=>fold(v).replace(/^spotify:track:/,'');
const money=v=>Math.round(v);
const dayFormatter=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Mexico_City',year:'numeric',month:'2-digit',day:'2-digit'});
export function contributionDay(value){if(!value)return null;const date=new Date(value);return Number.isFinite(date.getTime())?dayFormatter.format(date):null;}
const scoreValid=v=>typeof v!=='boolean'&&v!==null&&v!==''&&Number.isFinite(Number(v))&&Number(v)>=1&&Number(v)<=10;
function listTracks(album){if(Array.isArray(album.tracks))return album.tracks;try{const parsed=JSON.parse(album.tracks);return Array.isArray(parsed)?parsed:[];}catch{return [];}}
export function resolveRatedTrack(raw,tracks){
 const clean=key(raw),matches=tracks.map((t,i)=>({t,i})).filter(({t})=>[typeof t==='string'?t:t?.name,t?.track_name,t?.id,t?.spotify_id,t?.uri,...(t?.id_aliases||[])].some(v=>v!=null&&key(v)===clean));
 if(matches.length===1)return matches[0];
 if(matches.length>1)return null;
 if(/^\d+$/.test(clean)){const i=Number(clean)===0?0:Number(clean)-1;if(tracks[i]!=null)return {t:tracks[i],i};}
 return null;
}
export function publishedContributions(reviews=[],albums=[]){
 const byId=new Map(albums.flatMap(a=>(a.edition_member_ids||[a.id]).map(id=>[id,a]))),byRelease=new Map();
 for(const r of [...reviews].sort((a,b)=>String(a.created_at||'').localeCompare(String(b.created_at||''))||String(a.id).localeCompare(String(b.id)))){
  if(!scoreValid(r.rating_general)||['draft','pending'].includes(r.status)||r.is_pending===true)continue;
  const album=byId.get(r.album_id)||r.albums||r.album||{},release=album.canonical_album_id||album.id||r.album_id||r.id;
  if(!release)continue;
  const previous=byRelease.get(release);
  byRelease.set(release,{review:r,album,release,firstDay:previous?.firstDay||contributionDay(r.created_at)});
 }
 return [...byRelease.values()];
}

// Rebuild from published facts. There is no additive grant to repeat on editing,
// importing, refreshing or running the historical calculation again.
export function calculateActivityXP(reviews=[],albums=[]){
 const rows=publishedContributions(reviews,albums),recordings=new Map(),strongKeys=new Map(),fingerprints=new Map(),artists=new Set(),genreSet=new Set(),days=new Set(),perDay=new Map();
 const items=[],formats={ALBUM:0,EP:0,COMPILACION:0,SOUNDTRACK:0,'EN VIVO':0,SENCILLO:0};let reviewXp=0,commentXp=0,comments=0,tens=0,pending=0,unknownFormats=0,completeTracklists=0;
 for(const {review:r,album,release,firstDay} of rows){
  const base=releaseXP(album.release_type),comment=typeof r.comment==='string'&&r.comment.trim()?XP_CONFIG.REVIEW_COMMENT_BONUS:0;
  reviewXp+=base;commentXp+=comment;if(comment)comments++;if(!base)unknownFormats++;
  const format=releaseXPType(album.release_type);if(format)formats[format]++;
  if(firstDay){days.add(firstDay);perDay.set(firstDay,(perDay.get(firstDay)||0)+1);}
  for(const a of splitArtists(album.artist_name||''))artists.add(a.slug);
  for(const g of genres.normalizeGenres(album.genres||[]))genreSet.add(g);
  const item={id:r.id,releaseId:release,title:album.album_name||r.album_title||'Reseña del catálogo',reviews:base,comments:comment,durationMs:0,pendingDurations:0};items.push(item);
  const tracks=listTracks(album),rated=new Set();let perfect=Number(r.rating_general)===10;
  for(const [raw,value] of Object.entries(r.track_ratings||{})){
   if(!scoreValid(value))continue;
   const resolved=resolveRatedTrack(raw,tracks);
   if(!resolved){pending++;item.pendingDurations++;continue;}
   const {t,i}=resolved;if(rated.has(i))continue;rated.add(i);if(Number(value)===10)perfect=true;
   const duration=typeof t==='object'&&Number.isFinite(Number(t.duration_ms))&&Number(t.duration_ms)>0?Number(t.duration_ms):0;
   const isrc=String(t?.isrc||t?.external_ids?.isrc||'').replace(/[-\s]/g,'').toUpperCase();
   const ids=[t?.spotify_id,t?.id,t?.uri,...(t?.id_aliases||[])].map(key).filter(v=>/^[a-z0-9]{22}$/i.test(v)||/^[0-9a-f-]{36}$/i.test(v)||/^(audible-|netflix-)/.test(v));
   const strong=[...(/^[A-Z]{2}[A-Z0-9]{3}\d{7}$/.test(isrc)?['isrc:'+isrc]:[]),...ids.map(id=>'id:'+id)];
   const title=fold(typeof t==='string'?t:t.name||t.track_name),artist=fold(t?.artist_name||t?.artists?.map?.(a=>a.name||a).join(', ')||album.artist_name);
   const fingerprint=duration&&title&&artist?`recording:${artist}:${title}:${Math.round(duration/1000)}`:`release:${release}:${i}`;
   const sameFingerprint=[...(fingerprints.get(fingerprint)||[])];
   const compatible=sameFingerprint.length===1&&(!isrc||!recordings.get(sameFingerprint[0])?.isrc||recordings.get(sameFingerprint[0]).isrc===isrc)?sameFingerprint[0]:null;
   const identity=strong.map(id=>strongKeys.get(id)).find(Boolean)||compatible||(strong[0]?.startsWith('isrc:')?strong[0]:fingerprint);
   strong.forEach(id=>strongKeys.set(id,identity));
   if(!fingerprints.has(fingerprint))fingerprints.set(fingerprint,new Set());fingerprints.get(fingerprint).add(identity);
   const existing=recordings.get(identity);
   if(!existing)recordings.set(identity,{duration,item,isrc});
   else if(!existing.duration&&duration)existing.duration=duration;
  }
  if(tracks.length>0&&rated.size===tracks.length)completeTracklists++;
  if(perfect)tens++;
 }
 let durationMs=0,longest=0;
 for(const recording of recordings.values()){
  if(!recording.duration){pending++;recording.item.pendingDurations++;continue;}
  durationMs+=recording.duration;longest=Math.max(longest,recording.duration);recording.item.durationMs+=recording.duration;
 }
 let longestStreak=0,run=0,last=null;
 for(const day of [...days].sort()){const time=Date.parse(day+'T00:00:00Z');run=last!==null&&time-last===86400000?run+1:1;last=time;longestStreak=Math.max(longestStreak,run);}
 const tracksXp=money(durationMs/60000*XP_CONFIG.TRACK_MINUTE);
 // Allocate rounding at the aggregate boundary; item totals still reconcile.
 let allocated=0,cumulative=0;
 for(const item of items){cumulative+=item.durationMs;const subtotal=money(cumulative/60000*XP_CONFIG.TRACK_MINUTE);item.tracks=money(subtotal-allocated);allocated=subtotal;item.total=money(item.reviews+item.comments+item.tracks);}
 return {reviews:reviewXp,comments:commentXp,tracks:tracksXp,total:money(reviewXp+commentXp+tracksXp),durationMs,pendingDurations:pending,unknownFormats,items,
  metrics:{review_count:rows.length,total_tracks_rated:recordings.size,comments_count:comments,tens_count:tens,longest_streak:longestStreak,most_releases_in_day:Math.max(0,...perDay.values()),longest_track_ms:longest,total_duration_ms:durationMs,artists_count:artists.size,genres_count:genreSet.size,
   albums_count:formats.ALBUM,eps_count:formats.EP,collections_count:formats.COMPILACION,soundtracks_count:formats.SOUNDTRACK,live_count:formats['EN VIVO'],singles_count:formats.SENCILLO,
   comment_coverage:rows.length>=5?Math.floor(comments/rows.length*100):0,tracklist_coverage:rows.length>=5?Math.floor(completeTracklists/rows.length*100):0}};
}

// A club recap may contain several authors reviewing the same release.
export function communityActivityXP(reviews=[],albums=[]){
 const groups=new Map();
 for(const r of reviews){const author=r.user_id||r.reviewer_email||r.reviewer_name||'unknown';if(!groups.has(author))groups.set(author,[]);groups.get(author).push(r);}
 const totals=[...groups.values()].map(rows=>calculateActivityXP(rows,albums));
 return Object.fromEntries(['reviews','comments','tracks','total'].map(key=>[key,money(totals.reduce((n,r)=>n+r[key],0))]));
}
