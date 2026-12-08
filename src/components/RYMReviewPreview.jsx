'use client';
import {useEffect,useState} from 'react';
import {createPortal} from 'react-dom';
import {useDialogFocus} from '../hooks/useDialogFocus';
import {authenticatedFetch} from '../services/authenticatedFetch';
import {CoverImage} from './CoverImage';
import {UiIcon} from './UiIcon';
import styles from './RYMReviewPreview.module.css';
const criteria=[['Producción','sliders'],['Composición','music'],['Letras','review'],['Originalidad','bulb'],['Cohesión','link'],['Replay Value','repeat']];

export function RYMReviewPreview({actorId,targetId,reviewId,name='Integrante',onClose}){
 const [data,setData]=useState(null),[error,setError]=useState('');
 const ref=useDialogFocus(true,onClose);
 useEffect(()=>{
  let active=true;const controller=new AbortController();setData(null);setError('');
  authenticatedFetch(`/api/imports/rym/preview?reviewId=${encodeURIComponent(reviewId)}`,{signal:controller.signal,headers:{'X-Musiclub-Account':actorId,'X-Musiclub-RYM-Target':targetId}})
   .then(async response=>{const body=await response.json();if(!response.ok)throw new Error(body.error||'No pudimos cargar la vista previa.');if(active)setData(body.preview);})
   .catch(e=>{if(active)setError(e.message);});
  return()=>{active=false;controller.abort();};
 },[actorId,targetId,reviewId]);
 return createPortal(<div className={styles.overlay} onClick={e=>{if(e.target===e.currentTarget)onClose();}}>
  <section className={styles.dialog} role="dialog" aria-modal="true" aria-label={`Reseña pendiente de ${name} · Sólo lectura`} aria-describedby="rym-preview-notice" ref={ref}>
   <header className={styles.toolbar}><span><UiIcon name="lock"/>Vista previa administrativa</span><button type="button" onClick={onClose} aria-label="Cerrar vista previa"><UiIcon name="close"/>Cerrar</button></header>
   <p id="rym-preview-notice" className={styles.notice}>Sólo lectura · Estás viendo la nota importada de <strong>{name}</strong>. Esta vista no modifica reseñas ni borradores y no permite guardar.</p>
   {error?<p role="alert" className={styles.error}>{error}</p>:!data?<p role="status">Cargando la reseña pendiente…</p>:<>
    <div className={styles.hero}><CoverImage src={data.image} alt={`Portada de ${data.title}`} sizes="120px"/><div><small>HISTORIAL DE {name.toLocaleUpperCase('es')}</small><h2 translate="no">{data.title}</h2><p translate="no">{data.artist}</p><span className={styles.status}>Pendiente de completar</span></div><div className={styles.score}><small>{data.single?'Nota de la única canción':'Calificación General'}</small><strong><UiIcon name="star"/>{data.single?data.tracks[0]?.rating:data.general}<small>/10</small></strong><span>Nota original de RYM</span></div></div>
    {data.single?<p className={styles.notice}>Este release tiene una sola canción: su nota se aplica al track. No lleva criterios ni favorita.</p>:<section aria-label="Criterios sin completar"><h3>Sus criterios, pendientes de completar</h3><dl className={styles.criteria}>{criteria.map(([label,icon])=><div key={label}><UiIcon name={icon}/><dt>{label}</dt><dd>Sin calificar</dd></div>)}<div className={styles.general}><UiIcon name="star"/><dt>General</dt><dd>{data.general}<small>/10</small></dd></div></dl></section>}
    <section className={styles.tracks} aria-label="Canciones de la reseña pendiente"><h3>{data.totalTracks} {data.totalTracks===1?'canción':'canciones'} · {data.single?'Nota importada':'Sin calificar'}</h3>{data.tracks.map((track,index)=><div key={`${track.disc}:${index}`}>
     {(data.tracks.some(t=>t.disc>1))&&(index===0||data.tracks[index-1].disc!==track.disc)&&<h4>Disco {track.disc}</h4>}
     <div className={styles.track}><span>#{track.number}</span><b translate="no">{track.name}</b><span>{track.rating===null?'Sin calificar':`${track.rating}/10`}</span></div>
    </div>)}</section>
    {data.comment&&<section className={styles.comment} aria-label="Comentario importado"><h3>Sus palabras desde RYM</h3><p>{data.comment}</p></section>}
    {!data.single&&<p className={styles.caption}>Estado de ánimo y canción favorita: sin elegir. La importación no los inventa.</p>}
    <footer className={styles.footer}><UiIcon name="lock"/>Historial privado · Sin XP ni actividad nueva de 2026</footer>
   </>}
  </section>
 </div>,document.body);
}
