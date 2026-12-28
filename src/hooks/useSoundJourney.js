'use client';
import {useEffect,useRef,useState,useSyncExternalStore} from 'react';
import {supabase} from '../services/supabaseClient';
import {createSoundJourneyStore} from '../services/soundJourneyStore.mjs';
import {readSharedJourney} from '../utils/orbitalJourney.mjs';
const browserStorage=name=>{try{return typeof window!=='undefined'?window[name]:null;}catch{return null;}};

export function useSoundJourney(scope,selected,ready,history=[]){
 const [store]=useState(()=>createSoundJourneyStore(supabase,{storage:browserStorage('localStorage'),legacyStorage:browserStorage('sessionStorage')}));
 const snapshot=useSyncExternalStore(store.subscribe,store.getSnapshot,store.getSnapshot);
 const [shared,setShared]=useState([]),[loaded,setLoaded]=useState(null),lastSelection=useRef(null);
 useEffect(()=>{
  if(!ready)return;
  let active=true;setLoaded(null);
  const params=new URLSearchParams(window.location.search);
  lastSelection.current=params.has('genero')?null:selected;
  void store.setAccount(scope).then(()=>{if(active)setLoaded(scope);});
  setShared(readSharedJourney(new URLSearchParams(window.location.search).get('viaje')));
  const refresh=()=>{if(document.visibilityState==='visible')void store.sync();};
  const onStorage=event=>{if(event.key===`musiclub:sound-journey:v2:${scope}`)refresh();};
  window.addEventListener('online',refresh);window.addEventListener('focus',refresh);window.addEventListener('storage',onStorage);
  document.addEventListener('visibilitychange',refresh);
  return()=>{active=false;window.removeEventListener('online',refresh);window.removeEventListener('focus',refresh);window.removeEventListener('storage',onStorage);document.removeEventListener('visibilitychange',refresh);};
 },[store,scope,ready]);
 useEffect(()=>{
  if(!ready||snapshot.scope!==scope||loaded!==scope)return;
  // The first selection may come from an explicit shared URL. A restored cloud
  // selection equals snapshot.selected and is therefore an idempotent no-op.
  if(lastSelection.current!==selected){lastSelection.current=selected;store.visit(selected);}
 },[store,ready,scope,loaded,selected,snapshot.scope]);
 useEffect(()=>{
  if(!ready||snapshot.scope!==scope)return;
  store.opened(history.map(row=>({id:row.album.id,at:row.pulledAt})));
 },[store,ready,scope,snapshot.scope,history]);
 const valid=ready&&snapshot.scope===scope;
 return {...snapshot,visits:valid?snapshot.visits:[],explored:valid?snapshot.explored:[],opened:valid?snapshot.opened:[],discoveries:valid?snapshot.discoveries:[],presses:valid?snapshot.presses:[],selected:valid?snapshot.selected:null,since:valid?snapshot.since:0,shared,loaded:valid&&loaded===scope,visit:id=>{if(valid)store.visit(id);},press:(genre,albumId)=>valid&&store.press(genre,albumId),reset:store.reset,retry:store.sync};
}
