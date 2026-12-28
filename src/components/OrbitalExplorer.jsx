'use client';

import {useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
import {UiIcon} from './UiIcon';
import {CoverImage} from './CoverImage';
import {orbitalNeighbours} from '../utils/orbitalJourney.mjs';
import genreAssets from '../utils/genreAssetFiles.cjs';
import catalog from '../utils/genreCatalog.cjs';
import styles from './OrbitalExplorer.module.css';

export function OrbitRecord({genre, size = 96, className}) {
  return <img className={className} src={genreAssets.genreSvgAssetPath(genre) || '/musiclub_logo_corchea.png'}
    width={size} height={size} alt="" decoding="async" draggable={false}/>;
}

const OPENING_GENRES = ['house', 'post-punk', 'neo soul', 'boom bap', 'ambient', 'cumbia'];

function destinations(library, primary, mode, liked) {
  const related = primary
    ? orbitalNeighbours(library, primary.id, {mode, liked, limit:24})
    : OPENING_GENRES.map(name => library.byId.get(catalog.genreKey(name))).filter(Boolean);
  const available = library.rows.filter(genre => genre.count > 0 && genre.id !== primary?.id && genre.id !== 'pop')
    .sort((a,b) => Number(catalog.BROAD_GENRES.has(a.id)) - Number(catalog.BROAD_GENRES.has(b.id)) || b.count - a.count);
  const styles = related.filter(genre => genre.count > 0 && (primary || genre.id !== 'pop'));
  const choices = [...new Map([...styles, ...available, ...related].map(genre => [genre.id, genre])).values()];
  if (primary) return choices;
  // The launch choices cover different families even when one family has more releases.
  const families = new Set();
  const varied = choices.filter(genre => {
    if (!genre.count || families.has(genre.shelf)) return false;
    families.add(genre.shelf);
    return true;
  });
  return [...new Map([...varied, ...choices].map(genre => [genre.id, genre])).values()];
}

const SLOT_COUNT = 3;
const slide = x => `translate3d(${x}px,0,0)`;
const tileAt = (options, position) => options[((position % options.length) + options.length) % options.length];

function VinylRail({options, visited, onChoose, hasSelection}) {
  const [offset, setOffset] = useState(0);
  const track = useRef(null);
  const drag = useRef(null);
  const snap = useRef(null);
  const swiped = useRef(false);
  const canShuffle = options.length > SLOT_COUNT;
  const start = canShuffle ? offset % options.length : 0;
  const choices = Array.from({length:Math.min(SLOT_COUNT,options.length)}, (_, i) => tileAt(options,start + i));
  const buffer = windowStart => Array.from({length:SLOT_COUNT}, (_, i) => tileAt(options, windowStart + i));

  useEffect(() => () => snap.current?.cancel(), []);
  useLayoutEffect(() => {
    snap.current?.cancel();
    snap.current = null;
    track.current.style.transform = '';
  }, [offset]);

  function stride(element) {
    return (element.clientWidth + parseFloat(getComputedStyle(element).columnGap)) / SLOT_COUNT;
  }

  function settle(steps, from = 0) {
    const element = track.current;
    if (snap.current) return;
    const advance = () => {
      if (steps) setOffset(value => (value + steps + options.length) % options.length);
      else {
        element.style.transform = '';
        snap.current?.cancel();
        snap.current = null;
      }
    };
    if ((!from && !steps) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      advance();
      return;
    }
    const animation = element.animate([{transform:slide(from)},{transform:slide(-steps * stride(element))}], {
      duration:steps ? 280 : 200, easing:'cubic-bezier(.18,.78,.22,1)',fill:'forwards',
    });
    snap.current = animation;
    animation.onfinish = advance;
  }

  function beginSwipe(event) {
    if (!event.isPrimary || event.button !== 0) return;
    swiped.current = false;
    if (!canShuffle || snap.current) return;
    drag.current = {id:event.pointerId,x:event.clientX,y:event.clientY,distance:0,active:false, limit:stride(track.current),
      reduced:matchMedia('(prefers-reduced-motion: reduce)').matches};
  }

  function moveSwipe(event) {
    const gesture = drag.current;
    if (gesture?.id !== event.pointerId) return;
    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    if (!gesture.active) {
      if (Math.abs(dy) > 8 && Math.abs(dy) >= Math.abs(dx)) {drag.current = null;return;}
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy) * 1.25) return;
      gesture.active = true;
      swiped.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    if (gesture.reduced) return;
    const limit = gesture.limit;
    gesture.distance = Math.max(-limit, Math.min(limit, dx));
    track.current.style.transform = slide(gesture.distance);
    track.current.style.setProperty('--swipe-tilt', `${12 * gesture.distance / limit}deg`);
  }

  function finishSwipe(event, cancelled = false) {
    const gesture = drag.current;
    if (gesture?.id !== event.pointerId) return;
    drag.current = null;
    if (!gesture.active) return;
    const dx = event.clientX - gesture.x;
    const steps = !cancelled && Math.abs(dx) >= 35 ? -Math.sign(dx) : 0;
    track.current.style.removeProperty('--swipe-tilt');
    settle(steps, gesture.distance);
  }

  function vinyl(genre, key, playable) {
    const Tile = playable ? 'button' : 'div';
    return <Tile key={key} className={styles.move} style={{'--move-color':genre.color}}
      {...(playable ? {type:'button','data-visited':visited.has(genre.id),'aria-label':`Viajar a ${genre.name}`,
        onClick:event => onChoose(genre.id,event)} : {'aria-hidden':true})}>
      <span className={styles.moveArt}>
        <OrbitRecord genre={genre.id}/>
        {visited.has(genre.id) && <span className={styles.check} aria-label="Explorado"><UiIcon name="check" size={13} tone="inherit"/></span>}
      </span>
      <strong>{genre.name}</strong>
      {genre.count === 0 && <small>Sin discos</small>}
    </Tile>;
  }

  return <>
    <div className={styles.playTop}>
      <span>{hasSelection ? 'Siguiente salto' : 'Elige tu primer vinilo'}</span>
      <button type="button" className={styles.shuffle} onClick={() => {if (!drag.current) settle(SLOT_COUNT);}}
        disabled={!canShuffle} aria-label="Cambiar opciones de género" title="Cambiar opciones">
        <UiIcon name="shuffle" size={20} tone="inherit"/>
      </button>
    </div>
    <div className={styles.moves} role="group" aria-label="Vinilos conectados"
      onPointerDown={beginSwipe} onPointerMove={moveSwipe} onPointerUp={finishSwipe}
      onPointerLeave={event => {if (!drag.current?.active) finishSwipe(event,true);}}
      onPointerCancel={event => finishSwipe(event,true)}
      onLostPointerCapture={event => {if (event.currentTarget === event.target) finishSwipe(event,true);}}
      onClickCapture={event => {
        if (event.detail && (swiped.current || snap.current)) event.stopPropagation();
      }}>
      <div ref={track} className={styles.track} data-loop={canShuffle}>
        {canShuffle && buffer(start - SLOT_COUNT).map((genre,i) => vinyl(genre,`before-${i}`,false))}
        {choices.map(genre => vinyl(genre,genre.id,true))}
        {canShuffle && buffer(start + SLOT_COUNT).map((genre,i) => vinyl(genre,`after-${i}`,false))}
      </div>
    </div>
  </>;
}

