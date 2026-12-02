import editions from './releaseEditions.cjs';
import identity from './releaseIdentity.cjs';
import {splitArtists} from './ratingUtils.js';
import {platformFromReleaseURL} from './verifiedDiscography.mjs';
import {sameEditionRecordings,compatibleReleaseMetadata,resolveReleaseType,fullReleaseTracks} from './releaseClassification.mjs';

const credits=r=>new Set((r.artists?.length?r.artists.flatMap(a=>splitArtists(typeof a==='string'?a:a.name)):splitArtists(r.artist_name||r.artist||'')).map(a=>identity.slugify(a.name)));
const title=r=>identity.slugify(editions.editionTitle(r.name||r.album_name).name,true);
const kind=r=>/^(SINGLE|SENCILLO|TRACK)$/.test(r.release_type)?'SENCILLO':r.release_type||'ALBUM';
export function compatibleDiscographyRelease(a,b){
 const names=credits(a),other=credits(b);
 // A service link is evidence only after the title, credit and edition agree.
 const shared=[...names].find(n=>other.has(n));
 if(title(a)!==title(b)||!shared)return false;
 if(kind(a)!==kind(b))return sameEditionRecordings(a,b,{artistName:shared});
 const ac=Number(a.totalTracks||a.total_tracks||a.tracks?.length),bc=Number(b.totalTracks||b.total_tracks||b.tracks?.length);
 return !(ac&&bc&&ac!==bc);
}
export function attachClubReleases(external=[],albums=[]){
 let rows=external.map(r=>({...r}));
 for(const album of albums){
  const matches=rows.filter(r=>compatibleDiscographyRelease(r,album));
  const links=[album.spotify_link,album.apple_music_link,album.other_link].map(platformFromReleaseURL).filter(Boolean);
  const anchored=r=>(r.sources||[]).some(s=>links.some(l=>s.provider===l.provider&&String(s.id)===l.id));
  const proven=matches.filter(r=>sameEditionRecordings(r,album,{artistName:'verified'})||anchored(r)&&compatibleReleaseMetadata(r,album)&&(!fullReleaseTracks(r)||!fullReleaseTracks(album)));
  const match=[...proven].sort((a,b)=>Number(b.sources?.some(s=>s.provider==='SPOTIFY'))-Number(a.sources?.some(s=>s.provider==='SPOTIFY')))[0]||(matches.length===1?matches[0]:null);
  if(match){
   if(proven.includes(match)&&proven.length>1){
    match.sources=[...new Map(proven.flatMap(r=>r.sources||[]).map(s=>[`${s.provider}:${s.id}`,s])).values()];
    const resolution=resolveReleaseType(proven);match.release_type=resolution.kind;match.typeEvidence=resolution.evidence;
    match.clubAlbumIds=[...new Set(proven.flatMap(r=>r.clubAlbumIds||[r.clubAlbumId]).filter(Boolean))];
    rows=rows.filter(r=>r===match||!proven.includes(r));
   }
   match.clubAlbumIds=[...new Set([...(match.clubAlbumIds||[match.clubAlbumId]).filter(Boolean),album.id,...(album.edition_member_ids||[])])];
   Object.assign(match,{clubAlbumId:match.clubAlbumIds[0],discography_identity:`club:${match.clubAlbumIds[0]}`,genres:album.genres||match.genres});
   // Spotify's edition artwork and count take precedence over local fallbacks.
   if(!(match.sources||[]).some(s=>s.provider==='SPOTIFY')){match.image=album.image_url||match.image;match.totalTracks=album.total_tracks||album.tracks?.length||match.totalTracks;}
   for(const field of ['spotify_link','apple_music_link','other_link','mbid'])if(album[field])match[field]=album[field];
   const spotify=(match.sources||[]).find(s=>s.provider==='SPOTIFY'&&/^[A-Za-z0-9]{22}$/.test(String(s.id)));
   if(spotify)match.spotify_link=`https://open.spotify.com/album/${spotify.id}`;
  }else rows.push({...album,name:album.album_name,artists:[album.artist_name],image:album.image_url,releaseYear:album.release_year,releaseDate:album.release_date||'',totalTracks:album.total_tracks||album.tracks?.length,clubAlbumId:album.id});
 }
 return rows;
}
