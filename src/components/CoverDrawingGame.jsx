'use client';

import {useEffect, useRef, useState} from 'react';
import Image from 'next/image';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import {UiIcon} from './UiIcon';
import {SpotifyLogo, AppleMusicLogo, YouTubeMusicLogo, DeezerLogo} from './common/PlatformLogos';
import {CoverDrawingBoard} from './CoverDrawingBoard';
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

async function loadRound(mode, seen, genre, signal, progress) {
  const omit = new Set(seen.slice(-4));
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt) progress(0, 'Buscando otra portada');
    const deadline = AbortSignal.any([signal, AbortSignal.timeout(12000)]);
    try {
      const query = new URLSearchParams({omitir: [...omit].join(',')});
      if (genre) query.set('genero', genre);
      const response = await fetch(`/api/pinta-el-disco?${query}`, {cache: 'no-store', signal: deadline});
      if (!response.ok) {
        const error = await response.json().catch(() => null);
        if (response.status === 404 && genre) throw new Error('Aún no hay portadas disponibles para este género.', {cause: 'genre'});
        if (response.status === 429) throw new Error('Intenta de nuevo en un momento.', {cause: 'rate'});
        throw new Error(error?.error || 'No pudimos cargar el catálogo.');
      }
      const release = await response.json();
      omit.add(release.id);
      progress(14, 'Disco elegido');
      const artwork = await fetch(release.cover, {signal: deadline});
      if (!artwork.ok) throw new Error('Portada no disponible.');
      progress(20, 'Descargando la portada');
      const source = URL.createObjectURL(await downloadCover(artwork, progress));
      try {
        progress(54, 'Abriendo la portada');
        const image = new window.Image();
        image.src = source;
        await image.decode();
        signal.throwIfAborted();
        progress(62, 'Extrayendo los colores');
        const reference = await prepareCover(image, release.colors, mode === 'easy', {signal, progress});
        return {release, reference};
      } finally {
        URL.revokeObjectURL(source);
      }
    } catch (error) {
      if (signal.aborted || attempt === 2 || ['genre', 'rate'].includes(error.cause)) throw error;
    }
  }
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

function RoundResult({release, frame, result, mode, onNext, onShare}) {
  return <section className={styles.result} aria-label="Resultado">
    <div className={styles.resultScore}>
      <UiIcon name="sparkles" size={32}/>
      <h2>Así quedó tu portada</h2>
      <span className={styles.modeBadge}>Modo {mode}</span>
      <strong>{result.total}<small>/100</small></strong>
      <span>de parecido visual</span>
      <dl>{[['Formas', result.shape], ['Color', result.color], ['Composición', result.composition]].map(([label, value]) =>
        <div key={label}><dt>{label}</dt><dd>{value}</dd><progress max="100" value={value} aria-label={label}/></div>)}</dl>
      <button type="button" className={styles.primary} onClick={onShare}><UiIcon name="share" size={20} tone="inherit"/> Compartir a stories</button>
      <button type="button" className={styles.secondary} onClick={onNext}>Jugar con otro disco <span aria-hidden="true">↗</span></button>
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
  const [mode, setMode] = useState(null);
  const [round, setRound] = useState(null);
  const [phase, setPhase] = useState('choose');
  const [result, setResult] = useState(null);
  const [message, setMessage] = useState('');
  const [sharing, setSharing] = useState(false);
  const [pickedColors, setPickedColors] = useState([]);
  const [loading, setLoading] = useState({value: 0, label: 'Sorteando un disco'});
  const request = useRef(null);
  const seen = useRef([]);
  const stage = useRef(null);
  const roundId = useRef(0);

  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    if (['preview', 'draw', 'result', 'error'].includes(phase)) stage.current?.focus({preventScroll:true});
  }, [phase]);

  async function start(nextMode) {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setMode(nextMode);
    setPhase('loading');
    setMessage('');
    setRound(null);
    setResult(null);
    setPickedColors([]);
    setLoading({value: 0, label: 'Sorteando un disco'});
    const progress = (value, label) => {if (!controller.signal.aborted) setLoading({value, label});};
    try {
      const next = await loadRound(nextMode, seen.current, genre, controller.signal, progress);
      progress(100, 'Todo listo');
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      if (controller.signal.aborted) return;
      roundId.current++;
      seen.current = [...seen.current.slice(-3), next.release.id];
      setRound(next);
      setPhase(nextMode === 'hard' ? 'preview' : 'draw');
    } catch (error) {
      if (controller.signal.aborted) return;
      setMessage(['genre', 'rate'].includes(error.cause) ? error.message : 'No encontramos una portada disponible. Prueba otro disco.');
      setPhase('error');
    }
  }

  function choose() {
    request.current?.abort();
    setRound(null);
    setResult(null);
    setPhase('choose');
  }

  function submit({pixels, coverage, image}) {
    const scores = coverDrawingResult(round.reference.original, pixels, coverage, model);
    setResult({...scores, image});
    setPhase('result');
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
  return <main className={styles.game} data-playing={phase !== 'choose' ? 'true' : undefined}
    data-workspace={phase === 'draw' ? 'true' : undefined}>
    <Link href="/catalogo" className={styles.back}><span aria-hidden="true">←</span> Catálogo</Link>
    <header className={styles.header} data-with-release={release ? 'true' : undefined}>
      <div>
        <h1>Pintu<em>disco.</em></h1>
        {phase === 'choose' && <p>Un disco al azar, sus colores y un lienzo para ti.</p>}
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
      {phase !== 'choose' && <button type="button" className={`${styles.secondary} ${styles.desktopAction}`} onClick={choose}>Cambiar dificultad</button>}
    </header>

    <section className={styles.desktopNotice} aria-label="Disponibilidad del juego">
      <span className={styles.noticeIcon}><UiIcon name="monitor" size={36} tone="inherit"/></span>
      <div>
        <h2>Disponible sólo en computadora</h2>
        <p>Abre Pintudisco en una ventana amplia y usa el mouse o el trackpad para jugar.</p>
      </div>
    </section>

    <div ref={stage} tabIndex={-1} className={styles.stage}>
      {phase === 'choose' && <div className={styles.modes}>
        {MODES.map(entry => <button type="button" key={entry.id} className={`${styles.mode} ${styles[entry.id]}`} onClick={() => start(entry.id)}>
          <span className={styles.modeArt} aria-hidden="true"><UiIcon name={entry.icon} size={54} tone="inherit"/></span>
          <span className={styles.modeInfo}><strong>{entry.title}</strong><b>{entry.action}</b><span>{entry.description}</span></span>
          <span className={styles.modeArrow} aria-hidden="true">↗</span>
        </button>)}
      </div>}
      {phase === 'loading' && <VinylProgress {...loading}/>}
      {phase === 'error' && <div className={styles.state}><p role="alert">{message}</p>
        <button type="button" className={styles.primary} onClick={() => start(mode)}>Intentar con otro disco</button>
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
        {phase === 'result' && <RoundResult release={release} frame={round.reference.frame} result={result} mode={chosenMode.title} onNext={() => start(mode)} onShare={() => setSharing(true)}/>}
        {phase === 'result' && sharing && <PintudiscoShare release={release} reference={round.reference} result={result}
          mode={chosenMode.title} onClose={() => setSharing(false)}/>}
      </>}
    </div>
  </main>;
}
