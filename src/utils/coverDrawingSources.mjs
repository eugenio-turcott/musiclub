import artwork from './artworkPalette.cjs';
import catalog from './catalogVisibility.cjs';
import content from './releaseContent.cjs';
import identity from './releaseIdentity.cjs';

const releaseId = /^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i;
const localArtwork = /^\/(?:annual\/2026\/(?:covers|global)|editorial|grammys\/2027\/releases)\/[a-z\d_-]+\.(?:webp|jpe?g|png|avif)$/i;
const platforms = [
  ['Spotify', 'spotify_link', ['open.spotify.com'], /\/(album|track)\/[a-z\d]+\/?$/i],
  ['Apple Music', 'apple_music_link', ['music.apple.com'], /\/(album|song)\/.+\/\d+\/?$/i],
  ['YouTube Music', 'youtube_link', ['music.youtube.com', 'www.youtube.com', 'youtube.com', 'youtu.be'], /\/(playlist|watch|browse|shorts|[\w-]{11})(?:\/|$)/i],
  ['Deezer', 'other_link', ['www.deezer.com', 'deezer.com', 'link.deezer.com'], /\/(album|track)\/\d+\/?$/i],
];

export function drawingArtwork(value) {
  if (typeof value !== 'string') return null;
  if (localArtwork.test(value)) return value;
  const remote = artwork.permittedArtworkURL(value);
  if (!remote || remote.port) return null;
  if (remote.hostname === 'www.musiclub.org') return localArtwork.test(remote.pathname) ? remote.pathname : null;
  if (remote.hostname.endsWith('.supabase.co') && !remote.pathname.startsWith('/storage/v1/object/public/')) return null;
  if (remote.hostname === 'i.scdn.co') remote.pathname = remote.pathname.replace(/ab67616d0000(?:b273|1e02|4851)/i, 'ab67616d00001e02');
  if (remote.hostname.endsWith('mzstatic.com')) remote.pathname = remote.pathname.replace(/\d+x\d+bb/i, '512x512bb');
  if (remote.hostname.endsWith('dzcdn.net')) remote.pathname = remote.pathname.replace(/\d+x\d+-/i, '512x512-');
  return remote.href;
}

export function drawingRelease(row, today) {
  if (!releaseId.test(row.id) || !row.album_name || !row.artist_name || row.canonical_album_id ||
    !catalog.isCatalogListed(row) || content.releaseContent(row).nonMusic || !(Number(row.total_tracks) >= 1) ||
    (row.release_date && row.release_date.slice(0, 10) > today) || Number(row.release_year) > Number(today.slice(0, 4))) return null;
  const artworkUrl = drawingArtwork(row.image_url);
  const path = identity.releasePath(row);
  if (!artworkUrl || !path) return null;
  const links = platforms.flatMap(([name, field, hosts, pathname]) => {
    try {
      const url = new URL(row[field]);
      return url.protocol === 'https:' && !url.username && !url.password && !url.port &&
        hosts.includes(url.hostname) && pathname.test(url.pathname) ? [{name, href:url.href}] : [];
    } catch { return []; }
  });
  if (!links.length) return null;
  const colors = row.image_url === row.palette_image_url && Array.isArray(row.dominant_colors)
    ? row.dominant_colors.filter(color => /^#[a-f\d]{6}$/i.test(color)).slice(0, 5) : [];
  return {id:row.id, title:row.album_name, artist:row.artist_name, artworkUrl, colors, links, path};
}
