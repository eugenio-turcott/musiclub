import content from './releaseContent.cjs';

export function adaptSpokenSchema(schema,release) {
 const info=content.releaseContent(release);
 if(!schema||!info.nonMusic)return schema;
 const {byArtist,numTracks,track,...common}=schema;
 const edition=release.tracks?.[0]?.edition;
 const result={...common,'@type':info.continuous?'Movie':info.kind==='audio_experience'?'AudioObject':'Audiobook'};
 result.author=(edition?.authors||[release.artist_name]).filter(Boolean).map(name=>({'@type':'Person',name}));
 if(info.narrated){
  result.inLanguage='en';result.readBy=(edition?.narrators||[]).map(name=>({'@type':'Person',name}));
  if(edition?.runtime_ms)result.duration=`PT${Math.round(edition.runtime_ms/1000)}S`;
  result.hasPart=(release.tracks||[]).map(t=>({'@type':'AudioObject',name:t.name,position:t.track_number,...(t.duration_ms?{duration:`PT${Math.round(t.duration_ms/1000)}S`}:{})}));
 }
 return result;
}
