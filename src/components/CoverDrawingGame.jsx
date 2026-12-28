'use client';

import {useEffect, useRef, useState} from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {UiIcon} from './UiIcon';
import {CoverDrawingBoard} from './CoverDrawingBoard';
import {BOARD_SIZE} from '../utils/coverDrawing.mjs';
import {prepareCover} from '../utils/coverDrawingCanvas.mjs';
import {coverDrawingResult} from '../utils/coverDrawingScore.mjs';
import model from '../data/coverDrawingModel.json';
import styles from './CoverDrawingGame.module.css';

const MODES = [
  {id: 'easy', title: 'Fácil', action: 'Calca y colorea', icon: 'brush', description: 'Pinta sobre los contornos de la portada con sus propios colores.'},
  {id: 'hard', title: 'Difícil', action: 'Dibuja de memoria', icon: 'sparkles', description: 'Mira la portada cuanto quieras. Después, recréala con el lienzo en blanco.'},
];

async function loadRound(mode, seen, signal) {
  const omit = new Set(seen.slice(-4));
  for (let attempt = 0; attempt < 3; attempt++) {
    const deadline = AbortSignal.any([signal, AbortSignal.timeout(12000)]);
    try {
      const query = new URLSearchParams({omitir: [...omit].join(',')});
      const response = await fetch(`/api/pinta-el-disco?${query}`, {cache: 'no-store', signal: deadline});
      if (!response.ok) {
        const error = await response.json().catch(() => null);
        throw new Error(error?.error || 'No pudimos cargar el catálogo.');
      }
      const release = await response.json();
      omit.add(release.id);
      const artwork = await fetch(release.cover, {signal: deadline});
      if (!artwork.ok) throw new Error('Portada no disponible.');
      const source = URL.createObjectURL(await artwork.blob());
      try {
        const image = new window.Image();
        image.src = source;
        await image.decode();
        signal.throwIfAborted();
        return {release, reference: prepareCover(image, release.colors, mode === 'easy')};
      } finally {
        URL.revokeObjectURL(source);
      }
    } catch (error) {
      if (signal.aborted || attempt === 2 || error.message === 'Intenta de nuevo en un momento.') throw error;
    }
  }
}

function ListeningLinks({release}) {
  return <div className={styles.listening}>
    <span><UiIcon name="headphones" size={20}/> Escucha mientras pintas</span>
    <div className={styles.providers}>
      {release.links.map(link => <a key={link.name} href={link.href} target="_blank" rel="noopener noreferrer"
        aria-label={`Escuchar ${release.title} en ${link.name}, abre otra pestaña`}>{link.name} <span aria-hidden="true">↗</span></a>)}
    </div>
  </div>;
}

function RoundResult({release, result, onNext}) {
  return <section className={styles.result} aria-label="Resultado">
    <div className={styles.resultScore}>
      <UiIcon name="sparkles" size={32}/>
      <h2>Así quedó tu portada</h2>
      <strong>{result.total}<small>/100</small></strong>
      <span>de parecido visual</span>
      <dl>{[['Formas', result.shape], ['Color', result.color], ['Composición', result.composition]].map(([label, value]) =>
        <div key={label}><dt>{label}</dt><dd>{value}</dd><progress max="100" value={value} aria-label={label}/></div>)}</dl>
      <button type="button" className={styles.primary} onClick={onNext}>Jugar con otro disco <span aria-hidden="true">↗</span></button>
      <Link href={release.path}>Ver el release en Musiclub</Link>
    </div>
    <div className={styles.comparison}>
      <figure>
        <Image src={result.image} alt="Tu dibujo terminado" width={BOARD_SIZE} height={BOARD_SIZE} unoptimized/>
        <figcaption>Tu dibujo</figcaption>
      </figure>
      <figure>
        <Image src={release.cover} alt={`Portada original de ${release.title}`} width={512} height={512} unoptimized/>
        <figcaption>Portada original</figcaption>
      </figure>
    </div>
  </section>;
}

export default function CoverDrawingGame() {
  const [mode, setMode] = useState(null);
  const [round, setRound] = useState(null);
  const [phase, setPhase] = useState('choose');
  const [result, setResult] = useState(null);
  const [message, setMessage] = useState('');
  const request = useRef(null);
  const seen = useRef([]);
  const stage = useRef(null);
  const roundId = useRef(0);

  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    if (['preview', 'draw', 'result', 'error'].includes(phase)) stage.current?.focus();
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
    try {
      const next = await loadRound(nextMode, seen.current, controller.signal);
      if (controller.signal.aborted) return;
      roundId.current++;
      seen.current = [...seen.current.slice(-3), next.release.id];
      setRound(next);
      setPhase(nextMode === 'hard' ? 'preview' : 'draw');
    } catch (error) {
      if (controller.signal.aborted) return;
      setMessage(error.message === 'Intenta de nuevo en un momento.' ? error.message : 'No encontramos una portada disponible. Prueba otro disco.');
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

  const chosenMode = MODES.find(entry => entry.id === mode);
  const release = round?.release;
  return <main className={styles.game} data-playing={phase !== 'choose' ? 'true' : undefined}>
    <Link href="/orbita-sonora" className={styles.back}><span aria-hidden="true">←</span> Órbita Sonora</Link>
    <header className={styles.header}>
      <div>
        <h1>Pinta el <em>disco.</em></h1>
        {phase === 'choose' && <p>Un disco al azar, sus colores y un lienzo para ti.</p>}
      </div>
      {phase !== 'choose' && <button type="button" className={`${styles.secondary} ${styles.desktopAction}`} onClick={choose}>Cambiar dificultad</button>}
    </header>

    <section className={styles.desktopNotice} aria-label="Disponibilidad del juego">
      <span className={styles.noticeIcon}><UiIcon name="monitor" size={36} tone="inherit"/></span>
      <div>
        <h2>Disponible sólo en computadora</h2>
        <p>Abre Pinta el disco en una ventana amplia y usa el mouse o el trackpad para jugar.</p>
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
      {phase === 'loading' && <p role="status" className={styles.state}><span className={styles.spinner}/> Preparando los colores…</p>}
      {phase === 'error' && <div className={styles.state}><p role="alert">{message}</p>
        <button type="button" className={styles.primary} onClick={() => start(mode)}>Intentar con otro disco</button>
      </div>}

      {release && <>
        <section className={styles.release} aria-label="Disco de la partida">
          <div>
            <span className={styles.modeBadge}>{chosenMode.title}</span>
            <h2>{release.title}</h2>
            <p>{release.artist}</p>
          </div>
          <ListeningLinks release={release}/>
        </section>
        {phase === 'preview' && <section className={styles.preview} aria-label="Portada para memorizar">
          <div className={styles.paper}>
            <Image src={release.cover} alt={`Portada de ${release.title}`} width={BOARD_SIZE} height={BOARD_SIZE} unoptimized/>
          </div>
          <div className={styles.tools}>
            <h2>Mira bien la portada.</h2>
            <p>Cuando pases al lienzo, sólo tendrás sus colores.</p>
            <button type="button" className={styles.primary} onClick={() => setPhase('draw')}>Dibujar de memoria</button>
          </div>
        </section>}
        {phase === 'draw' && <CoverDrawingBoard key={roundId.current} reference={round.reference} easy={mode === 'easy'} onSubmit={submit}/>}
        {phase === 'result' && <RoundResult release={release} result={result} onNext={() => start(mode)}/>}
      </>}
    </div>
  </main>;
}
