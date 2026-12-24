import releaseIdentity from './releaseIdentity.cjs';
// Only public sitemap and JSON-LD documents, never the private /api/ or /v2/
// endpoints. Artist tags and individual track styles cannot classify an album.
const decode=value=>String(value||'').replace(/&amp;/g,'&').replace(/&#39;/g,"'").replace(/&quot;/g,'"');
export function zigzagArtistIndex(xml){
 const bySlug={};
 for(const [,raw] of String(xml).matchAll(/<loc>([^<]+)<\/loc>/g)){
  try{const url=new URL(decode(raw));const match=url.pathname.match(/^\/artist\/(\d+)\/([^/]+)$/);
   if(url.origin!=='https://www.zig-zag.fm'||!match)continue;
   const key=decodeURIComponent(match[2]);(bySlug[key]||=[]).push(url.href);
  }catch{}
 }
 return {artists:bySlug};
}
export function zigzagArtistDocument(html){
 const entities=[];
 for(const [,source] of String(html).matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)){
  try{const value=JSON.parse(source);entities.push(...(Array.isArray(value)?value:value['@graph']||[value]));}catch{}
 }
 const artist=entities.find(row=>['MusicGroup','Person'].includes(row['@type'])&&Array.isArray(row.album));
 if(!artist)return {artist:null,albums:[]};
 return {artist:artist.name,albums:artist.album.filter(row=>row['@type']==='MusicAlbum'&&typeof row.name==='string').map(row=>({title:row.name,year:Number(String(row.datePublished||'').slice(0,4))||null,artists:[row.byArtist].flat().filter(Boolean).map(a=>a.name).filter(Boolean)}))};
}
export async function findZigzagRelease(album,read){
 const slug=releaseIdentity.slugify(album.artist_name),index=await read('ZIGZAG','https://www.zig-zag.fm/sitemap-artist-1.xml');
 const urls=index.artists?.[slug]||[];
 if(urls.length!==1)return null;
 const data=await read('ZIGZAG',urls[0]);
 if(releaseIdentity.artistCreditKey(data.artist)!==releaseIdentity.artistCreditKey(album.artist_name))return null;
 const year=Number(album.release_year||String(album.release_date||'').slice(0,4))||null;
 // Strict punctuation folding preserves Deluxe/live/remaster/bonus annotations.
 // This match is a public catalogue link, not a merge, and never changes years.
 const matches=(data.albums||[]).filter(row=>releaseIdentity.slugify(row.title,true)===releaseIdentity.slugify(album.album_name,true)
  &&row.artists.length&&releaseIdentity.artistCreditKey(row.artists.join(', '))===releaseIdentity.artistCreditKey(album.artist_name)
  &&year&&row.year===year);
 return matches.length===1?{provider:'ZIGZAG',status:'listed',scope:'release-group',match:'exact',url:urls[0],title:matches[0].title,genres:[],checkedAt:new Date().toISOString()}:null;
}
