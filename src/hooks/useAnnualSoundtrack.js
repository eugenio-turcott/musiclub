'use client';
import {useCallback,useEffect,useRef,useState} from 'react';
import {ANNUAL_SOUNDTRACK} from '../data/annual2026Soundtrack.mjs';
import {annualSoundtrackOrder} from '../utils/annualSoundtrack.mjs';

export function useAnnualSoundtrack(audioRef,rootRef){
  const actions=useRef(null),[state,setState]=useState({status:'idle',track:null});
  useEffect(()=>{
    const audio=audioRef.current,root=rootRef.current;
    let order=annualSoundtrackOrder(ANNUAL_SOUNDTRACK.length),position=0,index=order[0],disposed=false,manualPause=false,status='idle',request=0,pending=false;
    const failed=new Set();
    const update=next=>{status=next;if(!disposed)setState({status,track:ANNUAL_SOUNDTRACK[index]});};
    const play=()=>{
      if(disposed||manualPause||pending)return;
      if(document.hidden){update('suspended');return;}
      const current=++request;pending=true;update('starting');
      try{Promise.resolve(audio.play()).then(()=>{if(current===request)pending=false;}).catch(error=>{
        if(disposed||current!==request)return;pending=false;
        if(error.name==='AbortError')return;
        update(error.name==='NotAllowedError'?'blocked':'error');
      });}catch{pending=false;update('error');}
    };
    const choose=()=>{request++;pending=false;audio.src=ANNUAL_SOUNDTRACK[index].src;update('idle');};
    const next=()=>{
      if(failed.size===ANNUAL_SOUNDTRACK.length){update('error');return;}
      do{position++;if(position>=order.length){order=annualSoundtrackOrder(ANNUAL_SOUNDTRACK.length,index);position=0;}index=order[position];}while(failed.has(index));
      choose();play();
    };
    const playing=()=>{pending=false;update('playing');};
    const error=()=>{if(!audio.error||failed.has(index))return;failed.add(index);next();};
    const gesture=event=>{
      if(!event.isTrusted||event.target.closest?.('[data-annual-audio-control]')||event.metaKey||event.ctrlKey||event.altKey)return;
      if(status==='blocked'&&!manualPause)play();
    };
    const visibility=()=>{if(document.hidden){request++;pending=false;audio.pause();if(status==='playing'||status==='starting')update('suspended');}else if(status==='suspended'&&!manualPause)play();};
    actions.current={toggle:()=>{
      if(!audio.paused||status==='starting'){manualPause=true;request++;pending=false;audio.pause();update('paused');}
      else{manualPause=false;if(failed.size===ANNUAL_SOUNDTRACK.length){failed.clear();choose();}play();}
    }};
    audio.volume=.45;
    audio.addEventListener('playing',playing);audio.addEventListener('ended',next);audio.addEventListener('error',error);
    for(const event of ['pointerdown','touchend','keydown'])root.addEventListener(event,gesture,{capture:true,passive:true});
    document.addEventListener('visibilitychange',visibility);
    choose();play();
    return()=>{
      disposed=true;request++;actions.current=null;
      for(const event of ['pointerdown','touchend','keydown'])root.removeEventListener(event,gesture,true);
      document.removeEventListener('visibilitychange',visibility);
      audio.removeEventListener('playing',playing);audio.removeEventListener('ended',next);audio.removeEventListener('error',error);
      audio.pause();audio.removeAttribute('src');audio.load();
    };
  },[audioRef,rootRef]);
  const toggleMusic=useCallback(()=>actions.current?.toggle(),[]);
  return {...state,music:state.status==='playing'||state.status==='starting',canPlay:true,toggleMusic};
}
