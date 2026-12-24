import catalog from './genreCatalog.cjs';
import {genreFamily} from './genreFamilies.cjs';

// This is the whole registered vocabulary, not only genres represented by albums.
export const GENRE_SHELVES = [
 ['pop','Pop','#f49ab8'],['rock','Rock','#b4db9f'],['indie','Indie','#c3b0ec'],
 ['electronic','Electrónica','#81d9df'],['dance','Dance','#9dc8ee'],['hiphop','Hip-Hop','#bca4e3'],
 ['rnb','R&B','#e6a6d2'],['soul','Soul','#efc48a'],['jazz','Jazz','#c7d49e'],
 ['blues','Blues','#a7c7e4'],['funk','Funk','#e3b47e'],['metal','Metal','#dca4ae'],
 ['punk','Punk','#eead8e'],['latin','Latino','#f1d780'],['regional','Regional','#ddc69c'],
 ['reggaeton','Urbano','#f2b490'],['folk','Folk','#c6d4a7'],['country','Country','#dfc39f'],
 ['reggae','Reggae','#bfdb99'],['ambient','Ambient','#a0ded2'],['classical','Clásica','#c7c9e6'],
 ['experimental','Experimental','#d0adea'],['kpop','K-Pop','#f0aed3'],['jpop','J-Pop','#c4bdf0'],
 ['arabic','Música árabe','#e1c59f'],['world','Músicas del mundo','#a9d5c5'],
 ['other','Otros caminos','#d1bbd6'],
].map(([id,name,color])=>({id,name,color}));
const shelves=new Map(GENRE_SHELVES.map(row=>[row.id,row]));
export const foldGenreSearch=value=>String(value||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('es').replace(/[-_]/g,' ').trim();
export const genreShelf=id=>shelves.get(genreFamily(id))||shelves.get('other');

export function createGenreLibrary(albums=[]){
 const counts=new Map(),connections=new Map();
 for(const album of albums){
  const ids=[...new Set(catalog.albumGenreKeys(album))];
  for(const id of ids){
   counts.set(id,(counts.get(id)||0)+1);
   if(!connections.has(id))connections.set(id,new Map());
   for(const other of ids)if(other!==id)connections.get(id).set(other,(connections.get(id).get(other)||0)+1);
  }
 }
 const rows=catalog.GENRES.map(genre=>{
  const shelf=genreShelf(genre.id);
  return {...genre,shelf:shelf.id,color:shelf.color,count:counts.get(genre.id)||0,search:foldGenreSearch(`${genre.name} ${genre.id} ${shelf.name}`)};
 });
 return {rows,byId:new Map(rows.map(row=>[row.id,row])),counts,connections,represented:counts.size};
}

export function searchGenreLibrary(library,{query='',shelf='all',availableOnly=false,sort='discovery'}={}){
 const words=foldGenreSearch(query).split(/\s+/).filter(Boolean),alias=catalog.genreKey(query);
 return library.rows.filter(row=>(shelf==='all'||row.shelf===shelf)&&(!availableOnly||row.count>0)&&(!words.length||row.id===alias||words.every(word=>row.search.includes(word))))
  .sort((a,b)=>Number(b.id===alias)-Number(a.id===alias)||(sort==='alphabetical'?a.name.localeCompare(b.name,'es'):Number(catalog.BROAD_GENRES.has(a.id))-Number(catalog.BROAD_GENRES.has(b.id))||b.count-a.count||a.name.localeCompare(b.name,'es')));
}

// A bridge explores either destination, with one assigned genre per release.
// It never pretends the two styles occur together on the same release.
export function filterGenreCrossing(albums,primary='all',secondary=null){
 const first=catalog.filterByGenre(albums,primary);
 return secondary&&primary!=='all'?[...new Map([...first,...catalog.filterByGenre(albums,secondary)].map(album=>[album.id,album])).values()]:first;
}

export function relatedLibraryGenres(library,selected,{limit=6}={}){
 const current=library.byId.get(catalog.genreKey(selected));if(!current)return [];
 const shared=library.connections.get(current.id)||new Map();
 const connected=[...shared].map(([id,count])=>({...library.byId.get(id),shared:count,kind:'shared'})).filter(row=>row.id)
  .sort((a,b)=>b.shared-a.shared||a.name.localeCompare(b.name,'es'));
 const seen=new Set([current.id,...connected.map(row=>row.id)]);
 const family=current.shelf==='other'?[]:library.rows.filter(row=>!seen.has(row.id)&&row.shelf===current.shelf)
  .sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name,'es')).map(row=>({...row,shared:0,kind:'family'}));
 return [...connected,...family].slice(0,limit);
}
