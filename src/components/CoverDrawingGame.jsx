'use client';

import {memo, useCallback, useEffect, useRef, useState} from 'react';
import Image from 'next/image';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import {UiIcon} from './UiIcon';
import {SpotifyLogo, AppleMusicLogo, YouTubeMusicLogo, DeezerLogo} from './common/PlatformLogos';
import {CoverDrawingBoard} from './CoverDrawingBoard';
import PintudiscoField from './PintudiscoField';
import {PintadiscoRecord} from './PintadiscoRecord';
import {PintudiscoProgress} from './PintudiscoProgress';
import {drawingListeningLinks} from '../utils/coverDrawingSources.mjs';
import {useAuth} from '../hooks/useAuth';
import {authenticatedFetch} from '../services/authenticatedFetch';
import {createDrawingWriter,localCoverDrawings,preferSavedDrawing,readCoverDrawings} from '../services/pintadiscoDrawings';
import {newPaintingRuleset,paintingElapsed,paintingModeXP,paintingTarget,paintingXP,PINTUDISCO_LEVEL_XP,
  PINTADISCO_CURRENT_RULESET,timedPaintingGrade,usesTimedPaintingRules} from '../utils/pintudiscoRules.mjs';
import {isPlayableGuideVersion, numberedDensity} from '../utils/pintadiscoGuides.mjs';
import {LEGACY_PIXEL_MODES,NUMBERED_OPTIONS,PIXEL_MODES,PIXEL_OPTIONS} from '../utils/pintadiscoParameters.mjs';
import {drawingModeLabel} from '../utils/pintadiscoDrawingDraft.mjs';
import {usePintadiscoName} from './PintadiscoName';
import {prepareCover} from '../utils/coverDrawingCanvas.mjs';
import {coverDrawingResult} from '../utils/coverDrawingScore.mjs';
import model from '../data/coverDrawingModel.json';
import styles from './CoverDrawingGame.module.css';

const PintudiscoShare = dynamic(() => import('./PintudiscoShare'), {ssr: false});
const CoverField = memo(PintudiscoField);
const providerIcons = {spotify: SpotifyLogo, apple: AppleMusicLogo, youtube: YouTubeMusicLogo, deezer: DeezerLogo};
const MODES = [
  {theme:'easy',title:'Fácil',action:'Pinta por números',icon:'numbers',options:NUMBERED_OPTIONS},
  {theme:'pixel',title:'Medio',action:'Pixel art',icon:'grid',options:PIXEL_OPTIONS},
  {theme:'guided',id:'medium',title:'Difícil',action:'Calca y pinta',icon:'sparkles',description:'Lápiz, pincel y dos guías para recrear la portada.'},
  {theme:'freehand',id:'hard',title:'Extremo',action:'Dibuja a la vista',icon:'pencil',description:'Empieza en blanco con la portada original a la vista.'},
];
const MODE_XP = paintingModeXP(PINTADISCO_CURRENT_RULESET);
const COVER_COLORS = {1:'Hasta 10 colores',2:'11–50 colores',3:'51 colores o más'};
const xpNumber = value => value.toLocaleString('es-MX');
const timestamp = seconds => [Math.floor(seconds/60),seconds%60].map(value=>String(value).padStart(2,'0')).join(':');

async function loadPreparedGuide(release,mode,signal){
  if(mode==='hard')return null;
  try{
    const response=await fetch(`/api/pinta-el-disco/guias/${release.id}`,{signal});
    if(!response.ok)return null;
    const {manifest,previews}=await response.json();
    const segments=await fetch(manifest,{signal});
    if(!segments.ok)return null;
    const cached=await segments.json();
    if(!isPlayableGuideVersion(cached.version,mode)||!Array.isArray(cached.palette)||!cached.palette.length||!cached.zones?.[mode])return null;
    return {...cached,previews};
  }catch{return null;}
}

