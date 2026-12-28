'use client';

import {useMemo, useRef, useState} from 'react';
import {UiIcon} from './UiIcon';
import {CoverImage} from './CoverImage';
import {orbitalNeighbours} from '../utils/orbitalJourney.mjs';
import genreAssets from '../utils/genreAssetFiles.cjs';
import catalog from '../utils/genreCatalog.cjs';
import styles from './OrbitalExplorer.module.css';

export function OrbitRecord({genre, size = 96, className}) {
  return <img className={className} src={genreAssets.genreSvgAssetPath(genre) || '/musiclub_logo_corchea.png'}
    width={size} height={size} alt="" decoding="async"/>;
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

export default function OrbitalExplorer({
  library, primary, secondary, candidates, mode, liked, explored, visits,
  onGenre, onDraw, onLibrary, onSurprise, disabled, busy,
}) {
  const [offset, setOffset] = useState(0);
  const drag = useRef(null);
  const swiped = useRef(false);
  const options = useMemo(() => destinations(library, primary, mode, liked), [library, primary, mode, liked]);
  const visited = useMemo(() => new Set(explored), [explored]);
  const start = options.length ? offset % options.length : 0;
  const choices = [...options.slice(start), ...options.slice(0, start)].slice(0, 3);
  const current = primary?.name ?? 'Descubre un disco';
  const selection = secondary ? current + ' × ' + secondary.name : current;
  const releaseCount = (primary?.count ?? 0) + (secondary?.count ?? 0);
  const preview = primary && candidates[0]?.album;
  const canShuffle = options.length > choices.length;
  function shuffle(direction = 1) {
    if (canShuffle) setOffset(value => (value + direction * 3 + options.length) % options.length);
  }
  function finishSwipe(event) {
    const start = drag.current;
    drag.current = null;
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
    swiped.current = true;
    shuffle(dx < 0 ? 1 : -1);
  }
  const choose = (id, event) => {
    setOffset(0);
    onGenre(id);
    if (event.detail === 0) requestAnimationFrame(() => currentHeading.current?.focus({preventScroll:true}));
  };
  const currentHeading = useRef(null);

  return <section className={styles.board} aria-label="Tablero de Órbita Sonora"
    style={{'--orbit-color':primary?.color || '#d7ff78'}}>
    <div className={styles.playfield}>
      <div className={styles.playTop}>
        <span>{primary ? 'Siguiente salto' : 'Elige tu primer vinilo'}</span>
        <button type="button" className={styles.shuffle} onClick={() => shuffle()}
          disabled={!canShuffle} aria-label="Cambiar opciones de género" title="Cambiar opciones">
          <UiIcon name="shuffle" size={20} tone="inherit"/>
        </button>
      </div>
      <div className={styles.moves} role="group" aria-label="Vinilos conectados"
        onPointerDown={event => {
          swiped.current = false;
          if (event.isPrimary && event.button === 0) drag.current = {id:event.pointerId,x:event.clientX,y:event.clientY};
        }}
        onPointerUp={finishSwipe} onPointerCancel={() => {drag.current = null;}}
        onClickCapture={event => {
          if (swiped.current && event.detail) {swiped.current = false;event.stopPropagation();}
        }}>
        {choices.map(genre => <button key={genre.id} type="button" className={styles.move}
          style={{'--move-color':genre.color}} data-visited={visited.has(genre.id)}
          onClick={event => choose(genre.id,event)} aria-label={`Viajar a ${genre.name}`}>
          <span className={styles.moveArt}>
            <OrbitRecord genre={genre.id}/>
            {visited.has(genre.id) && <span className={styles.check} aria-label="Explorado"><UiIcon name="check" size={13} tone="inherit"/></span>}
          </span>
          <strong>{genre.name}</strong>
          {genre.count === 0 && <small>Sin discos</small>}
        </button>)}
      </div>

      <div className={styles.deck}>
        <div className={styles.deckSurface} aria-hidden="true">
          <span className={styles.deckRings}/>
          <div className={styles.deckRecord} key={primary?.id || 'start'}>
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
