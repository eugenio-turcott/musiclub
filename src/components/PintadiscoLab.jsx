'use client';

import {useEffect,useState} from 'react';
import {useDialogFocus} from '../hooks/useDialogFocus';
import {authenticatedFetch} from '../services/authenticatedFetch';
import {NUMBERED_OPTIONS,PIXEL_OPTIONS} from '../utils/pintadiscoParameters.mjs';
import {isPreparedGuideVersion,numberedDensity,preparedDensity} from '../utils/pintadiscoGuides.mjs';
import {DEFAULT_GUIDE_TUNING,GUIDE_CONTROLS,validateGuideTuning} from '../utils/pintadiscoTuning.mjs';
import {UiIcon} from './UiIcon';
import admin from './PintadiscoAdmin.module.css';
import styles from './PintadiscoLab.module.css';

const endpoint='/api/pinta-el-disco/guias/admin/ajustes';
const number=new Intl.NumberFormat('es-MX',{maximumFractionDigits:4});
const percent=new Intl.NumberFormat('es-MX',{style:'percent',maximumFractionDigits:2});
const guideViews=[{id:'ink',title:'Máscaras y tinta'},{id:'gray',title:'Blanco y negro'},...NUMBERED_OPTIONS,...PIXEL_OPTIONS];
const viewGroup=view=>view.startsWith('easy-')?'numbered':view;
const controlValue=(key,value)=>key.endsWith('Percentile')||key==='weakRatio'||key==='seamWidth'?percent.format(value):number.format(value);
const runLink=runId=>`https://github.com/eugenio-turcott/musiclub/actions/runs/${runId}`;

async function readProfile(signal) {
  const response=await authenticatedFetch(endpoint,{signal});
  const result=await response.json();
  if(!response.ok)throw new Error(result.error||'No se pudieron cargar los ajustes.');
  return result;
}

