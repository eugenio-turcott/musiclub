'use client';

import {useEffect, useRef, useState} from 'react';
import {UiIcon} from './UiIcon';
import {PintudiscoProgress} from './PintudiscoProgress';
import {paintComplexity, scatterDrawingField} from '../utils/pintudiscoRules.mjs';
import styles from './PintudiscoField.module.css';

const desktopQuery = '(min-width: 760px) and (hover: hover) and (pointer: fine)';
const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function openThumbnail(source, signal, cors) {
  return new Promise((resolve, reject) => {
    signal.throwIfAborted();
    const image = new Image();
    const finish = callback => event => {
      signal.removeEventListener('abort', stop);
      image.onload = image.onerror = null;
      callback(event);
    };
    const stop = finish(() => {image.removeAttribute('src'); reject(signal.reason);});
    if (cors) image.crossOrigin = 'anonymous';
    image.referrerPolicy = 'no-referrer';
    image.onload = finish(() => resolve(image));
    image.onerror = finish(() => reject(new Error('Portada no disponible')));
    signal.addEventListener('abort', stop, {once:true});
    image.src = source;
  });
}

async function thumbnail(card, signal, context) {
  const source = card.thumb || card.cover;
  try {
    const image = await openThumbnail(source, signal, true);
    context.clearRect(0, 0, 64, 64);
    context.drawImage(image, 0, 0, 64, 64);
    const level = paintComplexity(context.getImageData(0, 0, 64, 64));
    return {...card, artwork:source, cors:true, level};
  } catch {
    signal.throwIfAborted();
    await openThumbnail(source, signal, false);
    return {...card, artwork:source};
  }
}

export function VinylCapsule({className = '', size = 24}) {
  return <span className={`${styles.capsule} ${className}`} style={{'--glyph-size':`${size}px`}} aria-hidden="true">
    <UiIcon name="disc" size={size} tone="inherit"/>
  </span>;
}

