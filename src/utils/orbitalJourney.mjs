import catalog from './genreCatalog.cjs';
import {relatedLibraryGenres} from './genreLibrary.mjs';

export const MAX_GENRE_STEPS=32;
const registered=new Set(catalog.GENRES.map(genre=>genre.id));

export function restoreGenreJourney(raw){
 if(!Array.isArray(raw))return [];
 return raw.slice(-MAX_GENRE_STEPS).filter(id=>typeof id==='string'&&registered.has(id)).filter((id,index,all)=>!index||id!==all[index-1]);
}
export function appendGenreVisit(previous,id){
 const safe=restoreGenreJourney(previous);
 if(!registered.has(id)||safe.at(-1)===id)return safe;
 return [...safe,id].slice(-MAX_GENRE_STEPS);
}
export function readSharedJourney(value){
 if(typeof value!=='string'||value.length>6000)return [];
 try{return restoreGenreJourney(JSON.parse(value));}catch{return [];}
}
export function genreJourneyModel(ids,library,explored=ids){
 const steps=restoreGenreJourney(ids).map(id=>library.byId.get(id)).filter(Boolean);
 const unique=[...new Map(explored.map(id=>library.byId.get(id)).filter(Boolean).map(genre=>[genre.id,genre])).values()];
 return {steps,unique,families:new Set(unique.map(genre=>genre.shelf).filter(shelf=>shelf!=='other')).size};
}

export function orbitalGenreConnection(library,from,to){
 const source=library.byId.get(from),target=library.byId.get(to);
 if(!source||!target||from===to)return null;
 const shared=library.connections.get(from)?.get(to)||0;
 const kind=shared?'shared':source.shelf===target.shelf&&source.shelf!=='other'?'family':'discovery';
 return {from:source.name,to:target.name,shared,kind,reason:shared?`${shared} ${shared===1?'release comparte':'releases comparten'} ambas etiquetas`:kind==='family'?'Afinidad de la familia del catálogo':'Otro camino del catálogo; sin relación documentada'};
}

// These are declared catalogue relationships, not inferred audio features or
// historical influences. Every neighbour carries the explanation it can support.
export function orbitalNeighbours(library,id,{mode='bridge',liked=[],limit=8}={}){
 const center=library.byId.get(id),taste=new Set(liked);
 if(!center)return ['house','post-punk','neo soul','boom bap','ambient','cumbia'].map(id=>library.byId.get(catalog.genreKey(id))).filter(Boolean).slice(0,limit).map(row=>({...row,kind:'start',shared:0,reason:row.count?`${row.count} ${row.count===1?'release':'releases'} en esta selección`:'Un estilo por descubrir en el club'}));
 const related=relatedLibraryGenres(library,id,{limit:32});
 const shared=library.connections.get(id)||new Map();
 const describe=row=>({...row,...orbitalGenreConnection(library,id,row.id)});
 let rows;
 if(mode==='surprise'){
  rows=library.rows.filter(row=>row.id!==id&&row.shelf!==center.shelf).sort((a,b)=>Number(b.count>0)-Number(a.count>0)||Number(Boolean(shared.get(a.id)))-Number(Boolean(shared.get(b.id)))||b.count-a.count||a.name.localeCompare(b.name,'es'));
 }else{
  rows=related;
  if(mode==='close')rows=[...new Map([...library.rows.filter(row=>row.id!==id&&taste.has(row.id)).map(row=>({...row,shared:0})),...rows].map(row=>[row.id,row])).values()].sort((a,b)=>Number(taste.has(b.id))-Number(taste.has(a.id))||b.shared-a.shared||b.count-a.count);
 }
 const seen=new Set([id,...rows.map(row=>row.id)]);
 if(rows.length<limit)rows=[...rows,...library.rows.filter(row=>!seen.has(row.id)).sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name,'es'))];
 return rows.slice(0,limit).map(describe);
}

export function journeyReleaseCounts(history=[],reviews=[],preferences=[]){
 const reviewed=new Set(reviews.map(row=>row.album_id));
 const saved=new Set(preferences.filter(row=>row.listen_later).flatMap(row=>[row.release?.id,...(row.release?.edition_member_ids||[])].filter(Boolean)));
 const opened=new Map();for(const item of history)if(item?.album?.id&&!opened.has(item.album.id))opened.set(item.album.id,item.album);
 const albums=[...opened.values()];
 const has=(set,album)=>[album.id,...(album.edition_member_ids||[])].some(id=>set.has(id));
 return {opened:albums.length,saved:albums.filter(album=>has(saved,album)).length,reviewed:albums.filter(album=>has(reviewed,album)).length};
}
