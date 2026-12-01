import tracklists from './releaseTracks.cjs';
import {sharesReleaseArtist} from './relatedReleases.mjs';
import {sameRecording} from './reviewContinuations.mjs';
const fold=tracklists.providerTitleKey;
// Source-film annotations don't change a recording. Remix/live labels do.
export const grammyWorkKey=value=>fold(String(value||'').replace(/\s*[[\(]From\s+[\s\S]*$/i,'').replace(/\s*[[\(](?:feat\.?|featuring|with)\s+[^\])]+[\])]/gi,'')).replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const isAlbum=a=>a?.release_type==='ALBUM';
const extended=a=>/deluxe|expanded|encore|bonus|anniversary|complete works|afterhours/i.test(a.album_name||'');

export function grammyListeningRelease(nominee,category,albums=[]){
 if(category?.kind==='person')return null;
 const current=nominee.albums||nominee.album||albums.find(a=>a.id===nominee.album_id);
 if(!current)return null;
 // An album/film's complete nominated work must not be replaced by one track
 // sharing its name, or by an unrelated album credited to an engineer.
 if(isAlbum(current)&&grammyWorkKey(current.album_name)===grammyWorkKey(nominee.title))return current;
 if(category?.kind==='album')return current;
 const source=(current.tracks||[]).find(t=>grammyWorkKey(t.name||t.track_name)===grammyWorkKey(nominee.title));
 if(isAlbum(current)&&source)return current;
 const candidates=albums.filter(a=>isAlbum(a)&&a.id!==current.id&&sharesReleaseArtist(current,a)&&(a.tracks||[]).some(t=>
  source?sameRecording(source,t):grammyWorkKey(t.name||t.track_name)===grammyWorkKey(nominee.title)));
 if(!source&&candidates.length>1){
  const recordings=candidates.map(a=>a.tracks.find(t=>grammyWorkKey(t.name||t.track_name)===grammyWorkKey(nominee.title)));
  if(!recordings.every(t=>sameRecording(recordings[0],t)))return current;
 }
 // Prefer the original standard album over later collections and expanded editions.
 candidates.sort((a,b)=>Number(extended(a))-Number(extended(b))||Number(!a.spotify_link)-Number(!b.spotify_link)||String(a.release_date||'9999').localeCompare(String(b.release_date||'9999'))||String(a.id).localeCompare(String(b.id)));
 return candidates[0]||current;
}

export function presentGrammyNominees(nominees,categories,albums){
 const kinds=new Map(categories.map(c=>[c.id,c]));
 return nominees.map(n=>{
  const category=kinds.get(n.category_id),listening=grammyListeningRelease(n,category,albums);
  return {...n,albums:listening||n.albums,album_id:listening?.id||n.album_id};
 });
}
