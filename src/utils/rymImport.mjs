export const RYM_MAX_BYTES=2*1024*1024;
export const RYM_MAX_ROWS=2000;
const entities={amp:'&',quot:'"',apos:"'",lt:'<',gt:'>',nbsp:' '};
export function rymText(value){return String(value??'').replace(/&(#x[\da-f]+|#\d+|amp|quot|apos|lt|gt|nbsp);/gi,(all,key)=>{if(key[0]!=='#')return entities[key.toLowerCase()]??all;const n=key[1].toLowerCase()==='x'?parseInt(key.slice(2),16):Number(key.slice(1));return n>0&&n<=0x10ffff&&!(n>=0xd800&&n<=0xdfff)?String.fromCodePoint(n):all;}).replace(/\u0000/g,'').trim();}
export const rymKey=value=>rymText(value).normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/&|\band\b/gu,' ').replace(/[^\p{L}\p{N}]+/gu,' ').trim().replace(/\s+/g,' ');

// RYM exports quoted, multiline CSV. Never split review text on newlines.
export function parseRYMCSV(input){
 const text=String(input??'').replace(/^\uFEFF/,'');
 if(new TextEncoder().encode(text).length>RYM_MAX_BYTES)throw new Error('El CSV supera el límite de 2 MB.');
 const rows=[];let row=[],cell='',quoted=false,closed=false;
 const field=()=>{row.push(cell);cell='';closed=false;};
 const record=()=>{field();if(row.some(v=>v.trim()))rows.push(row);row=[];if(rows.length>RYM_MAX_ROWS+1)throw new Error(`Puedes importar hasta ${RYM_MAX_ROWS} filas por archivo.`);};
 for(let i=0;i<text.length;i++){
  const c=text[i];
  if(quoted){if(c==='"'){if(text[i+1]==='"'){cell+='"';i++;}else{quoted=false;closed=true;}}else cell+=c;continue;}
  if(c==='"'){if(cell.trim()||closed)throw new Error('El CSV contiene comillas fuera de lugar. Vuelve a exportarlo desde RYM.');cell='';quoted=true;}
  else if(c===',')field();
  else if(c==='\r'||c==='\n'){if(c==='\r'&&text[i+1]==='\n')i++;record();}
  else if(closed){if(!/\s/.test(c))throw new Error('Hay texto después de una celda entre comillas.');}
  else cell+=c;
 }
 if(quoted)throw new Error('El CSV tiene una celda sin cerrar. Vuelve a exportarlo desde RYM.');
 if(cell||row.length||closed)record();
 const headers=rows.shift()?.map(v=>v.trim().toLowerCase().replace(/[\s_]+/g,''))||[];
 if(new Set(headers).size!==headers.length)throw new Error('El CSV contiene columnas repetidas.');
 for(const key of ['rymalbum','lastname','title','rating'])if(!headers.includes(key))throw new Error('Selecciona el CSV original de Rate Your Music, con sus columnas de artista, título y Rating.');
 const entries=[],seen=new Map();let unrated=0,repeated=0;
 for(let i=0;i<rows.length;i++){
  if(rows[i].length!==headers.length)throw new Error(`La fila ${i+2} no tiene el mismo número de columnas que la cabecera.`);
  const r=Object.fromEntries(headers.map((key,j)=>[key,rows[i][j].trim()]));
  if(!r.rating||r.rating==='0'){unrated++;continue;}
  const rating=Number(r.rating),sourceId=r.rymalbum,title=rymText(r.title),artist=rymText([r.firstname,r.lastname].filter(Boolean).join(' '))||rymText([r.firstnamelocalized,r.lastnamelocalized].filter(Boolean).join(' '));
  if(!/^\d{1,20}$/.test(sourceId)||!title||!artist||!Number.isInteger(rating)||rating<1||rating>10)throw new Error(`Revisa la fila ${i+2}: falta un identificador, artista o título válido, o la nota no está entre 1 y 10.`);
  const review=rymText(r.review),reviewTitle=rymText(r.reviewtitle),year=/^\d{4}(?:$|[-/])/.test(r.releasedate)?Number(r.releasedate.slice(0,4)):null;
  if(title.length>500||artist.length>500||reviewTitle.length>500||review.length>20000)throw new Error(`La fila ${i+2} contiene un texto demasiado largo.`);
  const entry={sourceId,title,artist,year:year>=1000&&year<=9999?year:null,rating,review,reviewTitle};
  if(seen.has(sourceId)){if(JSON.stringify(seen.get(sourceId))!==JSON.stringify(entry))throw new Error(`El release RYM ${sourceId} aparece con datos distintos. Revisa las filas repetidas.`);repeated++;continue;}
  seen.set(sourceId,entry);entries.push(entry);
 }
 if(!entries.length)throw new Error('No encontramos valoraciones para importar en este archivo.');
 return {entries,total:entries.length,written:entries.filter(r=>r.review).length,unrated,repeated};
}

export function rymCandidates(entry,albums){
 const artist=rymKey(entry.artist),title=rymKey(entry.title),tokens=new Set(title.split(' '));
 return albums.filter(a=>rymKey(a.artist_name)===artist).map(a=>{const sameArtist=true,exact=rymKey(a.album_name)===title,year=Number(a.release_year||String(a.release_date||'').slice(0,4))||null;const sameYear=!entry.year||!year||entry.year===year;
  const other=new Set(rymKey(a.album_name).split(' ')),overlap=[...tokens].filter(t=>other.has(t)).length/Math.max(tokens.size,other.size,1);
  return {...a,confidence:sameArtist&&exact&&sameYear?'exact':'review',matchScore:(sameArtist?60:0)+(exact?30:overlap*20)+(sameYear?5:0)+(a.spotify_link?1:0),eligible:sameArtist&&(exact||overlap>=.35)};
 }).filter(a=>a.eligible).sort((a,b)=>b.matchScore-a.matchScore||String(a.id).localeCompare(String(b.id))).slice(0,5);
}
export function previewRYMEntries(entries,albums,ownReviews=[],imported=[]){
 const nativeIds=new Set(ownReviews.map(r=>r.album_id)),importedIds=new Set(imported.map(r=>r.source_release_id)),importedAlbums=new Set(imported.map(r=>r.album_id).filter(Boolean));
 const byArtist=new Map();for(const a of albums){const key=rymKey(a.artist_name);if(!byArtist.has(key))byArtist.set(key,[]);byArtist.get(key).push(a);}
 const output=entries.map(entry=>{const candidates=rymCandidates(entry,byArtist.get(rymKey(entry.artist))||[]),exact=candidates.filter(a=>a.confidence==='exact'),selected=exact.length===1?exact[0]:null;
  const used=selected&&[selected.id,...(selected.edition_member_ids||[])].some(id=>nativeIds.has(id)),occupied=selected&&importedAlbums.has(selected.id);
  return {...entry,candidates:candidates.map(a=>({id:a.id,title:a.album_name,artist:a.artist_name,year:a.release_year,image:a.image_url,type:a.release_type,spotify:Boolean(a.spotify_link),confidence:a.confidence,existing:[a.id,...(a.edition_member_ids||[])].some(id=>nativeIds.has(id))||importedAlbums.has(a.id)})),albumId:occupied&&!used?null:selected?.id||null,status:importedIds.has(entry.sourceId)?'imported':used?'preserved':occupied?'review':selected?'matched':candidates.length?'review':'unmatched'};
 });
 const counts=new Map();for(const row of output)if(row.albumId&&!['preserved','imported'].includes(row.status))counts.set(row.albumId,(counts.get(row.albumId)||0)+1);
 // Different RYM edition IDs must not silently collapse into one club release.
 return output.map(row=>counts.get(row.albumId)>1?{...row,albumId:null,status:'review'}:row);
}
