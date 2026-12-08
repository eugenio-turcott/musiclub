'use client';
import Link from 'next/link';
import {useEffect,useRef,useState} from 'react';
import {UiIcon} from './UiIcon';
import {GenreArtwork} from './GenreArtwork';
import {CoverImage} from './CoverImage';
import MoodIcon from './MoodIcon';
import {annualMomentArtwork} from '../utils/annualStoryVisuals.mjs';
import styles from './AnnualMoments.module.css';
const number=n=>Number(n||0).toLocaleString('es-MX');

export function AnnualKineticText({children}){
 return <span className={styles.words} data-annual-text>{String(children).split(/\s+/).map((word,i)=><span key={i} style={{'--word':i}}>{word}{' '}</span>)}</span>;
}

export function AnnualWelcomeFusion({paused=false}){
 const ref=useRef(null);
 useEffect(()=>{
  const el=ref.current,scene=el.closest('section'),scroller=el.closest('main'),motion=matchMedia('(prefers-reduced-motion: reduce)');let frame=0,visible=true,last=-1;
  const draw=()=>{frame=0;const still=paused||motion.matches;el.dataset.still=String(still);if(!visible&&!still)return;const viewport=scroller.getBoundingClientRect(),box=el.getBoundingClientRect(),p=still?1:Math.max(0,Math.min(1,(viewport.top+viewport.height*.8-box.top)/(viewport.height*.48)));if(Math.abs(p-last)<.002)return;last=p;el.style.setProperty('--fusion',String(p));el.dataset.fused=String(p>=.88);};
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(draw);};
  const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)schedule();},{root:scroller});observer.observe(scene);
  scroller.addEventListener('scroll',schedule,{passive:true});motion.addEventListener('change',schedule);schedule();
  return()=>{cancelAnimationFrame(frame);observer.disconnect();scroller.removeEventListener('scroll',schedule);motion.removeEventListener('change',schedule);};
 },[paused]);
 return <div ref={ref} className={styles.fusion} data-welcome-fusion aria-hidden="true"><GenreArtwork genre="Pop" size={105} animated rotateLabel/><div className={styles.fusionCenter}><i/>{[0,1].map(i=><img key={i} src="/musiclub_logo_corchea.png" width="70" height="70" alt=""/>)}<div className={styles.sparks}>{Array.from({length:8},(_,i)=><span key={i} style={{'--angle':`${i*45}deg`}}/>)}</div></div><GenreArtwork genre="Rock" size={105} animated rotateLabel/></div>;
}

export function AnnualRankingBridge({name}){
 return <section id="tu-y-el-club" data-annual-scene data-chapter="seleccion" data-annual-reveal data-annual-icons="light" className={styles.bridge}><div aria-hidden="true"><UiIcon name="user" size={44}/><span/><UiIcon name="users" size={56}/></div><p>DE TU CRITERIO AL DEL CLUB</p><h2><AnnualKineticText>Tu año tiene una voz. El club, muchas.</AnnualKineticText></h2><p>{name?`${name}, tus notas ya cuentan esta historia. `:''}Ahora juntamos todas las miradas para volver a los álbumes que destacaron entre nosotros.</p><a href="#seleccion">Así lo vivió Musiclub <UiIcon name="arrowDown" size={26}/></a></section>;
}

export function AnnualNarrative({personal,onShare,readOnly=false}){
 const stories=personal.narrative||[],[index,setIndex]=useState(0),start=useRef(null),story=stories[index];
 if(!story)return null;
 const move=step=>setIndex(v=>Math.max(0,Math.min(stories.length-1,v+step)));
 return <div className={styles.narrative} aria-label="Tus historias de Musiclub 2026"><header><div><p>LA MÚSICA, CONTADA A TU MANERA</p><h3>Tu año tiene más de una historia.</h3></div><span>{String(index+1).padStart(2,'0')} / {String(stories.length).padStart(2,'0')}</span></header>
  <nav className={styles.storyTabs} aria-label="Elegir historia personal">{stories.map((s,i)=><button type="button" key={s.id} aria-pressed={i===index} onClick={()=>setIndex(i)}>{s.label}</button>)}</nav>
  <article key={story.id} className={styles.story} data-personal-story={story.id} data-annual-icons="light" tabIndex={0} onKeyDown={e=>{if(e.key==='ArrowRight'){e.preventDefault();move(1);}if(e.key==='ArrowLeft'){e.preventDefault();move(-1);}}} onTouchStart={e=>{start.current=e.touches[0]?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null;}} onTouchEnd={e=>{const end=e.changedTouches[0];if(start.current&&end){const dx=end.clientX-start.current.x,dy=end.clientY-start.current.y;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.2)move(dx<0?1:-1);}start.current=null;}}>
   <AnnualStoryArtwork personal={personal} story={story}/>
   <div className={styles.storyCopy}><p>{story.eyebrow}</p><h3><AnnualKineticText>{story.title}</AnnualKineticText></h3><p>{story.body}</p><dl>{story.metrics.map(metric=><div key={metric.label}><dt>{metric.label}</dt><dd>{metric.value}</dd></div>)}</dl>{story.details&&<div className={styles.eras} aria-label="Releases por década">{story.details.map(d=><span key={d.label}><b>{d.label}</b>{d.value} releases</span>)}</div>}{!readOnly&&<button type="button" className={styles.share} onClick={()=>onShare({personal,moment:story,theme:'paper'})}><UiIcon name="share" size={22}/>Compartir esta historia</button>}<small>Según tus reseñas de 2026 en Musiclub.</small></div>
  </article><div className={styles.storyArrows}><button type="button" aria-label="Historia personal anterior" disabled={index===0} onClick={()=>move(-1)}><UiIcon name="arrowLeft"/></button><p>Cada disco cuenta algo de ti.</p><button type="button" aria-label="Siguiente historia personal" disabled={index===stories.length-1} onClick={()=>move(1)}><UiIcon name="arrow"/></button></div>
 </div>;
}

