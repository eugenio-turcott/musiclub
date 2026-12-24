import genres from './genreCatalog.cjs';
import {genreFamily} from './genreFamilies.cjs';
import editions from './releaseEditions.cjs';
import visibility from './catalogVisibility.cjs';
import {getWeightedReviewScore} from './ratingUtils.js';

export const ROUTE_MODES=[{id:'close',name:'Cerca de mis gustos',copy:'Una conexión con los discos que te gustan.',icon:'heart'},{id:'bridge',name:'Explorar conexiones',copy:'Un paso hacia un sonido vecino.',icon:'route'},{id:'surprise',name:'Sorpréndeme',copy:'Abre una puerta fuera de tu recorrido.',icon:'sparkles'}];
export const ROUTE_FAMILIES={pop:{name:'Pop',color:'#ff7fb4'},indie:{name:'Indie',color:'#cab4ff'},rock:{name:'Rock',color:'#5ce4bc'},electronic:{name:'Electrónica',color:'#60dcec'},hiphop:{name:'Hip-Hop',color:'#d7b4ff'},rnb:{name:'R&B',color:'#e995d9'},soul:{name:'Soul',color:'#f7b267'},jazz:{name:'Jazz',color:'#b6d98a'},metal:{name:'Metal',color:'#e28b96'},punk:{name:'Punk',color:'#ffaf7c'},latin:{name:'Latino',color:'#f3db7d'},reggaeton:{name:'Urbano',color:'#f3a96c'},regional:{name:'Regional',color:'#e3ba77'},folk:{name:'Folk',color:'#bacb98'},country:{name:'Country',color:'#d7b996'},classical:{name:'Clásica',color:'#c3c8ef'},ambient:{name:'Ambient',color:'#9be3dc'},dance:{name:'Dance',color:'#a0d6ff'},reggae:{name:'Reggae',color:'#b7e06e'},blues:{name:'Blues',color:'#8fbde8'},experimental:{name:'Experimental',color:'#db9ef7'}};
const neighbours={pop:['indie','electronic','rnb','dance'],indie:['pop','rock','ambient','folk'],rock:['indie','punk','metal','blues','folk'],electronic:['dance','ambient','pop','experimental','hiphop'],hiphop:['rnb','soul','electronic','reggaeton','jazz'],rnb:['soul','pop','hiphop','jazz'],soul:['rnb','funk','jazz','hiphop'],jazz:['soul','blues','experimental','hiphop'],latin:['regional','reggaeton','pop','folk'],folk:['country','indie','rock','latin'],ambient:['electronic','indie','classical','experimental'],classical:['ambient','experimental','jazz'],metal:['rock','punk','experimental'],punk:['rock','metal','indie'],dance:['electronic','pop','funk'],reggaeton:['latin','hiphop','pop'],regional:['latin','folk','country'],country:['folk','rock','blues'],reggae:['hiphop','electronic','latin'],blues:['jazz','rock','soul'],experimental:['electronic','ambient','jazz','rock']};
export const releaseRouteKey=a=>a?.canonical_album_id||a?.id||editions.editionKey(a||{});
Object.assign(ROUTE_FAMILIES,{funk:{name:'Funk',color:'#e7aa65'},arabic:{name:'Árabe',color:'#e2b875'},world:{name:'Músicas del mundo',color:'#97d1b6'},kpop:{name:'K-Pop',color:'#f5a5d2'},jpop:{name:'J-Pop',color:'#b6b9f4'},other:{name:'Más sonidos',color:'#cbb9e0'}});
const fold=v=>String(v||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
const year=a=>Number(a.release_year||String(a.release_date||'').slice(0,4))||null;
export function routeRelease(a){return {...a,genres:genres.primaryReleaseGenres(a.genres),album:a.album||a.album_name,artista:a.artista||a.artist_name,imagen:a.imagen||a.image_url};}
export function createSoundIndex(albums=[],{grouped=false}={}){
 const rows=visibility.listedReleases(grouped?albums:editions.groupReleaseEditions(albums.map(a=>a.discovery_distinct_key?{...a,discography_identity:a.discovery_distinct_key}:a))).filter(a=>a.id).map(routeRelease);
 const entries=rows.map(album=>{const keys=genres.albumGenreKeys(album);return {album,key:releaseRouteKey(album),genres:keys,families:[...new Set(keys.map(genreFamily))],artist:fold(album.artist_name||album.artista),label:fold(album.label),country:fold(album.country),year:year(album)};});
 const byId=new Map(entries.flatMap(e=>(e.album.edition_member_ids||[e.album.id]).map(id=>[id,e])));
 return {entries,byId};
}
export function routeConnection(a,b){
 if(!a||!b)return {score:0,kind:'discovery',reason:'Un disco para abrir tu recorrido.'};
 const shared=a.genres.filter(g=>b.genres.includes(g));
 if(shared.length)return {score:8+Math.min(4,shared.length),kind:'genre',reason:`Comparten ${genres.GENRES.find(g=>g.id===shared[0])?.name||shared[0]}.`};
 if(a.label&&a.label===b.label)return {score:7,kind:'label',reason:`Otro disco del sello ${b.album.label}.`};
 if(a.artist&&a.artist===b.artist)return {score:6,kind:'artist',reason:'Otro capítulo del mismo artista.'};
 const family=a.families.find(g=>b.families.includes(g));
 if(family)return {score:5,kind:'family',reason:`Otra vertiente de ${ROUTE_FAMILIES[family]?.name||'esta familia musical'}.`};
 if(a.families.some(g=>(neighbours[g]||[]).some(n=>b.families.includes(n))))return {score:3,kind:'bridge',reason:'Un cruce entre familias musicales relacionadas.'};
 if(a.country&&a.country===b.country&&a.year&&b.year&&Math.abs(a.year-b.year)<=5)return {score:2,kind:'scene',reason:'Coinciden en país y una época cercana.'};
 return {score:0,kind:'discovery',reason:'Un giro hacia otra parte del catálogo.'};
}
export function buildSoundCandidates(index,{anchorId=null,reviews=[],visited=[],mode='bridge',allowedIds=null}={}){
 const anchor=index.byId.get(anchorId),seen=new Set(visited),rated=new Map(reviews.map(r=>[r.album_id,getWeightedReviewScore(r)]));
 const liked=index.entries.filter(e=>(e.album.edition_member_ids||[e.album.id]).some(id=>(rated.get(id)??0)>=7));
 const taste={genres:new Map(),families:new Map(),artist:new Map(),label:new Map(),country:new Map()};
 if(!anchor)for(const entry of liked){
  for(const genre of entry.genres)if(!taste.genres.has(genre))taste.genres.set(genre,entry);
  for(const family of entry.families)if(!taste.families.has(family))taste.families.set(family,entry);
  for(const field of ['artist','label'])if(entry[field]&&!taste[field].has(entry[field]))taste[field].set(entry[field],entry);
  if(entry.country){if(!taste.country.has(entry.country))taste.country.set(entry.country,[]);taste.country.get(entry.country).push(entry);}
 }
 const permitted=allowedIds?new Set(allowedIds):null;
 const allowed=index.entries.filter(e=>!permitted||permitted.has(e.album.id));
 const alternatives=allowed.filter(e=>e.key!==anchor?.key),pool=alternatives.length?alternatives:allowed;
 const fresh=pool.filter(e=>!seen.has(e.key)),available=fresh.length?fresh:pool;
 const ranked=available.map(entry=>{
  let connection=routeConnection(anchor,entry),affinity=0;
  if(!anchor&&liked.length){
   const reference=entry.genres.map(g=>taste.genres.get(g)).find(Boolean)||taste.label.get(entry.label)||taste.artist.get(entry.artist)||entry.families.map(f=>taste.families.get(f)).find(Boolean)||entry.families.flatMap(f=>neighbours[f]||[]).map(f=>taste.families.get(f)).find(Boolean)||(taste.country.get(entry.country)||[]).find(like=>like.year&&entry.year&&Math.abs(like.year-entry.year)<=5);
   const best=routeConnection(reference,entry);affinity=best.score;connection=affinity>0?{...best,reason:`Por afinidad con tus reseñas. ${best.reason}`}:{...connection,reason:'Un sonido fuera de tus reseñas habituales.'};
  }
  else affinity=connection.score;
  const score=mode==='close'?affinity:mode==='surprise'?12-affinity:affinity>=2&&affinity<=7?12:affinity>7?5:2;
  return {...entry,connection,score};
 });
 return ranked.sort((a,b)=>b.score-a.score||a.key.localeCompare(b.key));
}
export function drawSoundCandidate(candidates,random=Math.random){
 if(!candidates.length)return null;
 const tier=candidates.filter(e=>e.score>=candidates[0].score-2);
 return tier[Math.min(tier.length-1,Math.max(0,Math.floor(random()*tier.length)))];
}
function hash(v){let n=2166136261;for(const c of String(v))n=Math.imul(n^c.charCodeAt(0),16777619);return n>>>0;}
export function buildSoundMap(candidates,{limit=64}={}){
 const groups=new Map();
 for(const item of candidates){const family=item.families.find(f=>ROUTE_FAMILIES[f])||'other';if(!groups.has(family))groups.set(family,[]);groups.get(family).push(item);}
 const families=[...groups].sort((a,b)=>b[1].length-a[1].length).slice(0,10),nodes=[],islands=[];
 for(const [i,[family,entries]] of families.entries()){
  const angle=i/families.length*Math.PI*2-Math.PI/2,x=500+Math.cos(angle)*305,y=345+Math.sin(angle)*214;
  islands.push({id:family,...ROUTE_FAMILIES[family],x,y,count:entries.length});
  for(const [j,item] of entries.slice(0,Math.max(3,Math.floor(limit/families.length))).entries()){
   const seed=hash(item.key),theta=(j/Math.max(3,Math.min(entries.length,Math.floor(limit/families.length))))*Math.PI*2+(seed%50)/100;
   nodes.push({...item,family,x:x+Math.cos(theta)*(38+(seed%48)),y:y+Math.sin(theta)*(35+(seed%40)),color:ROUTE_FAMILIES[family].color});
  }
 }
 return {nodes:nodes.slice(0,limit),islands};
}
export function restoreSoundRoute(raw,index){
 if(!Array.isArray(raw))return [];
 return [...new Map(raw.slice(-24).filter(r=>r&&typeof r.id==='string'&&index.byId.has(r.id)).map(r=>{const e=index.byId.get(r.id);return [e.key,{id:e.album.id,at:Number.isFinite(r.at)?r.at:0}];})).values()];
}
