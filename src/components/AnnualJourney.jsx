'use client';
import {createContext,useContext,useEffect,useRef,useState} from 'react';
import {UiIcon} from './UiIcon';
import {annualYouTubeEntity,annualStopIndex} from '../utils/annualJourney.mjs';
import styles from './AnnualJourney.module.css';

const Journey=createContext(null);
export const useAnnualJourney=()=>useContext(Journey);
export function AnnualJourney({children,enabled}){
  const root=useRef(null),stops=useRef([]),[position,setPosition]=useState({index:0,total:0,label:'Inicio',cue:null,activeId:null}),[music,setMusic]=useState(false);
  useEffect(()=>{setMusic(false);},[enabled]);
  useEffect(()=>{
    const main=root.current.querySelector('main');if(!main)return;
    let frame=0,measureFrame=0,last='',disposed=false,chrome=0;
    const update=()=>{frame=0;const list=stops.current,index=annualStopIndex(list,main.scrollTop,chrome),stop=list[index];if(!stop)return;const key=`${index}:${list.length}:${stop.label}:${stop.cue?.url||''}`;if(key!==last){last=key;setPosition({index,total:list.length,label:stop.label,cue:stop.cue,activeId:stop.el.id});}};
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(update);};
    const measure=()=>{measureFrame=0;if(disposed)return;const rect=main.getBoundingClientRect();chrome=root.current.querySelector('[data-annual-navigation]')?.getBoundingClientRect().height||64;
      // Nested scenes such as a ranking have their own stops. Their wrapper is
      // not another page, so arrows never land twice on the same content.
      stops.current=[...main.querySelectorAll('[data-annual-stop], [data-annual-scene]:not(:has([data-annual-stop]))')].filter(el=>el.id&&!el.closest('[aria-hidden="true"]')).map(el=>{resize.observe(el);const entity=annualYouTubeEntity(el.dataset.annualVideo);return{el,top:el.getBoundingClientRect().top-rect.top+main.scrollTop,label:el.dataset.stopLabel||el.querySelector('h2,h3')?.textContent||'Musiclub 2026',cue:entity?{url:entity.url,title:el.dataset.musicTitle||el.querySelector('h3')?.textContent||'Musiclub 2026',artist:el.dataset.musicArtist||''}:null};}).sort((a,b)=>a.top-b.top);schedule();};
    const remeasure=()=>{if(!measureFrame)measureFrame=requestAnimationFrame(measure);};
    const resize=new ResizeObserver(remeasure);resize.observe(main);
    const mutation=new MutationObserver(remeasure);mutation.observe(main,{childList:true,subtree:true});main.addEventListener('scroll',schedule,{passive:true});measure();document.fonts?.ready.then(remeasure);
    return()=>{disposed=true;cancelAnimationFrame(frame);cancelAnimationFrame(measureFrame);resize.disconnect();mutation.disconnect();main.removeEventListener('scroll',schedule);};
  },[enabled]);
  const go=offset=>{const main=root.current.querySelector('main'),chrome=root.current.querySelector('[data-annual-navigation]')?.getBoundingClientRect().height||64,index=annualStopIndex(stops.current,main?.scrollTop||0,chrome);const target=stops.current[Math.max(0,Math.min(stops.current.length-1,index+offset))]?.el;target?.scrollIntoView({behavior:'instant',block:'start'});};
  const value={...position,music,setMusic,toggleMusic:()=>setMusic(v=>!v),stopMusic:()=>setMusic(false),canPlay:!!position.cue,go};
  return <Journey.Provider value={value}><div ref={root} className={styles.journey}>{children}</div></Journey.Provider>;
}

// Keep the controls in the page's stacking context, below share/admin dialogs.
export function AnnualJourneyControls({enabled,inline=false}){
  const journey=useAnnualJourney();
  if(!enabled||!journey||(!inline&&journey.cue))return null;
  const {index,total,label,go}=journey;
  return <><nav className={`${styles.steps} ${inline?styles.inlineSteps:""}`} data-annual-icons="light" aria-label="Avanzar por Musiclub 2026"><button type="button" aria-label="Pantalla anterior del recorrido" disabled={index===0} onClick={()=>go(-1)}><UiIcon name="arrowUp"/></button><span aria-live="polite">{label}<small>{index+1} / {total}</small></span><button type="button" aria-label="Siguiente pantalla del recorrido" disabled={index>=total-1} onClick={()=>go(1)}><UiIcon name="arrowDown"/></button></nav></>;
}
