import artwork from './artworkPalette.cjs';
import catalog from './catalogVisibility.cjs';
import identity from './releaseIdentity.cjs';
import library from './releaseLibrary.cjs';

const releaseId = /^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i;
const localArtwork = /^\/(?:annual\/2026\/(?:covers|global)|editorial|grammys\/2027\/(?:releases|artwork))\/[a-z\d_-]+\.(?:webp|jpe?g|png|avif)$/i;
const spotifyCoverAlias = /^https:\/\/image-cdn-(?:ak|fa)\.spotifycdn\.com(\/image\/[a-f\d]{40})(?:[?#].*)?$/i;
const platforms = [
  {id:'spotify', name:'Spotify', field:'spotify_link', hosts:['open.spotify.com'], check:(url, single) =>
    /^\/(?:intl-[a-z-]+\/)?album\/[a-z\d]{22}\/?$/i.test(url.pathname) ||
    (single && /^\/(?:intl-[a-z-]+\/)?track\/[a-z\d]{22}\/?$/i.test(url.pathname))},
  {id:'apple', name:'Apple Music', field:'apple_music_link', hosts:['music.apple.com'], check:(url, single) => {
    if (/^\/[a-z]{2}\/(?:album)\/(?:[^/]+\/)?\d+\/?$/i.test(url.pathname)) {
      if (!single) url.searchParams.delete('i');
      return true;
    }
    return single && /^\/[a-z]{2}\/song\/(?:[^/]+\/)?\d+\/?$/i.test(url.pathname);
  }},
  {id:'youtube', name:'YouTube Music', field:'youtube_link', hosts:['music.youtube.com', 'www.youtube.com', 'youtube.com', 'youtu.be'], check:(url, single) => {
    const playlist = url.searchParams.get('list');
    if (playlist && /^[\w-]{12,}$/.test(playlist) && ['/playlist','/watch'].includes(url.pathname)) {
      url.hostname = 'music.youtube.com';
      url.pathname = '/playlist';
      url.search = new URLSearchParams({list:playlist}).toString();
      return true;
    }
    if (url.hostname === 'music.youtube.com' && /^\/browse\/MPREb[\w-]+\/?$/.test(url.pathname)) return true;
    if (!single) return false;
    const video = url.hostname === 'youtu.be' ? url.pathname.slice(1)
      : url.pathname === '/watch' ? url.searchParams.get('v') : null;
    if (!/^[\w-]{11}$/.test(video || '')) return false;
    url.hostname = 'music.youtube.com';
    url.pathname = '/watch';
    url.search = new URLSearchParams({v:video}).toString();
    return true;
  }},
  {id:'deezer', name:'Deezer', field:'other_link', hosts:['www.deezer.com', 'deezer.com'], check:(url, single) =>
    /^\/(?:[a-z]{2}\/)?album\/\d+\/?$/i.test(url.pathname) ||
    (single && /^\/(?:[a-z]{2}\/)?track\/\d+\/?$/i.test(url.pathname))},
];

export function drawingArtwork(value) {
  if (typeof value !== 'string') return null;
  if (localArtwork.test(value)) return value;
  const spotifyPath = spotifyCoverAlias.exec(value)?.[1];
  const remote = artwork.permittedArtworkURL(spotifyPath ? `https://i.scdn.co${spotifyPath}` : value);
  if (!remote || remote.port) return null;
  if (remote.hostname === 'www.musiclub.org') return localArtwork.test(remote.pathname) ? remote.pathname : null;
  if (remote.hostname.endsWith('.supabase.co') && !remote.pathname.startsWith('/storage/v1/object/public/')) return null;
  if (remote.hostname === 'i.scdn.co') remote.pathname = remote.pathname.replace(/ab67616d0000(?:1e02|4851)/i, 'ab67616d0000b273');
  if (remote.hostname.endsWith('mzstatic.com')) remote.pathname = remote.pathname.replace(/\d+x\d+bb/i, '768x768bb');
  if (remote.hostname.endsWith('dzcdn.net')) remote.pathname = remote.pathname.replace(/\d+x\d+-/i, '768x768-');
  return remote.href;
}

export function drawingThumbnail(artworkUrl) {
  if (artworkUrl.startsWith('/')) return artworkUrl;
  const url = new URL(artworkUrl);
  if (url.hostname === 'i.scdn.co') url.pathname = url.pathname.replace(/ab67616d0000b273/i, 'ab67616d00004851');
  if (url.hostname.endsWith('mzstatic.com')) url.pathname = url.pathname.replace(/\d+x\d+bb/i, '160x160bb');
  if (url.hostname.endsWith('dzcdn.net')) url.pathname = url.pathname.replace(/\d+x\d+-/i, '160x160-');
  return url.href;
}

export function drawingFieldRelease({id,title,artist,format,colors,links,path,artworkUrl},level) {
  return {id,title,artist,format,colors,links,path,level,thumb:drawingThumbnail(artworkUrl),
    cover:`/api/pinta-el-disco/portada/${id}?juego=2`};
}

export function searchDrawingReleases(releases,query) {
  const term = identity.slugify(query);
  if (!term) return releases.filter(release=>release.title.toLowerCase()===query.toLowerCase()).slice(0,8);
  const words = term.split('-');
  return releases.flatMap(release => {
    const title = identity.slugify(release.title);
    const artist = identity.slugify(release.artist);
    if (!words.every(word => title.includes(word) || artist.includes(word))) return [];
    const rank = title === term ? 0 : title.startsWith(term) ? 1 : artist.startsWith(term) ? 2 : 3;
    return [{release,rank}];
  }).sort((a,b) => a.rank-b.rank).slice(0,8).map(match => match.release);
}

export function drawingListeningLinks(release) {
  const direct = new Map(release.links.map(link => [link.id, link]));
  return library.streamingLinks({album_name:release.title,artist_name:release.artist})
    .map(link => direct.get(link.id) || {...link, search:true});
}

export function drawingRelease(row, today) {
  if (!releaseId.test(row.id) || !row.album_name || !row.artist_name || row.canonical_album_id ||
    !catalog.isCatalogListed(row) || !(Number(row.total_tracks) >= 1) ||
    (row.release_date && row.release_date.slice(0, 10) > today) || Number(row.release_year) > Number(today.slice(0, 4))) return null;
  const artworkUrl = drawingArtwork(row.image_url);
  const path = identity.releasePath(row);
  if (!artworkUrl || !path) return null;
  const single = Number(row.total_tracks) === 1;
  const links = platforms.flatMap(({id, name, field, hosts, check}) => {
    try {
      const url = new URL(row[field]);
      return url.protocol === 'https:' && !url.username && !url.password && !url.port &&
        hosts.includes(url.hostname) && check(url, single) ? [{id, name, href:url.href}] : [];
    } catch { return []; }
  });
  if (!links.length) return null;
  const colors = row.image_url === row.palette_image_url && Array.isArray(row.dominant_colors)
    ? row.dominant_colors.filter(color => /^#[a-f\d]{6}$/i.test(color)).slice(0, 5) : [];
  return {id:row.id, title:row.album_name, artist:row.artist_name, artworkUrl, colors, links, path,
    format:String(row.release_type || 'ALBUM').trim().toUpperCase(),
    genres:Array.isArray(row.genres) ? row.genres : []};
}
