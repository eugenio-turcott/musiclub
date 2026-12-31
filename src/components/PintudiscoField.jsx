'use client';

import {useEffect, useRef, useState} from 'react';
import {UiIcon} from './UiIcon';
import {PintudiscoProgress} from './PintudiscoProgress';
import {PintadiscoSearch} from './PintadiscoSearch';
import {PintadiscoRecord} from './PintadiscoRecord';
import {scatterDrawingField} from '../utils/pintudiscoRules.mjs';
import {extractCoverPalette,paletteLevel} from '../utils/pintadiscoGuides.mjs';
import styles from './PintudiscoField.module.css';

const desktopQuery = '(min-width: 760px) and (hover: hover) and (pointer: fine)';
const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const CAPTURE_DURATION = 3600;
const MAX_SWIM = 88;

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
    if(card.level)return {...card,artwork:source,cors:true};
    context.clearRect(0,0,32,32);
    context.drawImage(image,0,0,32,32);
    const level=paletteLevel(extractCoverPalette(context.getImageData(0,0,32,32)).length);
    return {...card,artwork:source,cors:true,level};
  } catch {
    signal.throwIfAborted();
    await openThumbnail(source, signal, false);
    return {...card, artwork:source};
  }
}

export function VinylCapsule({className = '', size = 24}) {
  return <span className={`${styles.capsule} ${className}`} style={{'--glyph-size':`${size}px`}} aria-hidden="true">
    <img src="/musiclub_logo_corchea.png" width={size} height={size} alt=""/>
  </span>;
}

function CaptureScene({flight}) {
  return <div className={styles.captureScene} data-capture-scene="" aria-hidden="true"
    style={{'--capture-time':`${CAPTURE_DURATION}ms`, '--capture-size':`${flight.size}px`,
      '--target-x':`${flight.x}px`, '--target-y':`${flight.y}px`, '--target-scale':flight.scale,
      '--launch-x':`${flight.launchX}px`, '--launch-y':`${flight.launchY}px`}}>
    <div className={styles.captureCenter}>
      <span className={styles.captureHalo}/>
      <span className={styles.captureRing}/><span className={styles.captureRing}/>
      <img src={flight.artwork} alt="" className={styles.captureArt} referrerPolicy="no-referrer"/>
      <span className={styles.capsulePath}>
        <PintadiscoRecord className={styles.captureRecord} label="PINTADISCO · MUSICLUB · PINTADISCO · MUSICLUB · "/>
      </span>
      <span className={styles.captureSparks}>
        {[-18,35,83,147,200,254,301].map(angle=><i key={angle} style={{'--spark-angle':`${angle}deg`}}/>)}
      </span>
      <span className={styles.captureCaption}><strong>{flight.title}</strong><small>{flight.artist}</small></span>
    </div>
  </div>;
}

