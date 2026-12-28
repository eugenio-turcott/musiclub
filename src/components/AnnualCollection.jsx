'use client';
import {displayScore} from '../utils/displayScore.mjs';

import Link from 'next/link';
import {memo,useCallback,useMemo,useState} from 'react';
import {UiIcon} from './UiIcon';
import {GenreArtwork} from './GenreArtwork';
import {CoverImage} from './CoverImage';
import {AnnualKineticText} from './AnnualMoments';
import {annualReleaseDateLabel,annualPersonalRankingCopy} from '../utils/annualPresentation.mjs';
import genres from '../utils/genreCatalog.cjs';
import {getReleaseUrl} from '../utils/ratingUtils';
import styles from '../views/AnnualPage.module.css';
import rail from './AnnualCollection.module.css';
const pathFor=r=>r.catalogPath||(r.catalogId?getReleaseUrl({id:r.catalogId,album_name:r.title,artist_name:r.artist,release_type:r.release_type}):`/catalogo?${new URLSearchParams({q:`${r.title} ${r.artist}`,tab:'releases'})}`);

const ReleaseCard=memo(function ReleaseCard({release,index,scope,collectionId,message,onShare}){
  const [official,setOfficial]=useState(false),genre=(genres.normalizeGenres([release.genre])[0]||release.genre||'Música').replace(/\br&b\b/gi,'R&B'),stats=release.stats;
  return <article id={`release-${collectionId}-${release.id}`} data-rank={release.rank} data-long-title={release.title.length>75} className={`${styles.releaseCard} ${rail.card}`} style={{'--scene-color':['#ed9dbe','#a3dfcf','#d0c1eb','#eed47f'][index%4]}}>
    <details className={rail.mobileSleeve} data-mobile-sleeve>
      <summary aria-label={`Ver detalles del puesto ${release.rank}: ${release.title}`}>
        <span className={rail.mobileCover}><CoverImage src={release.cover} alt="" sizes="(max-width: 760px) 86vw, 1px"/></span>
        <b className={rail.mobileRank}>#{String(release.rank).padStart(2,'0')}</b>
        <span className={rail.mobileTitle}><strong>{release.title}</strong><span>{release.artist}</span></span>
        <UiIcon name="arrowDown" className={rail.mobileReveal} size={21}/>
      </summary>
      <div className={rail.mobileLiner}>
        <div className={rail.mobileMeta}><span>{genre}</span><time dateTime={release.releaseDate||undefined}>{annualReleaseDateLabel(release)}</time></div>
        <dl><div><dt>{scope==='personal'?'Tu nota':'Nota del club'}</dt><dd>{stats?.meanScore==null?'—':displayScore(stats.meanScore.toFixed(2))}</dd></div>
          <div><dt>{scope==='personal'?'Calificadas':'Reseñas'}</dt><dd>{scope==='personal'?stats?.trackRatingCount??0:stats?.reviewCount??0}</dd></div>
          <div><dt>Pistas</dt><dd>{stats?.trackCount??'—'}</dd></div></dl>
        {stats?.favoriteTrack&&<p><UiIcon name="heart" size={18}/> <span><small>{scope==='personal'?'Tu canción favorita':'Favorita del club'}</small><strong>{stats.favoriteTrack.name}</strong></span></p>}
        <div className={rail.mobileActions}><Link href={pathFor(release)}>{scope==='personal'?'Ver tu reseña':'Ver álbum'} <UiIcon name="arrow" size={18}/></Link>
          {onShare&&<button type="button" aria-label={`Compartir el puesto de ${release.title}`} onClick={()=>onShare({release,scope,theme:'paper'})}><UiIcon name="share" size={20}/> Compartir</button>}</div>
      </div>
    </details>
    <span data-genre-backdrop className={styles.releaseBackdrop} style={{"--genre-length":Math.max(6,Array.from(genre||"Música").length)}} aria-hidden="true">{genre}</span>
    <div className={styles.releaseArt}>{official?<CoverImage src={release.cover} alt={`Portada de ${release.title}`} sizes="(max-width: 600px) 72vw, 400px"/>:<div className={styles.sleeve}><GenreArtwork genre={genre} size={340} animated rotateLabel className={styles.sleeveVinyl}/><div className={styles.sleeveFront}><CoverImage src={release.cover} alt={`Portada de ${release.title}`} sizes="(max-width: 700px) 64vw, 480px"/></div></div>}<span className={styles.genreArt}><GenreArtwork genre={genre} size={100} animated rotateLabel/></span><button type="button" onClick={()=>setOfficial(v=>!v)} aria-label={`${official?'Ver edición Musiclub':'Ver portada original'} de ${release.title}`} className={styles.artToggle}><UiIcon name={official?'disc':'image'} size={25}/>{official?'Edición Musiclub':'Portada'}</button></div>
    <div className={styles.releaseCopy}>
      <div className={rail.rank}><span>#{String(release.rank).padStart(2,'0')}</span><div><UiIcon name={release.rank===1?'crown':scope==='personal'?'user':'disc'} size={32}/><strong>{scope==='global'?'PANORAMA GLOBAL':scope==='personal'?'TU RANKING PERSONAL':'RANKING DEL CLUB'}<small>{genre}</small></strong></div></div>
      <div className={styles.releaseMeta}><UiIcon name="calendar" size={26}/><time dateTime={release.releaseDate||undefined}>{annualReleaseDateLabel(release)}</time></div>
      <h3><AnnualKineticText>{release.title}</AnnualKineticText></h3><p className={styles.artist}>{release.artist}</p>
      {scope==='personal'&&message&&index===0&&<p className={rail.personalMessage}>{message}</p>}
      <div className={rail.stats} aria-label={`Estadísticas de ${release.title}`}>
        {scope==='global'?<><div><UiIcon name="globe"/><strong>{release.global?.user?.score??'—'}<small>/100</small></strong><span>Valoración externa</span></div><div><UiIcon name="users"/><strong>{release.global?.user?.countDisplay||'—'}</strong><span>valoraciones fuera de Musiclub</span></div><div><UiIcon name="star"/><strong>{stats?.meanScore==null?'—':displayScore(stats.meanScore.toFixed(2))}<small>/10</small></strong><span>Musiclub · {stats?stats.reviewCount+(stats.reviewCount===1?' reseña':' reseñas'):'no disponible'}</span></div></>:<><div><UiIcon name="star"/><strong>{stats?.meanScore==null?'—':displayScore(stats.meanScore.toFixed(2))}<small>/10</small></strong><span>{scope==='personal'?'tu nota':'nota del club'}</span></div><div><UiIcon name={scope==='personal'?'headphones':'review'}/><strong>{scope==='personal'?stats?.trackRatingCount??0:stats?stats.reviewCount:'—'}</strong><span>{scope==='personal'?'tracks que calificaste':stats?.reviewCount===1?'reseña':'reseñas'}</span></div><div><UiIcon name="music"/><strong>{stats?.trackCount??'—'}</strong><span>{stats?.trackCount===1?'track del release':'tracks del release'}</span></div></>}
      </div>
      {stats?.favoriteTrack?<div className={rail.favorite}><UiIcon name="heart"/><span>{scope==='personal'?'Tu canción favorita':'Favorita del club'}<strong>{stats.favoriteTrack.name}</strong></span>{scope!=='personal'&&<b>{stats.favoriteTrack.count} {stats.favoriteTrack.count===1?'voto':'votos'}</b>}</div>:scope!=='personal'&&<p className={rail.note}>{stats?.reviewCount?'Todavía no hay una canción favorita registrada.':stats?'Aún sin reseñas del club. Tu opinión puede ser la primera.':'Las estadísticas del club no están disponibles.'}</p>}
      <div className={styles.releaseActions}><Link href={pathFor(release)}>{scope==='personal'?'Ver tu reseña':'Escuchar y reseñar'} <UiIcon name="arrow" size={28}/></Link>{onShare?<button type="button" className={rail.shareRank} aria-label={`Compartir el puesto de ${release.title}`} onClick={()=>onShare({release,scope,theme:'paper'})}><UiIcon name="share" size={23}/><span>Compartir</span></button>:<span className={rail.year}>{scope==='global'?'Datos externos + Musiclub':scope==='personal'?'Tus notas · 2026':'Musiclub · 2026'}</span>}</div>
    </div>
  </article>;
});
export function AnnualCollection({selection=[],id='seleccion',scope='club',title='El ranking del club',subtitle='Álbumes de 2026 · Nota ponderada',message,onShare}){
  const ranked=useMemo(()=>selection.map((r,i)=>({...r,rank:r.rank||i+1})).sort((a,b)=>b.rank-a.rank),[selection]);
  const chapter=scope==='personal'?'mi-ranking':scope==='global'?'panorama':'seleccion';
  return <section id={id} data-annual-scene data-chapter={chapter} data-scope={scope} data-ranking-layout="vertical-journey" className={rail.collection} aria-label={`${title}, del último puesto al primero`}>
    <header id={`${id}-introduccion`} data-annual-stop data-chapter={chapter} data-stop-label={title} className={rail.intro}><UiIcon name={scope==='personal'?'user':'users'} size={42}/><p>LOS ÁLBUMES DE 2026</p><h2><AnnualKineticText>{title}</AnnualKineticText></h2><p>{subtitle}</p><p>{message||'Cada disco tiene su momento. Baja para descubrirlos, del último puesto al primero.'}</p>{ranked.length?<a href={`#${id}-puesto-${ranked[0].rank}`}>Entrar al ranking <UiIcon name="arrowDown"/></a>:<Link href="/catalogo">Encontrar un álbum <UiIcon name="search"/></Link>}</header>
    {ranked.map((release,i)=>{const nextId=i<ranked.length-1?`${id}-puesto-${ranked[i+1].rank}`:scope==='personal'?'seleccion':'club';return <section key={release.id} id={`${id}-puesto-${release.rank}`} data-annual-stop data-chapter={chapter} data-stop-label={`#${release.rank} · ${release.title}`} className={rail.stop} style={{'--scene-color':['#ed9dbe','#a3dfcf','#d0c1eb','#eed47f'][i%4]}}>
      <div className={rail.toolbar} data-ranking-toolbar><span><UiIcon name="disc"/><strong>{title}</strong></span><small>#{release.rank} de {ranked.length}</small></div>
      <ReleaseCard release={release} index={i} scope={scope} collectionId={id} onShare={onShare}/>
      <a className={rail.next} href={`#${nextId}`}>{i<ranked.length-1?'Siguiente disco':'Continuar el año'} <UiIcon name="arrowDown"/></a>
    </section>;})}
  </section>;
}

export function AnnualPersonalRanking({personal,onShare}){
  const share=useCallback(payload=>onShare?.({...payload,personal}),[onShare,personal]);
  const ranking=personal?.albumRanking,copy=annualPersonalRankingCopy(ranking?.total||0,personal?.name||'');
  return <AnnualCollection id="mi-ranking" scope="personal" selection={ranking?.releases||[]} title={copy.title} subtitle={copy.subtitle} message={personal?copy.message:'No pudimos cargar tus álbumes de 2026. Puedes reintentar desde Actualizar datos.'} onShare={onShare?share:undefined}/>;
}
