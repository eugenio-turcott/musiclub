import {createHash} from 'node:crypto';
import {parseRYMCSV,previewRYMEntries,RYM_MAX_BYTES,RYM_MAX_ROWS} from '../utils/rymImport.mjs';

export const rymUUID=value=>typeof value==='string'&&/^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i.test(value);
export const rymAccountMatches=(request,user)=>!request.headers.get('X-Musiclub-Account')||request.headers.get('X-Musiclub-Account')===user.id;
export async function boundedImportBody(request,max=RYM_MAX_BYTES){
 if(Number(request.headers.get('content-length'))>max)throw new Error('El archivo supera el límite permitido.');
 if(!request.body)throw new Error('Selecciona un archivo CSV.');
 const reader=request.body.getReader(),parts=[];let size=0;
 try{for(;;){const {value,done}=await reader.read();if(done)break;size+=value.byteLength;if(size>max){await reader.cancel();throw new Error('El archivo supera el límite permitido.');}parts.push(value);}}finally{reader.releaseLock();}
 const bytes=new Uint8Array(size);let offset=0;for(const part of parts){bytes.set(part,offset);offset+=part.length;}
 try{return new TextDecoder('utf-8',{fatal:true}).decode(bytes);}catch{throw new Error('Guarda el CSV con codificación UTF-8 y vuelve a intentarlo.');}
}
async function allOwnRows(db,table,fields,column,value){const rows=[];for(let start=0;;start+=1000){const r=await db.from(table).select(fields).eq(column,value).order('id').range(start,start+999);if(r.error)throw new Error('No pudimos comprobar tu historial. Inténtalo de nuevo.');rows.push(...(r.data||[]));if((r.data||[]).length<1000)return rows;}}
export async function readRYMPreview(db,user,batch,albums){
 if(batch.user_id!==user.id)throw new Error('Esta importación no pertenece a tu cuenta.');
 if(batch.status==='completed')return {id:batch.id,completed:true,result:batch.result};
 const [native,imported]=await Promise.all([allOwnRows(db,'reviews','id,album_id','reviewer_email',user.email),allOwnRows(db,'rym_reviews','id,source_release_id,album_id','user_id',user.id)]);
 const entries=previewRYMEntries(batch.entries,albums,native,imported);
 return {id:batch.id,completed:false,total:entries.length,written:entries.filter(e=>e.review).length,ignored:batch.ignored_count||0,entries};
}
export async function prepareRYMImport(db,user,text,albums,{actorId=null}={}){
 const parsed=parseRYMCSV(text),hash=createHash('sha256').update(text.replace(/^\uFEFF/,'')).digest('hex');
 let existing=await db.from('rym_imports').select('*').eq('user_id',user.id).eq('file_hash',hash).maybeSingle();
 if(existing.error)throw new Error('El importador no está disponible en este momento. Inténtalo más tarde.');
 if(!existing.data){
  const result=await db.from('rym_imports').insert({user_id:user.id,file_hash:hash,entries:parsed.entries,ignored_count:parsed.unrated+parsed.repeated,...(actorId?{prepared_by:actorId}:{})}).select().single();
  if(result.error&&result.error.code!=='23505')throw new Error('No pudimos preparar tu importación. Inténtalo de nuevo.');
  existing=result.error?await db.from('rym_imports').select('*').eq('user_id',user.id).eq('file_hash',hash).single():result;
 }
 if(!existing.data)throw new Error('No pudimos preparar tu importación.');
 return readRYMPreview(db,user,existing.data,albums);
}
export function validateRYMChoices(body){
 if(!rymUUID(body?.batchId)||!Array.isArray(body.choices)||body.choices.length>RYM_MAX_ROWS)throw new Error('La selección de la importación no es válida.');
 const seen=new Set();return body.choices.map(row=>{if(!row||!/^\d{1,20}$/.test(row.sourceId)||seen.has(row.sourceId)||(row.albumId!==null&&!rymUUID(row.albumId))||typeof row.skip!=='boolean')throw new Error('Revisa las coincidencias seleccionadas.');seen.add(row.sourceId);return {sourceId:row.sourceId,albumId:row.albumId,skip:row.skip};});
}
