import {annualYouTubeEntity} from './annualJourney.mjs';
import {annual2026Videos} from '../server/annual2026Videos.mjs';

const key=value=>String(value||'').normalize('NFC').toLocaleLowerCase('en').replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim();
const name=track=>typeof track==='string'?track:track?.name||track?.title||'';
const trackVideo=track=>annualYouTubeEntity(track?.youtube_link||track?.youtube_url||track?.youtubeUrl);
const sameRecording=(a,b)=>{
  if(!a||!b||typeof a!=='object'||typeof b!=='object')return false;
  if(a.isrc&&b.isrc)return key(a.isrc)===key(b.isrc);
  return !!(a.id&&b.id&&a.id===b.id);
};
export function annualVideoForRelease(release,{favorite=null,albums=[]}={}){
  const artist=release?.artist_name||release?.artist,title=release?.album_name||release?.title;
  const curated=annual2026Videos.filter(v=>key(v.artist)===key(artist)&&[v.album,...(v.aliases||[])].some(t=>key(t)===key(title)));
  const favoriteName=name(favorite),tracks=Array.isArray(release?.tracks)?release.tracks:[];
  const favoriteTrack=tracks.find(t=>key(name(t))===key(favoriteName));
  const result=(entity,trackTitle,isFavorite=false)=>entity?{...entity,title:trackTitle||title,artist,isFavorite}:null;
  if(favoriteName){
    const direct=trackVideo(favoriteTrack);
    if(direct?.type==='video')return result(direct,favoriteName,true);
    const match=curated.find(v=>key(v.track)===key(favoriteName)&&v.kind!=='film');
    if(match)return result(annualYouTubeEntity(match.url),match.track,true);
    // Reuse a single only with a matching recording ID/ISRC, never by title alone.
    for(const single of albums){
      if(key(single.artist_name)!==key(artist)||single.tracks?.length!==1||!sameRecording(favoriteTrack,single.tracks[0]))continue;
      const entity=trackVideo(single.tracks[0])||annualYouTubeEntity(single.youtube_link);
      if(entity?.type==='video')return result(entity,favoriteName,true);
    }
  }
  if(curated[0])return result(annualYouTubeEntity(curated[0].url),curated[0].track);
  return result(annualYouTubeEntity(release?.youtube_link||release?.youtubeUrl),title);
}
