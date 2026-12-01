'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {CoverImage} from './CoverImage';
import {UiIcon} from './UiIcon';
import {getReleaseUrl} from '../utils/ratingUtils';
import styles from './SuggestedReleases.module.css';

export function SuggestedReleases({album}){
 const [result,setResult]=useState({id:null,rows:[]});
 const [visible,setVisible]=useState(8);
 useEffect(()=>{
  if(!album?.id)return;
  setVisible(8);
  const controller=new AbortController();
  fetch(`/api/catalog/related?id=${encodeURIComponent(album.id)}`,{signal:controller.signal})
   .then(r=>r.ok?r.json():Promise.reject()).then(data=>setResult({id:album.id,rows:data.albums||[]})).catch(()=>{});
  return()=>controller.abort();
 },[album?.id]);
 if(result.id!==album?.id||!result.rows.length)return null;
 return <section className={styles.section} aria-labelledby="suggested-releases-title">
  <header><span className={styles.icon}><UiIcon name="layers"/></span><div><small>OTRAS FORMAS DE ESCUCHARLO</small><h2 id="suggested-releases-title">Releases Sugeridos</h2><p>Las ediciones, los sencillos y las versiones que conectan con este release.</p></div></header>
  <div id="suggested-releases-grid" className={styles.grid}>{result.rows.slice(0,visible).map(a=><article key={a.id}>
   <Link href={getReleaseUrl(a)} className={styles.art} prefetch={false} aria-label={`Ver ${a.album_name}, de ${a.artist_name}`}><CoverImage src={a.image_url} alt={`Portada de ${a.album_name}`} sizes="(max-width: 620px) 45vw, (max-width: 1000px) 30vw, 220px"/><span><UiIcon name="arrow"/></span></Link>
   <small>{a.relationship}</small><h3><Link href={getReleaseUrl(a)} prefetch={false}>{a.album_name}</Link></h3><p>{a.artist_name}</p><span className={styles.meta}>{a.release_year||a.release_date?.slice(0,4)} · {a.release_type==='ALBUM'?'Álbum':a.release_type==='SENCILLO'?'Sencillo':a.release_type}</span>
  </article>)}</div>
  {visible<result.rows.length&&<button type="button" className={styles.more} aria-controls="suggested-releases-grid" onClick={()=>setVisible(count=>count+8)}>Ver más releases relacionados <UiIcon name="arrowDown"/></button>}
 </section>;
}
