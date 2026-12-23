'use client';
import Link from 'next/link';
import {Fragment} from 'react';
import {AnnualVideoScene} from './AnnualVideoScene';
import {CoverImage} from './CoverImage';
import {UiIcon} from './UiIcon';
import {AnnualKineticText} from './AnnualMoments';
import {displayScore} from '../utils/displayScore.mjs';
import {getReleaseUrl} from '../utils/ratingUtils';
import styles from './AnnualWorldAtlas.module.css';
export function AnnualWorldAtlas({releases=[],research,onShare}){
 if(!releases.length)return null;
 return <section id="panorama" data-annual-scene data-chapter="panorama" data-annual-icons="light" data-ranking-layout="critical-journey" className={styles.atlas}>
 <header id="panorama-introduccion" data-annual-stop data-chapter="panorama" data-stop-label="El mundo en veinte discos"><p><UiIcon name="globe" size={32}/>FUERA DEL CLUB · LA MIRADA DE LA CRÍTICA</p><h2><AnnualKineticText>El mundo en veinte discos.</AnnualKineticText></h2><p>Veinte álbumes de 2026 que destacaron en las listas anuales de la crítica. Una biblioteca para seguir explorando.</p></header>
 <div className={styles.library}>{releases.map((r,i)=>{const path=r.catalogPath||getReleaseUrl({id:r.catalogId,album_name:r.title,artist_name:r.artist,release_type:r.release_type});return <Fragment key={r.id}><section id={`panorama-puesto-${i+1}`} data-annual-stop data-chapter="panorama" data-stop-label={`El mundo · #${i+1} · ${r.title}`} data-critical-rank={i+1} className={i<3?styles.headliner:''}><article><Link href={path} className={styles.art} aria-label={`Explorar puesto ${i+1}: ${r.title}`}><CoverImage src={r.cover} alt={`Portada de ${r.title}`} sizes="(max-width:760px) 90vw,520px"/><b>{String(i+1).padStart(2,'0')}</b></Link><div className={styles.copy}><strong className={styles.position}>#{String(i+1).padStart(2,'0')}<small>LA MIRADA DE LA CRÍTICA</small></strong><span>{r.genre} · 2026</span><h3>{r.title}</h3><p>{r.artist}</p><div className={styles.note}><UiIcon name="star" size={17}/><strong>{displayScore(r.stats?.meanScore?.toFixed(2))||'—'}</strong><small>Musiclub · {r.stats?.reviewCount||0} reseñas</small></div><div className={styles.actions}>{r.video&&<a href={`#panorama-video-${i+1}`}><UiIcon name="play" size={19}/>Ver vídeo</a>}<Link href={path}>{r.catalogId?'Ver álbum':'Escuchar álbum'}<UiIcon name="arrow" size={19}/></Link><button type="button" onClick={()=>onShare?.({release:r,scope:'global',theme:'mint'})} aria-label={`Compartir el puesto de ${r.title}`}><UiIcon name="share" size={19}/></button></div></div></article></section>{r.video&&<AnnualVideoScene release={r} id={`panorama-video-${i+1}`} chapter="panorama" previousId={`panorama-puesto-${i+1}`} nextId={i<releases.length-1?`panorama-puesto-${i+2}`:"eps"} scope="global"/>}</Fragment>;})}</div>
 {research&&<details className={styles.method}><summary>Cómo se eligieron estos veinte discos<UiIcon name="arrowDown" size={20}/></summary><p>{research.method}</p><a href={research.url} target="_blank" rel="noreferrer">Consultar el consenso de crítica · corte {research.asOf}<UiIcon name="arrow" size={19}/></a><p>Las notas del club se muestran como contexto; no cambian el orden de esta selección.</p></details>}
 </section>;
}
