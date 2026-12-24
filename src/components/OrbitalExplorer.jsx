'use client';
import {useEffect,useMemo,useRef,useState} from 'react';
import {UiIcon} from './UiIcon';
import {CoverImage} from './CoverImage';
import genreAssets from '../utils/genreAssetFiles.cjs';
import {searchGenreLibrary} from '../utils/genreLibrary.mjs';
import {appendGenreVisit,restoreGenreJourney,readSharedJourney,genreJourneyModel,orbitalNeighbours,orbitalGenreConnection,journeyReleaseCounts} from '../utils/orbitalJourney.mjs';
import {ROUTE_MODES} from '../utils/soundRoutes.mjs';
import {getWeightedReviewScore} from '../utils/ratingUtils';
import styles from './OrbitalExplorer.module.css';

const artwork=genre=>genreAssets.genreSvgAssetPath(genre)||'/musiclub_logo_corchea.png';
export function useOrbitalJournal(scope,selected,ready=true){
 const [journal,setJournal]=useState({scope:null,ids:[],since:0}),[shared,setShared]=useState([]);
 useEffect(()=>{
  if(!ready)return;
  let ids=[],since=0;try{const stored=JSON.parse(sessionStorage.getItem(`musiclub:genre-journey:${scope}`)||'[]');ids=restoreGenreJourney(Array.isArray(stored)?stored:stored.ids);since=Number.isFinite(stored?.since)?Math.max(0,Math.min(Date.now(),stored.since)):0;}catch{}
  setJournal({scope,ids,since});setShared(readSharedJourney(new URLSearchParams(window.location.search).get('viaje')));
 },[scope,ready]);
 useEffect(()=>{
  if(!ready||journal.scope!==scope||!selected||selected==='all')return;
  setJournal(previous=>{
   if(previous.scope!==scope)return previous;
   const ids=appendGenreVisit(previous.ids,selected);
   if(JSON.stringify(ids)===JSON.stringify(previous.ids))return previous;
   try{sessionStorage.setItem(`musiclub:genre-journey:${scope}`,JSON.stringify({ids,since:previous.since}));}catch{}
   return {...previous,ids};
  });
 },[scope,selected,journal.scope,ready]);
 const reset=()=>{const next={scope,ids:[],since:Date.now()};try{sessionStorage.setItem(`musiclub:genre-journey:${scope}`,JSON.stringify({ids:[],since:next.since}));}catch{}setJournal(next);};
 return {visits:ready&&journal.scope===scope?journal.ids:[],since:ready&&journal.scope===scope?journal.since:0,shared,reset};
}

export function JourneyVinyl({genres=[],className=''}){
 const count=Math.max(1,genres.length);
 return <svg viewBox="0 0 320 320" className={className} aria-hidden="true" data-journey-vinyl><circle cx="160" cy="160" r="152" fill="#151321" stroke="#eadde636"/>{Array.from({length:13},(_,i)=><circle key={i} cx="160" cy="160" r={75+i*5.6} fill="none" stroke="#eee0ed" strokeOpacity=".09"/>)}{genres.slice(0,32).map((genre,i)=><circle key={`${genre.id}-${i}`} cx="160" cy="160" r={104+(i%3)*13} pathLength="1" fill="none" stroke={genre.color} strokeWidth="20" strokeDasharray={`${.86/count} 1`} strokeDashoffset={-i/count} transform="rotate(-90 160 160)"/>)}{!genres.length&&<circle cx="160" cy="160" r="118" fill="none" stroke="#eaa9cc" strokeWidth="15" strokeDasharray="10 18" opacity=".45"/>}<circle cx="160" cy="160" r="64" fill="#262038" stroke="#f6e7da55"/><image href="/musiclub_logo_corchea.png" x="123" y="123" width="74" height="74"/><circle cx="160" cy="160" r="5" fill="#f6eedf"/></svg>;
}

