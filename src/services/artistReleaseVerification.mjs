import {classificationConflictRows,fullReleaseTracks,releaseTitle,releaseKind,releaseTypeEvidence,compatibleReleaseMetadata,providerReleaseKind} from '../utils/releaseClassification.mjs';
import {spotifyPublicAlbum} from './spotifyPublicCatalog.mjs';
import {spotifyRequest} from '../utils/spotifyBackoff.cjs';

const supported=source=>source.provider==='SPOTIFY'?/^[A-Za-z0-9]{22}$/.test(String(source.id)):['DEEZER','APPLE'].includes(source.provider)&&/^\d+$/.test(String(source.id));
let nextMusicBrainzRequest=0;
export async function hydrateArtistReleaseConflicts(releases,{artistName='',fetcher=fetch,signal,spotifyHeaders}={}){
 const candidates=new Set(classificationConflictRows(releases,{artistName}).flat()),pending=new Map();
 const request=async(url,headers)=>{
  const response=await spotifyRequest(url,{headers,signal:signal||AbortSignal.timeout(8000),cache:'no-store'},fetcher);
  if(!response.ok)throw Error('Release verification unavailable');const data=await response.json();if(data.error)throw Error('Release verification unavailable');return data;
 };
 async function load(source){
  const id=String(source.id);let release;
  if(source.provider==='DEEZER'){
   const album=await request(`https://api.deezer.com/album/${id}`);
   if(String(album.id)!==id)throw Error('Deezer edition mismatch');
   const raw=[...(album.tracks?.data||[])],seen=new Set();let next=album.tracks?.next;
   while(next){const url=new URL(next);if(url.origin!=='https://api.deezer.com'||!url.pathname.startsWith(`/album/${id}/tracks`)||seen.has(next))throw Error('Invalid Deezer track pagination');seen.add(next);const page=await request(next);raw.push(...(page.data||[]));next=page.next;}
   release={name:album.title,totalTracks:album.nb_tracks,releaseDate:album.release_date||'',release_type:providerReleaseKind(album.title,album.record_type),
    tracks:raw.map((t,i)=>({id:`dz_track_${t.id}`,name:t.title,isrc:t.isrc,duration_ms:Number(t.duration)*1000,disc_number:t.disk_number||1,track_number:t.track_position||i+1}))};
  }else if(source.provider==='APPLE'){
   const data=await request(`https://itunes.apple.com/lookup?id=${id}&entity=song&limit=200&country=mx`),album=data.results?.find(r=>r.wrapperType==='collection'&&String(r.collectionId)===id);
   if(!album)throw Error('Apple edition mismatch');
   const tracks=(data.results||[]).filter(r=>r.wrapperType==='track'&&String(r.collectionId)===id).sort((a,b)=>(a.discNumber||1)-(b.discNumber||1)||a.trackNumber-b.trackNumber);
   release={name:album.collectionName,totalTracks:album.trackCount,releaseDate:album.releaseDate?.slice(0,10)||'',release_type:providerReleaseKind(album.collectionName,/ - EP$/i.test(album.collectionName)?'ep':/ - Single$/i.test(album.collectionName)?'single':'album'),
    tracks:tracks.map(t=>({id:`itunes_track_${t.trackId}`,name:t.trackName,duration_ms:t.trackTimeMillis,disc_number:t.discNumber||1,track_number:t.trackNumber}))};
  }else{
   try{
    if(!spotifyHeaders)throw Error('Spotify token unavailable');
    const album=await request(`https://api.spotify.com/v1/albums/${id}`,spotifyHeaders);
    if(album.id!==id)throw Error('Spotify edition mismatch');
    const tracks=[...(album.tracks?.items||[])],seen=new Set();let next=album.tracks?.next;
    while(next){const url=new URL(next);if(url.origin!=='https://api.spotify.com'||url.pathname!==`/v1/albums/${id}/tracks`||seen.has(next))throw Error('Invalid Spotify track pagination');seen.add(next);const page=await request(next,spotifyHeaders);tracks.push(...(page.items||[]));next=page.next;}
    release={name:album.name,totalTracks:album.total_tracks,releaseDate:album.release_date||'',release_type:providerReleaseKind(album.name,album.album_type),
     tracks:tracks.map(t=>({id:t.id,name:t.name,isrc:t.external_ids?.isrc,duration_ms:t.duration_ms,disc_number:t.disc_number||1,track_number:t.track_number}))};
   }catch{release=await spotifyPublicAlbum(id,{fetcher,signal});}
  }
  if(!fullReleaseTracks(release))throw Error('Incomplete edition tracklist');
  return release;
 }
 let index=0,verified=0,unavailable=0;const result=releases.map(r=>({...r}));
 await Promise.all(Array.from({length:Math.min(3,result.length)},async()=>{
  while(index<result.length){const i=index++,row=result[i];if(!candidates.has(releases[i]))continue;
   row.verifyRecordingIdentity=true;
   const mb=row.sources?.find(s=>s.provider==='MUSICBRAINZ'&&/^[a-f0-9-]{36}$/i.test(String(s.id))&&String(s.url).includes('/release-group/'));
   if(mb&&!releaseTypeEvidence(row).some(e=>e.provider==='MUSICBRAINZ'))try{
    const key=`MUSICBRAINZ:${mb.id}`;
    if(!pending.has(key))pending.set(key,(async()=>{
     const delay=Math.max(0,nextMusicBrainzRequest-Date.now());nextMusicBrainzRequest=Date.now()+delay+1100;
     if(delay)await new Promise(resolve=>setTimeout(resolve,delay));signal?.throwIfAborted();
     return request(`https://musicbrainz.org/ws/2/release-group/${mb.id}?fmt=json`,{'User-Agent':'Musiclub/12.5.3 (https://www.musiclub.org/contacto)',Accept:'application/json'});
    })());
    const data=await pending.get(key),kind=releaseKind(data['primary-type']);
    if(data.id!==mb.id||releaseTitle({name:data.title})!==releaseTitle(row))throw Error('MusicBrainz edition not confirmed');
    if(['EP','ALBUM','SENCILLO','COMPILACION'].includes(kind))row.typeEvidence=[...releaseTypeEvidence(row),{provider:'MUSICBRAINZ',kind,generic:false}];
   }catch{unavailable++;}
   if(fullReleaseTracks(row))continue;
   const sources=[...(row.sources||[])].filter(supported).sort((a,b)=>['SPOTIFY','DEEZER','APPLE'].indexOf(a.provider)-['SPOTIFY','DEEZER','APPLE'].indexOf(b.provider));
   let complete=false;
   for(const source of sources){try{
    const key=`${source.provider}:${source.id}`;if(!pending.has(key))pending.set(key,load(source));
    const detail=await pending.get(key);if(releaseTitle(detail)!==releaseTitle(row)||!compatibleReleaseMetadata(row,detail))throw Error('Edition metadata mismatch');
    const evidence=releaseTypeEvidence({...detail,source:source.provider});
    row.typeEvidence=[...releaseTypeEvidence(row).filter(e=>e.provider!==source.provider),...evidence];
    row.release_type=detail.release_type;row.tracks=detail.tracks;row.totalTracks=detail.totalTracks;
    if(detail.releaseDate&&detail.releaseDate.startsWith(row.releaseDate||''))row.releaseDate=detail.releaseDate;
    row.trackVerification={provider:source.provider,id:String(source.id)};complete=true;verified++;break;
   }catch{ /* A missing or partial source never licenses merging by title alone. */ }}
   if(!complete)unavailable++;
  }
 }));
 return {releases:result,verified,unavailable};
}
