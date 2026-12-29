'use client';

import {useEffect,useState} from 'react';
import {useAuth} from '../hooks/useAuth';
import {useDialogFocus} from '../hooks/useDialogFocus';
import {authenticatedFetch} from '../services/authenticatedFetch';
import {NUMBERED_OPTIONS} from '../utils/pintadiscoParameters.mjs';
import {isPlayableGuideVersion} from '../utils/pintadiscoGuides.mjs';
import {PintadiscoAlgorithms} from './PintadiscoAlgorithms';
import {PintadiscoLab} from './PintadiscoLab';
import {UiIcon} from './UiIcon';
import styles from './PintadiscoAdmin.module.css';

const previews={original:'Original',gray:'Blanco y negro',ink:'Máscaras y tinta',
  ...Object.fromEntries(NUMBERED_OPTIONS.map(({id,title})=>[id,title]))};
const scoreTypes={total:'Similitud',shape:'Forma',color:'Color',composition:'Composición',zones:'Zonas',smallZones:'Zonas pequeñas',
  structure:'Estructura',layout:'Disposición general',localColor:'Color local',wideColor:'Color a gran escala',edges:'Coincidencia de bordes',palette:'Distribución del color'};
const technicalLabels={seamLimit:'Límite de unión',meanLimit:'Distancia media máxima',minimumZonePixels:'Región pequeña (px)',speckFloor:'Fragmentos absorbidos por debajo de (px)',
  regionScale:'Escala de agrupación',contourThreshold:'Umbral de contorno Sobel',inkStrong:'Umbral de tinta principal',inkFine:'Umbral de tinta fina'};
const dateFormat=new Intl.DateTimeFormat('es-MX',{dateStyle:'medium'});
const numberFormat=new Intl.NumberFormat('es-MX',{maximumFractionDigits:2});
const defaults={campo:'titulo',estado:'todos',nivel:'0',minimo:'0',orden:'titulo',porPagina:'30'};
const preparedOnly=state=>state!=='pendiente'&&state!=='error';

function Metrics({score}){
  const measurements=Object.entries({...score,...score.features}).filter(([key])=>scoreTypes[key]);
  return <dl>{measurements.map(([key,value])=><div key={key}><dt>{scoreTypes[key]}</dt>
    <dd>{value}{['zones','smallZones'].includes(key)?'':'%'}</dd></div>)}</dl>;
}

function Technical({values}){
  if(!values)return null;
  return <div className={styles.technical}>
    <h3>Parámetros aplicados a esta portada</h3>
    <p>Mapa de {values.mapWidth} × {values.mapHeight} px</p>
    <dl>{Object.entries(technicalLabels).filter(([key])=>Number.isFinite(values[key])).map(([key,label])=><div key={key}><dt>{label}</dt>
      <dd>{numberFormat.format(values[key])}</dd></div>)}</dl>
  </div>;
}

function CoverDialog({row,view,onClose}){
  const dialog=useDialogFocus(true,onClose);
  const [zoom,setZoom]=useState(1);
  const metrics=view==='metrics';
  const density=NUMBERED_OPTIONS.find(option=>option.id===view)?.multiplier;
  const previousVersion=!row.current&&Boolean(row.assets);
  const multiplier=density&&(isPlayableGuideVersion(row.guide?.algorithm)?density:density/3);
  return <div className={styles.overlay} onClick={event=>{if(event.target===event.currentTarget)onClose();}}>
    <section ref={dialog} role="dialog" aria-modal="true" aria-labelledby="guide-dialog-title" className={styles.dialog}>
      <header><div><h2 id="guide-dialog-title">{row.title}</h2><p>{row.artist} · {metrics?'Detalles de similitud':previews[view]}
        {multiplier&&` · ×${multiplier} zonas`}</p></div>
        <button type="button" onClick={onClose} aria-label="Cerrar vista previa"><UiIcon name="close"/></button></header>
      {previousVersion&&<p className={styles.previous}>Vista de la versión anterior de las guías</p>}
      {metrics?<div className={styles.results}>
        <div className={styles.scoreHeader}><strong>{row.guide.similarity}%</strong><span>Microsurco reconstruido a color</span></div>
        <p><b>{row.guide.palette_size} colores</b> · Nivel {row.guide.level} · {row.guide.algorithm}</p>
        <p>Portada original de {row.guide.readings.source?.width} × {row.guide.readings.source?.height} px.</p>
        {Object.entries(previews).filter(([key])=>row.guide.readings[key]).map(([key,label])=>{
          const score=row.guide.readings[key];
          return <details key={key} open={key==='easy-c'||key==='ink'?true:undefined}>
            <summary tabIndex={0}>{label} · {score.reconstruction?.total??score.total}% de similitud</summary>
            {score.reconstruction&&<><h3>Con los colores de la paleta</h3><Metrics score={score.reconstruction}/><h3>Guía sin colorear</h3></>}
            <Metrics score={score}/>
            <Technical values={score.parameters}/>
          </details>;
        })}
      </div>:<>
        <div className={styles.zoom} role="group" aria-label="Zoom de la vista previa">
          {[1,2,3].map(factor=><button type="button" key={factor} aria-pressed={zoom===factor} onClick={()=>setZoom(factor)}>{factor*100}%</button>)}
        </div>
        <div className={styles.previewViewport} tabIndex={zoom>1?0:undefined} aria-label="Imágenes de la vista previa">
          <div className={styles.comparison} style={{'--preview-zoom':zoom}}>
            {view!=='original'&&<figure><img src={row.original} alt={`Portada original de ${row.title}`}/><figcaption>Original</figcaption></figure>}
            <figure><img src={view==='original'?row.original:row.assets.previews[view]} alt={`${previews[view]} de ${row.title}`}/><figcaption>{previews[view]}</figcaption></figure>
          </div>
        </div>
      </>}
    </section>
  </div>;
}

