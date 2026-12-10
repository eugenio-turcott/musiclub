import fs from 'node:fs/promises';
import path from 'node:path';
import identity from '../src/utils/releaseIdentity.cjs';
import {spotifyPublicAlbum} from '../src/services/spotifyPublicCatalog.mjs';
// Read-only: prepares evidence for review; never writes to Supabase.
if(!process.argv[2])throw Error('Usage: node scripts/prepare-empty-track-repairs.mjs input.json [output.json]');
const input=JSON.parse(await fs.readFile(process.argv[2],'utf8')).filter(row=>!row.tracks?.length);
if(!input.every(row=>row.id && row.album_name && row.artist_name))throw Error('Input must contain Musiclub release identities');
const file=process.argv[3]||'outputs/tracklist-repairs.json';
await fs.mkdir(path.dirname(path.resolve(file)),{recursive:true});
let results={};try{results=JSON.parse(await fs.readFile(file,'utf8'));}catch{}
const key=s=>String(s||'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/\s+-\s+(?:single|ep)$/i,'').replace(/[^\p{L}\p{N}]/gu,'');
const sameArtist=(a,b)=>identity.artistCreditKey(a)===identity.artistCreditKey(b);
const matches=(row,title,artist)=>key(row.album_name)===key(title)&&sameArtist(row.artist_name,artist);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function get(url){const r=await fetch(url,{signal:AbortSignal.timeout(16000)});if(!r.ok){const e=Error('HTTP '+r.status);e.status=r.status;throw e;}return r.json();}
let spotifyStopped=false,spotifyNext=0;
async function spotify(path){if(spotifyStopped)throw Error('Spotify paused after upstream error');await sleep(Math.max(0,spotifyNext-Date.now()));spotifyNext=Date.now()+1500;try{return await get('https://www.musiclub.org/api/spotify?path='+encodeURIComponent('/v1/'+path));}catch(e){if(!e.status||[429,401,403,502,503].includes(e.status))spotifyStopped=true;throw e;}}
const track=t=>({id:String(t.id),name:t.name,duration_ms:t.duration_ms||0,track_number:t.track_number||1,disc_number:t.disc_number||1,...(t.artists?{artists:t.artists}:{}),name_verified:true});
async function resolve(row){
 const errors=[];
 try{
  const id=row.spotify_link?.match(/\/album\/([A-Za-z0-9]{22})/)?.[1];
  const items=id?[await spotify('albums/'+id)]: (await spotify('search?'+new URLSearchParams({q:`album:"${row.album_name.replace(/"/g,'')}" artist:"${row.artist_name.replace(/"/g,'')}"`,type:'album',limit:'10',market:'MX'}))).albums?.items||[];
  for(const a of items.filter(a=>matches(row,a.name,a.artists?.map(x=>x.name).join(', ')))){
   let full=a.tracks?a:await spotify('albums/'+a.id);let tracks=full.tracks?.items||[],next=full.tracks?.next;
   while(next){const page=await spotify(next.replace('https://api.spotify.com/v1/',''));tracks.push(...page.items);next=page.next;}
   if(tracks.length&&tracks.length===Number(full.total_tracks)&&tracks.every(t=>t.id&&t.name))return {provider:'Spotify',url:full.external_urls?.spotify||`https://open.spotify.com/album/${a.id}`,tracks:tracks.map(track),errors};
  }
 }catch(e){errors.push('Spotify: '+e.message);}
 if(row.spotify_link)try{const a=await spotifyPublicAlbum(row.spotify_link.match(/\/album\/([A-Za-z0-9]{22})/)?.[1]);if(matches(row,a.name,a.artists.join(', '))&&a.tracks.length===a.totalTracks&&a.tracks.length)return {provider:'Spotify public',url:row.spotify_link,tracks:a.tracks.map(track),errors};}catch(e){errors.push('Spotify public: '+e.message);}
 try{
  const u=new URL(row.apple_music_link||'https://music.apple.com');const songId=u.searchParams.get('i'),albumId=u.pathname.match(/\/album\/[^/]+\/(\d+)/)?.[1];
  const direct=songId||albumId;
  const search=direct?await get(`https://itunes.apple.com/lookup?id=${direct}&entity=song&limit=200&country=us`):await get('https://itunes.apple.com/search?'+new URLSearchParams({term:`${row.album_name} ${row.artist_name}`,entity:'album',limit:'15',country:'us'}));
  if(songId){const t=search.results?.find(t=>String(t.trackId)===songId&&matches(row,t.trackName,t.artistName));if(t&&['SENCILLO','SINGLE','REMIX'].includes(row.release_type))return {provider:'Apple song',url:t.trackViewUrl,tracks:[track({id:'apple-'+t.trackId,name:t.trackName,duration_ms:t.trackTimeMillis})],errors};}
  for(const a of (search.results||[]).filter(a=>a.wrapperType==='collection'&&matches(row,a.collectionName,a.artistName))){
   const full=direct?search:await get(`https://itunes.apple.com/lookup?id=${a.collectionId}&entity=song&limit=200&country=us`);
   const songs=full.results?.filter(t=>t.wrapperType==='track'&&t.kind==='song'&&t.collectionId===a.collectionId)||[];
   if(songs.length&&songs.length===a.trackCount)return {provider:'Apple album',url:a.collectionViewUrl,tracks:songs.map(t=>track({id:'apple-'+t.trackId,name:t.trackName,duration_ms:t.trackTimeMillis,track_number:t.trackNumber,disc_number:t.discNumber})),errors};
  }
 }catch(e){errors.push('Apple: '+e.message);}
 try{
  const data=await get('https://api.deezer.com/search/album?'+new URLSearchParams({q:`${row.album_name} ${row.artist_name}`,limit:'25'}));
  for(const a of (data.data||[]).filter(a=>matches(row,a.title,a.artist?.name)).slice(0,2)){
   const full=await get('https://api.deezer.com/album/'+a.id);if(!matches(row,full.title,full.artist?.name))continue;
   let songs=full.tracks?.data||[],next=full.tracks?.next;
   while(next){if(!next.startsWith('https://api.deezer.com/'))throw Error('Invalid pagination');const page=await get(next);songs.push(...page.data);next=page.next;}
   if(songs.length&&songs.length===full.nb_tracks)return {provider:'Deezer album',url:full.link,tracks:songs.map((t,i)=>track({id:'deezer-'+t.id,name:t.title,duration_ms:t.duration*1000,track_number:t.track_position||i+1,disc_number:t.disk_number||1})),errors};
  }
 }catch(e){errors.push('Deezer: '+e.message);}
 return {provider:null,tracks:[],errors};
}
for(const [i,row] of input.entries()){
 if(results[row.id]?.tracks?.length)continue;
 const result=await resolve(row);results[row.id]={id:row.id,title:row.album_name,artist:row.artist_name,...result};await fs.writeFile(file,JSON.stringify(results,null,2));
 console.log(`${i+1}/${input.length} ${result.tracks.length?'VERIFIED '+result.tracks.length:'PENDING'} ${row.artist_name} — ${row.album_name}`);await sleep(500);
}
console.log(JSON.stringify({total:input.length,verified:Object.values(results).filter(x=>x.tracks.length).length,pending:Object.values(results).filter(x=>!x.tracks.length).length,spotifyStopped}));
