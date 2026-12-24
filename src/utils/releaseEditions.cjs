const {slugify}=require('./releaseIdentity.cjs');
const {primaryReleaseGenres}=require('./genreCatalog.cjs');
function editionTitle(value) {
 let title=String(value || '').trim().replace(/ - (Single|EP)$/i,'');
 const deluxe=/\bdeluxe\b/i.test(title);
 const distinctEdition=/\b(remaster(?:ed)?|remasterizad[oa]|anniversary|aniversario|bonus tracks?|expanded)\b/i;
 title=title.replace(/\s*[([]([^()[\]]*)[)\]]/g,(whole,inside)=>
  !distinctEdition.test(inside) && /\b(deluxe|edition|edici[oó]n|version|versi[oó]n|explicit|clean)\b/i.test(inside) ? '' : whole);
 title=title.replace(/\s*[-–:]\s*(?:clean|explicit|deluxe)(?: edition| version)?$/i,'');
 title=title.replace(/\s+deluxe(?: edition| version)?$/i,'').replace(/\s*\+$/,' +').trim();
 return {name:title+(deluxe&&!/\bdeluxe\b/i.test(title)?' (Deluxe)':''),deluxe};
}
function editionKey(release,artist='') {
 const title=editionTitle(release.album_name || release.album || release.name);
 const credit=release.artist_name || release.artista || release.artist || release.artists?.map(a=>typeof a==='string'?a:a.name).filter(Boolean).join(' & ') || artist;
 const raw=String(release.release_type || release.releaseType || 'ALBUM').toUpperCase();
 const kind=/^(SINGLE|SENCILLO|TRACK|CANCION)$/.test(raw)?'SENCILLO':raw;
 return [slugify(credit),slugify(title.name,true),kind].join('|');
}
function preference(release) {
 const original=release.album_name || release.album || release.name || '';
 const canonical=editionTitle(original).name;
 const standard=slugify(original.replace(/ - (Single|EP)$/i,''),true)===slugify(canonical,true);
 const providers=release.sources?.map(source=>source.provider) || [];
 return (standard?1000:0)+(release.type==='CLUB'?5000:0)+(release.explicit===true?100:0)+(providers.includes('SPOTIFY')?700:providers.includes('APPLE')?20:10)+(Number(release.review_count)>0?5:0)+(Number(release.totalTracks || release.total_tracks)||0)/1000;
}
function groupReleaseEditions(releases=[],artist='',{artistContext=false}={}) {
 const groups=new Map();
 const byId=new Map(releases.map(row=>[row.id,row]));
 const root=release=>{const seen=new Set();while(release.canonical_album_id&&byId.has(release.canonical_album_id)&&!seen.has(release.id)){seen.add(release.id);release=byId.get(release.canonical_album_id);}return release;};
 for(const release of releases) {
  const record=root(release);
  const key=record.discography_identity || editionKey(artistContext?{...record,artist_name:artist}:record,artist);
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(release);
 }
 return [...groups.values()].map(rows=>{
  const representative=[...rows].sort((a,b)=>Number(Boolean(a.canonical_album_id))-Number(Boolean(b.canonical_album_id))||preference(b)-preference(a))[0];
  const name=editionTitle(representative.album_name || representative.album || representative.name).name;
  const result={...representative,
   public_content_updated_at:rows.map(row=>row.public_content_updated_at).filter(Boolean).sort((a,b)=>Date.parse(b)-Date.parse(a))[0] || null,
   edition_member_ids:[...new Set(rows.flatMap(row=>row.edition_member_ids || [row.id]).filter(Boolean))],
   edition_names:[...new Set(rows.flatMap(row=>row.edition_names || [row.album_name || row.album || row.name]).filter(Boolean))],
   artist_aliases:[...new Set(rows.flatMap(row=>[row.artist_name||row.artist||row.artista,...(row.artist_aliases||[])]).filter(Boolean))],
   genres:primaryReleaseGenres(representative.genres?.length?representative.genres:rows.flatMap(row=>row.genres||[])),
   sources:[...new Map(rows.flatMap(row=>row.sources||[]).map(source=>[`${source.provider}:${source.id}`,source])).values()]};
  for(const field of ['name','album_name','album'])if(representative[field])result[field]=name;
  return result;
 });
}
module.exports={editionTitle,editionKey,preference,groupReleaseEditions};