export default function OrbitalExplorer({
  library, primary, secondary, candidates, mode, liked, explored, visits,
  onGenre, onDraw, onLibrary, onSurprise, disabled, busy,
}) {
  const options = useMemo(() => destinations(library, primary, mode, liked), [library, primary, mode, liked]);
  const visited = useMemo(() => new Set(explored), [explored]);
  const current = primary?.name ?? 'Descubre un disco';
  const selection = secondary ? current + ' × ' + secondary.name : current;
  const releaseCount = (primary?.count ?? 0) + (secondary?.count ?? 0);
  const preview = primary && candidates[0]?.album;
  const currentHeading = useRef(null);
  function choose(id, event) {
    onGenre(id, event.currentTarget.querySelector('img') ?? event.currentTarget);
    if (event.detail === 0) requestAnimationFrame(() => currentHeading.current?.focus({preventScroll:true}));
  }

  return <section className={styles.board} aria-label="Tablero de Órbita Sonora"
    style={{'--orbit-color':primary?.color || '#d7ff78'}}>
    <div className={styles.playfield}>
      <VinylRail key={`${primary?.id ?? 'start'}:${mode}`} options={options} visited={visited} onChoose={choose} hasSelection={!!primary}/>

      <div className={styles.deck}>
        <div className={styles.deckSurface} aria-hidden="true" key={primary?.id || 'start'}>
          <span className={styles.deckRings}/>
          <div className={styles.deckRecord}>
            <OrbitRecord genre={primary?.id || 'experimental'} size={288}/>
          </div>
          <i className={styles.tonearm}/>
        </div>
        <div className={styles.trail} aria-label="Últimos géneros">
          {visits.slice(-4).map((id, i) => {
            const genre = library.byId.get(id);
            return genre && <button type="button" key={id + ':' + i} onClick={event => choose(id,event)}
              aria-label={`Volver a ${genre.name}`} title={genre.name} style={{'--move-color':genre.color}}>
              <span style={{background:genre.color}}/>
            </button>;
          })}
        </div>
      </div>
    </div>

    <div className={styles.console} aria-label="Tu selección de géneros" data-current-genre={primary?.id || 'all'}>
      <div className={styles.consoleTop}>
        <span><i/>{primary ? 'En el plato' : 'Tornamesa'}</span>
        {primary && <button type="button" onClick={onLibrary} aria-label="Buscar otro género" title="Buscar otro género">
          <UiIcon name="search" size={19} tone="inherit"/>
        </button>}
      </div>
      <div className={styles.now} aria-live="polite">
        <h2 ref={currentHeading} tabIndex={-1}>{selection}</h2>
        {primary && <p>{releaseCount} {releaseCount === 1 ? 'release' : 'releases'}</p>}
      </div>

      {preview && <button type="button" className={styles.preview} onClick={() => onDraw(preview.id)} disabled={disabled}
        aria-label={`Descubrir ${preview.album}`}>
        <CoverImage src={preview.imagen} alt="" sizes="64px"/>
        <span><strong>{preview.album}</strong><small>{preview.artista}</small></span>
        <UiIcon name="arrow" size={18} tone="inherit"/>
      </button>}
      {primary && !candidates.length && <p className={styles.empty}>Prueba otro vinilo o cambia los filtros.</p>}
      <button type="button" className={styles.action} aria-label="Descubrir un release" onClick={() => onDraw()} disabled={disabled}>
        <UiIcon name={busy ? 'cycle' : 'sparkles'} size={20} tone="inherit"/>
        {busy ? 'Preparando…' : 'Sacar cápsula'}
        <UiIcon name="arrow" size={19} tone="inherit"/>
      </button>
      <button type="button" className={styles.secondary} onClick={onSurprise}
        disabled={!options.some(genre => genre.count > 0 && genre.id !== 'pop')}>
        <UiIcon name="dice" size={18} tone="inherit"/> Género al azar
      </button>
    </div>
  </section>;
}
