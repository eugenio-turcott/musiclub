import tracklists from '../utils/releaseTracks.cjs';

export function hasCompleteNamedTracks(release) {
  const tracks=release?.tracks;
  return Array.isArray(tracks) && tracks.length>0 &&
    tracks.every(t=>t && typeof t==='object' && t.id && tracklists.trackName(t) &&
      (!tracklists.isPlaceholderTrack(t) || /^[A-Za-z0-9]{22}$/.test(String(t.id)))) &&
    Number(release.total_tracks ?? release.totalTracks ?? tracks.length)===tracks.length;
}

// A second visit/import may finally have metadata that was unavailable when a
// nomination was seeded. Return the same release UUID, filling only its empty
// list, with a compare-and-set to protect a concurrent correction or review.
export async function completeEmptyTracklist(db,existing,incoming) {
  if(!existing?.id || existing.tracks?.length || !hasCompleteNamedTracks(incoming) ||
    !tracklists.sameReleaseTitle(existing.album_name,incoming.album_name) ||
    !tracklists.sameArtistCredit(existing.artist_name,incoming.artist_name) ||
    Number(existing.total_tracks)>0 && Number(existing.total_tracks)!==incoming.tracks.length ||
    existing.spotify_link && incoming.spotify_link && existing.spotify_link!==incoming.spotify_link) return existing;
  let update=db.from('albums').update({tracks:incoming.tracks,total_tracks:incoming.tracks.length}).eq('id',existing.id);
  update=existing.tracks==null?update.is('tracks',null):update.eq('tracks',JSON.stringify(existing.tracks));
  const {data,error}=await update.select().maybeSingle();
  if(error)throw new Error(error.message);
  return data || existing;
}
