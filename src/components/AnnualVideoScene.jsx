'use client';
import {useEffect,useRef,useState} from 'react';
import {AnnualJourneyControls,useAnnualJourney} from './AnnualJourney';
import {CoverImage} from './CoverImage';
import {UiIcon} from './UiIcon';
import {annualYouTubeEntity} from '../utils/annualJourney.mjs';
import styles from './AnnualVideoScene.module.css';

let youtubeAPI;
function loadYouTube(){
  if(window.YT?.Player)return Promise.resolve(window.YT);
  if(!youtubeAPI)youtubeAPI=new Promise((resolve,reject)=>{
    const previous=window.onYouTubeIframeAPIReady;
    const script=document.createElement('script');
    const fail=()=>{clearTimeout(timeout);script.remove();youtubeAPI=null;reject(new Error('YouTube no disponible'));};
    const timeout=setTimeout(fail,20000);
    window.onYouTubeIframeAPIReady=()=>{clearTimeout(timeout);previous?.();resolve(window.YT);};
    script.src='https://www.youtube.com/iframe_api';script.async=true;script.onerror=fail;document.body.append(script);
  });
  return youtubeAPI;
}
function VideoPlayer({video,sound,onSound}){
  const host=useRef(null),player=useRef(null),preference=useRef(sound),notify=useRef(onSound);
  const [state,setState]=useState('loading');preference.current=sound;notify.current=onSound;
  useEffect(()=>{
    let disposed=false,timer,readyTimer,instance;
    loadYouTube().then(api=>{
      if(disposed)return;
      // The API may remove its iframe on destroy; React owns only the stable host.
      const iframe=document.createElement('iframe');
      iframe.title=`${video.title} · ${video.artist} · YouTube`;
      iframe.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';
      iframe.allowFullscreen=true;iframe.referrerPolicy='strict-origin-when-cross-origin';
      const params=new URLSearchParams({enablejsapi:'1',origin:window.location.origin,playsinline:'1',controls:'1',rel:'0',autoplay:'0',mute:'1'});
      if(video.type==='playlist')params.set('list',video.id);
      iframe.src=`https://www.youtube-nocookie.com/embed/${video.type==='playlist'?'videoseries':video.id}?${params}`;
      host.current.append(iframe);
      readyTimer=setTimeout(()=>{if(!disposed)setState("error");},20000);
      instance=new api.Player(iframe,{events:{
        onReady:({target})=>{clearTimeout(readyTimer);if(disposed){target.destroy();return;}player.current=target;setState('ready');target.mute();if(preference.current)target.unMute();if(!document.hidden)target.playVideo();},
        onStateChange:({data,target})=>{if(disposed)return;if(data===1){if(document.hidden){target.pauseVideo();return;}setState('playing');notify.current?.(!target.isMuted());}else if(data===2||data===0)setState('paused');},
        onAutoplayBlocked:()=>{if(!disposed)setState('blocked');},
        onError:()=>{clearTimeout(readyTimer);if(!disposed)setState('error');},
      }});
      timer=setInterval(()=>{if(player.current)notify.current?.(!player.current.isMuted());},1000);
    }).catch(()=>{if(!disposed)setState('error');});
    const hide=()=>{if(document.hidden)player.current?.pauseVideo();};
    document.addEventListener('visibilitychange',hide);
    return()=>{disposed=true;clearInterval(timer);clearTimeout(readyTimer);document.removeEventListener('visibilitychange',hide);instance?.destroy();player.current=null;host.current?.replaceChildren();};
  },[video.id,video.type,video.title,video.artist]);
  useEffect(()=>{if(player.current){if(sound)player.current.unMute();else player.current.mute();}},[sound]);
  return <><div ref={host} className={styles.player} data-video-state={state}/><div className={styles.playback} aria-live="polite">{state==='loading'?<span>Preparando tu vídeo…</span>:state==='error'?<span>Este vídeo no se puede reproducir aquí.</span>:<button type="button" onClick={()=>player.current?.[state==='playing'?'pauseVideo':'playVideo']()}><UiIcon name={state==='playing'?'pause':'play'}/>{state==='playing'?'Pausar vídeo':'Reproducir vídeo'}</button>}<a href={video.url} target="_blank" rel="noopener noreferrer">Ver en YouTube <UiIcon name="arrow"/></a></div></>;
}
export function AnnualVideoScene({release,id,chapter,previousId,nextId,scope='club',as:Tag='section'}){
  const journey=useAnnualJourney(),frame=useRef(null),[visible,setVisible]=useState(false);
  const entity=annualYouTubeEntity(release.video?.url),video=entity?{...release.video,...entity}:null;
  useEffect(()=>{
    if(!frame.current)return;
    const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting&&entry.intersectionRatio>.5),{root:frame.current.closest('main'),threshold:[0,.5,.6,1]});
    observer.observe(frame.current);return()=>observer.disconnect();
  },[]);
  if(!video)return null;
  const active=visible&&journey?.activeId===id;
  return <Tag id={id} data-annual-stop data-chapter={chapter} data-stop-label={`Vídeo · ${video.title}`} data-annual-video={video.url} data-music-title={video.title} data-music-artist={release.artist} data-annual-icons="dark" className={styles.scene}>
    <div className={styles.heading}><div><p><UiIcon name={video.isFavorite?'heart':'play'}/>{video.isFavorite?(scope==='personal'?'TU CANCIÓN FAVORITA':'LA FAVORITA DEL CLUB'):'DEL DISCO A LA PANTALLA'}</p><h3>{video.title}</h3><span>{release.artist}</span></div><div className={styles.album}><CoverImage src={release.cover} alt={`Portada de ${release.title}`} sizes="80px"/><span>EN ESTE DISCO<strong>{release.title}</strong></span></div></div>
    <div ref={frame} data-video-screen className={styles.screen}>{active?<VideoPlayer video={video} sound={journey.music} onSound={journey.setMusic}/>:<div className={styles.waiting}><UiIcon name="play" size={46}/><span>Un momento para escuchar.</span></div>}</div>
    <div className={styles.navigation}>{journey?.activeId===id&&<AnnualJourneyControls enabled inline/>}</div>
    <div className={styles.footer}><a href={`#${previousId}`}><UiIcon name="arrowUp"/>Volver al disco</a><span>El vídeo se pausa al continuar.</span><a href={`#${nextId}`}>Seguir el recorrido<UiIcon name="arrowDown"/></a></div>
  </Tag>;
}