export function JourneySleeve({library,visits,history,reviews,preferences,onGenre,onShare,onReset,shared=[]}){
 const model=useMemo(()=>genreJourneyModel(visits,library),[visits,library]);
 const guest=useMemo(()=>genreJourneyModel(shared,library),[shared,library]);
 const counts=useMemo(()=>journeyReleaseCounts(history,reviews,preferences),[history,reviews,preferences]);
 return <section className={styles.journey} aria-label="Tu vinilo del recorrido">
  <div className={styles.sleeveArt}><span className={styles.sleeveYear}>LADO<br/>TUYO.</span><JourneyVinyl genres={model.unique}/><span className={styles.pressing}>UNA EDICIÓN QUE SÓLO TÚ PUEDES DIBUJAR</span></div>
  <div className={styles.sleeveCopy}><span className={styles.eyebrow}>CADA SALTO DEJA UN SURCO</span><h2>Tu viaje,<br/><em>prensado en vinilo.</em></h2><p>{model.unique.length?'Los colores guardan los géneros que visitaste. Las portadas cuentan las cápsulas que abriste.':'Tu primer género será el primer surco. Elige un vinilo y empieza una edición irrepetible.'}</p><div className={styles.journeyStats}><span><strong>{model.unique.length}</strong>géneros visitados</span><span><strong>{counts.opened}</strong>cápsulas abiertas</span><span><strong>{model.families}</strong>familias exploradas</span></div>
   {model.steps.length>0&&<ol className={styles.genreTrail} aria-label="Géneros de tu recorrido">{model.steps.map((genre,i)=><li key={`${genre.id}-${i}`}><button type="button" onClick={()=>onGenre(genre.id)} title={`Volver a ${genre.name}`}><span style={{background:genre.color}}/>{genre.name}</button></li>)}</ol>}
   {history.length>0&&<div className={styles.openedCovers} aria-label="Cápsulas de tu recorrido">{history.slice(-4).map(item=><CoverImage key={item.album.id} src={item.album.imagen||item.album.image_url} alt={item.album.album||item.album.album_name} sizes="64px"/>)}<p><UiIcon name="queue" size={16}/>{counts.saved} en tu cola <span>·</span><UiIcon name="edit" size={16}/>{counts.reviewed} reseñados</p></div>}
   <div className={styles.journeyActions}><button type="button" onClick={()=>onShare(model)} disabled={!model.unique.length}><UiIcon name="share" size={20}/>Compartir mi vinilo</button>{model.steps.length>0&&<button type="button" className={styles.resetJourney} onClick={onReset}>Nuevo recorrido</button>}</div><small>Tu recorrido se conserva en esta sesión. Visitar géneros no registra escuchas.</small>
   {guest.steps.length>0&&<aside className={styles.sharedJourney} aria-label="Recorrido de géneros compartido"><UiIcon name="route" size={22}/><div><strong>Un recorrido compartido contigo</strong><p>{guest.unique.map(genre=>genre.name).join(' · ')}</p><button type="button" onClick={()=>onGenre(guest.steps[0].id)}>Empezar por {guest.steps[0].name}<UiIcon name="arrow" size={16}/></button></div></aside>}
  </div>
 </section>;
}

