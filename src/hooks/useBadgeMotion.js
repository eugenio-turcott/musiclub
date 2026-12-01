'use client';
import {useEffect,useRef} from 'react';

// Native scroll keeps every badge reachable by touch and keyboard; only transforms animate.
export function useBadgeMotion(inactive){
 const ref=useRef(null);
 useEffect(()=>{
  const field=ref.current,tracks=[...field.querySelectorAll('[data-badge-motion-row]')],mounts=[...field.querySelectorAll('[data-badge-mount]')];
  field.dataset.badgeMotion='paused';
  if(inactive){field.dataset.pointer='false';mounts.forEach(el=>el.style.removeProperty('--badge-focus'));return;}
  let visible=false,pointer=null,focused=field.contains(document.activeElement),dirty=true,frame=0,last=0,pauseUntil=0;
  const directions=tracks.map((_,i)=>i%2?-1:1),scrollPositions=tracks.map(track=>track.scrollLeft);let geometry=[];
  const measure=()=>{geometry=tracks.map((track,i)=>{const max=track.scrollWidth-track.clientWidth;if(!track.dataset.motionStarted&&max>0){track.scrollLeft=max*[0,.35,.7][i];track.dataset.motionStarted='true';}scrollPositions[i]=track.scrollLeft;return {track,items:[...track.querySelectorAll('[data-badge-mount]')].map(el=>({el,x:el.offsetLeft+el.offsetWidth/2}))};});dirty=true;};
  const tick=time=>{
   frame=0;const delta=last?Math.min(40,time-last)/1000:0;last=time;
   const paused=!!pointer||focused||time<pauseUntil;field.dataset.badgeMotion=paused?'paused':'running';
   if(!paused)geometry.forEach(({track},i)=>{const max=track.scrollWidth-track.clientWidth,next=scrollPositions[i]+directions[i]*delta*(21+i*2);scrollPositions[i]=Math.max(0,Math.min(max,next));track.scrollLeft=scrollPositions[i];if(max>0&&(next>=max||next<=0))directions[i]*=-1;});
   else tracks.forEach((track,i)=>{scrollPositions[i]=track.scrollLeft;});
   if(dirty){
    const positions=geometry.map(({track,items})=>({rect:track.getBoundingClientRect(),left:track.scrollLeft,items}));
    positions.forEach(({rect,left,items})=>items.forEach(({el,x})=>{const distance=pointer?Math.hypot(rect.left+x-left-pointer.x,rect.top+rect.height/2-pointer.y):Infinity;el.style.setProperty('--badge-focus',pointer?String(.77+.73*Math.exp(-distance*distance/(2*85*85))):'1');}));dirty=false;
   }
   if(visible)frame=requestAnimationFrame(tick);
  };
  const move=e=>{if(e.pointerType==='touch')return;pointer={x:e.clientX,y:e.clientY};field.dataset.pointer='true';dirty=true;};
  const leave=()=>{pointer=null;field.dataset.pointer='false';dirty=true;};
  const focus=()=>{focused=true;},blur=e=>{if(!field.contains(e.relatedTarget))focused=false;};
  const rest=()=>{pauseUntil=performance.now()+4000;};
  const resize=new ResizeObserver(measure);tracks.forEach(track=>resize.observe(track));measure();
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;last=0;if(visible&&!frame)frame=requestAnimationFrame(tick);else if(!visible){cancelAnimationFrame(frame);frame=0;field.dataset.badgeMotion='paused';}},{threshold:0});observer.observe(field);
  field.addEventListener('pointermove',move);field.addEventListener('pointerleave',leave);field.addEventListener('pointerdown',rest);field.addEventListener('wheel',rest,{passive:true});field.addEventListener('focusin',focus);field.addEventListener('focusout',blur);
  return()=>{cancelAnimationFrame(frame);observer.disconnect();resize.disconnect();field.removeEventListener('pointermove',move);field.removeEventListener('pointerleave',leave);field.removeEventListener('pointerdown',rest);field.removeEventListener('wheel',rest);field.removeEventListener('focusin',focus);field.removeEventListener('focusout',blur);};
 },[inactive]);
 return ref;
}
