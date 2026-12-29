'use client';

import {useEffect,useState} from 'react';
import Link from 'next/link';
import {useAuth} from '../hooks/useAuth';
import {useDialogFocus} from '../hooks/useDialogFocus';
import {authenticatedFetch} from '../services/authenticatedFetch';
import {UiIcon} from './UiIcon';
import styles from './PintadiscoAdmin.module.css';

const previews={original:'Original',gray:'Blanco y negro',ink:'Máscaras y tinta','easy-a':'Surco','easy-b':'Doble surco','easy-c':'Microsurco'};
const scoreTypes={total:'Similitud',shape:'Forma',color:'Color',composition:'Composición',zones:'Zonas',smallZones:'Zonas pequeñas',
  structure:'Estructura',layout:'Composición a gran escala',localColor:'Color local',wideColor:'Color a gran escala',edges:'Coincidencia de bordes',palette:'Distribución del color'};

function Metrics({score}){
  return <dl>{Object.entries({...score,...score.features}).filter(([key])=>scoreTypes[key])
    .map(([key,value])=><div key={key}><dt>{scoreTypes[key]}</dt><dd>{value}{['zones','smallZones'].includes(key)?'':'%'}</dd></div>)}</dl>;
}

function CoverDialog({row,view,onClose}){
  const dialog=useDialogFocus(true,onClose);
  const metrics=view==='metrics';
  return <div className={styles.overlay} onClick={event=>{if(event.target===event.currentTarget)onClose();}}>
    <section ref={dialog} role="dialog" aria-modal="true" aria-labelledby="guide-dialog-title" className={styles.dialog}>
      <header><div><h2 id="guide-dialog-title">{row.title}</h2><p>{row.artist} · {metrics?'Detalles de similitud':previews[view]}</p></div>
        <button type="button" onClick={onClose} aria-label="Cerrar vista previa"><UiIcon name="close"/></button></header>
      {metrics?<div className={styles.results}>
        <div className={styles.scoreHeader}><strong>{row.guide.similarity}%</strong><span>Microsurco reconstruido a color</span></div>
        <p><b>{row.guide.palette_size} colores</b> · Nivel {row.guide.level} · {row.guide.algorithm}</p>
        <p>Imagen original de {row.guide.readings.source?.width} × {row.guide.readings.source?.height} px. El porcentaje de la lista corresponde al parecido del Microsurco reconstruido con los colores de la paleta.</p>
        {Object.entries(row.guide.readings).filter(([key])=>previews[key]).map(([key,score])=><details key={key} open={key==='easy-c'?true:undefined}>
          <summary>{previews[key]} · {score.reconstruction?.total??score.total}% de similitud</summary>
          {score.reconstruction&&<><h3>Con los colores de la paleta</h3><Metrics score={score.reconstruction}/></>}
          {score.reconstruction&&<h3>Guía sin colorear</h3>}
          <Metrics score={score}/>
        </details>)}
      </div>:<div className={styles.comparison}>
        {view!=='original'&&<figure><img src={row.original} alt={`Portada original de ${row.title}`}/><figcaption>Original</figcaption></figure>}
        <figure><img src={view==='original'?row.original:row.assets.previews[view]} alt={`${previews[view]} de ${row.title}`}/><figcaption>{previews[view]}</figcaption></figure>
      </div>}
    </section>
  </div>;
}

export default function PintadiscoAdmin(){
  const {loading,isAdmin}=useAuth();
  const [page,setPage]=useState(0),[search,setSearch]=useState(''),[query,setQuery]=useState('');
  const [ready,setReady]=useState(true);
  const [result,setResult]=useState(null),[error,setError]=useState(''),[selected,setSelected]=useState(null);
  useEffect(()=>{
    if(!isAdmin)return;
    const controller=new AbortController();
    setResult(null);setError('');
    authenticatedFetch(`/api/pinta-el-disco/guias/admin?${new URLSearchParams({page,q:query,listas:ready?'1':'0'})}`,{signal:controller.signal})
      .then(async response=>{if(!response.ok)throw Error('No pudimos consultar las guías.');return response.json();})
      .then(data=>{if(!controller.signal.aborted)setResult(data);})
      .catch(failure=>{if(!controller.signal.aborted)setError(failure.message);});
    return ()=>controller.abort();
  },[isAdmin,page,query,ready]);
  if(loading)return <p role="status">Verificando acceso…</p>;
  if(!isAdmin)return <main className={styles.page}><h1>Acceso de administración</h1><p>Inicia sesión con una cuenta administradora.</p></main>;
  return <main className={styles.page}>
    <Link href="/admin">← Administración</Link>
    <h1>Guías de Pintadisco</h1>
    <form onSubmit={event=>{event.preventDefault();setPage(0);setQuery(search.trim());}}>
      <input type="search" aria-label="Buscar por título" placeholder="Buscar por título" value={search} onChange={event=>setSearch(event.target.value)}/>
      <button type="submit"><UiIcon name="search"/> Buscar</button>
      <button type="button" aria-pressed={ready} onClick={()=>{setPage(0);setReady(value=>!value);}}>Sólo preparadas</button>
    </form>
    {error&&<p role="alert">{error}</p>}
    {!result&&!error&&<p role="status">Cargando portadas…</p>}
    {result&&<div className={styles.list} aria-label="Portadas y guías">
      {result.rows.length===0&&<p>No se encontraron portadas.</p>}
      {result.rows.map(row=><article key={row.id} className={styles.row}>
        <div className={styles.identity}>
          {row.original&&<img src={row.original} width={47} height={47} alt="" loading="lazy"/>}
          <div><h2>{row.title}</h2><p>{row.artist}{row.assets?` · Nivel ${row.guide.level} · ${row.guide.palette_size} colores`:''}</p></div>
        </div>
        <div className={styles.buttons}>
          {row.original&&<button type="button" onClick={()=>setSelected({row,view:'original'})}>Original</button>}
          {row.assets?Object.keys(row.assets.previews).map(view=><button type="button" key={view} onClick={()=>setSelected({row,view})}>{previews[view]}</button>)
            :<span>{row.guide?.error||(!row.original?'Fuente de imagen no disponible':'Por preparar')}</span>}
        </div>
        {row.assets?<button type="button" className={styles.score} onClick={()=>setSelected({row,view:'metrics'})} aria-label={`${row.guide.similarity}% de similitud. Ver detalles de ${row.title}`}>{row.guide.similarity}%</button>:<span className={styles.score}>—</span>}
      </article>)}
    </div>}
    <nav className={styles.pagination} aria-label="Páginas de portadas">
      <button type="button" disabled={!page} onClick={()=>setPage(value=>value-1)}>Anterior</button>
      <span>Página {page+1}</span>
      <button type="button" disabled={!result?.hasMore} onClick={()=>setPage(value=>value+1)}>Siguiente</button>
    </nav>
    {selected&&<CoverDialog {...selected} onClose={()=>setSelected(null)}/>}
  </main>;
}
