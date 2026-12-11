const {editionKey}=require('./releaseEditions.cjs');
const { releasePath, slugify, decodeRouteSlug } = require('./releaseIdentity.cjs');
const prefixes={albumes:'albumes',albums:'albumes',eps:'eps',ep:'eps',sencillos:'sencillos',singles:'sencillos',single:'sencillos',compilaciones:'compilaciones',compilations:'compilaciones',remixes:'remixes',remix:'remixes'};
const normalizeReleasePrefix=value=>prefixes[value]||'';
function matches(slug, rows, prefix='') {
  const clean = decodeRouteSlug(slug).toLowerCase();
  const byId=rows.find(album=>album.id===slug||album.edition_member_ids?.includes(slug));
  if(byId)return {album:byId};
  let candidates=rows.filter(album=>releasePath(album)?.split('/').pop()===clean);
  if(!candidates.length)candidates=rows.filter(album => slugify(album.album_name, true) === clean);
  // Before symbol titles had their own slug, '?' generated an artist-only URL.
  // Keep that link usable only when it identifies a single release unambiguously.
  if(!candidates.length)candidates=rows.filter(album=>String(album.album_name||'').trim() &&
    !slugify(album.album_name) && slugify(album.artist_name)===clean);
  const legacy=candidates.filter((album,index)=>candidates.findIndex(other=>editionKey(other)===editionKey(album))===index);
  const typed=legacy.filter(album=>releasePath(album)?.split('/')[1]===prefix);
  if(typed.length===1)return {album:typed[0]};
  return legacy.length === 1 ? { album: legacy[0] } : { album: null, ambiguous: legacy.length > 1 };
}
async function resolvePublicRelease(slug, cached, loadFresh, typePrefix='') {
  const prefix=normalizeReleasePrefix(typePrefix),current = matches(slug, cached,prefix);
  const exactId=current.album&&(current.album.id===slug||current.album.edition_member_ids?.includes(slug));
  if((current.album||current.ambiguous)&&(!prefix||exactId||releasePath(current.album||{})?.split('/')[1]===prefix))return {...current,fresh:false};
  return { ...matches(slug, await loadFresh(),prefix), fresh: true };
}
module.exports = { resolvePublicRelease,normalizeReleasePrefix };