export default function OrbitalExplorer({library,primary,candidates,visits,index,reviews,mode,onMode,onGenre,onDraw,disabled,children}){
 const [jump,setJump]=useState(''),[expanded,setExpanded]=useState(false),[turn,setTurn]=useState(0);
 const field=useRef(null),pointer=useRef(null),angle=useRef(0),frame=useRef(null);
 const liked=useMemo(()=>{const ids=new Set(reviews.filter(review=>getWeightedReviewScore(review)>=7).map(review=>review.album_id));return index.entries.filter(entry=>(entry.album.edition_member_ids||[entry.album.id]).some(id=>ids.has(id))).flatMap(entry=>entry.genres);},[index,reviews]);
 const neighbours=useMemo(()=>orbitalNeighbours(library,primary?.id,{mode,liked,limit:6}),[library,primary?.id,mode,liked]);
 const jumps=useMemo(()=>jump.trim()?searchGenreLibrary(library,{query:jump}).slice(0,6):[],[library,jump]);
 const visited=useMemo(()=>new Set(visits),[visits]);
 const fromId=visits.at(-1)===primary?.id?visits.at(-2):visits.at(-1);
 const arrival=useMemo(()=>orbitalGenreConnection(library,fromId,primary?.id),[library,fromId,primary?.id]);
 const position=ROUTE_MODES.findIndex(item=>item.id===mode);
 useEffect(()=>()=>cancelAnimationFrame(frame.current),[]);
 useEffect(()=>{setExpanded(false);},[primary?.id]);
 const rotate=delta=>{angle.current+=delta;setTurn(angle.current);};
 function down(event){if(event.button!==0||event.target.closest('button,a,input'))return;pointer.current={id:event.pointerId,x:event.clientX,y:event.clientY,start:angle.current,dragging:false};}
 function move(event){const start=pointer.current;if(!start||start.id!==event.pointerId)return;const dx=event.clientX-start.x,dy=event.clientY-start.y;if(!start.dragging){if(Math.abs(dy)>Math.abs(dx)&&Math.abs(dy)>9){pointer.current=null;return;}if(Math.abs(dx)<9)return;start.dragging=true;field.current?.setPointerCapture?.(event.pointerId);field.current?.setAttribute('data-dragging','true');}angle.current=start.start+dx*.38;cancelAnimationFrame(frame.current);frame.current=requestAnimationFrame(()=>field.current?.style.setProperty('--orbit-turn',`${angle.current}deg`));}
 function up(){if(!pointer.current)return;pointer.current=null;cancelAnimationFrame(frame.current);field.current?.removeAttribute('data-dragging');setTurn(angle.current);}
 function choose(id){onGenre(id);setJump('');requestAnimationFrame(()=>field.current?.focus({preventScroll:true}));}
 return <section className={styles.explorer} style={{'--orbit-ink':primary?.color||'#eaa9cc'}} aria-label="Explorador orbital">
  <header className={styles.header}><div><span className={styles.eyebrow}>MUSICLUB · SIGUE TU CURIOSIDAD</span><h1>Órbita <em>Sonora.</em></h1></div><form className={styles.jump} onSubmit={event=>{event.preventDefault();if(jumps[0])choose(jumps[0].id);}}><label><UiIcon name="search" size={20}/><input type="search" aria-label="Saltar a un género" placeholder="¿A qué género viajamos?" value={jump} onChange={event=>setJump(event.target.value)} onKeyDown={event=>{if(event.key==='Escape')setJump('');}}/></label>{jump&&<div className={styles.jumpResults} role="region" aria-label="Resultados de salto">{jumps.map(genre=><button type="button" key={genre.id} aria-label={`Saltar a ${genre.name}`} onClick={()=>choose(genre.id)}><img src={artwork(genre.id)} width="32" height="32" alt=""/><span>{genre.name}<small>{genre.count} {genre.count===1?'release':'releases'}</small></span><UiIcon name="arrow" size={16}/></button>)}{!jumps.length&&<p>Prueba con otro nombre.</p>}</div>}</form></header>
  <p role="status" className="sr-only">{primary?`${primary.name}, ${primary.count} releases disponibles en esta selección.`:'Elige un vinilo para comenzar tu recorrido.'}</p>
  <div className={styles.scene}><div className={styles.stageColumn}><div ref={field} className={styles.field} style={{'--orbit-turn':`${turn}deg`}} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} role="region" aria-label="Vinilos conectados" tabIndex="0" onKeyDown={event=>{if(event.target!==event.currentTarget)return;if(['ArrowLeft','ArrowRight'].includes(event.key)){event.preventDefault();rotate(event.key==='ArrowLeft'?-60:60);}}}>
   <svg className={styles.connections} viewBox="0 0 600 600" aria-hidden="true"><circle cx="300" cy="300" r="222"/><circle cx="300" cy="300" r="150"/>{neighbours.map((genre,i)=>{const rad=(i*60+30-90)*Math.PI/180;return <path key={genre.id} d={`M300 300 Q${300+Math.cos(rad+.6)*120} ${300+Math.sin(rad+.6)*120} ${300+Math.cos(rad)*222} ${300+Math.sin(rad)*222}`} data-connection={genre.kind}/>;})}</svg>
   <span className={styles.sideA}>LADO A <UiIcon name="sparkles" size={14}/></span><div className={styles.center} key={primary?.id||'start'}><button type="button" className={styles.centerRecord} onClick={()=>primary?setExpanded(value=>!value):choose(neighbours[0]?.id)} aria-label={primary?`Ver detalles de ${primary.name}`:`Empezar por ${neighbours[0]?.name||'un género'}`} disabled={!primary&&!neighbours.length}><img src={artwork(primary?.id||'experimental')} width="224" height="224" alt="" fetchPriority="high"/><span className={styles.centerHole}/></button></div>
   {neighbours.map((genre,i)=><div className={styles.nodePosition} key={genre.id} style={{'--node-angle':`${i*60+30}deg`}}><button type="button" className={styles.node} onClick={()=>choose(genre.id)} aria-label={`Viajar a ${genre.name}`} title={genre.reason} data-visited={visited.has(genre.id)}><span className={styles.nodeArt}><img src={artwork(genre.id)} width="92" height="92" alt="" decoding="async"/>{visited.has(genre.id)&&<i><UiIcon name="check" size={11}/></i>}</span><strong>{genre.name}</strong><small>{genre.kind==='shared'?`${genre.shared} en común`:genre.kind==='family'?'Misma familia':genre.kind==='discovery'?'Otro camino':`${genre.count} ${genre.count===1?'release':'releases'}`}</small></button></div>)}
   {candidates.slice(0,2).map((item,i)=><button key={item.album.id} type="button" className={`${styles.orbitCover} ${styles[`cover${i}`]}`} onClick={()=>onDraw(item.album.id)} disabled={disabled} aria-label={`Descubrir ${item.album.album||item.album.album_name}`} title={item.album.album||item.album.album_name}><CoverImage src={item.album.imagen||item.album.image_url} alt="" sizes="(max-width:760px) 40px, 62px"/><UiIcon name="sparkles" size={12}/></button>)}
  </div><div className={styles.centerCaption} key={primary?.id||'start'}><strong>{primary?.name||'Tu siguiente universo'}</strong><span>{primary?`${primary.count} ${primary.count===1?'release':'releases'} · ${visited.has(primary.id)?'en tu recorrido':'por explorar'}`:'Elige un vinilo para empezar'}</span></div><div className={styles.rotationControls}><button type="button" aria-label="Girar órbita a la izquierda" onClick={()=>rotate(-60)}><UiIcon name="arrowLeft" size={19}/></button><span>Gira el espacio. Toca un vinilo.<small>{library.rows.length.toLocaleString('es-MX')} géneros y estilos a tu alcance</small></span><button type="button" aria-label="Girar órbita a la derecha" onClick={()=>rotate(60)}><UiIcon name="arrow" size={19}/></button></div>
   {arrival&&<p className={styles.arrival} data-orbit-arrival><UiIcon name="route" size={18}/><span><strong>{arrival.from} → {arrival.to}</strong><small>{arrival.reason}</small></span></p>}
   <div className={styles.needleControl}><div className={styles.needleIllustration} aria-hidden="true"><span className={styles.pivot}/><span className={styles.arm} style={{transform:`rotate(${-28+Math.max(0,position)*28}deg)`}}><i/></span><span className={styles.needleArc}/></div><div className={styles.needleCopy}><label htmlFor="orbit-distance">La aguja marca tu rumbo.<small>Elige qué tan lejos quieres ir.</small></label><input id="orbit-distance" type="range" min="0" max="2" step="1" value={Math.max(0,position)} aria-label="Distancia de exploración" aria-valuetext={ROUTE_MODES[Math.max(0,position)].name} onChange={event=>onMode(ROUTE_MODES[Number(event.target.value)].id)}/><div className={styles.modeLabels} role="group" aria-label="Cómo quieres descubrir">{ROUTE_MODES.map((item,i)=><button key={item.id} type="button" aria-pressed={mode===item.id} onClick={()=>onMode(item.id)} title={item.copy}><UiIcon name={item.icon} size={16}/><span>{['Lo familiar','Sonidos vecinos','Lo desconocido'][i]}<span className="sr-only"> · {item.name}</span></span></button>)}</div></div></div>
  </div><div className={styles.detailTray} data-expanded={expanded}>{!expanded&&<div className={styles.mobilePrimary}><button type="button" aria-label="Descubrir un release" onClick={()=>onDraw()} disabled={disabled}><UiIcon name="sparkles" size={20}/>Descubrir un release<UiIcon name="arrow" size={18}/></button></div>}<button type="button" className={styles.trayToggle} aria-expanded={expanded} onClick={()=>setExpanded(value=>!value)}><span><UiIcon name="disc" size={21}/>{primary?`Conexiones y discos de ${primary.name}`:'Prepara tu descubrimiento'}</span><UiIcon name={expanded?'arrowUp':'arrowDown'} size={18}/></button><div className={styles.trayBody}>{children}</div></div></div>
 </section>;
}