function GuideRow({row,onSelect,onTune}){
  let status='Por preparar';
  if(row.sourceChanged)status='La portada cambió';
  else if(row.guide?.error||row.attempt)status='Requiere revisión';
  else if(row.assets)status=row.current?'Preparada':'Versión anterior';
  else if(!row.original)status='Fuente no disponible';
  const detail=row.assets?`Nivel ${row.guide.level} · ${row.guide.palette_size} colores`:'';
  return <article className={styles.row}>
    <div className={styles.identity}>
      {row.original&&<img src={row.original} width={54} height={54} alt="" loading="lazy"/>}
      <div><h2>{row.title}</h2><p>{row.artist}{detail&&` · ${detail}`}</p>
        <span className={styles.status} data-ready={status==='Preparada'}>{status}</span>
        {row.guide?.checked_at&&<time dateTime={row.guide.checked_at}>{dateFormat.format(new Date(row.guide.checked_at))}</time>}
      </div>
    </div>
    <div className={styles.buttons}>
      {row.original&&<button type="button" onClick={()=>onSelect({row,view:'original'})}>Original</button>}
      {row.assets&&Object.entries(row.assets.previews).map(([view])=><button type="button" key={view} onClick={()=>onSelect({row,view})}>{previews[view]}</button>)}
      {row.original&&<button type="button" onClick={()=>onTune(row)} aria-label={`Probar con ${row.title}`}>Probar</button>}
      {(row.attempt||row.guide?.error)&&<small className={styles.problem}>{row.attempt||row.guide.error}</small>}
    </div>
    {row.assets?<button type="button" className={styles.score} onClick={()=>onSelect({row,view:'metrics'})}
      aria-label={`${row.guide.similarity}% de similitud. Ver detalles de ${row.title}`}>{row.guide.similarity}%</button>:<span className={styles.score}>—</span>}
  </article>;
}

