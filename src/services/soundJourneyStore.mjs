import {emptySoundJourney,mergeJourneyEvents,projectSoundJourney,safeJourneyEvent,JOURNEY_BATCH,PRESS_GROOVES} from '../utils/soundJourneyState.mjs';

// Immutable events make retries and simultaneous devices additive, never
// last-writer-wins replacements. The per-account outbox survives a closed tab.
export function createSoundJourneyStore(client,{storage,legacyStorage,now=Date.now,uuid=()=>crypto.randomUUID()}={}){
 let scope=null,generation=0,pending=[],server=emptySoundJourney(),running=null,lastTime=0;
 const timestamp=()=>lastTime=Math.max(now(),lastTime+1,Number(snapshot.since||0)+1);
 let snapshot={...server,scope:null,ready:false,status:'loading'};
 const listeners=new Set(),emit=()=>{snapshot={...projectSoundJourney(server,pending),scope,ready:true,status:scope==='guest'?'local':pending.length?'pending':'saved'};listeners.forEach(fn=>fn());};
 const key=()=>`musiclub:sound-journey:v2:${scope}`;
 const persist=()=>{try{storage?.setItem(key(),JSON.stringify({server,pending}));}catch{}};
 const status=value=>{snapshot={...snapshot,status:value};listeners.forEach(fn=>fn());};
 async function sync(){
  if(!scope||scope==='guest')return snapshot;
  if(running)return running;
  const account=scope,version=generation;
  const operation=(async()=>{
   try{
    do{
     const batch=pending.slice(0,JOURNEY_BATCH);
     status('syncing');
     const result=await client.rpc('musiclub_sync_sound_journey',{p_account:account,p_events:batch});
     if(version!==generation)return snapshot;
     if(result.error||!result.data||result.data.account!==account||!Array.isArray(result.data.explored))throw new Error('unavailable');
     const sent=new Set(batch.map(e=>e.id));pending=pending.filter(e=>!sent.has(e.id));server=projectSoundJourney(result.data);
     snapshot.error='';persist();emit();
    }while(pending.length&&version===generation&&scope===account);
   }catch{
    if(version===generation){persist();status('offline');}
   }
   return snapshot;
  })();
  running=operation;
  try{return await operation;}finally{if(running===operation)running=null;}
 }
 function add(events){
  pending=mergeJourneyEvents(pending,events);
  if(scope==='guest'){server=projectSoundJourney(server,pending);pending=[];}
  persist();emit();
 }
 function setAccount(account){
  generation++;running=null;scope=account||'guest';pending=[];server=emptySoundJourney();
  try{const cached=JSON.parse(storage?.getItem(key())||'null');if(cached){server=projectSoundJourney(cached.server);pending=mergeJourneyEvents(cached.pending||[]);}}catch{}
  // Migrate only this exact account's prior session, never a guest's into a member.
  const migrated=[];
  try{
   const old=JSON.parse(legacyStorage?.getItem(`musiclub:genre-journey:${scope}`)||'null');
   const ids=Array.isArray(old)?old:old?.ids;
   if(Array.isArray(ids))ids.slice(-32).forEach((genre,i)=>migrated.push({id:`legacy:${Number(old?.since)||0}:${i}:${catalogId(genre)}`,kind:'visit',genre,at:(Number(old?.since)||0)+i+1}));
   const history=JSON.parse(legacyStorage?.getItem(`musiclub:sound-route:${scope}`)||'[]');
   if(Array.isArray(history))history.forEach(row=>migrated.push({id:`open:${row.id}:${row.at}`,kind:'open',albumId:row.id,at:row.at}));
  }catch{}
  // Event IDs make leaving the old storage intact safe on repeated upgrades.
  add(migrated);return sync();
 }
 function visit(genre){if(!scope||!genre||genre==='all'||snapshot.selected===genre)return;add([{id:uuid(),kind:'visit',genre,at:timestamp()}]);void sync();}
 function opened(rows){
  if(!scope)return;
  const existing=new Set([...server.events,...pending].map(e=>e.id));
  const events=mergeJourneyEvents(rows.map(row=>({id:`open:${row.id}:${row.at}`,kind:'open',albumId:row.id,at:row.at}))).filter(e=>!existing.has(e.id)&&!snapshot.discoveries.some(row=>row.id===e.albumId&&row.at===e.at));
  if(events.length){add(events);void sync();}
 }
 function reset(){if(!scope)return;add([{id:uuid(),kind:'reset',at:timestamp()}]);void sync();}
 function press(genre,albumId){
  if(!scope||snapshot.presses.length>=PRESS_GROOVES||snapshot.presses.some(row=>row.genre===genre))return false;
  const event=safeJourneyEvent({id:uuid(),kind:'press',genre,albumId,at:timestamp()});
  if(!event)return false;
  add([event]);
  void sync();
  return true;
 }
 return {getSnapshot:()=>snapshot,subscribe(fn){listeners.add(fn);return()=>listeners.delete(fn);},setAccount,sync,visit,opened,reset,press};
}
const catalogId=value=>String(value||'').replace(/[^a-zA-Z0-9:._-]/g,'_').slice(0,120);
