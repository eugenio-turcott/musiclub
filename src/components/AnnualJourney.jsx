'use client';
import {createContext,useContext,useEffect,useRef,useState} from 'react';
import {UiIcon} from './UiIcon';
import {annualSpotifyEntity,annualStopIndex} from '../utils/annualJourney.mjs';
import styles from './AnnualJourney.module.css';

const Journey=createContext(null);
export const useAnnualJourney=()=>useContext(Journey);
let spotifyAPI;
function loadSpotify(){
  if(!spotifyAPI)spotifyAPI=new Promise((resolve,reject)=>{
    const previous=window.onSpotifyIframeApiReady;
    window.onSpotifyIframeApiReady=api=>{previous?.(api);resolve(api);};
    const script=document.createElement('script');script.src='https://open.spotify.com/embed/iframe-api/v1';script.async=true;script.onerror=()=>{script.remove();spotifyAPI=null;reject(new Error('Spotify no está disponible'));};document.body.append(script);
  });
  return spotifyAPI;
}
function Soundtrack({cue,onClose}){
  const host=useRef(null),controller=useRef(null),latest=useRef(cue),loaded=useRef(cue.url),[error,setError]=useState(false),[ready,setReady]=useState(false);
  latest.current=cue;
  useEffect(()=>{
    let disposed=false;
    loadSpotify().then(api=>{if(disposed)return;const anchor=document.createElement('div');host.current.append(anchor);loaded.current=latest.current.url;api.createController(anchor,{uri:annualSpotifyEntity(latest.current.url).uri,width:'100%',height:152},player=>{if(disposed){player.destroy();return;}controller.current=player;setReady(true);if(!document.hidden)player.play();});}).catch(()=>{if(!disposed)setError(true);});
    const hide=()=>{if(document.hidden)controller.current?.pause();};document.addEventListener('visibilitychange',hide);
    return()=>{disposed=true;document.removeEventListener('visibilitychange',hide);controller.current?.destroy();controller.current=null;};
  },[]);
  useEffect(()=>{if(ready&&controller.current&&loaded.current!==cue.url){loaded.current=cue.url;controller.current.loadEntity(annualSpotifyEntity(cue.url).uri);controller.current.play();}},[cue.url,ready]);
  return <aside className={styles.soundtrack} data-annual-icons="dark" aria-label="Música del recorrido"><div><UiIcon name="music"/><span><strong>{cue.title}</strong><small>{cue.artist}</small></span><button type="button" aria-label="Apagar música" onClick={onClose}><UiIcon name="close"/></button></div>{!ready&&!error&&<p role="status">Conectando con Spotify…</p>}{error?<p role="status">No pudimos abrir el reproductor. <a href={cue.url} target="_blank" rel="noreferrer">Escuchar en Spotify</a></p>:<div ref={host} className={styles.player}/>}<small>Música para acompañar tu recorrido. Pulsa reproducir si tu navegador lo pide.</small></aside>;
}
export function AnnualJourney({children,enabled}){
  const root=useRef(null),stops=useRef([]),lastCue=useRef(null),[position,setPosition]=useState({index:0,total:0,label:'Inicio',cue:null}),[music,setMusic]=useState(false);
  useEffect(()=>{setMusic(false);lastCue.current=null;},[enabled]);
  useEffect(()=>{
    const main=root.current.querySelector('main');if(!main)return;
    let frame=0,measureFrame=0,last='',disposed=false,chrome=0;
    const update=()=>{frame=0;const list=stops.current,index=annualStopIndex(list,main.scrollTop,chrome),stop=list[index];if(!stop)return;const key=`${index}:${list.length}:${stop.label}:${stop.cue?.url||''}`;if(key!==last){last=key;lastCue.current=stop.cue||lastCue.current||list.find(item=>item.cue)?.cue||null;setPosition({index,total:list.length,label:stop.label,cue:lastCue.current});}};
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(update);};
    const measure=()=>{measureFrame=0;if(disposed)return;const rect=main.getBoundingClientRect();chrome=root.current.querySelector('[data-annual-navigation]')?.getBoundingClientRect().height||64;
      // Nested scenes such as a ranking have their own stops. Their wrapper is
      // not another page, so arrows never land twice on the same content.
      stops.current=[...main.querySelectorAll('[data-annual-stop], [data-annual-scene]:not(:has([data-annual-stop]))')].filter(el=>el.id&&!el.closest('[aria-hidden="true"]')).map(el=>{resize.observe(el);const entity=annualSpotifyEntity(el.dataset.annualMusic);return{el,top:el.getBoundingClientRect().top-rect.top+main.scrollTop,label:el.dataset.stopLabel||el.querySelector('h2,h3')?.textContent||'Musiclub 2026',cue:entity?{url:entity.url,title:el.dataset.musicTitle||el.querySelector('h3')?.textContent||'Musiclub 2026',artist:el.dataset.musicArtist||''}:null};}).sort((a,b)=>a.top-b.top);schedule();};
    const remeasure=()=>{if(!measureFrame)measureFrame=requestAnimationFrame(measure);};
    const resize=new ResizeObserver(remeasure);resize.observe(main);
    const mutation=new MutationObserver(remeasure);mutation.observe(main,{childList:true,subtree:true});main.addEventListener('scroll',schedule,{passive:true});measure();document.fonts?.ready.then(remeasure);
    return()=>{disposed=true;cancelAnimationFrame(frame);cancelAnimationFrame(measureFrame);resize.disconnect();mutation.disconnect();main.removeEventListener('scroll',schedule);};
  },[enabled]);
  const go=offset=>{const target=stops.current[Math.max(0,Math.min(stops.current.length-1,position.index+offset))]?.el;target?.scrollIntoView({behavior:'instant',block:'start'});};
  const value={...position,music,toggleMusic:()=>setMusic(v=>!v),stopMusic:()=>setMusic(false),canPlay:!!position.cue,go};
  return <Journey.Provider value={value}><div ref={root} className={styles.journey}>{children}</div></Journey.Provider>;
}

// Keep the controls in the page's stacking context, below share/admin dialogs.
export function AnnualJourneyControls({enabled}){
  const journey=useAnnualJourney();
  if(!enabled||!journey)return null;
  const {index,total,label,cue,music,go,stopMusic}=journey;
  return <><nav className={styles.steps} data-annual-icons="light" aria-label="Avanzar por Musiclub 2026"><button type="button" aria-label="Pantalla anterior del recorrido" disabled={index===0} onClick={()=>go(-1)}><UiIcon name="arrowUp"/></button><span aria-live="polite">{label}<small>{index+1} / {total}</small></span><button type="button" aria-label="Siguiente pantalla del recorrido" disabled={index>=total-1} onClick={()=>go(1)}><UiIcon name="arrowDown"/></button></nav>{music&&cue&&<Soundtrack cue={cue} onClose={stopMusic}/>}</>;
}
