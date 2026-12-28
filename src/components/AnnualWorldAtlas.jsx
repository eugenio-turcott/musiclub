'use client';

import Link from 'next/link';
import {CoverImage} from './CoverImage';
import {UiIcon} from './UiIcon';
import {AnnualKineticText} from './AnnualMoments';
import {displayScore} from '../utils/displayScore.mjs';
import {getReleaseUrl} from '../utils/ratingUtils';
import styles from './AnnualWorldAtlas.module.css';

function CriticalRecord({release,rank,onShare}){
 const path=release.catalogPath||getReleaseUrl({id:release.catalogId,album_name:release.title,artist_name:release.artist,release_type:release.release_type});
 const score=displayScore(release.stats?.meanScore?.toFixed(2));
 return <article id={`panorama-puesto-${rank}`} data-critical-rank={rank} className={styles.record}>
   <Link href={path} className={styles.art} aria-label={`Explorar puesto ${rank}: ${release.title}`}>
     <CoverImage src={release.cover} alt={`Portada de ${release.title}`} sizes={rank===1?'(max-width:600px) 90vw,450px':'(max-width:600px) 42vw,320px'}/>
     <b aria-hidden="true">#{String(rank).padStart(2,'0')}</b>
   </Link>
   <div className={styles.copy}>
     {rank===1&&<span className={styles.winner}><UiIcon name="crown" size={16}/> El #1 de la crítica</span>}
     <span className={styles.genre}>{release.genre} · 2026</span>
     <h3>{release.title}</h3>
     <p>{release.artist}</p>
     <div className={styles.actions}>
       <Link href={path}>{release.catalogId?'Ver álbum':'Explorar álbum'}<UiIcon name="arrow" size={16}/></Link>
       <button type="button" onClick={()=>onShare?.({release,scope:'global',theme:'mint'})} aria-label={`Compartir el puesto de ${release.title}`}><UiIcon name="share" size={19}/></button>
     </div>
     {score&&<div className={styles.note}><UiIcon name="star" size={15}/><strong>{score}</strong><small>Musiclub · {release.stats?.reviewCount||0} reseñas</small></div>}
   </div>
 </article>;
}

export function AnnualWorldAtlas({releases=[],research,onShare}){
 if(!releases.length)return null;
 const countdown=releases.map((release,index)=>({release,rank:index+1})).reverse();
 const winner=countdown.pop();
 const rows=Array.from({length:Math.ceil(countdown.length/2)},(_,index)=>countdown.slice(index*2,index*2+2));
 return <section id="panorama" data-annual-scene data-chapter="panorama" data-annual-icons="dark" data-ranking-layout="critical-journey" className={styles.atlas}>
   <header id="panorama-introduccion" data-annual-stop data-chapter="panorama" data-stop-label="El mundo en veinte discos">
     <div><p className={styles.kicker}><UiIcon name="globe" size={30}/> FUERA DEL CLUB · LA MIRADA DE LA CRÍTICA</p>
       <h2><AnnualKineticText>El mundo en veinte discos.</AnnualKineticText></h2>
       <p>Veinte álbumes de 2026 que destacaron en las listas anuales de la crítica.</p>
       <a href={`#panorama-${rows[0]?`fila-${rows[0][0].rank}`:'final'}`}>Del #{releases.length} al #1 <UiIcon name="arrowDown" size={20}/></a>
     </div>
     <span className={styles.decorativeDisc} aria-hidden="true"/>
   </header>
   <div className={styles.library}>{rows.map((row)=>{
     const first=row[0].rank,last=row.at(-1).rank;
     return <section key={first} id={`panorama-fila-${first}`} data-annual-stop data-chapter="panorama" data-stop-label={`El mundo · #${first}${first!==last?` a #${last}`:''}`} className={styles.row}>
       {row.map(item=><CriticalRecord key={item.rank} {...item} onShare={onShare}/>)}
     </section>;
   })}
     <section id="panorama-final" data-annual-stop data-chapter="panorama" data-stop-label={`El mundo · #1 · ${winner.release.title}`} className={styles.finale}>
       <CriticalRecord {...winner} onShare={onShare}/>
     </section>
   </div>
   {research&&<details className={styles.method}><summary>Cómo se eligieron estos veinte discos<UiIcon name="arrowDown" size={20}/></summary><p>{research.method}</p><a href={research.url} target="_blank" rel="noreferrer">Consultar el consenso de crítica · corte {research.asOf}<UiIcon name="arrow" size={19}/></a><p>Las notas del club se muestran como contexto.</p></details>}
 </section>;
}
