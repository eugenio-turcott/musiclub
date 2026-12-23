'use client';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import {useEffect,useRef,useState} from 'react';
import {useAuth} from '../hooks/useAuth';
import {useDialogFocus} from '../hooks/useDialogFocus';
import {authenticatedFetch} from '../services/authenticatedFetch';
import {createRequestCache} from '../services/requestCache.mjs';
import {UiIcon} from '../components/UiIcon';
import {GenreArtwork} from '../components/GenreArtwork';
import {CoverImage} from '../components/CoverImage';
import {Footer} from '../components/Footer';
import {getReleaseUrl} from '../utils/ratingUtils';
import {annualChapterMoment} from '../utils/annualStories.mjs';
import {annualClubMonths} from '../utils/annualPresentation.mjs';
import {AnnualComingSoon} from '../components/AnnualComingSoon';
import {AnnualCollection,AnnualPersonalRanking} from '../components/AnnualCollection';
import {AnnualJourney,AnnualJourneyControls,useAnnualJourney} from '../components/AnnualJourney';
import {AnnualActivity} from '../components/AnnualActivity';
import {AnnualWorld} from '../components/AnnualWorld';
import {AnnualArtOpening} from '../components/AnnualArtOpening';
import {AnnualNoReviews} from '../components/AnnualNoReviews';
import {AnnualKineticText,AnnualRankingBridge,AnnualNarrative,AnnualPodium} from '../components/AnnualMoments';
import {annualIsPublished} from '../data/annual2026Launch.mjs';
import styles from './AnnualPage.module.css';
import '../styles/annual-icons.css';