export default function PintudiscoField({genre, active, onCapture}) {
  const [desktop, setDesktop] = useState(false);
  const [page, setPage] = useState(0);
  const [filter, setFilter] = useState(0);
  const [cards, setCards] = useState([]);
  const [progress, setProgress] = useState({value:0,label:'Buscando portadas'});
  const [error, setError] = useState('');
  const [flight, setFlight] = useState(null);
  const [focus, setFocus] = useState(null);
  const [pinned, setPinned] = useState(null);
  const [ratio, setRatio] = useState(2);
  const field = useRef(null);
  const positions = useRef(new Map());
  const launch = useRef(null);
  const flightTimer = useRef(null);
  const pending = useRef(null);
  const repelled = useRef(new Set());
  const moveFrame = useRef(null);
  const pointer = useRef(null);
  const spotlight = useRef(null);
  const pinnedButton = useRef(null);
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
        setProgress({value:8,label:'Cargando portadas'});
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
              setProgress({value:8 + Math.floor(done * 91 / releases.length),label:'Cargando portadas'});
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

  function leaveField() {
    pointer.current = null;
    resetMotion();
    if (!pending.current) setFocus(null);
  }

  function showCover(card, rect) {
    const node = positions.current.get(card.id);
    if (!node) return;
    setFocus(current => {
      if (current?.card.id === card.id && current.fieldWidth === rect.width && current.fieldHeight === rect.height) return current;
      const bounds = node.getBoundingClientRect();
      const size = Math.min(176, Math.max(102, bounds.width * 2.25));
      const left = Math.min(rect.width - 124, Math.max(124, bounds.left - rect.left + bounds.width / 2));
      const above = bounds.top - rect.top > rect.height / 2;
      const top = Math.min(rect.height - size / 2 - (above ? 12 : 84),
        Math.max(size / 2 + (above ? 84 : 12), bounds.top - rect.top + bounds.height / 2));
      return {card, size, left, top, above, fieldWidth:rect.width, fieldHeight:rect.height};
    });
  }

  function followPointer(event) {
    if (event.pointerType === 'touch' || pending.current) return;
    if (event.target.closest('[data-pinned-cover]')) {leaveField();return;}
    pointer.current = {
      x:event.clientX, y:event.clientY,
      releaseId:event.target.closest('[data-release-id]')?.dataset.releaseId,
    };
    if (moveFrame.current != null) return;
    moveFrame.current = requestAnimationFrame(() => {
      moveFrame.current = null;
      const rect = field.current?.getBoundingClientRect();
      const position = pointer.current;
      if (!rect?.width || !position || pending.current) return;
      const x = position.x - rect.left;
      const y = position.y - rect.top;
      let closest = null;
      let best = Math.max(26, Math.min(56, rect.width / layout.columns * .65));
      const radius = Math.min(174, Math.max(110, rect.width / layout.columns * 2.35));
      const reach = radius + MAX_SWIM + 22;
      const distances = [];
      visible.forEach((card, i) => {
        const slot = layout.slots[i];
        if (Math.abs(slot.x * rect.width - x) > reach || Math.abs(slot.y * rect.height - y) > reach) return;
        const node = positions.current.get(card.id);
        if (!node) return;
        const bounds = node.getBoundingClientRect();
        const dx = bounds.left + bounds.width / 2 - position.x;
        const dy = bounds.top + bounds.height / 2 - position.y;
        const distance = Math.hypot(dx, dy);
        if (distance < best) {closest = card; best = distance;}
        if (distance < radius) distances.push({card, node, dx, dy, distance});
      });
      const aimed = visible.find(card => String(card.id) === position.releaseId) || closest;
      if (aimed) showCover(aimed, rect);
      else setFocus(null);
      if (reduceMotion()) {resetMotion(); return;}
      const nearby = new Set();
      for (const {card, node, dx, dy, distance} of distances) {
        if (card === aimed) continue;
        const strength = 52 * (1 - distance / radius) ** 1.2;
        nearby.add(node);
        node.style.setProperty('--push-x', `${distance < .1 ? strength : strength * dx / distance}px`);
        node.style.setProperty('--push-y', `${distance < .1 ? 0 : strength * dy / distance}px`);
      }
      for (const node of repelled.current) {
        if (nearby.has(node)) continue;
        node.style.removeProperty('--push-x');
        node.style.removeProperty('--push-y');
      }
      repelled.current = nearby;
    });
  }

  function pin(release) {
    leaveField();
    setPinned(cards.find(card=>card.id===release.id) || release);
    requestAnimationFrame(()=>pinnedButton.current?.focus({preventScroll:true}));
  }

  async function capture(card, pinnedArt) {
    if (!card || pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    setError('');
    const target = pinnedArt?.getBoundingClientRect() || (focus?.card.id === card.id ? spotlight.current : null)?.getBoundingClientRect()
      || positions.current.get(card.id)?.firstElementChild?.getBoundingClientRect();
    const from = launch.current?.getBoundingClientRect();
    const motion = !reduceMotion() && target;
    if (motion) {
      const centerX = window.innerWidth / 2;
      const centerY = window.innerHeight / 2;
      const size = Math.min(450, centerX * .88, centerY * 1.13);
      setFlight({
        id:card.id, title:card.title, artist:card.artist, size, artwork:card.artwork || card.thumb || card.cover,
        x:target.left + target.width / 2 - centerX,
        y:target.top + target.height / 2 - centerY,
        scale:Math.min(target.width, target.height) / size,
        launchX:from ? from.left + from.width / 2 - centerX : centerX * .75,
        launchY:from ? from.top + from.height / 2 - centerY : -centerY * .7,
      });
    } else setFlight({id:card.id});
    let artworkUrl;
    try {
      const animation = motion ? new Promise(resolve => {flightTimer.current = setTimeout(resolve, CAPTURE_DURATION);}) : Promise.resolve();
      const download = fetch(card.cover, {signal:AbortSignal.any([controller.signal, AbortSignal.timeout(9500)])})
        .then(async response => {
          if (!response.ok) throw new Error('No pudimos abrir esta portada. Prueba con otra.');
          if (motion) {
            const artwork = await response.blob();
            controller.signal.throwIfAborted();
            artworkUrl = URL.createObjectURL(artwork);
            setFlight(current => ({...current, artwork:artworkUrl}));
          }
          return response;
        });
      const [response] = await Promise.all([download, animation]);
      const realLevel = Number(response.headers.get('X-Pintudisco-Level'));
      const palette=response.headers.get('X-Pintadisco-Palette')?.split(',');
      const level = [1,2,3].includes(realLevel) ? realLevel : card.level;
      if (!level) throw new Error('No pudimos medir esta portada. Prueba con otra.');
      if (level !== card.level) setCards(current => current.map(item => item.id === card.id ? {...item,level} : item));
      lastCaptures.current = [card.id,...lastCaptures.current.filter(id => id !== card.id)].slice(0,25);
      onCapture({...card,level,palette,artwork:card.artwork || card.thumb || card.cover});
    } catch (failure) {
      if (!controller.signal.aborted) setError(failure.message);
    } finally {
      clearTimeout(flightTimer.current);
      if (artworkUrl) URL.revokeObjectURL(artworkUrl);
      if (!controller.signal.aborted) setFlight(null);
      pending.current = null;
      leaveField();
    }
  }

  return <section className={styles.field} hidden={!active} aria-label="Campo de portadas" aria-busy={Boolean(progress)}>
    <div className={styles.controls}>
      <div className={styles.levels} role="group" aria-label="Complejidad de la portada">
        <button type="button" aria-pressed={filter === 0} onClick={() => {leaveField(); setFilter(0);}} disabled={!!flight}>Todas</button>
        {[1,2,3].map(level => <button key={level} type="button" data-level={level} aria-pressed={filter === level}
          disabled={!!flight} onClick={() => {leaveField(); setFilter(level);}}>Nivel {level}</button>)}
      </div>
      <PintadiscoSearch active={active} disabled={Boolean(flight)} onSelect={pin}/>
      <div className={styles.commands}>
        <button type="button" ref={launch} className={styles.random} disabled={!available.length || Boolean(flight)}
          onClick={() => capture(available[Math.floor(Math.random() * available.length)])}><VinylCapsule/> Azar</button>
        <button type="button" aria-label="Buscar más portadas" title="Buscar más portadas" disabled={Boolean(flight) || Boolean(progress)}
          onClick={() => {leaveField(); setPage(value => value + 1);}}><UiIcon name="repeat" size={19} tone="inherit"/></button>
      </div>
    </div>
    <div className={styles.shelf} ref={field} data-capture-active={flight?.size ? 'true' : undefined}
      onPointerMove={followPointer} onPointerLeave={leaveField}
      onClick={event => {if (event.target === event.currentTarget && focus) capture(focus.card);}}
      style={{'--columns':layout.columns,'--rows':layout.rows}}>
      {visible.map((card, index) => {
        const slot = layout.slots[index];
        return <button key={card.id} type="button" className={styles.cover}
          hidden={card.id === pinned?.id}
          ref={node => {if (node) positions.current.set(card.id, node); else positions.current.delete(card.id);}}
          data-release-id={card.id} data-level={card.level || undefined}
          data-aimed={focus?.card.id === card.id ? 'true' : undefined}
          data-caught={flight?.id === card.id ? 'true' : undefined}
          aria-label={`Capturar ${card.title}${card.level ? `, Nivel ${card.level}` : ''}`}
          aria-description={card.artist || undefined}
          disabled={Boolean(flight)} onClick={() => capture(card)}
          onFocus={event => {
            if (event.currentTarget.matches(':focus-visible') && field.current) showCover(card, field.current.getBoundingClientRect());
          }}
          onBlur={() => {if (!pointer.current && !pending.current) setFocus(null);}}
          style={{'--slot-x':slot.x,'--slot-y':slot.y,'--tilt':`${slot.tilt}deg`,
            '--float-x':`${(index % 2 ? 1 : -1) * (42 + (index * 17) % 46)}px`,
            '--float-y':`${(index % 3 ? 1 : -1) * (25 + (index * 11) % 33)}px`,
            '--float-time':`${7.1 + (index * 29 % 52) / 10}s`,'--float-phase':`-${(index * 13 % 97) / 10}s`}}>
          <span className={styles.face}>
            <span className={styles.sleeve}>
              <img src={card.artwork || card.thumb || card.cover} alt="" crossOrigin={card.cors ? 'anonymous' : undefined}
                referrerPolicy="no-referrer" width={100} height={100} decoding="async"
                onError={event => {event.currentTarget.style.visibility = 'hidden';}}/>
              {card.level && <b>{card.level}</b>}
            </span>
          </span>
        </button>;
      })}
      {focus && !flight && <div key={focus.card.id}
        className={styles.spotlight} data-spotlight="" aria-hidden="true"
        data-above={focus.above}
        data-level={focus.card.level || undefined} style={{left:focus.left,top:focus.top,'--preview-size':`${focus.size}px`}}>
        <span ref={spotlight} className={styles.spotlightArt}>
          <span className={styles.sleeve}>
            <img src={focus.card.artwork || focus.card.thumb || focus.card.cover} alt=""
              crossOrigin={focus.card.cors ? 'anonymous' : undefined} referrerPolicy="no-referrer" decoding="async"/>
            {focus.card.level && <b>{focus.card.level}</b>}
          </span>
        </span>
        <span className={styles.caption}><strong>{focus.card.title}</strong><small>{focus.card.artist}</small></span>
      </div>}
      {progress && <PintudiscoProgress {...progress}/>}
      {error && <p className={styles.message} role="alert">{error}</p>}
      {!progress && !error && !visible.length && <p className={styles.message}>No hay portadas de este nivel en el campo.</p>}
      {pinned && <aside className={styles.pinned} data-pinned-cover="" aria-label="Portada elegida">
        <button type="button" className={styles.unpin} aria-label="Quitar portada elegida" disabled={Boolean(flight)}
          onClick={()=>setPinned(null)}><UiIcon name="close" size={18}/></button>
        <button ref={pinnedButton} className={styles.pinnedButton} type="button" aria-label={`Capturar ${pinned.title}`}
          disabled={Boolean(flight)} onClick={event=>capture(pinned,event.currentTarget.querySelector('img'))}>
          <img src={pinned.artwork || pinned.thumb} alt="" width={72} height={72} referrerPolicy="no-referrer"/>
          <span><strong>{pinned.title}</strong><small>{pinned.artist}</small><b>Capturar portada <UiIcon name="arrow" size={16}/></b></span>
        </button>
      </aside>}
    </div>
    {flight?.size && <CaptureScene flight={flight}/>}
  </section>;
}
