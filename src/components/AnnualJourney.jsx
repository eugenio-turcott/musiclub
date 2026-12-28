'use client';
import {createContext,useContext,useEffect,useRef,useState} from 'react';
import {UiIcon} from './UiIcon';
import {annualStopIndex} from '../utils/annualJourney.mjs';
import styles from './AnnualJourney.module.css';
import {useAnnualSoundtrack} from '../hooks/useAnnualSoundtrack';

const Journey=createContext(null);
export const useAnnualJourney=()=>useContext(Journey);
export function AnnualJourney({children,enabled,published}){
  const root=useRef(null),audio=useRef(null),stops=useRef([]),[position,setPosition]=useState({index:0,total:0,label:'Inicio',activeId:null});
  const soundtrack=useAnnualSoundtrack(audio,root,published);
  useEffect(()=>{
    const main=root.current.querySelector('main');if(!main)return;
    let frame=0,measureFrame=0,last='',disposed=false,chrome=0;
    const update=()=>{frame=0;const list=stops.current,index=annualStopIndex(list,main.scrollTop,chrome),stop=list[index];if(!stop)return;const key=`${index}:${list.length}:${stop.label}`;if(key!==last){last=key;setPosition({index,total:list.length,label:stop.label,activeId:stop.el.id});}};
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(update);};
    const measure=()=>{measureFrame=0;if(disposed)return;const rect=main.getBoundingClientRect();chrome=root.current.querySelector('[data-annual-navigation]')?.getBoundingClientRect().height||64;
      // Nested scenes such as a ranking have their own stops. Their wrapper is
      // not another page, so arrows never land twice on the same content.
      stops.current=[...main.querySelectorAll('[data-annual-stop], [data-annual-scene]:not(:has([data-annual-stop]))')].filter(el=>el.id&&!el.closest('[aria-hidden="true"]')).map(el=>{resize.observe(el);return{el,top:el.getBoundingClientRect().top-rect.top+main.scrollTop,label:el.dataset.stopLabel||el.querySelector('h2,h3')?.textContent||'Musiclub 2026'};}).sort((a,b)=>a.top-b.top);schedule();};
    const remeasure=()=>{if(!measureFrame)measureFrame=requestAnimationFrame(measure);};
    const resize=new ResizeObserver(remeasure);resize.observe(main);
    const mutation=new MutationObserver(remeasure);mutation.observe(main,{childList:true,subtree:true});main.addEventListener('scroll',schedule,{passive:true});measure();document.fonts?.ready.then(remeasure);
    return()=>{disposed=true;cancelAnimationFrame(frame);cancelAnimationFrame(measureFrame);resize.disconnect();mutation.disconnect();main.removeEventListener('scroll',schedule);};
  },[enabled]);
  const go=offset=>{const main=root.current.querySelector('main'),chrome=root.current.querySelector('[data-annual-navigation]')?.getBoundingClientRect().height||64,index=annualStopIndex(stops.current,main?.scrollTop||0,chrome);const target=stops.current[Math.max(0,Math.min(stops.current.length-1,index+offset))]?.el;target?.scrollIntoView({behavior:'instant',block:'start'});};
  const value={...position,...soundtrack,go};
  return <Journey.Provider value={value}><div ref={root} className={styles.journey}>{children}<audio ref={audio} data-annual-audio data-track-id={soundtrack.track?.id} data-audio-state={soundtrack.status} preload="none" hidden/></div></Journey.Provider>;
}

// Keep the controls in the page's stacking context, below share/admin dialogs.
export function AnnualJourneyControls({enabled,expanded,onToggle}){
  const journey=useAnnualJourney();
  if(!enabled||!journey)return null;
  const {index,total,label,go}=journey;
  const toggleLabel=expanded?'Ocultar barra del recorrido':'Mostrar barra del recorrido';
  return <>
    <button type="button" className={styles.stepsToggle} data-annual-icons="light" aria-label={toggleLabel} title={toggleLabel}
      aria-controls="annual-journey-steps" aria-expanded={expanded} onClick={onToggle}><UiIcon name="eye"/></button>
    <nav id="annual-journey-steps" className={styles.steps} data-annual-icons="light" aria-label="Avanzar por Musiclub 2026" hidden={!expanded}>
      <button type="button" aria-label="Pantalla anterior del recorrido" disabled={index===0} onClick={()=>go(-1)}><UiIcon name="arrowUp"/></button>
      <span aria-live="polite">{label}<small>{index+1} / {total}</small></span>
      <button type="button" aria-label="Siguiente pantalla del recorrido" disabled={index>=total-1} onClick={()=>go(1)}><UiIcon name="arrowDown"/></button>
    </nav>
  </>;
}
