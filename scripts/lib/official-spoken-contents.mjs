const fold=value=>String(value||'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');

export function audibleChapterTracks({asin,book,metadata,expectedTitle,expectedAuthor,expectedPublisher,expectedNarrators,contentKind='audiobook'}) {
 const b=book.product,c=metadata.content_metadata?.chapter_info;
 const title=b?.title||b?.title_with_parent;
 if(!/^B[A-Z0-9]{9}$/.test(asin)||!b||b.asin!==asin||fold(title)!==fold(expectedTitle)||
   !b.authors?.some(a=>fold(a.name)===fold(expectedAuthor))||b.language!=='english'||b.publisher_name!==expectedPublisher||
   !['unabridged','original_recording'].includes(b.format_type)||!expectedNarrators?.length||
   JSON.stringify(b.narrators?.map(n=>fold(n.name)).sort())!==JSON.stringify(expectedNarrators.map(fold).sort())||
   !c?.is_accurate||!c.chapters?.length||!Number.isSafeInteger(c.runtime_length_ms)||!['audiobook','audio_experience'].includes(contentKind))throw Error('Official audiobook edition or chapter metadata does not match');
 let end=0;
 const tracks=c.chapters.map((chapter,index)=>{
  if(!String(chapter.title||'').trim()||!Number.isSafeInteger(chapter.length_ms)||chapter.length_ms<=0||chapter.start_offset_ms!==end||chapter.chapters?.length)throw Error('Incomplete, overlapping or nested chapter division; verify the edition');
  const start=end;end+=chapter.length_ms;
  return {id:`audible-${asin}-${start}`,name:chapter.title,duration_ms:chapter.length_ms,track_number:index+1,disc_number:1,
   start_offset_ms:start,name_verified:true,content_kind:contentKind,recording_kind:'chapter',source_provider:'AUDIBLE',source_url:`https://www.audible.com/pd/${asin}`};
 });
 // Catalogue runtimes are rounded minutes; the accurate chapter timeline is exact.
 if(end!==c.runtime_length_ms||!Number.isFinite(Number(b.runtime_length_min))||Math.abs(Number(b.runtime_length_min)*60000-end)>120000)throw Error('Chapter list does not cover the full official recording');
 tracks[0].edition={asin,title,subtitle:b.subtitle||null,publisher:b.publisher_name,language:b.language,authors:b.authors.map(n=>n.name),narrators:b.narrators?.map(n=>n.name)||[],runtime_ms:end};
 return tracks;
}

export function netflixCompletePerformance({document,titleId,expectedName,expectedPerformer}) {
 // The Movie is the complete release; its trailer is a separate VideoObject.
 // Never use the trailer's duration, title or URL to fabricate an album track.
 const d=document;
 if(!/^\d{8}$/.test(titleId)||d?.['@type']!=='Movie'||fold(d.name)!==fold(expectedName)||
   !d.actors?.some(a=>fold(a.name)===fold(expectedPerformer)))throw Error('Official full performance does not match');
 const url=new URL(d.url);
 if(url.protocol!=='https:'||url.hostname!=='www.netflix.com'||!url.pathname.endsWith(`/title/${titleId}`))throw Error('Unverified Netflix edition');
 return [{id:`netflix-${titleId}-complete`,name:d.name,track_number:1,disc_number:1,duration_ms:0,name_verified:true,
   content_kind:'comedy',recording_kind:'complete_performance',source_provider:'NETFLIX',source_url:`https://www.netflix.com/title/${titleId}`}];
}
