'use client';
import {useState} from 'react';
import Link from 'next/link';
import {CoverImage} from './CoverImage';
import {GenreArtwork} from './GenreArtwork';
import {UiIcon} from './UiIcon';
import {AnnualKineticText} from './AnnualMoments';
import {displayScore} from '../utils/displayScore.mjs';
import {getReleaseUrl} from '../utils/ratingUtils';
import styles from './AnnualWorldAtlas.module.css';
export function AnnualWorldAtlas({releases=[],onShare}){
 const [index,setIndex]=useState(0),r=releases[index]||releases[0];if(!r)return null;
 const choose=i=>{setIndex(i);document.getElementById('panorama')?.scrollIntoView({behavior:'instant',block:'start'});};
 const path=r.catalogPath||getReleaseUrl({id:r.catalogId,album_name:r.title,artist_name:r.artist,release_type:r.release_type});
 return <section id="panorama" data-annual-scene data-chapter="panorama" data-annual-icons="light" data-ranking-layout="atlas" className={styles.atlas}>
 <header><p><UiIcon name="globe" size={32}/>FUERA DEL CLUB · TU MAPA PARA EXPLORAR</p><h2><AnnualKineticText>El mundo en veinte discos.</AnnualKineticText></h2><p>Elige una portada. Cada disco abre otra ventana al año.</p></header>
 <div className={styles.layout}><article className={styles.detail} key={r.id} data-world-active={r.id}><div className={styles.art}><GenreArtwork genre={r.genre} size={380} animated rotateLabel/><CoverImage src={r.cover} alt={`Portada de ${r.title}`} sizes="(max-width:760px) 75vw,420px"/><b>#{r.rank||index+1}</b></div><div className={styles.copy}><span>{r.genre} · {r.releaseDate?.slice(0,4)||2026}</span><h3><AnnualKineticText>{r.title}</AnnualKineticText></h3><p>{r.artist}</p><dl><div><dt>Valoración externa</dt><dd>{r.global?.user?.score??'—'}<small>/100</small></dd></div><div><dt>Nota de Musiclub</dt><dd>{displayScore(r.stats?.meanScore?.toFixed(2))||'—'}<small>/10</small></dd></div></dl><p className={styles.context}>{r.global?.user?.countDisplay||'—'} valoraciones externas · {r.stats?.reviewCount??0} reseñas del club</p><div className={styles.actions}><Link href={path}>Escuchar y reseñar <UiIcon name="arrow"/></Link><button type="button" onClick={()=>onShare?.({release:r,scope:'global',theme:'mint'})} aria-label={`Compartir el puesto de ${r.title}`}><UiIcon name="share"/>Compartir</button></div></div></article>
 <div className={styles.map} role="group" aria-label="Elegir un álbum del panorama global">{releases.map((item,i)=><button type="button" key={item.id} aria-label={`Explorar puesto ${item.rank||i+1}: ${item.title}`} aria-pressed={i===index} onClick={()=>choose(i)}><CoverImage src={item.cover} alt="" sizes="(max-width:760px) 19vw,110px"/><b>{String(item.rank||i+1).padStart(2,'0')}</b></button>)}</div></div>
 </section>;
}
