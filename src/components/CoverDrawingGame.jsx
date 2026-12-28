'use client';

import {useEffect, useRef, useState} from 'react';
import Image from 'next/image';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import {UiIcon} from './UiIcon';
import {SpotifyLogo, AppleMusicLogo, YouTubeMusicLogo, DeezerLogo} from './common/PlatformLogos';
import {CoverDrawingBoard} from './CoverDrawingBoard';
import PintudiscoField, {VinylCapsule} from './PintudiscoField';
import {useAuth} from '../hooks/useAuth';
import {authenticatedFetch} from '../services/authenticatedFetch';
import {paintingXP, PINTUDISCO_LEVEL_XP, PINTUDISCO_MODE_XP} from '../utils/pintudiscoRules.mjs';
import {prepareCover} from '../utils/coverDrawingCanvas.mjs';
import {sampleDrawingColor} from '../utils/coverDrawingPalette.mjs';
import {coverDrawingResult} from '../utils/coverDrawingScore.mjs';
import model from '../data/coverDrawingModel.json';
import styles from './CoverDrawingGame.module.css';

const PintudiscoShare = dynamic(() => import('./PintudiscoShare'), {ssr: false});
const providerIcons = {spotify: SpotifyLogo, apple: AppleMusicLogo, youtube: YouTubeMusicLogo, deezer: DeezerLogo};
const MODES = [
  {id: 'easy', title: 'Fácil', action: 'Calca y colorea', icon: 'brush', description: 'Pinta sobre los contornos de la portada con sus propios colores.'},
  {id: 'hard', title: 'Difícil', action: 'Dibuja de memoria', icon: 'sparkles', description: 'Mira la portada cuanto quieras. Después, recréala con el lienzo en blanco.'},
];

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

async function loadRound(release, mode, signal, progress) {
  progress(14, 'Disco capturado');
  const deadline = AbortSignal.any([signal, AbortSignal.timeout(15000)]);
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
    const reference = await prepareCover(image, release.colors, mode === 'easy', {signal, progress, level:release.level});
    return {release, reference};
  } finally {
    URL.revokeObjectURL(source);
  }
}

async function openXP(releaseId, mode, signal) {
  const response = await authenticatedFetch('/api/pinta-el-disco/xp', {
    method:'POST', signal, headers:{'Content-Type':'application/json'}, body:JSON.stringify({releaseId,mode}),
  });
  if (!response.ok) throw new Error('No se pudo iniciar el registro de XP.');
  return response.json();
}

async function completeXP(roundId, ink) {
  const response = await authenticatedFetch('/api/pinta-el-disco/xp', {
    method:'PUT', headers:{'Content-Type':'application/octet-stream','X-Pintudisco-Round':roundId}, body:ink,
  });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error || 'No se pudo guardar la XP.');
  return payload;
}

function VinylProgress({value, label}) {
  return <section className={styles.loading} aria-label="Preparación de la partida">
    <div className={styles.loadingRecord} role="progressbar" aria-label="Preparando Pintudisco"
      aria-valuemin={0} aria-valuemax={100} aria-valuenow={value} aria-valuetext={`${value}% · ${label}`}
      style={{'--vinyl-progress': `${value}%`}}>
      <div className={styles.loadingFill} aria-hidden="true"/>
      <div className={styles.loadingGrooves} aria-hidden="true"/>
      <span aria-hidden="true">{value}<small>%</small></span>
    </div>
    <p>{label}</p>
  </section>;
}

function ListeningLinks({release}) {
  return <div className={styles.listening}>
    <span><UiIcon name="headphones" size={20}/> Escucha mientras pintas</span>
    <div className={styles.providers}>
      {release.links.map(link => {
        const Logo = providerIcons[link.id];
        return <a key={link.name} data-platform={link.id} href={link.href} target="_blank" rel="noopener noreferrer"
          aria-label={`Escuchar ${release.title} en ${link.name}, abre otra pestaña`}>
          {Logo && <Logo className={styles.providerIcon}/>} {link.name} <span aria-hidden="true">↗</span>
        </a>;
      })}
    </div>
  </div>;
}

