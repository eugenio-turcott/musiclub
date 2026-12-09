import editions from './releaseEditions.cjs';
import visibility from './catalogVisibility.cjs';
import tracks from './releaseTracks.cjs';
import {splitArtists} from './ratingUtils.js';
import {sameRecording} from './reviewContinuations.mjs';

const fold=tracks.providerTitleKey;
const base=value=>fold(String(value||'').replace(/\s*[(\[][^)\]]*(?:deluxe|expanded|complete works|bonus|remix|remastered|anniversary)[^)\]]*[)\]]/ig,'').replace(/\s*[-:]?\s*\b(?:deluxe|expanded|remix|remastered)\b.*$/i,''));
const creditCache=new WeakMap();
const credits=a=>{if(!creditCache.has(a))creditCache.set(a,new Set(splitArtists(a.artist_name||'').map(x=>fold(x.name))));return creditCache.get(a);};
export const sharesReleaseArtist=(a,b)=>{const names=credits(b);return [...credits(a)].some(x=>names.has(x));};

// A shared artist alone is a discography, not a relationship between releases.
export function releaseRelationship(source,target){
 if(!source||!target||source.id===target.id||!sharesReleaseArtist(source,target))return null;
 if(source.canonical_album_id===target.id||target.canonical_album_id===source.id)return 'Otra edición';
 const a=source.tracks||[],b=target.tracks||[],used=new Set();let matches=0;
 for(const track of a){const i=b.findIndex((other,i)=>!used.has(i)&&sameRecording(track,other));if(i>=0){used.add(i);matches++;}}
 const aName=base(source.album_name),bName=base(target.album_name);
 const namedSong=(list,title)=>list.some(t=>!tracks.isPlaceholderTrack(t)&&fold(t.name||t.track_name)===fold(title));
 if(aName&&aName===bName)return /remix/i.test(target.album_name)?'Remix':/deluxe|expanded|complete works|bonus/i.test(target.album_name)?'Edición ampliada':'Otra edición';
 if(matches&&Math.min(a.length,b.length)===1)return b.length===1?'Sencillo relacionado':'Incluye esta canción';
 if(matches>=Math.min(5,a.length,b.length)&&matches>=2)return 'Grabaciones compartidas';
 if(Number(target.total_tracks||b.length)===1&&namedSong(a,base(target.album_name)))return /remix/i.test(target.album_name)?'Remix relacionado':'Sencillo del release';
 if(Number(source.total_tracks||a.length)===1&&namedSong(b,base(source.album_name)))return 'Incluye esta canción';
 return null;
}

export function suggestedReleases(source,candidates=[],limit=Infinity){
 const members=new Set([source.id,...(source.edition_member_ids||[])]);
 return editions.groupReleaseEditions(visibility.listedReleases(candidates).filter(a=>!members.has(a.id)&&a.id!==source.canonical_album_id))
  .flatMap(a=>{const relationship=releaseRelationship(source,a);return relationship?[{...a,relationship}]:[];})
  .sort((a,b)=>Number(/remix/i.test(a.album_name))-Number(/remix/i.test(b.album_name))||String(b.release_date||'').localeCompare(String(a.release_date||'')))
  .slice(0,limit);
}
