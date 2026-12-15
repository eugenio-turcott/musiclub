const {spotifyRequest}=require('./spotifyBackoff.cjs');
function incomplete(message,status){return Object.assign(new Error(message),{code:'INCOMPLETE_SPOTIFY_TRACKLIST',status});}

// A page is never an edition. Only return when every declared position is present.
async function collectSpotifyAlbumTracks(id,firstPage,{total,fetcher=spotifyRequest,options={},market='MX'}={}){
 if(!/^[A-Za-z0-9]{22}$/.test(String(id)))throw incomplete('Invalid Spotify album ID');
 if(!Array.isArray(firstPage?.items))throw incomplete('Spotify track page missing');
 const tracks=[...firstPage.items],path=`/v1/albums/${id}/tracks`,seen=new Set();
 let expected=total??firstPage.total,next=firstPage.next;
 expected=expected==null?null:Number(expected);
 if(expected!==null&&(!Number.isSafeInteger(expected)||expected<0))throw incomplete('Invalid Spotify track count');
 if(total!=null&&firstPage.total!=null&&Number(firstPage.total)!==expected)throw incomplete('Spotify album and track counts disagree');
 if(Number(firstPage.offset||0)!==0)throw incomplete('Spotify tracklist must start at zero');
 while(next||(expected!==null&&tracks.length<expected)){
  if(expected!==null&&tracks.length>=expected)throw incomplete('Spotify returned an unexpected extra page');
  const url=new URL(next||`https://api.spotify.com${path}?offset=${tracks.length}&limit=50&market=${encodeURIComponent(market)}`);
  const offset=Number(url.searchParams.get('offset')),limit=Number(url.searchParams.get('limit'));
  if(url.origin!=='https://api.spotify.com'||url.username||url.password||url.pathname!==path||seen.has(url.href)||!url.searchParams.has('offset')||offset!==tracks.length||!Number.isInteger(limit)||limit<1||limit>50)throw incomplete('Invalid Spotify track pagination');
  seen.add(url.href);
  const response=await fetcher(url.href,{...options,signal:options.signal||AbortSignal.timeout(10000)});
  if(!response.ok)throw incomplete('Spotify track page unavailable',response.status);
  const page=await response.json();
  if(page.error||!Array.isArray(page.items)||!page.items.length||page.items.length>limit||page.offset!=null&&Number(page.offset)!==tracks.length)throw incomplete('Incomplete or repeated Spotify track page');
  if(page.total!=null){if(expected!==null&&Number(page.total)!==expected)throw incomplete('Spotify edition changed during pagination');expected=Number(page.total);}
  tracks.push(...page.items);next=page.next;
 }
 if(expected!==null&&tracks.length!==expected||tracks.some(track=>!track?.id||!track.name))throw incomplete('Incomplete Spotify edition tracklist');
 return tracks;
}
const spotifyTrackRows=tracks=>tracks.map((track,index)=>({id:track.id,name:track.name,duration_ms:track.duration_ms||0,track_number:track.track_number||index+1,disc_number:track.disc_number||1,...(track.external_ids?.isrc?{isrc:track.external_ids.isrc}:{})}));
module.exports={collectSpotifyAlbumTracks,spotifyTrackRows};