function AnnualStoryArtwork({personal,story}){
 const covers=annualMomentArtwork(personal,story).slice(0,6),mark=story.id==='eras'?story.details?.[0]?.label:story.id==='streak'?personal.longestStreak:story.id==='identity'?personal.genreCount:story.id==='intro'?'01':story.id==='artist'?'A SIDE':'2026';
 return <div className={styles.composition} data-story-composition={story.id} aria-hidden="true"><div className={styles.compositionOrbit}/><GenreArtwork genre={story.genre} size={300} animated rotateLabel className={styles.compositionRecord}/><b className={styles.compositionMark}>{mark}</b><div className={styles.compositionSleeves}>{covers.map((a,i)=><figure key={a.id+'-'+i} data-story-release={a.id} data-story-genre={a.label||undefined} style={{'--sleeve':i}}><CoverImage src={a.image} alt="" sizes="(max-width:760px) 38vw,240px"/><figcaption>{a.label||(story.id==='artist'?a.title:a.year||a.title)}</figcaption></figure>)}</div>{story.feeling?<MoodIcon mood={story.feeling} size={150} className={styles.compositionEmblem}/>:<UiIcon name={story.icon} size={68} className={styles.compositionEmblem}/>}<span className={styles.compositionStamp}><img src="/musiclub_logo_corchea.png" width="29" height="29" alt=""/>{({intro:'EL PRIMER LADO',identity:'UN MAPA MUY TUYO',artist:'EN PRIMERA FILA',eras:'MÚSICA SIN FECHA DE CADUCIDAD',mood:'ASÍ SONÓ SENTIR',streak:'OTRO DÍA. OTRO DISCO.'})[story.id]}</span></div>;
}

export function AnnualPodium({members=[],onShare}){
 if(!members.length)return null;
 const top=members.slice(0,3),honors=members.slice(3,5);
 return <section id="podio-2026" data-annual-scene data-chapter="club" data-annual-reveal data-annual-icons="light" className={styles.podium}><div className={styles.podiumHeading}><div><p><UiIcon name="crown" size={29}/>LAS PERSONAS DETRÁS DEL CLUB</p><h2><AnnualKineticText>Los nombres que hicieron ruido.</AnnualKineticText></h2></div><p>El top 5 del Leaderboard por XP. La clasificación general del club, con reseñas, pistas e insignias.</p></div><div className={styles.podiumTop}>{top.map(member=><Link key={member.id} href={`/leaderboard?miembro=${encodeURIComponent(member.id)}`} className={styles.podiumCard} data-podium-rank={member.rank}><span className={styles.podiumPlace}><UiIcon name={member.rank===1?'crown':'medal'} size={28}/>{String(member.rank).padStart(2,'0')}</span><div className={styles.avatar}>{member.avatar?<img src={member.avatar} alt="" width="100" height="100" loading="lazy"/>:<span>{member.name?.slice(0,1)}</span>}<GenreArtwork genre={['Pop','Indie','Rock'][member.rank-1]} size={155}/></div><h3>{member.name}</h3><strong>{number(member.xp)} <small>XP</small></strong><p>{number(member.reviews)} reseñas · {number(member.tracks)} tracks</p><span>Ver su perfil <UiIcon name="arrow" size={20}/></span></Link>)}</div>{honors.length>0&&<div className={styles.honors}><h3>Dos menciones que también se escuchan.</h3>{honors.map(member=><Link key={member.id} href={`/leaderboard?miembro=${encodeURIComponent(member.id)}`} data-podium-rank={member.rank}><b>0{member.rank}</b>{member.avatar&&<img src={member.avatar} alt="" width="45" height="45" loading="lazy"/>}<span><strong>{member.name}</strong><small>{number(member.reviews)} reseñas</small></span><em>{number(member.xp)} XP</em><UiIcon name="arrow"/></Link>)}</div>}<div className={styles.podiumFoot}><Link href="/leaderboard">Ver a toda la comunidad <UiIcon name="users" size={22}/></Link><button type="button" className={styles.share} onClick={()=>onShare({podium:members,theme:'paper'})}><UiIcon name="share" size={22}/>Compartir el podio</button></div></section>;
}
