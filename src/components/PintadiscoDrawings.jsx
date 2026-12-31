'use client';

import Link from 'next/link';
import {useEffect,useRef,useState} from 'react';
import {localCoverDrawings,readCoverDrawings,setMuseumExhibit,syncLocalCoverDrawing} from '../services/pintadiscoDrawings';
import {drawingModeLabel} from '../utils/pintadiscoDrawingDraft.mjs';
import {UiIcon} from './UiIcon';
import styles from './PintadiscoDrawings.module.css';

const percent = new Intl.NumberFormat('es-MX',{maximumFractionDigits:1});
const date = new Intl.DateTimeFormat('es-MX',{dateStyle:'medium'});

export function PintadiscoDrawings({owner}) {
  const [page,setPage] = useState(0);
  const [refresh,setRefresh] = useState(0);
  const [loading,setLoading] = useState(true);
  const [result,setResult] = useState({drawings:[],more:false});
  const [syncing,setSyncing] = useState(null);
  const [notice,setNotice] = useState('');
  const [error,setError] = useState('');
  const section = useRef(null);

  useEffect(()=>{
    if (window.location.hash==='#mis-partidas-pintadisco') section.current?.scrollIntoView({block:'start'});
  },[]);

  useEffect(()=>{
    const controller = new AbortController();
    const locals = page===0 ? localCoverDrawings(owner) : [];
    setError('');
    setLoading(true);
    readCoverDrawings({page},controller.signal).then(data=>{
      if (controller.signal.aborted) return;
      const list = new Map((data?.drawings || []).map(item=>[item.id,item]));
      const historical = new Map((data?.drawings || []).filter(item=>!item.preview && item.round_id)
        .map(item=>[item.round_id,item]));
      for (const local of locals) {
        const saved = list.get(local.id) || historical.get(local.round_id);
        if (saved?.preview && saved.completed && saved.updated_at>=local.updated_at) continue;
        if (saved) list.delete(saved.id);
        list.set(local.id,{...local,score:saved?.score,xp:saved?.xp,level:saved?.level});
      }
      setResult({drawings:[...list.values()].sort((a,b)=>b.updated_at.localeCompare(a.updated_at)),more:data?.more});
    }).catch(()=>{
      if (controller.signal.aborted) return;
      setResult({drawings:locals,more:false});
      setError('No pudimos cargar las partidas guardadas en tu cuenta.');
    }).finally(()=>{if (!controller.signal.aborted) setLoading(false);});
    return () => controller.abort();
  },[owner,page,refresh]);

  async function synchronize(id) {
    setSyncing(id);
    setNotice('');
    try {
      await syncLocalCoverDrawing(owner,id);
      setNotice('Dibujo guardado en tu cuenta.');
      setRefresh(value=>value+1);
    } catch (failure) {
      setNotice(failure.message);
    } finally {
      setSyncing(null);
    }
  }

  async function exhibit(item) {
    setSyncing(item.id);
    setNotice('');
    try {
      const updated = await setMuseumExhibit({id:item.id,revision:item.revision,publish:!item.published_at});
      setResult(current=>({...current,drawings:current.drawings.map(drawing=>drawing.id===item.id ? {...drawing,...updated} : drawing)}));
      setNotice(updated.published_at ? 'Tu dibujo ya está en el Museo.' : 'Tu dibujo se retiró del Museo.');
    } catch (failure) {
      setNotice(failure.message);
      setRefresh(value=>value+1);
    } finally {setSyncing(null);}
  }

  const {drawings,more} = result;
  return <section ref={section} id="mis-partidas-pintadisco" aria-label="Mis partidas de Pintadisco" className={styles.collection}>
    {loading ? <p role="status">Cargando tus partidas…</p> : <>
    {error&&<div role="alert" className={styles.notice}>{error} <button type="button" onClick={()=>setRefresh(value=>value+1)}>Reintentar</button></div>}
    {notice&&<div role="status" className={styles.notice}>{notice}</div>}
    {drawings.length>0 && <div className={styles.museumNote}>
      <span>Si exhibes un dibujo, será público junto con tu nombre, su nota y el modo.</span>
      <Link href="/pintadisco/museo">Ver Museo 3D <UiIcon name="arrow" size={16}/></Link>
    </div>}
    {!drawings.length && !error && <div className={styles.empty}>
      <UiIcon name="palette" size={39}/>
      <strong>Tus portadas aparecerán aquí</strong>
      <Link href="/pintadisco">Abrir Pintadisco <UiIcon name="arrow" size={17}/></Link>
    </div>}
    <div className={styles.grid}>
      {drawings.map(item=><article className={styles.card} key={item.id}>
        <div className={styles.art}>
          {item.preview || item.artwork ? <img src={item.preview || item.artwork}
            alt={item.preview ? `Tu dibujo de ${item.title}` : `Portada original de ${item.title || 'la partida'}`}
            width={144} height={144} loading="lazy"/> : <UiIcon name="disc" size={56}/>}
          {item.preview && item.artwork && <img className={styles.original} src={item.artwork} alt="" width={48} height={48} loading="lazy"/>}
          <span className={styles.badge} data-completed={item.completed}>{item.completed ? 'Terminada' : 'En curso'}</span>
        </div>
        <div className={styles.details}>
          <h3>{item.title || 'Portada de una partida anterior'}</h3>
          <p>{item.artist}</p>
          <small>{drawingModeLabel(item.mode,item.ruleset)}</small>
          {item.score != null && <div className={styles.grade}>
            <strong>{item.score}<small>/100</small></strong><span>+{percent.format(item.xp)} XP</span>
          </div>}
          {item.progress != null && <div className={styles.progress}>
            <label htmlFor={`painted-${item.id}`}>Lienzo pintado</label><strong>{percent.format(item.progress)}%</strong>
            <progress id={`painted-${item.id}`} max="100" value={item.progress}/>
          </div>}
          {!item.preview&&<small>Dibujo original no guardado · {date.format(new Date(item.updated_at))}</small>}
          <Link className={styles.resume} href={`/pintadisco?continuar=${item.id}`}>
            {item.completed ? (item.preview ? 'Editar dibujo' : 'Empezar a pintar') : 'Continuar'} <UiIcon name="arrow" size={17}/>
          </Link>
          <small className={styles.desktopHint}>Continúa en computadora</small>
          {item.preview && item.completed && item.score!=null && item.revision && !item.local &&
            <button className={styles.exhibit} type="button" aria-pressed={Boolean(item.published_at)} disabled={syncing!==null}
              onClick={()=>void exhibit(item)}>
              <UiIcon name="image" size={16}/> {item.published_at ? 'Retirar del Museo' : 'Exhibir públicamente'}
            </button>}
          {item.local&&<button className={styles.sync} type="button" disabled={syncing!==null} onClick={()=>void synchronize(item.id)}>
            {syncing===item.id ? 'Sincronizando…' : 'Sincronizar copia local'}
          </button>}
        </div>
      </article>)}
    </div>
    {(page>0||more)&&<nav className={styles.pagination} aria-label="Páginas de tus dibujos">
      <button type="button" disabled={page===0} onClick={()=>setPage(page-1)}>Anterior</button>
      <span>Página {page+1}</span>
      <button type="button" disabled={!more} onClick={()=>setPage(page+1)}>Siguiente</button>
    </nav>}
    </>}
  </section>;
}