async function readSavedPalette(row,signal) {
  if(!row.assets?.manifest||!isPreparedGuideVersion(row.guide?.algorithm))return null;
  try {
    const response=await fetch(row.assets.manifest,{signal:AbortSignal.any([signal,AbortSignal.timeout(1800)])});
    if(!response.ok)return null;
    const {palette}=await response.json();
    return Array.isArray(palette)&&palette.length>0&&palette.length===row.guide.palette_size&&
      palette.every(color=>typeof color==='string'&&/^#[\da-f]{6}$/i.test(color))?palette:null;
  } catch {
    return null;
  }
}

function ProfileProgress({profile,dispatch}) {
  if(!profile?.id)return null;
  const {progress,completed_at:completed,started_at:started,run_id:runId}=profile;
  const done=progress?progress.ready+progress.failed:0;
  let status=dispatch?.state==='github'?'Enviada a GitHub Actions':'En cola para la próxima ejecución de GitHub Actions';
  const job=runId||dispatch?.runId;
  if(started)status=completed?'Procesamiento terminado':'Procesando el catálogo';
  if(progress?.phase==='waiting')status='Quedan portadas para la próxima ejecución';
  if(progress?.phase==='interrupted')status='La tarea se interrumpió. GitHub Actions reanudará el trabajo pendiente';
  return <section className={styles.profile} aria-label="Estado de la configuración guardada">
    <div><strong>{status}</strong><span>{profile.version}</span></div>
    {progress?.total>0&&<>
      <progress aria-label="Progreso del catálogo" max={progress.total} value={done}/>
      <p>{number.format(progress.ready)} listas · {number.format(progress.failed)} por revisar · {number.format(progress.remaining)} pendientes</p>
    </>}
    {job&&/^\d+$/.test(job)&&<a href={runLink(job)} target="_blank" rel="noreferrer">Ver ejecución</a>}
  </section>;
}

function DispatchCheck(){
  const [checking,setChecking]=useState(false),[result,setResult]=useState(null),[error,setError]=useState('');
  async function check(){
    setChecking(true);setError('');setResult(null);
    try{
      const response=await authenticatedFetch(endpoint,{
        method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({verifyConnection:true}),
      });
      const data=await response.json();
      if(!response.ok)throw new Error(data.error||'No se pudo comprobar la conexión.');
      setResult(data);
    }catch(failure){setError(failure.message);}
    finally{setChecking(false);}
  }
  return <div className={styles.connection}>
    <button type="button" disabled={checking} onClick={check}>{checking?'Comprobando…':'Probar conexión con GitHub Actions'}</button>
    {result&&<span role="status">GitHub Actions aceptó la prueba.</span>}
    {result?.runId&&/^\d+$/.test(result.runId)&&<a href={runLink(result.runId)} target="_blank" rel="noreferrer">Ver ejecución de prueba</a>}
    {error&&<span role="alert">{error}</span>}
  </div>;
}

function GuidePreview({row,view,preview,loading}) {
  const [comparison,setComparison]=useState('original');
  const [zoom,setZoom]=useState(1);
  const storageImage=row.assets?.previews?.[view];
  const density=preparedDensity(row.guide?.algorithm,view);
  const savedLabel=density>0&&density!==numberedDensity(view)?`Guía guardada ×${density}`:'Guía guardada';
  const showSaved=comparison==='saved'&&storageImage;
  const score=preview?.reconstruction??preview?.score;
  const savedScore=row.guide?.readings?.[view]?.reconstruction?.total??row.guide?.readings?.[view]?.total;
  const parameters=preview?.parameters;
  return <div className={styles.visuals}>
    {storageImage&&<div className={admin.zoom} role="group" aria-label="Comparar la prueba con">
      <button type="button" aria-pressed={!showSaved} onClick={()=>setComparison('original')}>Portada original</button>
      <button type="button" aria-pressed={Boolean(showSaved)} onClick={()=>setComparison('saved')}>{savedLabel}</button>
    </div>}
    {preview&&<div className={admin.zoom} role="group" aria-label="Zoom de la prueba">
      {[1,2,3].map(factor=><button type="button" key={factor} aria-pressed={zoom===factor} onClick={()=>setZoom(factor)}>{factor*100}%</button>)}
    </div>}
    <div className={styles.imageViewport} tabIndex={zoom>1?0:undefined} aria-label="Imágenes de la prueba">
      <div className={styles.images} style={{'--lab-zoom':preview?zoom:1}}>
        <figure><img src={showSaved?storageImage:row.original} alt={showSaved?`Guía guardada de ${row.title}`:`Portada de ${row.title}`}/><figcaption>{showSaved?savedLabel:'Portada original'}</figcaption></figure>
        <figure>
          {preview?<img src={preview.url} alt={`Prueba de ${row.title}`}/>:<div className={styles.blank}>{loading?'Preparando vista previa…':'Aquí verás la prueba'}</div>}
          <figcaption>Vista previa de la prueba</figcaption>
        </figure>
      </div>
    </div>
    {score&&<dl className={styles.metrics}>
      <div><dt>{preview.reconstruction?'Similitud reconstruida':'Similitud de la guía'}</dt><dd>{score.total}%</dd></div>
      {Number.isFinite(savedScore)&&<div><dt>Resultado guardado</dt><dd>{savedScore}%</dd></div>}
      {preview.zones&&<div><dt>Zonas</dt><dd>{preview.zones}</dd></div>}
      <div><dt>Paleta</dt><dd>{preview.colors} colores</dd></div>
      {Number.isFinite(parameters?.inkStrong)&&<>
        <div><dt>Umbral de tinta fuerte</dt><dd>{number.format(parameters.inkStrong)}</dd></div>
        <div><dt>Umbral de tinta fina</dt><dd>{number.format(parameters.inkFine)}</dd></div>
      </>}
      {parameters?.columns&&<>
        <div><dt>Cuadrícula</dt><dd>{parameters.columns} × {parameters.rows} celdas</dd></div>
        <div><dt>Peso del centro</dt><dd>{percent.format(parameters.centerWeight)}</dd></div>
        <div><dt>Tiempo objetivo</dt><dd>{number.format(parameters.targetSeconds/60)} min</dd></div>
      </>}
    </dl>}
  </div>;
}

export function PintadiscoLab({row,onClose,onSaved}) {
  const [saving,setSaving]=useState(false);
  const dialog=useDialogFocus(true,()=>{if(!saving)onClose();});
  const [profile,setProfile]=useState(null),[draft,setDraft]=useState(null),[view,setView]=useState('ink');
  const [artwork,setArtwork]=useState(null),[preview,setPreview]=useState(null),[progress,setProgress]=useState(null);
  const [note,setNote]=useState(''),[error,setError]=useState(''),[dispatch,setDispatch]=useState(null);
  const [loadingArt,setLoadingArt]=useState(false);
  const [profileRetry,setProfileRetry]=useState(0),[trial,setTrial]=useState(0);
  const dirty=Boolean(draft&&profile&&JSON.stringify(draft)!==JSON.stringify(profile.settings));
  const viewKey=JSON.stringify([view,draft,trial]);
  const valid=preview?.key===viewKey;
  const activePreview=preview?.view===view?preview:null;
  const catalogRunning=Boolean(profile?.id&&!profile.completed_at);

  useEffect(()=>{
    const controller=new AbortController();
    readProfile(controller.signal).then(result=>{
      if(controller.signal.aborted)return;
      const settings=validateGuideTuning(result.settings);
      setProfile({...result,settings});
      setDraft(settings);
    }).catch(failure=>{if(!controller.signal.aborted)setError(failure.message);});
    return ()=>controller.abort();
  },[profileRetry]);

  useEffect(()=>{
    if(!catalogRunning)return;
    const controller=new AbortController();
    const timer=setInterval(()=>{
      if(document.hidden)return;
      readProfile(controller.signal).then(latest=>{
        if(!controller.signal.aborted)setProfile(previous=>latest.id===previous?.id?{...previous,...latest,settings:previous.settings}:previous);
      }).catch(()=>{});
    },15000);
    return ()=>{clearInterval(timer);controller.abort();};
  },[catalogRunning]);

  useEffect(()=>{
    if(!trial||!row||artwork)return;
    const controller=new AbortController();
    setLoadingArt(true);
    const image=authenticatedFetch(`${endpoint}?${new URLSearchParams({cover:row.id})}`,{signal:controller.signal})
      .then(async response=>{
        if(!response.ok)throw new Error((await response.json()).error||'No se pudo descargar la portada.');
        return response.blob();
      });
    Promise.all([image,readSavedPalette(row,controller.signal)])
      .then(([blob,savedPalette])=>{if(!controller.signal.aborted)setArtwork({blob,savedPalette});})
      .catch(failure=>{if(!controller.signal.aborted)setError(failure.message);})
      .finally(()=>{if(!controller.signal.aborted)setLoadingArt(false);});
    return ()=>controller.abort();
  },[row,trial,artwork]);

  useEffect(()=>{
    if(!artwork||!draft)return;
    let worker;
    setProgress({value:0,stage:'Preparando la prueba'});
    const timer=setTimeout(()=>{
      try {
        worker=new Worker(new URL('../utils/pintadiscoPreview.worker.js',import.meta.url),{type:'module'});
        worker.onmessage=({data})=>{
          if(data.result){
            const {preview:blob,...measurements}=data.result;
            setPreview({key:viewKey,view,url:URL.createObjectURL(blob),...measurements});
            setProgress(null);
            worker.terminate();
          } else if(data.error){
            setError(data.error);setProgress(null);worker.terminate();
          } else setProgress({value:data.progress,stage:data.stage});
        };
        worker.onerror=()=>{setError('El navegador no pudo generar la prueba. Vuelve a intentarlo.');setProgress(null);worker.terminate();};
        worker.postMessage({artwork:artwork.blob,savedPalette:artwork.savedPalette,view,tuning:draft});
      } catch {
        setError('No se pudo iniciar la vista previa.');
        setProgress(null);
      }
    },250);
    return ()=>{clearTimeout(timer);worker?.terminate();};
  },[artwork,draft,view,viewKey]);

  useEffect(()=>()=>{if(preview?.url)URL.revokeObjectURL(preview.url);},[preview?.url]);

  function setParam(key,value) {
    const group=viewGroup(view);
    setError('');
    setDraft(before=>({...before,[group]:{...before[group],[key]:value}}));
  }

  async function save() {
    setError('');setSaving(true);
    try {
      const response=await authenticatedFetch(endpoint,{
        method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({settings:draft,previousId:profile.id,note}),
      });
      const result=await response.json();
      if(!response.ok)throw new Error(result.error||'No se pudieron guardar los ajustes.');
      setProfile({...result.profile,settings:validateGuideTuning(result.profile.settings)});
      setDispatch({state:result.dispatch,runId:result.runId});setNote('');onSaved();
    }catch(failure){setError(failure.message);}
    finally{setSaving(false);}
  }

  const group=viewGroup(view),busy=loadingArt||Boolean(progress);
  const controls=GUIDE_CONTROLS[group];
  return <div className={admin.overlay} onClick={event=>{if(event.target===event.currentTarget&&!saving)onClose();}}>
    <section ref={dialog} role="dialog" aria-modal="true" aria-labelledby="pintadisco-lab-title" className={`${admin.dialog} ${styles.dialog}`}>
      <header><div><h2 id="pintadisco-lab-title">Laboratorio de guías</h2>
        {row&&<p>{row.title} · {row.artist}</p>}</div>
        <button type="button" aria-label="Cerrar laboratorio" onClick={onClose} disabled={saving}><UiIcon name="close"/></button></header>
      <ProfileProgress profile={profile} dispatch={dispatch}/>
      {profile?.instantDispatch&&<DispatchCheck/>}
      {error&&<p className={styles.error} role="alert">{error}</p>}
      {!profile&&(!error?<p role="status">Cargando parámetros…</p>:<button type="button" onClick={()=>{setError('');setProfileRetry(value=>value+1);}}>Reintentar</button>)}
      {profile&&!row&&<p>Busca una portada y pulsa Probar para ajustar su guía.</p>}
      {draft&&row&&<>
        <div className={styles.views} role="group" aria-label="Guía que quieres probar">
          {guideViews.map(({id,title,multiplier,side})=><button type="button" key={id} aria-pressed={view===id} disabled={saving}
            onClick={()=>{setError('');setView(id);}}>{title}{multiplier&&<small>×{multiplier}</small>}
            {side&&<small>{side} × {side}</small>}</button>)}
        </div>
        <div className={styles.split}>
          {controls&&<fieldset className={styles.controls} disabled={saving}>
            <legend>Parámetros de la prueba</legend>
            {Object.entries(controls).map(([key,{label,min,max,step,help}])=><label key={key}>
              <span>{label}<b aria-hidden="true">{controlValue(key,draft[group][key])}</b></span>
              <input type="range" aria-label={label} aria-valuetext={controlValue(key,draft[group][key])}
                aria-describedby={`guide-help-${key}`} min={min} max={max} step={step}
                value={draft[group][key]} onChange={event=>setParam(key,Number(event.target.value))}/>
              <small id={`guide-help-${key}`}>{help}</small>
            </label>)}
            <div className={styles.reset}>
              <button type="button" onClick={()=>{setError('');setDraft(profile.settings);}} disabled={!dirty}>Volver a lo guardado</button>
              <button type="button" onClick={()=>{setError('');setDraft(DEFAULT_GUIDE_TUNING);}}>Usar valores iniciales</button>
            </div>
          </fieldset>}
          <div className={styles.preview}>
            <GuidePreview row={row} view={view} preview={activePreview} loading={busy}/>
            {busy&&<div className={styles.progress} role="status">
              <span>{loadingArt?'Cargando portada':progress?.stage}</span><span>{loadingArt?5:progress?.value}%</span>
              <progress aria-label="Progreso de la prueba" max="100" value={loadingArt?5:progress?.value}/>
            </div>}
            <button type="button" className={styles.test} disabled={busy||saving}
              onClick={()=>{setError('');setTrial(value=>value+1);}}>{trial?'Volver a probar':'Probar ajustes'}</button>
          </div>
        </div>
        <div className={styles.save}>
          <label>Nota del cambio <span>(opcional)</span><input value={note} onChange={event=>setNote(event.target.value)}
            placeholder="Qué quieres afinar en las guías" maxLength={180} disabled={saving}/></label>
          <button type="button" disabled={!dirty||!valid||busy||saving} onClick={save}>{saving?'Guardando…':'Guardar y enviar a GitHub Actions'}</button>
          <p>{profile.instantDispatch?'Al guardar, se solicitará una ejecución en GitHub Actions.':'Al guardar, los ajustes quedan en cola para la tanda diaria de GitHub Actions (09:41 UTC).'}</p>
        </div>
      </>}
    </section>
  </div>;
}