const AnnualShare=dynamic(()=>import('../components/AnnualShare'),{loading:()=>null});
const previews=createRequestCache({ttl:60000,maxEntries:2});
const number=n=>Number(n||0).toLocaleString('es-MX');
const monthNames=['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];

function Brand(){return <Link href="/" className={styles.brand} aria-label="Volver a Musiclub"><i className={styles.brandMark} aria-hidden="true"><img src="/musiclub_logo_corchea.png" width="34" height="34" alt=""/><img className={styles.brandEcho} src="/musiclub_logo_corchea.png" width="34" height="34" alt=""/><b/>{Array.from({length:6},(_,i)=><em key={i} style={{'--spark-angle':`${i*60}deg`}}/>)}</i><span>MUSICLUB<small>EDICIÓN ANUAL · 2026</small></span></Link>;}

function Label({icon='disc',children}){return <span className={styles.label}><UiIcon name={icon} size={30} tone="accent"/>{children}</span>;}
function EditionNav({preview,paused,onToggle,chapter,onAdmin,adminOpen,previewName,personalRankingVisible=true}){
  const [open,setOpen]=useState(false);
  const journey=useAnnualJourney();
  const ref=useRef(null),toggle=useRef(null);
  useEffect(()=>{
    if(!open)return;
    const key=e=>{if(e.key==='Escape'){setOpen(false);toggle.current?.focus();}};
    const outside=e=>{if(!ref.current?.contains(e.target))setOpen(false);};
    document.addEventListener('keydown',key);document.addEventListener('pointerdown',outside);
    return()=>{document.removeEventListener('keydown',key);document.removeEventListener('pointerdown',outside);};
  },[open]);
  const chapters=preview?[['inicio','Inicio'],...(personalRankingVisible?[['mi-ranking','Tu ranking']]:[]),['seleccion','Ranking del club'],['club','El club'],['panorama','El mundo'],['eps','EPs'],['sencillos','Sencillos'],['meses','Mes a mes'],['voces','Reseñas'],['listas','Listas y playlists'],['generos','Géneros'],['categorias','Otros formatos'],['proximo-2027','Lo que viene'],['mi-2026','Mi 2026']]:[['inicio','Inicio'],['adelanto','El adelanto'],['tu-2026','Tu 2026']];
  return <header ref={ref} data-annual-navigation className={styles.editionNav} data-annual-icons={chapter==='inicio'||!preview&&chapter!=='tu-2026'?'dark':'light'}>
    <button type="button" className={styles.editionLabel} aria-label="Elegir capítulo del recorrido" aria-expanded={open} aria-controls="annual-chapters" onClick={()=>setOpen(v=>!v)}><span>{preview?chapters.find(([id])=>id===chapter)?.[1]||'Musiclub 2026':'Edición anual 2026'}</span><UiIcon name="arrowDown" size={18}/></button>{previewName&&<span className={styles.previewAccount}>{previewName} · Sólo lectura</span>}
    <Brand/>
    <nav id="annual-chapters" data-annual-icons="light" className={styles.editionLinks} aria-label={preview?'Capítulos del año':'Adelanto de la edición anual'} data-open={open}>{chapters.map(([id,label],i)=><a href={`#${id}`} key={id} aria-current={chapter===id?'location':undefined} onClick={()=>{setOpen(false);toggle.current?.focus();}}><span>{String(i+1).padStart(2,'0')}</span>{label}</a>)}<button type="button" className={styles.menuMotion} aria-pressed={paused} onClick={onToggle}>{paused?'Activar movimiento':'Pausar movimiento'}<UiIcon name={paused?'play':'pause'}/></button><Link href="/catalogo" className={styles.menuExit} aria-label="Volver al club">Volver al club <UiIcon name="arrow"/></Link></nav>
    <div className={styles.editionTools}>{preview&&<button type="button" aria-label={journey?.music?'Apagar música del recorrido':'Escuchar música del recorrido'} aria-pressed={journey?.music||false} disabled={!journey?.canPlay} onClick={journey?.toggleMusic}><UiIcon name={journey?.music?'volume':'headphones'}/></button>}<button type="button" className={styles.motionToggle} aria-label={paused?'Activar movimiento':'Pausar movimiento'} aria-pressed={paused} onClick={onToggle}><UiIcon name={paused?'play':'pause'}/></button>{onAdmin&&<button type="button" aria-label="Abrir vista de administrador" aria-haspopup="dialog" aria-expanded={adminOpen} onClick={()=>{setOpen(false);onAdmin();}}><UiIcon name="shield"/></button>}<button ref={toggle} type="button" className={styles.menuToggle} aria-label="Abrir capítulos" aria-controls="annual-chapters" aria-expanded={open} onClick={()=>setOpen(v=>!v)}><UiIcon name={open?'close':'list'}/></button><Link href="/catalogo" className={styles.editionExit} aria-label="Volver al club"><UiIcon name="arrow"/></Link></div>
    <div className={styles.editionProgress} data-annual-progress aria-hidden="true"/>
  </header>;
}
function AdminPanel({children,onClose}){
  const ref=useDialogFocus(true,onClose);
  return <div className={styles.adminBackdrop} onClick={e=>{if(e.target===e.currentTarget)onClose();}}><aside ref={ref} role="dialog" aria-modal="true" className={styles.adminBar} data-annual-icons="dark" aria-label="Controles de vista previa anual"><button type="button" className={styles.adminClose} aria-label="Cerrar vista de administrador" onClick={onClose}><UiIcon name="close"/></button>{children}</aside></div>;
}
function Motion({children,paused,onChapter}){
  const ref=useRef(null);
  useEffect(()=>{
    const scroller=ref.current,frameRoot=scroller.parentElement;
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting)entry.target.dataset.revealed='true';entry.target.dataset.visible=String(entry.isIntersecting);}),{root:scroller,threshold:.08});
    const copy='h1,h2,h3,h4,p,strong,small,blockquote,dt,dd,time,figcaption,[data-annual-reveal],[data-annual-text],[data-activity-months] i,[data-annual-appear],article:not([data-rank]),[data-podium-rank],[data-personal-months] i,[class*="distribution"] i';
    const watched=new WeakSet(),watch=el=>{if(watched.has(el))return;watched.add(el);el.dataset.annualCopy='true';observer.observe(el);};
    scroller.querySelectorAll(copy).forEach(watch);
    const additions=new MutationObserver(records=>records.forEach(record=>record.addedNodes.forEach(el=>{if(el.nodeType!==1)return;if(el.matches(copy))watch(el);el.querySelectorAll(copy).forEach(watch);needsMeasure=true;schedule();})));additions.observe(scroller,{childList:true,subtree:true});
    const progressBar=scroller.parentElement.querySelector('[data-annual-progress]');let frame=0,lastChapter='',lastFusion=-1,needsMeasure=true,measurements=[],fusion=null,viewportHeight=1;
    const still=matchMedia('(prefers-reduced-motion: reduce)'),phone=matchMedia('(max-width:760px)');
    const measure=()=>{
      const box=scroller.getBoundingClientRect(),scroll=scroller.scrollTop;viewportHeight=scroller.clientHeight;
      measurements=[...scroller.querySelectorAll('[data-annual-scene]')].map(el=>{const b=el.getBoundingClientRect();resize.observe(el);return {el,top:b.top-box.top+scroll,bottom:b.bottom-box.top+scroll};});
      const origin=scroller.querySelector('#bienvenida img')?.getBoundingClientRect(),destination=frameRoot.querySelector('header a[aria-label="Volver a Musiclub"] i')?.getBoundingClientRect();
      fusion=origin&&destination?{y:origin.top+origin.height/2+scroll-destination.top-destination.height/2,x:origin.left+origin.width/2-destination.left-destination.width/2}:null;
      needsMeasure=false;
    };
    const progress=()=>{
      frame=0;if(document.hidden)return;if(needsMeasure)measure();
      const scroll=scroller.scrollTop,max=scroller.scrollHeight-viewportHeight,p=max>0?scroll/max:0,marker=scroll+viewportHeight*.35;
      const scene=measurements.find(item=>item.top<=marker&&item.bottom>marker)?.el,current=scene?.dataset.chapter||scene?.id;
      if(progressBar)progressBar.style.transform=`scaleX(${p})`;
      if(current&&current!==lastChapter){lastChapter=current;onChapter(current);}
      if(fusion&&!phone.matches&&!still.matches){const dy=fusion.y-scroll,amount=Math.max(0,Math.min(1,1-(dy-10)/(viewportHeight*.32)));if(Math.abs(amount-lastFusion)>.008){lastFusion=amount;frameRoot.style.setProperty('--brand-fusion',String(amount));frameRoot.style.setProperty('--brand-dx',`${fusion.x*(1-amount)}px`);frameRoot.style.setProperty('--brand-dy',`${dy*(1-amount)}px`);frameRoot.dataset.brandMerging=String(amount>0&&amount<1);frameRoot.dataset.brandFused=String(amount>=.98);}}
    };
    const schedule=()=>{if(!frame&&!document.hidden)frame=requestAnimationFrame(progress);};
    const resize=new ResizeObserver(()=>{needsMeasure=true;schedule();});resize.observe(scroller);scroller.addEventListener('scroll',schedule,{passive:true});schedule();
    const hash=window.location.hash.slice(1);if(hash)scroller?.querySelector(`#${CSS.escape(hash)}`)?.scrollIntoView({behavior:'instant',block:'start'});
    const jump=e=>{const a=e.target.closest('a[href^="#"]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;const id=a.getAttribute('href').slice(1);if(!id)return;const target=scroller.querySelector(`#${CSS.escape(id)}`);if(!target)return;e.preventDefault();target.scrollIntoView({behavior:'instant',block:'start'});history.replaceState(null,'','#'+id);};frameRoot.addEventListener('click',jump);
    const visibility=()=>{if(ref.current)ref.current.dataset.hidden=String(document.hidden);};visibility();document.addEventListener('visibilitychange',visibility);
    return()=>{observer.disconnect();additions.disconnect();resize.disconnect();cancelAnimationFrame(frame);scroller?.removeEventListener('scroll',schedule);frameRoot.removeEventListener('click',jump);document.removeEventListener('visibilitychange',visibility);};
  },[onChapter]);
  return <main ref={ref} className={styles.experience} data-paused={paused} aria-label="Recorrido de Musiclub 2026" tabIndex={0}>{children}</main>;
}