export default function PintadiscoAdmin(){
  const {loading,isAdmin}=useAuth();
  const [page,setPage]=useState(0),[search,setSearch]=useState(''),[query,setQuery]=useState('');
  const [filters,setFilters]=useState(defaults),[refresh,setRefresh]=useState(0);
  const [result,setResult]=useState(null),[error,setError]=useState(''),[selected,setSelected]=useState(null),[help,setHelp]=useState(false);
  const [laboratory,setLaboratory]=useState(null);
  useEffect(()=>{
    if(!isAdmin)return;
    const controller=new AbortController();
    setResult(null);setError('');
    authenticatedFetch(`/api/pinta-el-disco/guias/admin?${new URLSearchParams({page,q:query,...filters})}`,{signal:controller.signal})
      .then(async response=>{if(!response.ok)throw Error('No pudimos consultar las guías.');return response.json();})
      .then(data=>{if(!controller.signal.aborted)setResult(data);})
      .catch(failure=>{if(!controller.signal.aborted)setError(failure.message);});
    return ()=>controller.abort();
  },[isAdmin,page,query,filters,refresh]);

  function changeFilter(event){
    const {name,value}=event.target;
    setPage(0);
    setFilters(previous=>{
      const next={...previous,[name]:value};
      if(!preparedOnly(next.estado)){next.nivel='0';next.minimo='0';}
      return next;
    });
  }

  function reset(){
    setFilters(defaults);setSearch('');setQuery('');setPage(0);
  }

  if(loading)return <p role="status">Verificando acceso…</p>;
  if(!isAdmin)return <main className={styles.page}><h1>Acceso de administración</h1><p>Inicia sesión con una cuenta administradora.</p></main>;

  return <main className={styles.page}>
    <header className={styles.heading}>
      <div><h1>Guías de Pintadisco</h1><p>Explora las guías del catálogo y revisa el parecido de cada reconstrucción.</p></div>
      <div className={styles.actions}>
        <button type="button" onClick={()=>setLaboratory({row:result?.rows.find(row=>row.original)})}><UiIcon name="sliders" size={19}/> Laboratorio de guías</button>
        <button type="button" onClick={()=>setHelp(true)}><UiIcon name="info" size={19}/> Algoritmos y parámetros</button>
        <button type="button" onClick={()=>setRefresh(value=>value+1)} aria-label="Actualizar guías" title="Actualizar guías"><UiIcon name="repeat" size={19}/></button>
      </div>
    </header>
    <form className={styles.filters} aria-label="Filtros de guías" onSubmit={event=>{event.preventDefault();setPage(0);setQuery(search.trim());}}>
      <div className={styles.search}>
        <label>Buscar por<select name="campo" aria-label="Buscar por" value={filters.campo} onChange={changeFilter}><option value="titulo">Título</option><option value="artista">Artista</option></select></label>
        <label>Búsqueda<input type="search" aria-label="Búsqueda" value={search} placeholder={filters.campo==='titulo'?'Título de la portada':'Nombre del artista'}
          onChange={event=>setSearch(event.target.value)}/></label>
        <button type="submit"><UiIcon name="search" size={17}/> Buscar</button>
      </div>
      <div className={styles.refinements}>
        <label>Estado<select name="estado" aria-label="Estado" value={filters.estado} onChange={changeFilter}>
          <option value="todos">Todos</option><option value="actual">Preparadas</option><option value="anterior">Versión anterior</option>
          <option value="pendiente">Por preparar</option><option value="error">Requieren revisión</option>
        </select></label>
        <label>Nivel<select name="nivel" aria-label="Nivel" value={filters.nivel} onChange={changeFilter} disabled={!preparedOnly(filters.estado)}>
          <option value="0">Todos</option><option value="1">Nivel 1</option><option value="2">Nivel 2</option><option value="3">Nivel 3</option>
        </select></label>
        <label>Similitud mínima<select name="minimo" aria-label="Similitud mínima" value={filters.minimo} onChange={changeFilter} disabled={!preparedOnly(filters.estado)}>
          <option value="0">Cualquiera</option>{[50,60,70,80,90].map(value=><option key={value} value={value}>{value}%</option>)}
        </select></label>
        <label>Orden<select name="orden" aria-label="Orden" value={filters.orden} onChange={changeFilter}>
          <option value="titulo">Título A–Z</option><option value="newest">Más recientes</option>
          <option value="score-high">Mayor similitud</option><option value="score-low">Menor similitud</option>
        </select></label>
        <button type="button" onClick={reset}>Limpiar</button>
      </div>
    </form>
    {error&&<p role="alert" className={styles.message}>{error}</p>}
    {!result&&!error&&<p role="status" className={styles.message}>Cargando portadas…</p>}
    {result&&<>
      <div className={styles.listHeader}>
        <p role="status">{numberFormat.format(result.total??result.rows.length)} {(result.total??result.rows.length)===1?'portada encontrada':'portadas encontradas'}</p>
        <label>Por página<select name="porPagina" aria-label="Portadas por página" value={filters.porPagina} onChange={changeFilter}>
          {[15,30,60].map(size=><option key={size} value={size}>{size}</option>)}
        </select></label>
      </div>
      <div className={styles.list} aria-label="Portadas y guías">
        {!result.rows.length&&<p className={styles.message}>No se encontraron portadas con estos filtros.</p>}
        {result.rows.map(row=><GuideRow key={row.id} row={row} onSelect={setSelected} onTune={row=>setLaboratory({row})}/>)}
      </div>
      <nav className={styles.pagination} aria-label="Páginas de portadas">
        <button type="button" disabled={!page} onClick={()=>setPage(value=>value-1)}>Anterior</button>
        <span>Página {page+1} de {Math.max(1,Math.ceil((result.total??result.rows.length)/Number(filters.porPagina)))}</span>
        <button type="button" disabled={!result.hasMore} onClick={()=>setPage(value=>value+1)}>Siguiente</button>
      </nav>
    </>}
    {selected&&<CoverDialog {...selected} onClose={()=>setSelected(null)}/>}
    {help&&<PintadiscoAlgorithms tuning={result?.tuning} onClose={()=>setHelp(false)}/>}
    {laboratory&&<PintadiscoLab row={laboratory.row} onClose={()=>setLaboratory(null)} onSaved={()=>setRefresh(value=>value+1)}/>}
  </main>;
}
