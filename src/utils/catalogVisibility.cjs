const {slugify}=require('./releaseIdentity.cjs');
// Archived from discovery by an explicit editorial decision, never deleted or
// merged into the 23-track release. Direct detail/history lookups stay intact.
const ARCHIVED_SONY_EDITION='932194e9-f030-4f95-b107-dc310f1fa2df';
function isCatalogListed(release){
 if(release.id===ARCHIVED_SONY_EDITION||release.clubAlbumId===ARCHIVED_SONY_EDITION)return false;
 const artist=release.artist_name||release.artista||release.artist||release.artists?.map(a=>typeof a==='string'?a:a.name).join(' & ');
 const title=release.album_name||release.album||release.name;
 const tracks=Number(release.total_tracks||release.totalTracks||release.tracks?.length);
 return !(slugify(artist)==='slayyyter'&&slugify(title,true)==='wor-t-man-in-america'&&tracks===9);
}
const listedReleases=rows=>rows.filter(isCatalogListed);
module.exports={isCatalogListed,listedReleases};