function ClubSection({club}){
  return <section id="club" data-annual-icons="dark" data-annual-scene className={styles.club} data-annual-reveal><div className={styles.sectionHeading}><div><Label icon="users">EL CLUB EN 2026</Label><h2><AnnualKineticText>El año del club.</AnnualKineticText></h2></div><p>Lo que pasó por Musiclub, contado con las reseñas de 2026.</p></div>{club?<><div className={styles.clubNumbers}><div><UiIcon name="review"/><strong>{number(club.reviewCount)}</strong><span>reseñas publicadas</span></div><div><UiIcon name="disc"/><strong>{number(club.releaseCount)}</strong><span>releases reseñados</span></div><div><UiIcon name="users"/><strong>{number(club.memberCount)}</strong><span>nombres en las reseñas</span></div></div><AnnualActivity stats={club}/></>:<p role="status">El resumen del club no está disponible. Puedes reintentar desde la barra de vista previa.</p>}</section>;
}

function AnnualWelcome({name,personalRankingVisible=true,paused=false}){
  const greeting=name?.trim()?`${name.trim()}, gracias por compartir este primer año con nosotros.`:'Gracias por compartir este primer año con nosotros.';
  return <section id="bienvenida" data-annual-scene data-chapter="inicio" data-annual-icons="light" className={styles.welcome}>
    <div className={styles.welcomeRecords} aria-hidden="true"><GenreArtwork genre="Pop" size={100} animated rotateLabel/><img src="/musiclub_logo_corchea.png" width="56" height="56" alt=""/><GenreArtwork genre="Rock" size={100} animated rotateLabel/></div>
    <Label icon="heart">ANTES DE COMENZAR</Label><h2><AnnualKineticText>2026 en Musiclub.</AnnualKineticText></h2>
    <p><strong>{greeting}</strong> Musiclub nació el <time dateTime="2026-07-07">7 de julio de 2026</time> y, en pocos meses, hemos construido mucho juntos.</p>
    <p>Sumamos Pools, Gashapon, XP e insignias, predicciones Grammy y nuevas formas de compartir; también mejoramos el catálogo y las reseñas de discos y canciones.</p>
    <p>Cada recomendación y cada opinión le dan vida al club. Este recorrido reúne nuestros favoritos, las voces de la comunidad y tu propio 2026.</p>
    <a href={personalRankingVisible?'#mi-ranking':'#seleccion'}>Vamos a los discos <UiIcon name="arrowDown" size={30}/></a>
  </section>;
}