async function downloadCover(response, progress) {
  const size = Number(response.headers.get('content-length'));
  if (!response.body || !Number.isFinite(size) || size <= 0) return response.blob();
  const chunks = [];
  const reader = response.body.getReader();
  let received = 0;
  try {
    for (;;) {
      const {value, done} = await reader.read();
      if (done) break;
      chunks.push(value);
      received += value.byteLength;
      progress(20 + Math.round(32 * Math.min(1, received / size)), 'Descargando la portada');
    }
  } finally {
    reader.releaseLock();
  }
  return new Blob(chunks, {type: response.headers.get('content-type') || 'application/octet-stream'});
}

async function loadRound(release, mode, signal, progress, saved, ruleset) {
  progress(14, 'Disco capturado');
  const deadline = AbortSignal.any([signal, AbortSignal.timeout(15000)]);
  const preloaded=loadPreparedGuide(release,mode,AbortSignal.any([signal,AbortSignal.timeout(3500)]));
  const artwork = await fetch(release.cover, {signal:deadline});
  if (!artwork.ok) throw new Error('Portada no disponible.');
  progress(20, 'Cargando la portada');
  const source = URL.createObjectURL(await downloadCover(artwork, progress));
  try {
    progress(54, 'Abriendo la portada');
    const image = new window.Image();
    image.src = source;
    await image.decode();
    signal.throwIfAborted();
    progress(62, 'Extrayendo los colores');
    const palette=artwork.headers.get('X-Pintadisco-Palette')?.split(',')||release.palette;
    const savedLayout=saved?.drawing?.regions ? saved.drawing : null;
    const reference=await prepareCover(image,mode,{signal,progress,palette,cached:await preloaded,savedLayout,ruleset});
    let savedImage;
    if (saved?.drawing?.image) {
      savedImage = new window.Image();
      savedImage.src = saved.drawing.image;
      await savedImage.decode();
    }
    return {release:{...release,palette:palette || reference.palette,level:reference.level},
      reference,draft:saved&&{...saved,image:savedImage}};
  } finally {
    URL.revokeObjectURL(source);
  }
}

async function openXP(releaseId, mode, ruleset, signal) {
  const response = await authenticatedFetch('/api/pinta-el-disco/xp', {
    method:'POST', signal:AbortSignal.any([signal,AbortSignal.timeout(15000)]),
    headers:{'Content-Type':'application/json'}, body:JSON.stringify({releaseId,mode,ruleset}),
  });
  if (!response.ok) throw new Error('No se pudo iniciar el registro de XP.');
  return response.json();
}

async function completeXP(roundId, ink, signal) {
  const response = await authenticatedFetch('/api/pinta-el-disco/xp', {
    method:'PUT', signal:AbortSignal.any([signal,AbortSignal.timeout(25000)]),
    headers:{'Content-Type':'application/octet-stream','X-Pintudisco-Round':roundId}, body:ink,
  });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error || 'No se pudo guardar la XP.');
  return payload;
}

function ListeningLinks({release}) {
  return <div className={styles.listening}>
    <span><UiIcon name="headphones" size={20}/> Escucha mientras pintas</span>
    <div className={styles.providers}>
      {drawingListeningLinks(release).map(link => {
        const Logo = providerIcons[link.id];
        return <a key={link.name} data-platform={link.id} href={link.href} target="_blank" rel="noopener noreferrer"
          aria-label={`${link.search ? "Buscar" : "Escuchar"} ${release.title} en ${link.name}, abre otra pestaña`}
          title={link.search ? `Buscar esta edición en ${link.name}` : `Abrir en ${link.name}`}>
          {Logo && <Logo className={styles.providerIcon}/>} {link.name} <span aria-hidden="true">↗</span>
        </a>;
      })}
    </div>
  </div>;
}

function DrawingClock({startedAt,target}) {
  const [elapsed,setElapsed]=useState(0);
  useEffect(()=>{
    const tick=()=>setElapsed(Math.max(0,Math.floor((Date.now()-startedAt)/1000)));
    tick();
    const interval=setInterval(tick,500);
    return ()=>clearInterval(interval);
  },[startedAt]);
  return <div className={styles.clock} title={target? `Tiempo objetivo ${timestamp(target)}` : undefined}>
    <span><UiIcon name="clock" size={14}/> Tiempo</span>
    <time dateTime={`PT${elapsed}S`}>{timestamp(elapsed)}</time>
    {target>0 && <small>Meta {timestamp(target)}</small>}
  </div>;
}

