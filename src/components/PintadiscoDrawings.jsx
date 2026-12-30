'use client';

import Link from 'next/link';
import {useEffect,useState} from 'react';
import {localCoverDrawings,readCoverDrawings,syncLocalCoverDrawing} from '../services/pintadiscoDrawings';
import {NUMBERED_OPTIONS} from '../utils/pintadiscoParameters.mjs';
import {UiIcon} from './UiIcon';
import styles from './PintadiscoDrawings.module.css';

const modes = {medium:'Medio',hard:'Difícil',
  ...Object.fromEntries(NUMBERED_OPTIONS.map(mode=>[mode.id,`Fácil · ${mode.title}`]))};
const percent = new Intl.NumberFormat('es-MX',{maximumFractionDigits:1});

export function PintadiscoDrawings({owner}) {
  const [page,setPage] = useState(0);
  const [refresh,setRefresh] = useState(0);
  const [loading,setLoading] = useState(true);
  const [result,setResult] = useState({drawings:[],more:false});
  const [syncing,setSyncing] = useState(null);
  const [notice,setNotice] = useState('');
  const [error,setError] = useState('');

  useEffect(()=>{
    const controller = new AbortController();
    const locals = page===0 ? localCoverDrawings(owner) : [];
    setError('');
    setLoading(true);
    readCoverDrawings({page},controller.signal).then(data=>{
      if (controller.signal.aborted) return;
      const list = new Map((data?.drawings || []).map(item=>[item.id,item]));
      for (const local of locals) list.set(local.id,local);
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

  if (loading) return <p role="status">Cargando tus dibujos…</p>;
  const {drawings,more} = result;
  return <div className={styles.collection}>
    {error&&<div role="alert" className={styles.notice}>{error} <button type="button" onClick={()=>setRefresh(value=>value+1)}>Reintentar</button></div>}
    {notice&&<div role="status" className={styles.notice}>{notice}</div>}
    {!drawings.length && !error && <div className={styles.empty}>
      <UiIcon name="palette" size={39}/>
      <strong>Tus portadas aparecerán aquí</strong>
      <Link href="/pintadisco">Abrir Pintadisco <UiIcon name="arrow" size={17}/></Link>
    </div>}
    <div className={styles.grid}>
      {drawings.map(item=><article className={styles.card} key={item.id}>
        <div className={styles.art}>
          <img src={item.preview} alt={`Tu dibujo de ${item.title}`} width={144} height={144} loading="lazy"/>
          <img className={styles.original} src={item.artwork} alt="" width={48} height={48} loading="lazy"/>
          <span className={styles.badge} data-completed={item.completed}>{item.completed ? 'Terminada' : 'En curso'}</span>
        </div>
        <div className={styles.details}>
          <h3>{item.title}</h3>
          <p>{item.artist}</p>
          <small>{modes[item.mode]}</small>
          <div className={styles.progress}>
            <label htmlFor={`painted-${item.id}`}>Lienzo pintado</label><strong>{percent.format(item.progress)}%</strong>
            <progress id={`painted-${item.id}`} max="100" value={item.progress}/>
          </div>
          {!item.completed&&<>
            <Link className={styles.resume} href={`/pintadisco?continuar=${item.id}`}>
              Continuar <UiIcon name="arrow" size={17}/>
            </Link>
            <small className={styles.desktopHint}>Continúa en computadora</small>
          </>}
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
  </div>;
}
