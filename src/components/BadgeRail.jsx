'use client';
import {useEffect,useRef,useState} from 'react';
import {AchievementBadge} from './AchievementBadge';
import {UiIcon} from './UiIcon';
import styles from './BadgeRail.module.css';

export function BadgeRail({badges,label}){
 const track=useRef(null),[edges,setEdges]=useState({start:true,end:true});
 useEffect(()=>{
  const el=track.current,measure=()=>setEdges({start:el.scrollLeft<2,end:el.scrollLeft+el.clientWidth>=el.scrollWidth-2});
  const observer=new ResizeObserver(measure);observer.observe(el);el.addEventListener('scroll',measure,{passive:true});measure();
  return()=>{observer.disconnect();el.removeEventListener('scroll',measure);};
 },[badges]);
 const move=direction=>{const el=track.current;el.scrollBy({left:direction*Math.max(150,el.clientWidth*.75),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});};
 return <div className={styles.rail} data-badge-rail="">
  <button type="button" aria-label={`Insignias anteriores: ${label}`} disabled={edges.start} onClick={()=>move(-1)}><UiIcon name="arrowLeft" tone="inherit"/></button>
  <div className={styles.track} ref={track} role="group" aria-label={label}>{badges.map((badge,i)=><AchievementBadge key={badge.id||badge.name||badge.title||i} badge={badge}/>)}</div>
  <button type="button" aria-label={`Insignias siguientes: ${label}`} disabled={edges.end} onClick={()=>move(1)}><UiIcon name="arrow" tone="inherit"/></button>
 </div>;
}
