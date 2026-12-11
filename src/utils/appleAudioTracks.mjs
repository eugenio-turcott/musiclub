// iTunes can count a digital booklet as an album item. The individual audio
// recordings carry their own trackCount; require a full, sequential audio list
// before using that count instead of the collection's mixed-media item count.
export function appleAudioTrackCount(songs,collectionCount) {
  const declared=Number(collectionCount)||0;
  if(!songs.length)return declared;
  const discs=new Map();
  for(const t of songs){const disc=Number(t.discNumber)||1;if(!discs.has(disc))discs.set(disc,[]);discs.get(disc).push(t);}
  const audioCount=songs.length;
  const wholeAlbum=songs.every(t=>Number(t.trackCount)===audioCount);
  // For multi-disc releases Apple may report the count for each disc instead.
  const perDisc=[...discs.values()].every(rows=>rows.every(t=>Number(t.trackCount)===rows.length));
  const discNumbers=[...discs.keys()].sort((a,b)=>a-b);
  const completeDiscs=discNumbers.every((n,i)=>n===i+1)&&songs.every(t=>
    Number(t.discCount)===discs.size || audioCount===declared&&!t.discCount);
  const full=[...discs.values()].every(rows=>rows.map(t=>Number(t.trackNumber)).sort((a,b)=>a-b).every((n,i)=>n===i+1));
  return (wholeAlbum||perDisc)&&completeDiscs&&full?audioCount:declared;
}
