import catalog from './genreCatalog.cjs';
const known=new Set(catalog.GENRES.map(row=>row.id));
const releaseId=/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
export const JOURNEY_BATCH=64;
export const PRESS_GROOVES=3;
export const emptySoundJourney=()=>({events:[],explored:[],opened:[],discoveries:[],visits:[],presses:[],since:0,selected:null});
export function safeJourneyEvent(event){
 if(!event||!['visit','open','reset','press'].includes(event.kind)||typeof event.id!=='string'||!/^[a-zA-Z0-9:._-]{1,180}$/.test(event.id))return null;
 const at=Number(event.at);if(!Number.isFinite(at)||at<0||at>Date.now()+300000)return null;
 if(['visit','press'].includes(event.kind)&&!known.has(event.genre))return null;
 if(['open','press'].includes(event.kind)&&!releaseId.test(event.albumId||''))return null;
 const {id,kind,genre,albumId}=event;
 return {id,kind,at,...(['visit','press'].includes(kind)?{genre}:{}),...(['open','press'].includes(kind)?{albumId}:{})};
}
export function mergeJourneyEvents(...sources){
 return [...new Map(sources.flat().map(safeJourneyEvent).filter(Boolean).map(event=>[event.id,event])).values()].sort((a,b)=>a.at-b.at||a.id.localeCompare(b.id));
}
// Snapshot contains only metadata. An opened capsule is never a listening event.
export function projectSoundJourney(snapshot={},pending=[]){
 const events=mergeJourneyEvents(snapshot.events||[],pending),reset=events.filter(e=>e.kind==='reset').at(-1);
 const since=Math.max(Number(snapshot.since)||0,reset?.at||0);
 const active=events.filter(e=>e.at>since||(!since&&e.at===0));
 const visits=active.filter(e=>e.kind==='visit').map(e=>e.genre).filter((id,i,all)=>!i||id!==all[i-1]).slice(-32);
 const pressedGenres=new Set();
 const presses=mergeJourneyEvents(snapshot.presses||[],events.filter(e=>e.kind==='press')).filter(event=>{
  if(event.kind!=='press'||pressedGenres.has(event.genre)||pressedGenres.size>=PRESS_GROOVES)return false;
  pressedGenres.add(event.genre);
  return true;
 });
 const explored=[...new Set([...(snapshot.explored||[]),...events.filter(e=>e.kind==='visit').map(e=>e.genre),...pressedGenres])].filter(id=>known.has(id));
 const discoveries=[...new Map([...(snapshot.discoveries||snapshot.opened||[]),...events.filter(e=>e.kind==='open').map(e=>({id:e.albumId,at:e.at}))].filter(row=>row&&typeof row.id==='string'&&Number.isFinite(Number(row.at))).sort((a,b)=>a.at-b.at).map(row=>[row.id,row])).values()].slice(-24);
 const opened=discoveries.filter(row=>row.at>since);
 const last=active.filter(e=>e.kind==='visit').at(-1);
 return {events:events.filter(event=>event.kind!=='press').slice(-64),visits,explored,opened,discoveries,presses,since,selected:last?.genre||(since?'all':snapshot.selected||null)};
}