export default function PintudiscoField({genre, active, onCapture}) {
  const [desktop, setDesktop] = useState(false);
  const [page, setPage] = useState(0);
  const [filter, setFilter] = useState(0);
  const [cards, setCards] = useState([]);
  const [progress, setProgress] = useState({value:0,label:'Buscando portadas'});
  const [error, setError] = useState('');
  const [flight, setFlight] = useState(null);
  const [ratio, setRatio] = useState(2);
  const field = useRef(null);
  const positions = useRef(new Map());
  const launch = useRef(null);
  const flightTimer = useRef(null);
  const pending = useRef(null);
  const repelled = useRef(new Set());
  const moveFrame = useRef(null);
  const lastCaptures = useRef([]);

  useEffect(() => {
    const query = window.matchMedia(desktopQuery);
    const sync = () => setDesktop(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const board = field.current;
    if (!board || !desktop || !active) return;
    const update = () => {
      const top = board.getBoundingClientRect().top + window.scrollY;
      board.style.setProperty('--field-height', `${Math.max(340, Math.round(window.innerHeight - top))}px`);
      if (board.clientHeight) setRatio(board.clientWidth / board.clientHeight);
    };
    const observer = new ResizeObserver(update);
    observer.observe(board);
    if (board.parentElement?.parentElement) observer.observe(board.parentElement.parentElement);
    window.addEventListener('resize',update);
    update();
    return () => {
      observer.disconnect();
      window.removeEventListener('resize',update);
    };
  }, [desktop, active]);

  useEffect(() => () => {
    clearTimeout(flightTimer.current);
    cancelAnimationFrame(moveFrame.current);
    pending.current?.abort();
  }, []);

  useEffect(() => {
    if (!desktop) return;
    const abort = new AbortController();
    const {signal} = abort;
    const query = new URLSearchParams({campo:'1', omitir:lastCaptures.current.join(',')});
    if (genre) query.set('genero', genre);
    setProgress({value:0,label:'Buscando portadas'});
    setError('');
    setCards([]);

    async function load() {
      try {
        const response = await fetch(`/api/pinta-el-disco?${query}`, {signal:AbortSignal.any([signal, AbortSignal.timeout(15000)])});
        if (!response.ok) {
          const body = await response.json().catch(() => null);
          throw new Error(body?.error || 'No se pudo abrir el campo.');
        }
        const {releases} = await response.json();
        if (!Array.isArray(releases) || !releases.length) throw new Error('No hay portadas disponibles.');
        if (signal.aborted) return;
        setProgress({value:8,label:`Cargando 0 de ${releases.length} portadas`});
        const end = AbortSignal.any([signal, AbortSignal.timeout(13500)]);
        const sample = document.createElement('canvas');
        sample.width = 64;
        sample.height = 64;
        const context = sample.getContext('2d', {willReadFrequently:true});
        const ready = Array(releases.length);
        let next = 0;
        let done = 0;
        async function loadArt() {
          while (next < releases.length && !end.aborted) {
            const i = next++;
            try {
              ready[i] = await thumbnail(releases[i], end, context);
            } catch {
              ready[i] = releases[i];
            }
            done++;
            if (!signal.aborted && (done % 5 === 0 || done === releases.length)) {
              setProgress({value:8 + Math.floor(done * 91 / releases.length),label:`Cargando ${done} de ${releases.length} portadas`});
            }
          }
        }
        await Promise.all(Array.from({length:Math.min(18,releases.length)}, loadArt));
        if (!signal.aborted) {
          setCards(releases.map((entry,i) => ready[i] || entry));
          setProgress(null);
        }
      } catch (failure) {
        if (!signal.aborted) {
          setError(failure.message);
          setProgress(null);
        }
      }
    }
    load();
    return () => abort.abort();
  }, [desktop, genre, page]);

  const visible = filter ? cards.filter(card => card.level === filter) : cards;
  const layout = scatterDrawingField(visible.length, ratio);
  const choice = visible.filter(card => card.artwork);
  const available = choice.length ? choice : visible;

  function resetMotion() {
    cancelAnimationFrame(moveFrame.current);
    moveFrame.current = null;
    for (const node of repelled.current) {
      node.style.removeProperty('--push-x');
      node.style.removeProperty('--push-y');
    }
    repelled.current.clear();
  }

  function repel(event) {
    if (event.pointerType === 'touch' || pending.current || reduceMotion()) return;
    const {clientX,clientY} = event;
    if (moveFrame.current != null) return;
    moveFrame.current = requestAnimationFrame(() => {
      moveFrame.current = null;
      const rect = field.current?.getBoundingClientRect();
      if (!rect?.width) return;
      const nearby = new Set();
      const radius = Math.min(122, Math.max(56, rect.width / layout.columns * 1.45));
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      visible.forEach((card, i) => {
        const node = positions.current.get(card.id);
        const dx = layout.slots[i].x * rect.width - x;
        const dy = layout.slots[i].y * rect.height - y;
        const distance = Math.hypot(dx,dy);
        if (!node || distance >= radius) return;
        const strength = Math.min(31,radius * .28) * (1 - distance / radius) ** 1.2;
        nearby.add(node);
        node.style.setProperty('--push-x', `${distance < .1 ? strength : strength * dx / distance}px`);
        node.style.setProperty('--push-y', `${distance < .1 ? 0 : strength * dy / distance}px`);
      });
      for (const node of repelled.current) {
        if (nearby.has(node)) continue;
        node.style.removeProperty('--push-x');
        node.style.removeProperty('--push-y');
      }
      repelled.current = nearby;
    });
  }

  async function capture(card) {
    if (!card || pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    setError('');
    const target = positions.current.get(card.id)?.getBoundingClientRect();
    const board = field.current?.getBoundingClientRect();
    const from = launch.current?.getBoundingClientRect();
    const motion = !reduceMotion() && target && board;
    if (motion) {
      const x = target.left + target.width / 2;
      const y = target.top + target.height / 2;
      setFlight({
        id:card.id, left:x-board.left, top:y-board.top,
        dx:from ? from.left + from.width / 2 - x : 0,
        dy:from ? from.top + from.height / 2 - y : -140,
      });
    } else setFlight({id:card.id});
    try {
      const animation = motion ? new Promise(resolve => {flightTimer.current = setTimeout(resolve, 780);}) : Promise.resolve();
      const [response] = await Promise.all([
        fetch(card.cover, {signal:AbortSignal.any([controller.signal, AbortSignal.timeout(9500)])}),
        animation,
      ]);
      if (!response.ok) throw new Error('No pudimos abrir esta portada. Prueba con otra.');
      const realLevel = Number(response.headers.get('X-Pintudisco-Level'));
      const level = [1,2,3].includes(realLevel) ? realLevel : card.level;
      if (!level) throw new Error('No pudimos medir esta portada. Prueba con otra.');
      if (level !== card.level) setCards(current => current.map(item => item.id === card.id ? {...item,level} : item));
      lastCaptures.current = [card.id,...lastCaptures.current.filter(id => id !== card.id)].slice(0,25);
      onCapture({...card,level,artwork:card.artwork || card.thumb || card.cover});
    } catch (failure) {
      if (!controller.signal.aborted) setError(failure.message);
    } finally {
      if (!controller.signal.aborted) setFlight(null);
      pending.current = null;
      resetMotion();
    }
  }

  return <section className={styles.field} hidden={!active} aria-label="Campo de portadas" aria-busy={Boolean(progress)}>
    <div className={styles.controls}>
      <div className={styles.levels} role="group" aria-label="Complejidad de la portada">
        <button type="button" aria-pressed={filter === 0} onClick={() => setFilter(0)} disabled={!!flight}>Todas</button>
        {[1,2,3].map(level => <button key={level} type="button" data-level={level} aria-pressed={filter === level}
          disabled={!!flight} onClick={() => setFilter(level)}>Nivel {level}</button>)}
      </div>
      {cards.length > 0 && <span className={styles.count}>{visible.length} portadas</span>}
      <div className={styles.commands}>
        <button type="button" ref={launch} className={styles.random} disabled={!available.length || Boolean(flight)}
          onClick={() => capture(available[Math.floor(Math.random() * available.length)])}><VinylCapsule/> Azar</button>
        <button type="button" aria-label="Buscar más portadas" title="Buscar más portadas" disabled={Boolean(flight) || Boolean(progress)}
          onClick={() => setPage(value => value + 1)}><UiIcon name="repeat" size={19} tone="inherit"/></button>
      </div>
    </div>
    <div className={styles.shelf} ref={field} onPointerMove={repel} onPointerLeave={resetMotion}
      style={{'--columns':layout.columns,'--rows':layout.rows}}>
      {visible.map((card, index) => {
        const slot = layout.slots[index];
        return <button key={card.id} type="button" className={styles.cover}
          ref={node => {if (node) positions.current.set(card.id, node); else positions.current.delete(card.id);}}
          data-level={card.level || undefined} data-caught={flight?.id === card.id ? 'true' : undefined}
          aria-label={`Capturar ${card.title}${card.level ? `, Nivel ${card.level}` : ''}`}
          disabled={Boolean(flight)} onClick={() => capture(card)}
          style={{left:`${slot.x*100}%`,top:`${slot.y*100}%`,'--tilt':`${slot.tilt}deg`}}>
          <span className={styles.face}>
            <span className={styles.sleeve}>
              <img src={card.artwork || card.thumb || card.cover} alt="" crossOrigin={card.cors ? 'anonymous' : undefined}
                referrerPolicy="no-referrer" width={100} height={100} decoding="async"
                onError={event => {event.currentTarget.style.visibility = 'hidden';}}/>
              {card.level && <b>{card.level}</b>}
            </span>
            <span className={styles.caption}>{card.title}<small>{card.artist}</small></span>
          </span>
        </button>;
      })}
      {flight?.left != null && <div className={styles.flight} aria-hidden="true"
        style={{left:flight.left,top:flight.top,'--from-x':`${flight.dx}px`,'--from-y':`${flight.dy}px`}}>
        <VinylCapsule size={32}/><span className={styles.captureRing}/>
      </div>}
      {progress && <PintudiscoProgress {...progress}/>}
      {error && <p className={styles.message} role="alert">{error}</p>}
      {!progress && !error && !visible.length && <p className={styles.message}>No hay portadas de este nivel en el campo.</p>}
    </div>
  </section>;
}