function RoundResult({release, frame, result, mode, xp, onRetryXP, onNext, onShare}) {
  return <section className={styles.result} aria-label="Resultado">
    <div className={styles.resultScore}>
      <UiIcon name="sparkles" size={32}/>
      <h2>Así quedó tu portada</h2>
      <span className={styles.modeBadge}>Modo {mode}</span>
      <strong>{result.total}<small>/100</small></strong>
      <span>de parecido visual</span>
      <p className={styles.xpResult} role="status">
        {xp.saved ? `+${xp.value.toLocaleString('es-MX')} XP · Nivel ${xp.level} · ${mode}`
          : xp.pending ? 'Verificando tu XP…'
          : xp.error ? xp.error
          : `${xp.value.toLocaleString('es-MX')} XP posibles · Inicia sesión para sumar XP en tu próxima partida`}
      </p>
      {xp.error && <button type="button" className={styles.secondary} onClick={onRetryXP}>Reintentar guardar XP</button>}
      <dl>{[['Formas', result.shape], ['Color', result.color], ['Composición', result.composition]].map(([label, value]) =>
        <div key={label}><dt>{label}</dt><dd>{value}</dd><progress max="100" value={value} aria-label={label}/></div>)}</dl>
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

export default function CoverDrawingGame({genre = ''}) {
  const {user} = useAuth();
  const [mode, setMode] = useState(null);
  const [captured, setCaptured] = useState(null);
  const [round, setRound] = useState(null);
  const [phase, setPhase] = useState('field');
  const [result, setResult] = useState(null);
  const [message, setMessage] = useState('');
  const [sharing, setSharing] = useState(false);
  const [pickedColors, setPickedColors] = useState([]);
  const [loading, setLoading] = useState({value: 0, label: 'Sorteando un disco'});
  const [xp, setXP] = useState(null);
  const [totalXP, setTotalXP] = useState(null);
  const request = useRef(null);
  const stage = useRef(null);
  const roundId = useRef(0);
  const awardSession = useRef(null);
  const drawingInk = useRef(null);
  const saving = useRef(new Set());

  useEffect(() => () => request.current?.abort(), []);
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
    if (['choose','preview','draw','result','error'].includes(phase)) stage.current?.focus({preventScroll:true});
  }, [phase]);

  async function start(nextMode) {
    if (!captured) return;
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setMode(nextMode);
    setPhase('loading');
    setMessage('');
    setRound(null);
    setResult(null);
    setPickedColors([]);
    setXP(null);
    setLoading({value: 0, label: 'Abriendo la cápsula'});
    awardSession.current = user?.id ? openXP(captured.id, nextMode, controller.signal).catch(() => null) : null;
    const progress = (value, label) => {if (!controller.signal.aborted) setLoading({value, label});};
    try {
      const next = await loadRound(captured, nextMode, controller.signal, progress);
      progress(100, 'Todo listo');
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      if (controller.signal.aborted) return;
      roundId.current++;
      setRound(next);
      setPhase(nextMode === 'hard' ? 'preview' : 'draw');
    } catch (error) {
      if (controller.signal.aborted) return;
      setMessage('No pudimos preparar esta portada. Intenta de nuevo o vuelve al campo.');
      setPhase('error');
    }
  }

  function choose() {
    request.current?.abort();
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

  async function saveXP({retry = false} = {}) {
    const version = roundId.current;
    if (saving.current.has(version) || !round || !user?.id) return;
    saving.current.add(version);
    const ink = drawingInk.current;
    setXP(previous => ({...previous, pending:true, error:''}));
    try {
      let session = await awardSession.current;
      if (!session && retry && version === roundId.current) {
        awardSession.current = openXP(round.release.id, mode, request.current?.signal).catch(() => null);
        session = await awardSession.current;
      }
      if (!session || version !== roundId.current) throw new Error('No pudimos guardar la XP. Intenta de nuevo.');
      const payload = await completeXP(session.roundId, ink);
      if (payload.totalXP != null) setTotalXP(previous => Math.max(previous ?? 0, payload.totalXP));
      if (version !== roundId.current) return;
      const {total, shape, color, composition} = payload;
      setResult(previous => ({...previous, total, shape, color, composition}));
      setXP({saved:true, value:payload.xp, level:payload.level});
    } catch (error) {
      if (version === roundId.current) setXP(previous => ({...previous, pending:false, error:error.message}));
    } finally {
      saving.current.delete(version);
    }
  }

  function submit({pixels, ink, coverage, image}) {
    if (!coverage) return;
    const scores = coverDrawingResult(round.reference.original, pixels, coverage, model);
    drawingInk.current = ink;
    setResult({...scores, image});
    setXP({saved:false, level:round.release.level, value:paintingXP(round.release.level, mode, scores.total)});
    setPhase('result');
    if (user?.id) saveXP();
  }

  function pickColor(event) {
    const image = event.currentTarget;
    const rect = image.getBoundingClientRect();
    const {sample} = round.reference;
    const scale = Math.min(rect.width / sample.width, rect.height / sample.height);
    const width = sample.width * scale;
    const height = sample.height * scale;
    const x = (event.clientX - rect.left - (rect.width - width) / 2) / width;
    const y = (event.clientY - rect.top - (rect.height - height) / 2) / height;
    if (x < 0 || y < 0 || x > 1 || y > 1) return;
    const hue = sampleDrawingColor(sample, x, y);
    setPickedColors(values => [hue, ...values.filter(value => value !== hue)].slice(0, 20));
  }

  const chosenMode = MODES.find(entry => entry.id === mode);
  const release = round?.release;
  return <main className={styles.game} data-playing={['loading','preview','draw','result'].includes(phase) ? 'true' : undefined}
    data-workspace={phase === 'draw' ? 'true' : undefined}>
    <Link href="/catalogo" className={styles.back}><span aria-hidden="true">←</span> Catálogo</Link>
    <header className={styles.header} data-with-release={release ? 'true' : undefined}>
      <div>
        <h1>Pintu<em>disco.</em></h1>
        {phase === 'field' && <p>Lanza tu cápsula a una portada.</p>}
        {genre && <Link href="/pintudisco" className={styles.genreReset}>Jugar con todos los géneros</Link>}
      </div>
      {release && <section className={`${styles.release} ${styles.desktopAction}`} aria-label="Disco de la partida">
        <div>
          <span className={styles.modeBadge}>{chosenMode.title}</span>
          <h2>{release.title}</h2>
          <p>{release.artist}</p>
        </div>
        <ListeningLinks release={release}/>
      </section>}
      {phase === 'field' && totalXP != null && <span className={`${styles.fieldXP} ${styles.desktopAction}`}><UiIcon name="bolt" size={19}/> {totalXP.toLocaleString('es-MX')} XP en Pintudisco</span>}
      {phase === 'choose' && <button type="button" className={`${styles.secondary} ${styles.desktopAction}`} onClick={exitToField}>Volver al campo</button>}
      {!['field','choose'].includes(phase) && <button type="button" className={`${styles.secondary} ${styles.desktopAction}`} onClick={choose}>Cambiar dificultad</button>}
    </header>

    <section className={styles.desktopNotice} aria-label="Disponibilidad del juego">
      <span className={styles.noticeIcon}><UiIcon name="monitor" size={36} tone="inherit"/></span>
      <div>
        <h2>Disponible sólo en computadora</h2>
        <p>Abre Pintudisco en una ventana amplia y usa el mouse o el trackpad para jugar.</p>
      </div>
    </section>

    <div ref={stage} tabIndex={-1} className={styles.stage}>
      <PintudiscoField genre={genre} active={phase === 'field'} onCapture={release => {setCaptured(release); setPhase('choose');}}/>
      {phase === 'choose' && captured && <>
        <div className={styles.capturedRelease}>
          <VinylCapsule size={36}/>
          <div><span className={styles.modeBadge}>Nivel {captured.level} · {PINTUDISCO_LEVEL_XP[captured.level].toLocaleString('es-MX')} XP base</span>
            <h2>{captured.title}</h2><p>{captured.artist}</p></div>
          <img src={captured.artwork} alt="" width={72} height={72}/>
        </div>
        <div className={styles.modes}>
        {MODES.map(entry => <button type="button" key={entry.id} className={`${styles.mode} ${styles[entry.id]}`} onClick={() => start(entry.id)}>
          <span className={styles.modeArt} aria-hidden="true"><UiIcon name={entry.icon} size={54} tone="inherit"/></span>
          <span className={styles.modeInfo}><strong>{entry.title}</strong><b>{entry.action}</b><span>{entry.description}</span>
            <small>{PINTUDISCO_MODE_XP[entry.id].toLocaleString('es-MX')} XP del modo</small></span>
          <span className={styles.modeArrow} aria-hidden="true">↗</span>
        </button>)}
        </div>
      </>}
      {phase === 'loading' && <VinylProgress {...loading}/>}
      {phase === 'error' && <div className={styles.state}><p role="alert">{message}</p>
        <button type="button" className={styles.primary} onClick={() => start(mode)}>Intentar de nuevo</button>
        <button type="button" className={styles.secondary} onClick={exitToField}>Volver al campo</button>
      </div>}

      {release && <>
        {phase === 'preview' && <section className={styles.preview} aria-label="Portada para memorizar">
          <div className={styles.paper} style={{aspectRatio: `${round.reference.frame.width} / ${round.reference.frame.height}`}}>
            <Image src={release.cover} alt={`Portada de ${release.title}`} width={round.reference.frame.width} height={round.reference.frame.height}
              className={styles.sampleCover} onPointerDown={pickColor} unoptimized/>
          </div>
          <div className={styles.tools}>
            <h2>Mira bien la portada.</h2>
            <p>Toca cualquier punto de la portada para guardar ese tono. Al dibujar, la portada se oculta.</p>
            {pickedColors.length > 0 && <div className={styles.pickedColors} aria-label="Colores guardados">
              {pickedColors.map(hue => <span key={hue} title={hue} style={{backgroundColor:hue}}/>)}
            </div>}
            <button type="button" className={styles.primary} onClick={() => setPhase('draw')}>Dibujar de memoria</button>
          </div>
        </section>}
        {phase === 'draw' && <CoverDrawingBoard key={roundId.current} reference={round.reference} release={release} easy={mode === 'easy'} pickedColors={pickedColors} onSubmit={submit}/>}
        {phase === 'result' && <RoundResult release={release} frame={round.reference.frame} result={result} mode={chosenMode.title}
          xp={xp} onRetryXP={() => saveXP({retry:true})} onNext={exitToField} onShare={() => setSharing(true)}/>}
        {phase === 'result' && sharing && <PintudiscoShare release={release} reference={round.reference} result={result}
          mode={chosenMode.title} onClose={() => setSharing(false)}/>}
      </>}
    </div>
  </main>;
}