function PersonalSection({personal,onShare,readOnly=false}){
  const [page,setPage]=useState(0),[theme,setTheme]=useState('night');
  if(!personal)return <section id="mi-2026" data-annual-scene className={styles.personal}><h2>Mi 2026</h2><p>Tu resumen no está disponible. Reintenta la consulta desde la barra de vista previa.</p></section>;
  const slides=['Tus reseñas','Tus álbumes','Tus géneros','Mes a mes','Tus artistas'];
  const displayMonths=annualClubMonths(personal.months),peak=Math.max(1,...displayMonths.map(m=>m.count));
  return <section id="mi-2026" data-annual-scene className={styles.personal} data-annual-reveal><div className={styles.sectionHeading}><div><Label icon="heart">MI 2026</Label><h2><AnnualKineticText>Tu año, disco por disco.</AnnualKineticText></h2></div><p>Tus reseñas en Musiclub. Cada disco cuenta, aunque haya salido antes de 2026.</p></div>
    {personal.reviewCount>0&&<AnnualNarrative personal={personal} onShare={onShare} readOnly={readOnly}/>}
    {!personal.reviewCount?<div className={styles.emptyPersonal}><GenreArtwork genre="Indie" size={160} animated/><h3>Tu primer disco empieza este resumen.</h3><p>Cuando publiques una reseña este año, aparecerá aquí.</p><Link href="/catalogo" data-annual-icons="dark" className={styles.primary}>Encontrar un release <UiIcon name="arrow"/></Link></div>:<div className={styles.personalLayout}>
      <div className={styles.personalControls} data-personal-controls><span className={styles.privateLabel}><UiIcon name="lock"/>{readOnly?'Vista de administrador · Sólo lectura':'Sólo tu actividad'}</span><h3>{personal.name}</h3><p>Esta es tu edición del año. Cambia de capítulo y elige cómo quieres compartirla.</p><nav aria-label="Capítulos de mi año">{slides.map((label,i)=><button type="button" key={label} aria-pressed={page===i} data-annual-icons={page===i?'dark':'light'} onClick={()=>setPage(i)}><span>0{i+1}</span>{label}<UiIcon name={['review','disc','headphones','calendar','mic'][i]}/></button>)}</nav><fieldset><legend>Elige tu edición</legend>{[['night','Noche del club'],['paper','En papel'],['mint','Menta']].map(([id,label])=><button type="button" key={id} aria-pressed={theme===id} onClick={()=>setTheme(id)} className={styles.themeButton}><i data-theme={id}/>{label}</button>)}</fieldset>{!readOnly&&<><button type="button" data-annual-icons="dark" className={styles.primary} onClick={()=>onShare({personal,theme})}><UiIcon name="share"/>Compartir mi 2026</button><small>Se genera una imagen. Tú decides dónde publicarla.</small></>}</div>
      <div className={styles.personalPoster} data-annual-icons={theme==='night'?'dark':'light'} data-theme={theme} aria-live="polite"><div className={styles.posterOrnaments} aria-hidden="true"><GenreArtwork genre={personal.genres[0]?.name||'Pop'} size={165}/><span>2026</span></div><div className={styles.posterBrand}><img src="/musiclub_logo_corchea.png" alt="Musiclub" width="38" height="38"/><strong>MI 2026</strong><span>{String(page+1).padStart(2,'0')} / 05</span></div><div className={styles.personalSlide} key={page}><div className={styles.slideEmblem} aria-hidden="true"><UiIcon name={['review','disc','headphones','calendar','mic'][page]} size={38}/><span>EDICIÓN PERSONAL</span></div>
        {page===0&&<><p>UN AÑO DE RESEÑAS</p><h3>{personal.name}</h3><div className={styles.personalBig}><div className={styles.personalRecord} aria-hidden="true"><GenreArtwork genre={personal.genres[0]?.name||'Pop'} size={115}/></div><strong>{number(personal.reviewCount)}</strong><span>releases reseñados</span></div><div className={styles.personalMini}><div><UiIcon name="music"/><b>{number(personal.trackCount)}</b><span>tracks calificados</span></div><div><UiIcon name="mic"/><b>{number(personal.artistCount)}</b><span>artistas</span></div><div><UiIcon name="star"/><b>{personal.meanScore?.toFixed(1)||'—'}</b><span>nota media</span></div></div><div data-annual-icons={theme==='paper'?'light':'dark'} className={styles.personalXP}><UiIcon name="sparkles"/><strong>{number(personal.clubXP?.total??personal.activityXP)} XP</strong><span>{personal.clubXP?"totales en el club · con insignias y logros":"de actividad en 2026"}</span>{personal.clubXP&&<small>{number(personal.activityXP)} XP de actividad en 2026</small>}</div></>}
        {page===1&&<><p>TUS MEJORES NOTAS</p><h3>Los discos que destacaste.</h3><div className={styles.personalCovers}>{(personal.topAlbums||personal.topReleases).slice(0,6).map((r,i)=><div key={r.id}><GenreArtwork genre={r.genres?.[0]||'Pop'} size={75} className={styles.miniSleeveVinyl}/><CoverImage src={r.image} alt={r.title} sizes="220px"/><span>0{i+1} <b>{r.score.toFixed(1)}</b></span></div>)}</div><p className={styles.posterCaption}>Ordenados por tu promedio ponderado.</p></>}
        {page===2&&<><p>TU MAPA MUSICAL</p><h3>Sonaron en tus reseñas.</h3><div className={styles.personalGenres}>{personal.genres.slice(0,4).map(genre=><div key={genre.name}><GenreArtwork genre={genre.name} size={105} animated/><strong>{genre.name}</strong><span>{genre.count} releases</span></div>)}</div><p className={styles.posterCaption}>{personal.genres.length?'Un release puede tener más de un género.':'Todavía no hay géneros suficientes para mostrar.'}</p></>}
        {page===3&&<><p>MES A MES</p><h3>Así fue tu año.</h3><div className={styles.monthChart} data-personal-months role="img" aria-label={displayMonths.map(m=>`${monthNames[m.month-1]}: ${m.count} reseñas`).join(', ')}>{displayMonths.map(m=><div key={m.month}><b>{m.count||''}</b><i style={{height:`${Math.max(2,m.count/peak*170)}px`}}/><span>{monthNames[m.month-1]}</span></div>)}</div><div className={styles.personalMini}><div><UiIcon name="calendar"/><b>{personal.activeDays}</b><span>días con reseñas</span></div><div><UiIcon name="flame"/><b>{personal.longestStreak}</b><span>días de mejor racha</span></div></div><p className={styles.posterCaption}>Desde julio, cuando comenzó Musiclub.</p></>}
        {page===4&&<><p>ARTISTAS Y CANCIONES</p><h3>Los nombres de tu año.</h3><ol className={styles.artistList}>{personal.artists.map((artist,i)=><li key={artist.name}><b>0{i+1}</b><strong>{artist.name}</strong><span>{artist.count} {artist.count===1?'release':'releases'}</span></li>)}</ol>{personal.favorites.length>0&&<div className={styles.favoriteSongs}><h4><UiIcon name="heart"/>Entre tus favoritas</h4>{personal.favorites.slice(0,3).map((song,i)=><p key={i}><strong>{song.title}</strong><span>{song.artist}</span></p>)}</div>}<p className={styles.posterCaption}>Según tus reseñas y canciones favoritas.</p></>}
      </div><div className={styles.personalPosterFoot}><span><img src="/musiclub_logo_corchea.png" alt="" width="25" height="25"/>{personal.name}</span><strong>musiclub.org</strong></div>{!readOnly&&<button type="button" className={styles.chapterShare} onClick={()=>onShare({personal,theme,moment:annualChapterMoment(personal,page)})}><UiIcon name="share" size={21}/>Compartir este capítulo</button>}<div data-annual-icons="dark" className={styles.slideButtons}><button type="button" aria-label="Capítulo anterior de mi año" disabled={page===0} onClick={()=>setPage(v=>v-1)}><UiIcon name="arrowLeft"/></button><button type="button" aria-label="Siguiente capítulo de mi año" disabled={page===slides.length-1} onClick={()=>setPage(v=>v+1)}><UiIcon name="arrow"/></button></div></div>
    </div>}
    {personal.reviewCount>0&&<AnnualActivity stats={personal} personal/>}
  </section>;
}
export function AnnualPage(){
  const [chapter,setChapter]=useState('inicio');
  const [adminOpen,setAdminOpen]=useState(false);
  const [published,setPublished]=useState(false);
  useEffect(()=>{const check=()=>setPublished(annualIsPublished());check();const timer=setInterval(check,30000);document.addEventListener('visibilitychange',check);return()=>{clearInterval(timer);document.removeEventListener('visibilitychange',check);};},[]);
  const auth=useAuth(),[data,setData]=useState(null),[loading,setLoading]=useState(false),[error,setError]=useState(''),[retry,setRetry]=useState(0),[publicPreview,setPublicPreview]=useState(false),[paused,setPaused]=useState(false),[share,setShare]=useState(null);
  const [member,setMember]=useState(''),[members,setMembers]=useState([]),[memberError,setMemberError]=useState('');
  const [participation,setParticipation]=useState(null),[dismissedFor,setDismissedFor]=useState(null);
  useEffect(()=>{
    setParticipation(null);if(auth.loading||!auth.user?.id||auth.isAdmin||published)return;
    let active=true;const viewerId=auth.user.id;
    authenticatedFetch('/api/annual/2026/participation').then(async response=>{if(!response.ok)return;const result=await response.json();if(active&&typeof result.hasReviews==='boolean')setParticipation({viewerId,hasReviews:result.hasReviews});}).catch(()=>{});
    return()=>{active=false;};
  },[auth.loading,auth.user?.id,auth.isAdmin,published]);
  useEffect(()=>{setMember(new URL(window.location.href).searchParams.get('member')||'');},[]);
  useEffect(()=>{
    setMembers([]);setMemberError('');if(!auth.isAdmin||auth.loading)return;
    let active=true;
    authenticatedFetch('/api/annual/2026/preview').then(async response=>{const result=await response.json();if(!response.ok)throw new Error(result.error||'No pudimos cargar los miembros');if(active)setMembers(result.members||[]);}).catch(e=>{if(active)setMemberError(e.message);});
    return()=>{active=false;};
  },[auth.isAdmin,auth.user?.id,auth.loading,retry]);
  const previewMember=auth.isAdmin?member:'';
  const requestKey=`${auth.user?.id||'public'}:${previewMember}`;
  useEffect(()=>{
    setData(null);setError('');setShare(null);setLoading(false);if((!auth.isAdmin&&!published)||auth.loading)return;
    let active=true;const viewer=auth.user?.id||null,url='/api/annual/2026'+(previewMember?`?member=${encodeURIComponent(previewMember)}`:'');setLoading(true);
    previews.read(requestKey,async()=>{const response=await (viewer?authenticatedFetch(url):fetch(url));const result=await response.json();if(!response.ok)throw new Error(result.error||'No pudimos abrir la edición');return result;}).then(result=>{if(active&&result.viewerId===viewer&&(result.previewId||'')===previewMember)setData(result);}).catch(e=>{if(active)setError(e.message);}).finally(()=>{if(active)setLoading(false);});return()=>{active=false;};
  },[auth.isAdmin,auth.user?.id,auth.loading,published,retry,previewMember,requestKey]);
  const allowed=(auth.isAdmin||published)&&!!data&&data.viewerId===(auth.user?.id||null)&&(data.previewId||'')===previewMember;
  const visible=allowed&&!publicPreview;
  const personalRankingVisible=!auth.user||Number(data?.personal?.reviewCount)>=2;
  const noReviews=allowed?data.personal?.reviewCount===0:!auth.isAdmin&&!published&&participation?.viewerId===auth.user?.id&&participation?.hasReviews===false;
  const closeWelcome=()=>setDismissedFor(requestKey);
  const exploreEdition=()=>{closeWelcome();const id=visible?'seleccion':'adelanto';setChapter(id);document.getElementById(id)?.scrollIntoView({behavior:'smooth',block:'start'});};

  const retryLoad=()=>{previews.invalidate(requestKey);setRetry(v=>v+1);};
  const selectMember=value=>{setAdminOpen(false);setMember(value);setShare(null);setPublicPreview(false);const url=new URL(window.location.href);if(value)url.searchParams.set('member',value);else url.searchParams.delete('member');url.hash='mi-2026';window.history.replaceState(null,'',url);setChapter('mi-2026');};
  return <AnnualJourney enabled={visible}><div className={styles.root} data-annual-icons="light" data-private={visible} data-admin={auth.isAdmin} data-opening={chapter==='inicio'||!visible&&chapter==='adelanto'}>
    <EditionNav preview={visible} paused={paused} onToggle={()=>setPaused(v=>!v)} chapter={chapter} publicPreview={publicPreview} personalRankingVisible={personalRankingVisible} adminOpen={adminOpen} previewName={previewMember?(data?.personal?.name||members.find(m=>m.id===previewMember)?.name||'Miembro'):''} onAdmin={auth.isAdmin?()=>setAdminOpen(true):undefined}/>
    {auth.isAdmin&&adminOpen&&<AdminPanel onClose={()=>setAdminOpen(false)}><span><UiIcon name="shield"/>{previewMember?`VISTA DE ${data?.personal?.name||members.find(m=>m.id===previewMember)?.name||'MIEMBRO'} · SÓLO LECTURA`:'VISTA PREVIA · SÓLO ADMINISTRADORES'}</span><div><label className={styles.memberPreview}>Ver como<select aria-label="Ver Musiclub 2026 como" value={previewMember} onChange={e=>selectMember(e.target.value)}><option value="">Mi edición</option>{previewMember&&!members.some(m=>m.id===previewMember)&&<option value={previewMember}>Miembro seleccionado</option>}{members.filter(m=>m.id!==auth.user?.id).map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</select></label><button type="button" onClick={()=>setPublicPreview(v=>!v)}>{publicPreview?'Volver a la vista previa':'Ver Próximamente'}<UiIcon name="eye"/></button><button type="button" onClick={retryLoad} disabled={loading}><UiIcon name="repeat"/>Actualizar datos</button></div>{memberError&&<small role="alert">{memberError}</small>}</AdminPanel>}
    {loading&&<p role="status" className={styles.loadNotice}>Preparando tu edición del año…</p>}
    {error&&(auth.isAdmin||published)&&<p role="alert" className={styles.loadNotice}>{error}<button type="button" onClick={retryLoad}>Reintentar</button></p>}
    <Motion paused={paused} onChapter={setChapter} key={visible?'preview':'public'}>{!visible?<AnnualComingSoon/>:<>
      <AnnualArtOpening next="bienvenida"/><AnnualWelcome name={data.personal?.name} personalRankingVisible={personalRankingVisible} paused={paused}/>
      {auth.user?personalRankingVisible&&<AnnualPersonalRanking personal={data.personal} onShare={previewMember?undefined:setShare}/>:<section id="mi-ranking" className={styles.welcome}><Label icon="user">TU RANKING PERSONAL</Label><h2>Tu ranking empieza contigo.</h2><p>Entra a tu cuenta para ver los álbumes de 2026 que mejor calificaste.</p><button type="button" onClick={auth.loginWithGoogle} className={styles.primary}>Ver mi año <UiIcon name="arrow"/></button></section>}
      {personalRankingVisible&&auth.user&&<AnnualRankingBridge name={data.personal?.name}/>}
      <AnnualCollection selection={data.selection} onShare={setShare}/>
      <ClubSection club={data.club}/><AnnualPodium members={data.leaders} onShare={setShare}/><AnnualWorld yearbook={data.yearbook} playlists={data.playlists} onShare={setShare}/>{auth.user?<PersonalSection key={previewMember||'self'} personal={data.personal} onShare={setShare} readOnly={!!previewMember}/>:<section id="mi-2026" className={styles.personal}><h2>Tu año, disco por disco.</h2><p>Entra a tu cuenta para descubrir tu edición personal.</p><button type="button" onClick={auth.loginWithGoogle} className={styles.primary}>Entrar a Musiclub <UiIcon name="arrow"/></button></section>}
      <section id="hasta-pronto" data-annual-scene data-stop-label="Nos queda mucho por escuchar" className={styles.ending}><img src="/musiclub_logo_corchea.png" alt="" width="58" height="58"/><h2>Nos queda mucho<br/>por escuchar.</h2><Link href="/catalogo" data-annual-icons="dark" className={styles.primary}>Volver al catálogo <UiIcon name="arrow"/></Link></section>
    </>}<Footer showAd={false}/></Motion>
    <AnnualJourneyControls enabled={visible}/>
    {visible&&share&&<AnnualShare personal={share.personal} moment={share.moment} release={share.release} podium={share.podium} scope={share.scope} initialTheme={share.theme} onClose={()=>setShare(null)}/>}
    {noReviews&&dismissedFor!==requestKey&&<AnnualNoReviews key={requestKey} name={data?.personal?.name||auth.user?.user_metadata?.full_name||''} onClose={closeWelcome} onExplore={exploreEdition}/>}
  </div></AnnualJourney>;
}
