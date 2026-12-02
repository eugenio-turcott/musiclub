import identity from './releaseIdentity.cjs';
import editions from './releaseEditions.cjs';
import tracklists from './releaseTracks.cjs';

const weights={SPOTIFY:70,APPLE:6,DEEZER:6,MUSICBRAINZ:6,YOUTUBE_MUSIC:6,TIDAL:6};
export const releaseKind=value=>({SINGLE:'SENCILLO',TRACK:'SENCILLO',COMPILATION:'COMPILACION',LIVE:'EN VIVO'}[String(value||'ALBUM').toUpperCase()]||String(value||'ALBUM').toUpperCase());
export function providerReleaseKind(name,type){
 if(/remix/i.test(name))return 'REMIX';
 if(/\b(live|en vivo)\b/i.test(name))return 'EN VIVO';
 if(/soundtrack/i.test(name))return 'SOUNDTRACK';
 if(['COMPILATION','COMPILE','COMPILACION'].includes(String(type).toUpperCase()))return 'COMPILACION';
 if(releaseKind(type)==='EP'||/(?:^|[\s(])EP(?:[)\s]|$)/i.test(name))return 'EP';
 return releaseKind(type)==='SENCILLO'?'SENCILLO':'ALBUM';
}
export const releaseTitle=release=>identity.slugify(String(release.name||release.album_name||'').replace(/\s+-\s+(Single|EP)$/i,''),true);
const artists=release=>(release.artists?.length?release.artists.map(a=>typeof a==='string'?a:a.name):[release.artist_name||release.artist||'']).map(identity.artistCreditKey).filter(Boolean).sort().join('|');
export const releaseCount=release=>Number(release.totalTracks||release.total_tracks||release.tracks?.length)||0;
const date=release=>String(release.releaseDate||release.release_date||release.releaseYear||release.release_year||'');
const sameDate=(a,b)=>!date(a)||!date(b)||date(a).startsWith(date(b))||date(b).startsWith(date(a));
export const compatibleReleaseMetadata=(a,b)=>sameDate(a,b)&&!(releaseCount(a)&&releaseCount(b)&&releaseCount(a)!==releaseCount(b));
export function fullReleaseTracks(release){
 const tracks=release.tracks||[],declared=Number(release.totalTracks??release.total_tracks);
 return declared>0&&tracks.length===declared&&tracks.every(t=>!tracklists.isPlaceholderTrack(t));
}
export function sameEditionRecordings(a,b,{artistName=''}={}){
 if(!releaseTitle(a)||releaseTitle(a)!==releaseTitle(b)||(!artistName&&artists(a)!==artists(b))||!sameDate(a,b))return false;
 if(typeof a.explicit==='boolean'&&typeof b.explicit==='boolean'&&a.explicit!==b.explicit)return false;
 if(!fullReleaseTracks(a)||!fullReleaseTracks(b)||releaseCount(a)!==releaseCount(b))return false;
 return a.tracks.every((track,i)=>{
  const other=b.tracks[i],an=tracklists.providerTitleKey(tracklists.trackName(track)),bn=tracklists.providerTitleKey(tracklists.trackName(other));
  if(!an||an!==bn||Number(track.disc_number||1)!==Number(other.disc_number||1))return false;
  if(track.track_number&&other.track_number&&Number(track.track_number)!==Number(other.track_number))return false;
  const ai=String(track.isrc||'').toUpperCase(),bi=String(other.isrc||'').toUpperCase();
  if(ai&&bi&&ai!==bi)return false;
  const ad=Number(track.duration_ms),bd=Number(other.duration_ms),timed=ad>0&&bd>0;
  if(timed&&Math.abs(ad-bd)>2500)return false;
  const aliases=t=>[t.id,...(t.id_aliases||[])].filter(Boolean).map(String);
  const ap=a.trackVerification?.provider||a.source,bp=b.trackVerification?.provider||b.source;
  return Boolean(ai&&bi&&ai===bi)||Boolean(weights[ap]&&ap===bp&&aliases(track).some(id=>aliases(other).includes(id)))||timed;
 });
}
export function releaseTypeEvidence(release){
 if(release.typeEvidence?.length)return release.typeEvidence.filter(e=>weights[e.provider]&&e.kind).map(e=>({...e,kind:releaseKind(e.kind)}));
 const provider=release.source||release.sources?.[0]?.provider;
 if(!weights[provider])return [];
 const kind=releaseKind(release.release_type),generic=provider==='SPOTIFY'&&['ALBUM','SENCILLO'].includes(kind)&&!/(?:^|\s|\()EP(?:\s|\)|$)/i.test(release.name||release.album_name||'');
 return [{provider,kind,generic}];
}
export function resolveReleaseType(releases){
 const evidence=[...new Map(releases.flatMap(releaseTypeEvidence).map(e=>[`${e.provider}:${e.kind}:${!!e.generic}`,e])).values()];
 // Spotify's API has no EP enum. A broad album/single container cannot refute
 // an explicit EP classification corroborated by the other matched catalogues.
 const hasEP=evidence.some(e=>e.kind==='EP'),votes=new Map();
 for(const provider of Object.keys(weights)){
  const available=evidence.filter(e=>e.provider===provider&&!(hasEP&&e.generic&&['ALBUM','SENCILLO'].includes(e.kind)));
  const kinds=[...new Set(available.map(e=>e.kind))];
  if(kinds.length===1)votes.set(kinds[0],(votes.get(kinds[0])||0)+weights[provider]);
 }
 const fallback=[...releases].sort((a,b)=>Number(releaseTypeEvidence(b).some(e=>e.provider==='SPOTIFY'))-Number(releaseTypeEvidence(a).some(e=>e.provider==='SPOTIFY')))[0];
 const ranked=[...votes].sort((a,b)=>b[1]-a[1]||Number(b[0]===releaseKind(fallback?.release_type))-Number(a[0]===releaseKind(fallback?.release_type))||a[0].localeCompare(b[0]));
 return {kind:ranked[0]?.[0]||releaseKind(fallback?.release_type),evidence};
}
export function classificationConflictRows(releases,{artistName=''}={}){
 const buckets=new Map();
 for(const release of releases){const key=[artistName||artists(release),releaseTitle(release)].join('|');if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(release);}
 return [...buckets.values()].filter(rows=>rows.some(r=>r.verifyRecordingIdentity)||new Set(rows.flatMap(r=>[releaseKind(r.release_type),...releaseTypeEvidence(r).map(e=>e.kind)])).size>1)
  .map(rows=>rows.filter(row=>row.verifyRecordingIdentity||releaseTypeEvidence(row).some(e=>e.kind!==releaseKind(row.release_type))||rows.some(other=>other!==row&&releaseKind(row.release_type)!==releaseKind(other.release_type)&&compatibleReleaseMetadata(row,other)))).filter(rows=>rows.length);
}
export function classificationVerificationDue(profile,now=Date.now()){
 const verification=profile?.classificationVerification;
 if(verification?.version===1&&!verification.unavailable)return false;
 if(verification?.checkedAt&&now-Date.parse(verification.checkedAt)<21600000)return false;
 return classificationConflictRows((profile?.discography||[]).flatMap(r=>r.editionVariants||[r]),{artistName:profile?.artist?.name}).length>0;
}
export function reconcileReleaseClassifications(releases,{artistName=''}={}){
 const conflicting=new Set(classificationConflictRows(releases,{artistName}).flat()),groups=[];
 for(const release of releases){
  if(!conflicting.has(release)){groups.push([release]);continue;}
  const group=groups.find(rows=>rows.every(other=>conflicting.has(other)&&sameEditionRecordings(release,other,{artistName})));
  if(group)group.push(release);else groups.push([release]);
 }
 return groups.flatMap(rows=>{
  if(!rows.some(r=>conflicting.has(r)))return rows;
  const resolution=resolveReleaseType(rows),sources=rows.flatMap(r=>r.sources||[]).map(s=>`${s.provider}:${s.id}`).sort();
  const key=`recordings:${[...new Set(sources)].join('|')||editions.editionKey(rows[0],artistName)}`;
  return rows.map(row=>({...row,release_type:resolution.kind,typeEvidence:resolution.evidence,discography_identity:key}));
 });
}