function DrawingModes({start}) {
  return <div className={styles.modes}>{MODES.map(({theme,id,title,action,icon,description,options})=>{
    const Title=options?'h3':'strong';
    const Info=options?'div':'span';
    const info=<>
      <span className={styles.modeArt} aria-hidden="true">
        <span className={styles.modeMotif}/>
        <span className={styles.modeGlyph}>
          {icon==='numbers'
            ? <span className={styles.modeNumbers}><b>1</b><b>2</b><b>3</b></span>
            : <UiIcon name={icon} tone="preserve"/>}
        </span>
      </span>
      <Info className={styles.modeInfo}>
        <Title className={styles.modeTitle}>{title}</Title>
        <b className={styles.modeAction}>{action}</b>
        {description&&<span className={styles.modeDescription}>{description}</span>}
        {id&&<small className={styles.modeXP}>+{xpNumber(MODE_XP[id])} XP del modo</small>}
      </Info>
    </>;
    return options
      ? <section className={styles.mode} data-theme={theme} data-options key={theme} aria-label={`${title}, ${action}`}>
        {info}
        <div className={styles.modeOptions}>{options.map(option=><button type="button" key={option.id} onClick={()=>start(option.id)}>
          <strong>{option.title}</strong>
          <span>{option.side?`${option.side} × ${option.side} px`:`×${option.multiplier} zonas por color`}</span>
          <small>+{xpNumber(MODE_XP[option.id])} XP</small>
        </button>)}</div>
      </section>
      : <button type="button" className={styles.mode} data-theme={theme} key={theme} onClick={()=>start(id)}>
        {info}
        <span className={styles.modeArrow} aria-hidden="true">↗</span>
      </button>;
  })}</div>;
}

function RoundResult({release, frame, result, mode, xp, onNext, onShare}) {
  const timed = result.completion != null;
  const metrics = timed ? [['Lienzo completado',result.completion],['Ritmo',result.pace]]
    : [['Formas',result.shape],['Color',result.color],['Composición',result.composition]];
  return <section className={styles.result} aria-label="Resultado">
    <div className={styles.resultScore}>
      <UiIcon name="sparkles" size={32}/>
      <h2>Así quedó tu portada</h2>
      <span className={styles.modeBadge}>Modo {mode}</span>
      <strong>{result.total}<small>/100</small></strong>
      <span>{timed?'por completado y ritmo':'de parecido visual'}</span>
      {result.elapsedSeconds>0 && <span className={styles.resultTime}>
        Tiempo {timestamp(result.elapsedSeconds)}{result.targetSeconds>0&&` · Meta ${timestamp(result.targetSeconds)}`}
      </span>}
      <p className={styles.xpResult} role="status">
        {xp.revised ? `${xp.value.toLocaleString('es-MX')} XP de la partida original`
          : xp.saved ? `+${xp.value.toLocaleString('es-MX')} XP · Nivel ${xp.level} · ${mode}`
          : `${xp.value.toLocaleString('es-MX')} XP posibles · Inicia sesión para sumar XP en tu próxima partida`}
      </p>
      <dl>{metrics.map(([label,value]) =>
        <div key={label}><dt>{label}</dt><dd>{value}{timed?'%':''}</dd><progress max="100" value={value} aria-label={label}/></div>)}</dl>
      <button type="button" className={styles.primary} onClick={onShare}><UiIcon name="share" size={20} tone="inherit"/> Compartir a stories</button>
      <button type="button" className={styles.secondary} onClick={onNext}>Volver al campo <span aria-hidden="true">↗</span></button>
      <Link href={release.path}>Ver el release en Musiclub</Link>
    </div>
    <div className={styles.comparison}>
      <figure>
        <Image src={result.image} alt="Tu dibujo terminado" width={frame.width} height={frame.height} unoptimized/>
        <figcaption>Tu dibujo</figcaption>
      </figure>
      <figure>
        <Image src={release.cover} alt={`Portada original de ${release.title}`} width={frame.width} height={frame.height} unoptimized/>
        <figcaption>Portada original</figcaption>
      </figure>
    </div>
  </section>;
}

