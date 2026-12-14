const identity=require('./releaseIdentity.cjs');
const visibility=require('./catalogVisibility.cjs');
const {trackName,isPlaceholderTrack}=require('./releaseTracks.cjs');
const COMBINED_SLAYYYTER_ID='cb28a97e-7c3d-43fc-94d6-b0f0211442b3';
const text=value=>String(value||'').normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase();
const material=row=>({...row.rawRemoteAlbum,...row.rawClubAlbum,...row});
const title=row=>row.album_name||row.album||row.name;
const artist=row=>row.artist_name||row.artista||(typeof row.artist==='string'?row.artist:row.artist?.name)||(row.artists||[]).map(a=>typeof a==='string'?a:a.name).filter(Boolean).join(', ');
const count=row=>Math.max(0,...[row.total_tracks,row.totalTracks,Array.isArray(row.tracks)?row.tracks.length:0].map(n=>Number.isSafeInteger(Number(n))&&Number(n)>0?Number(n):0));
function key(row){
 const kind=text(row.release_type||row.releaseType).normalize('NFD').replace(/\p{M}/gu,'').replace(/_/g,' ');
 const special=/^(remix|remixes|en vivo|live|soundtrack|bso|compilacion|compilation|audiobook|audiolibro|comedia)$/.test(kind)?kind:'';
 const name=text(title(row)).replace(/\s*[([](?:clean|explicit)(?: version)?[)\]]/g,'').trim();
 return title(row)&&(row.discovery_artist_key||artist(row))?[row.discovery_artist_key||identity.artistCreditKey(artist(row)),name,special,text(row.edition_name||row.edition)].join('|'):null;
}
function fullTracks(row){return Array.isArray(row.tracks)&&row.tracks.length===count(row)&&row.tracks.length&&!row.tracks.some(isPlaceholderTrack)?row.tracks:null;}
function sameTrack(a,b){
 if(a.isrc&&b.isrc)return text(a.isrc)===text(b.isrc);
 if(text(trackName(a))!==text(trackName(b)))return false;
 return !(a.duration_ms>0&&b.duration_ms>0&&Math.abs(a.duration_ms-b.duration_ms)>2500);
}
function compatible(a,b){
 if(a.discovery_distinct_key||b.discovery_distinct_key)return a.discovery_distinct_key===b.discovery_distinct_key;
 const left=fullTracks(a),right=fullTracks(b);
 if(!left||!right)return true;
 if(left.length===right.length)return left.every((track,i)=>sameTrack(track,right[i]));
 const [shorter,longer]=left.length<right.length?[left,right]:[right,left];
 const remaining=[...longer];
 return shorter.every(track=>{const i=remaining.findIndex(other=>sameTrack(track,other));if(i<0)return false;remaining.splice(i,1);return true;});
}
function preference(row){
 const spotify=row.source==='SPOTIFY'||row.type==='SPOTIFY'||row.sources?.some(s=>s.provider==='SPOTIFY')||/^https:\/\/open.spotify.com\/album\//.test(row.spotify_link||row.spotify_url||'');
 const providers=new Set((row.sources||[]).filter(s=>s.id).map(s=>s.provider));
 const weighted=Number.isFinite(row.relevance)?row.relevance:(spotify?70:0)+[...providers].filter(p=>['APPLE','DEEZER','YOUTUBE_MUSIC','MUSICBRAINZ','TIDAL'].includes(p)).length*6;
 return weighted+(row.type==='CLUB'||row.clubAlbumId||row.clubUrl?0.1:0);
}
// Discovery is a projection only. Other editions and all review records retain
// their original IDs, links, tracklists, ownership and XP calculations.
function collapseReleaseDiscovery(rows=[],{keepAll=false}={}){
 const groups=[],byKey=new Map();
 for(const original of rows){
  const row=material(original);if(!visibility.isCatalogListed(row))continue;
  const identityKey=key(row);
  const bucket=byKey.get(identityKey)||[];
  let group=identityKey&&bucket.find(g=>compatible(g.row,row));
  if(group){group.members.push(original);if(count(row)>count(group.row)||count(row)===count(group.row)&&preference(row)>preference(group.row)){group.row=row;group.selected=original;}}
  else {group={key:identityKey,row,selected:original,members:[original]};groups.push(group);bucket.push(group);byKey.set(identityKey,bucket);}
 }
 return groups.flatMap(group=>{
  const selected=keepAll?group.members:[group.selected];
  if(!group.key||byKey.get(group.key).length===1)return selected;
  return selected.map(row=>({...row,discovery_distinct_key:group.row.discovery_distinct_key||`${group.key}|${group.row.id}`}));
 });
}
function combinedSlayyyter(rows=[]){return rows.find(row=>row.id===COMBINED_SLAYYYTER_ID&&identity.artistCreditKey(artist(row))==='slayyyter'&&count(row)===23&&text(title(row))==='wor$t girl in america / wor$t man in america');}
function findDiscoveryClubRelease(release,albums=[]){
 const row=material(release);
 const direct=albums.find(a=>a.id===row.clubAlbumId||a.id===row.id);
 if(direct)return direct;
 return albums.find(a=>(key(a)===key(row)||(a.artist_aliases||[]).some(alias=>key({...a,artist_name:alias})===key(row)))&&(!count(row)||count(a)===count(row))&&compatible(a,row));
}
function presentTrendingReleases(rows=[],clubAlbums=[]){
 const combined=combinedSlayyyter(clubAlbums);
 return collapseReleaseDiscovery(rows.flatMap(item=>{
  if(visibility.isCatalogListed(item))return [item];
  if(!combined||identity.artistCreditKey(artist(item))!=='slayyyter')return [];
  return [{...item,...combined,source_release_id:item.id,source_release_name:title(item),
   album_name:title(combined),artist_name:artist(combined),slug:identity.releasePath(combined).split('/').at(-1),clubAlbumId:combined.id}];
 }));
}
function combineSearchReleases(clubMatches=[],remoteResults=[],clubAlbums=[]){
 const toClub=ca=>({type:'CLUB',id:ca.id,name:title(ca),artist:artist(ca),image:ca.image_url||ca.imagen,status:ca.status,rating:ca.final_rating,reviewCount:ca.review_count||ca.total_reviews||0,releaseType:ca.release_type||ca.releaseType||'ALBUM',totalTracks:count(ca),rawClubAlbum:ca});
 const combined=combinedSlayyyter(clubAlbums),rows=clubMatches.map(toClub);
 for(const remote of remoteResults){
  if(!visibility.isCatalogListed(material(remote))){if(combined&&identity.artistCreditKey(artist(remote))==='slayyyter')rows.push(toClub(combined));continue;}
  const known=clubAlbums.find(ca=>key(ca)===key(remote)||(ca.artist_aliases||[]).some(alias=>key({...ca,artist_name:alias})===key(remote)));
  const existing=known&&(!count(remote)||count(known)===count(remote))&&compatible(known,remote)?known:null;
  if(existing){rows.push(toClub(existing));continue;}
  rows.push({type:remote.source==='DEEZER'?'DEEZER':'SPOTIFY',source:remote.source||'SPOTIFY',id:remote.id,name:title(remote),artist:artist(remote),image:remote.image||remote.image_url,releaseDate:remote.releaseDate||remote.release_date,releaseYear:remote.releaseYear||remote.release_year,releaseType:remote.release_type||remote.releaseType||'ALBUM',totalTracks:count(remote),...(known?{discovery_artist_key:identity.artistCreditKey(artist(known))}:{}),rawRemoteAlbum:remote});
 }
 return collapseReleaseDiscovery(rows);
}
module.exports={collapseReleaseDiscovery,presentTrendingReleases,combineSearchReleases,combinedSlayyyter,findDiscoveryClubRelease};