export default function CoverDrawingGame({genre = '',resume = ''}) {
  const name=usePintadiscoName();
  const {user,loading:authLoading} = useAuth();
  const [mode, setMode] = useState(null);
  const [captured, setCaptured] = useState(null);
  const [round, setRound] = useState(null);
  const [phase, setPhase] = useState('field');
  const [result, setResult] = useState(null);
  const [message, setMessage] = useState('');
  const [sharing, setSharing] = useState(false);
  const [loading, setLoading] = useState({value: 0, label: 'Sorteando un disco'});
  const [xp, setXP] = useState(null);
  const [totalXP, setTotalXP] = useState(null);
  const [painted, setPainted] = useState(0);
  const [draftStatus,setDraftStatus] = useState('');
  const [clock,setClock] = useState(null);
  const game = useRef(null);
  const request = useRef(null);
  const stage = useRef(null);
  const roundId = useRef(0);
  const awardSession = useRef(null);
  const grading = useRef(false);
  const gradeInput = useRef(null);
  const writer = useRef(null);
  const finishingDraft = useRef(null);
  const resumeRequest = useRef(null);
  const captureRelease = useCallback(release => {
    setCaptured(release);
    setPhase('choose');
  }, []);

  useEffect(() => {
    function saveOnHide() {
      if (document.visibilityState === 'hidden') void writer.current?.flush(true);
    }
    function reconnect() {void writer.current?.flush();}
    document.addEventListener('visibilitychange',saveOnHide);
    window.addEventListener('pagehide',saveOnHide);
    window.addEventListener('online',reconnect);
    return () => {
      document.removeEventListener('visibilitychange',saveOnHide);
      window.removeEventListener('pagehide',saveOnHide);
      window.removeEventListener('online',reconnect);
      request.current?.abort();
      resumeRequest.current?.abort();
      writer.current?.close();
    };
  }, []);
  useEffect(() => {
    if (!user?.id) {setTotalXP(null); return;}
    const controller = new AbortController();
    authenticatedFetch('/api/pinta-el-disco/xp', {signal:controller.signal})
      .then(response => response.ok ? response.json() : null)
      .then(data => {if (data && !controller.signal.aborted) setTotalXP(data.total);})
      .catch(() => {});
    return () => controller.abort();
  }, [user?.id]);
  useEffect(() => {
    if (['choose','draw','grading','result','error'].includes(phase)) stage.current?.focus({preventScroll:true});
  }, [phase]);
  useEffect(()=>{
    if(phase!=='choose' || !window.matchMedia('(min-width:760px) and (hover:hover) and (pointer:fine)').matches) return;
    const element=game.current;
    window.scrollTo({top:0,behavior:'instant'});
    const fit=()=>element.style.setProperty('--chooser-top',`${Math.max(0,element.getBoundingClientRect().top)}px`);
    fit();
    window.addEventListener('resize',fit);
    return ()=>window.removeEventListener('resize',fit);
  },[phase]);

  const startDrawing = useCallback(async (selected,nextMode,loadedDraft) => {
    if (!selected) return;
    request.current?.abort();
    if (writer.current) finishingDraft.current=writer.current.close();
    writer.current = null;
    const controller = new AbortController();
    request.current = controller;
    gradeInput.current = null;
    setCaptured(selected);
    setMode(nextMode);
    setPainted(0);
    setPhase('loading');
    setMessage('');
    setRound(null);
    setResult(null);
    setXP(null);
    setClock(null);
    setDraftStatus('');
    setLoading({value: 0, label: 'Abriendo la cápsula'});
    const progress = (value, label) => {if (!controller.signal.aborted) setLoading({value, label});};
    let draft = loadedDraft;
    const preferredRuleset=newPaintingRuleset(nextMode);
    try {
      if (draft === undefined && user?.id) {
        await finishingDraft.current;
        if (controller.signal.aborted) return;
        const local=localCoverDrawings(user.id).find(item=>item.album_id===selected.id&&item.mode===nextMode&&!item.completed&&item.ruleset===preferredRuleset);
        const response=await readCoverDrawings({album:selected.id,mode:nextMode,reglas:preferredRuleset},AbortSignal.any([controller.signal,AbortSignal.timeout(2500)]))
          .catch(()=>null);
        draft=preferSavedDrawing(response?.draft,local);
      }
      if (controller.signal.aborted) return;
      const legacyPixel=LEGACY_PIXEL_MODES[nextMode];
      const ruleset=draft?.ruleset ?? (legacyPixel && draft?.drawing?.regions?.width===legacyPixel.side ? 3 : preferredRuleset);
      const next = await loadRound(selected,nextMode,controller.signal,progress,draft,ruleset);
      progress(100, 'Todo listo');
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      if (controller.signal.aborted) return;
      setCaptured(next.release);
      roundId.current++;
      const target=draft?.targetSeconds ?? (usesTimedPaintingRules(ruleset)?paintingTarget(nextMode,next.reference.paletteSize,ruleset):0);
      const startedAt=Date.now();
      setClock({startedAt,target});
      const restoreClock=session=>{
        if(!session?.startedAt || controller.signal.aborted || draft?.scored) return;
        const offset=session.serverTime ? session.serverTime-Date.now() : 0;
        setClock({startedAt:Date.parse(session.startedAt)-offset,target:session.targetSeconds||0});
      };
      awardSession.current = user?.id ? draft?.round_id ? Promise.resolve({roundId:draft.round_id}) :
        openXP(selected.id,nextMode,ruleset,controller.signal).catch(()=>null) : null;
      if (draft?.round_id) restoreClock(draft);
      else void awardSession.current?.then(restoreClock);
      if (user?.id) {
        writer.current=createDrawingWriter({owner:user.id,release:next.release,mode:nextMode,ruleset,draft,
          round:awardSession.current,onStatus:status=>{
            if (request.current===controller&&!controller.signal.aborted) setDraftStatus(status);
          }});
        if (draft) setDraftStatus(draft.local ? 'Copia recuperada de este dispositivo' : 'Guardado en Mi Perfil');
      }
      setRound({...next,ruleset});
      setPhase('draw');
    } catch (error) {
      if (controller.signal.aborted) return;
      setMessage('No pudimos preparar esta portada. Intenta de nuevo o vuelve al campo.');
      setPhase('error');
    }
  }, [user?.id]);

  useEffect(() => {
    if (!resume || authLoading) return;
    if (!user?.id) {
      setMessage('Inicia sesión para continuar tu dibujo.');
      setPhase('error');
      return;
    }
    const controller = new AbortController();
    resumeRequest.current = controller;
    setLoading({value:6,label:'Buscando tu partida'});
    setPhase('loading');
    const local=localCoverDrawings(user.id).find(item=>item.id===resume);
    readCoverDrawings({id:resume},controller.signal).catch(()=>null).then(response=>{
      if (controller.signal.aborted) return;
      const draft=preferSavedDrawing(response?.draft,local);
      const release=response?.release||local?.release;
      if (!draft||!release) {
        setMessage('La partida no está disponible.');
        setPhase('error');
        return;
      }
      void startDrawing(release,draft.mode,draft);
    });
    return () => controller.abort();
  }, [resume,user?.id,authLoading,startDrawing]);

  function start(nextMode) {
    void startDrawing(captured,nextMode);
  }

  function choose() {
    resumeRequest.current?.abort();
    if (writer.current) finishingDraft.current=writer.current.close();
    writer.current = null;
    request.current?.abort();
    gradeInput.current = null;
    roundId.current++;
    setRound(null);
    setResult(null);
    setPhase('choose');
  }

  function exitToField() {
    choose();
    setCaptured(null);
    setPhase('field');
  }

  const editDrawing=useCallback((snapshot,finished,completedRound,assessment,revisionSeconds)=>
    writer.current?.edit(snapshot,finished,completedRound,assessment,revisionSeconds),[]);

  async function grade(input) {
    const signal = request.current?.signal;
    if (grading.current || !input || !round || !signal || signal.aborted) return;
    grading.current = true;
    const elapsed = paintingElapsed(clock?.startedAt);
    gradeInput.current = input;
    setMessage('');
    setPhase('grading');
    try {
      // Give the loading view a paint before reading and encoding the canvas.
      if (document.visibilityState === 'visible') {
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      }
      if (signal.aborted) return;
      const {pixels, ink, coverage, image} = input.snapshot();
      if (!coverage) {
        setPhase('draw');
        return;
      }
      let scores;
      let credit;
      let completedRound;
      const revision = user?.id && round.draft?.scored && round.draft.round_id;
      if (revision) {
        const saved = await input.complete(revision,btoa(String.fromCharCode(...ink)),elapsed);
        if (signal.aborted) return;
        if (!saved?.revision_grade) throw new Error('Falta la nueva calificación.');
        scores = saved.revision_grade;
        credit = {revised:true, value:round.draft.xp ?? 0};
      } else if (user?.id) {
        let session = await awardSession.current;
        if (signal.aborted) return;
        if (!session) {
          awardSession.current = openXP(round.release.id, mode, round.ruleset, signal).catch(() => null);
          session = await awardSession.current;
        }
        if (!session) throw new Error('Falta el registro de la partida.');
        const {xp,level,totalXP,...grade} = await completeXP(session.roundId,ink,signal);
        if (signal.aborted) return;
        if (totalXP != null) setTotalXP(previous => Math.max(previous ?? 0, totalXP));
        scores = grade;
        credit = {saved:true, value:xp, level};
        completedRound = session.roundId;
      } else {
        scores = clock?.target ? timedPaintingGrade(coverage,elapsed,clock.target) :
          {...coverDrawingResult(round.reference.original,pixels,coverage,model),elapsedSeconds:elapsed};
        credit = {saved:false,value:paintingXP(round.release.level,mode,scores.total,round.ruleset)};
      }
      if (!revision) void input.complete(completedRound);
      gradeInput.current = null;
      setResult({...scores, image});
      setXP(credit);
      setPhase('result');
    } catch {
      if (!signal.aborted) setMessage('No se pudo completar la calificación. Tu dibujo sigue disponible.');
    } finally {
      grading.current = false;
    }
  }

  const scoring = phase === 'grading' && !message;
  const chosenMode = drawingModeLabel(mode);
  const release = round?.release;
  const capturedBaseXP = PINTUDISCO_LEVEL_XP[captured?.level];
  const choosing = phase==='choose' && captured;
  return <main ref={game} className={styles.game} data-choosing={choosing?'true':undefined}
    data-playing={['loading','draw','grading','result'].includes(phase) ? 'true' : undefined}
    data-workspace={phase === 'draw' ? 'true' : undefined} data-field={phase === 'field' ? 'true' : undefined}>
    <header className={styles.header} data-with-release={release ? 'true' : undefined}>
      <div>
        {phase !== 'field' && <button type="button" className={`${styles.back} ${styles.desktopAction}`} onClick={exitToField} disabled={scoring}><span aria-hidden="true">←</span> <span translate="no">{name}</span></button>}
        <h1 translate="no">{name==='Pintadisco'?<>Pinta<em>disco.</em></>:<em>{name}.</em>}</h1>
        {phase === 'field' && <p>Lanza tu cápsula a una portada.</p>}
        {genre && <Link href="/pintadisco" className={styles.genreReset}>Jugar con todos los géneros</Link>}
      </div>
      {choosing && <section className={styles.capturedRelease} aria-label="Disco capturado">
        <img className={styles.capturedCover} src={captured.artwork || captured.thumb || captured.cover} alt="" width={108} height={108}/>
        <div><h2 title={captured.title}>{captured.title}</h2><p title={captured.artist}>{captured.artist}</p></div>
        <div className={styles.capturedBadge}>
          <PintadiscoRecord className={styles.chooserRecord} label="ELIGE UN MODO · MUSICLUB · ELIGE UN MODO · MUSICLUB · "/>
          {capturedBaseXP && <div className={styles.captureLevel}>
            <strong>Nivel {captured.level}</strong><span>{COVER_COLORS[captured.level]}</span>
            <small>{xpNumber(capturedBaseXP)} XP base</small>
          </div>}
        </div>
      </section>}
      {release && <section className={`${styles.release} ${styles.desktopAction}`} aria-label="Disco de la partida">
        <div>
          <span className={styles.modeBadge}>{chosenMode}</span>
          <h2>{release.title}</h2>
          <p>{release.artist}</p>
        </div>
        <ListeningLinks release={release}/>
      </section>}
      {phase === 'field' && <nav className={styles.fieldLinks} aria-label="Explorar Pintadisco">
        {totalXP != null && <Link href="/profile?tab=pintadisco#mis-partidas-pintadisco"
          title="Ver mis partidas de Pintadisco en Mi Perfil" className={styles.fieldXP}>
          <UiIcon name="bolt" size={19}/> {totalXP.toLocaleString('es-MX')} XP en Pintadisco <UiIcon name="arrow" size={16}/>
        </Link>}
        <Link href="/pintadisco/museo" className={styles.museumLink} prefetch={false}>
          <UiIcon name="image" size={19}/> Museo 3D <UiIcon name="arrow" size={16}/>
        </Link>
      </nav>}
      {!['field','choose'].includes(phase) && <div className={styles.desktopAction}>
        <div className={styles.drawActions}>
          {phase === 'draw' && <div className={styles.paintProgress}>
            <span>Lienzo pintado</span>
            <strong>{painted}%</strong>
            <progress max="100" value={painted} aria-label="Porcentaje del lienzo pintado"/>
          </div>}
          {phase === 'draw' && clock && <DrawingClock {...clock}/>}
          <button type="button" className={styles.secondary} onClick={choose} disabled={scoring}>Cambiar dificultad</button>
        </div>
        {draftStatus&&<div className={styles.draftStatus} role="status">
          <span>{draftStatus}</span>
          {/Falta sincronizar|Intenta de nuevo/.test(draftStatus)&&<button type="button" onClick={()=>void writer.current?.flush()}>Reintentar</button>}
        </div>}
      </div>}
    </header>

    <section className={styles.desktopNotice} aria-label="Disponibilidad del juego">
      <span className={styles.noticeIcon}><UiIcon name="monitor" size={36} tone="inherit"/></span>
      <div>
        <h2>Disponible sólo en computadora</h2>
        <p>Abre Pintadisco en una ventana amplia y usa el mouse o el trackpad para jugar.</p>
      </div>
    </section>

    <div ref={stage} tabIndex={-1} className={styles.stage}>
      <CoverField genre={genre} active={phase === 'field'} onCapture={captureRelease}/>
      {choosing && <DrawingModes start={start}/>}
      {phase === 'loading' && <PintudiscoProgress {...loading}/>}
      {scoring && <PintudiscoProgress label="Calificando tu portada…" name="Calificando tu portada"/>}
      {phase === 'grading' && message && <div className={styles.state}>
        <p role="alert">{message}</p>
        <button type="button" className={styles.primary} onClick={() => grade(gradeInput.current)}>Reintentar calificación</button>
      </div>}
      {phase === 'error' && <div className={styles.state}><p role="alert">{message}</p>
        {captured&&mode&&<button type="button" className={styles.primary} onClick={() => start(mode)}>Intentar de nuevo</button>}
        <button type="button" className={styles.secondary} onClick={exitToField}>Volver al campo</button>
      </div>}

      {release && <>
        {['draw','grading'].includes(phase) && <div hidden={phase === 'grading'}>
          <CoverDrawingBoard key={roundId.current} reference={round.reference} release={release}
            medium={mode==='medium'} pixelMode={Boolean(PIXEL_MODES[mode])} draft={round.draft} onEdit={user?.id ? editDrawing : undefined}
            maxZoom={numberedDensity(mode)?700:1000} requireMatchingNumber={usesTimedPaintingRules(round.ruleset)}
            onProgress={setPainted} onSubmit={grade}/>
        </div>}
        {phase === 'result' && <RoundResult release={release} frame={round.reference.frame} result={result} mode={chosenMode}
          xp={xp} onNext={exitToField} onShare={() => setSharing(true)}/>}
        {phase === 'result' && sharing && <PintudiscoShare release={release} reference={round.reference} result={result}
          mode={chosenMode} onClose={() => setSharing(false)}/>}
      </>}
    </div>
  </main>;
}
