'use client';

import {useEffect, useMemo, useRef, useState} from 'react';
import {UiIcon} from './UiIcon';
import {CoverImage} from './CoverImage';
import genreAssets from '../utils/genreAssetFiles.cjs';
import {PRESS_GROOVES} from '../utils/soundJourneyState.mjs';
import styles from './OrbitalExplorer.module.css';

export function OrbitRecord({genre, size = 96, className}) {
  return <img className={className} src={genreAssets.genreSvgAssetPath(genre) || '/musiclub_logo_corchea.png'}
    width={size} height={size} alt="" decoding="async" draggable={false}/>;
}

const RADII = [.346, .26, .174];
const CENTER_X = .44;
const CENTER_Y = .51;
const clamp = (value, min, max) => Math.max(min, Math.min(max,value));

function offersFor(candidates, grooves, offset) {
  const pressed = new Set(grooves.map(row => row.genre.id));
  const spinning = candidates.slice(offset).concat(candidates.slice(0,offset));
  const selected = [];
  const offeredGenres = new Set();
  for (const candidate of spinning) {
    const id = candidate.genres[0];
    if (!id || offeredGenres.has(id) || (pressed.size < PRESS_GROOVES && pressed.has(id))) continue;
    offeredGenres.add(id);
    selected.push(candidate);
    if (selected.length === PRESS_GROOVES) return selected;
  }
  for (const candidate of spinning) {
    if (!selected.includes(candidate)) selected.push(candidate);
    if (selected.length === PRESS_GROOVES) break;
  }
  return selected;
}

function groovePoint(rect, slot) {
  const radius = RADII[slot] * rect.width;
  return {x:rect.width * CENTER_X + radius * .66,y:rect.height * CENTER_Y + radius * .75};
}

function angleAt(rect, point) {
  const pivotX = rect.width * .9;
  const pivotY = rect.height * .155;
  const dx = point.x - pivotX;
  const dy = point.y - pivotY;
  return {length:Math.hypot(dx,dy),angle:Math.atan2(dy,dx)};
}

function paintNeedle(surface, rect, point) {
  const {length,angle} = angleAt(rect,point);
  surface.style.setProperty('--needle-x', point.x / rect.width * 100 + '%');
  surface.style.setProperty('--needle-y', point.y / rect.height * 100 + '%');
  surface.style.setProperty('--needle-angle', angle + 'rad');
  surface.style.setProperty('--needle-extension', length / rect.width * 100 + '%');
}

function closestGroove(rect,point,offerCount) {
  const radius = Math.hypot(point.x - rect.width * CENTER_X,point.y - rect.height * CENTER_Y) / rect.width;
  return RADII.slice(0,offerCount).reduce((slot,next,i) => Math.abs(next - radius) < Math.abs(RADII[slot] - radius) ? i : slot,0);
}

export function PressedDisc({grooves, miniature = false, entering = false}) {
  return <div aria-hidden="true" className={styles.disc} data-miniature={miniature}
    data-complete={grooves.length === PRESS_GROOVES} data-entering={entering}>
    <div className={styles.sheen}/>
    {RADII.map((_,i) => <span key={i} className={styles.groove} data-filled={Boolean(grooves[i])}
      style={{'--ring-size': RADII[i] / .393 * 100 + '%','--groove-color':grooves[i]?.genre.color}}/>)}
    <span className={styles.label}><img src="/musiclub_logo_corchea.png" alt="" width="50" height="50" draggable={false}/></span>
  </div>;
}

export default function OrbitalExplorer({
  primary, secondary, candidates, grooves, arrival, onDraw, onClear, onShare, disabled, busy,
}) {
  const [offset,setOffset] = useState(0);
  const [preview,setPreview] = useState(null);
  const surface = useRef(null);
  const gesture = useRef(null);
  const scheduled = useRef(0);
  const restSlot = useRef(0);
  const complete = grooves.length === PRESS_GROOVES;
  const offers = useMemo(() => offersFor(candidates,grooves,candidates.length ? offset % candidates.length : 0),[candidates,grooves,offset]);

  useEffect(() => {
    const deck = surface.current;
    const park = () => {
      if (gesture.current) return;
      const rect = deck.getBoundingClientRect();
      if (rect.width) paintNeedle(deck,rect,groovePoint(rect,restSlot.current));
    };
    park();
    const observer = new ResizeObserver(park);
    observer.observe(deck);
    return () => {observer.disconnect();cancelAnimationFrame(scheduled.current);};
  }, []);

  function choose(slot) {
    if (disabled || !offers[slot]) return;
    restSlot.current = slot;
    const deck = surface.current;
    const rect = deck.getBoundingClientRect();
    paintNeedle(deck,rect,groovePoint(rect,slot));
    setPreview(null);
    onDraw(offers[slot].album.id);
  }

  function pointerPoint(event,rect) {
    return {x:clamp(event.clientX - rect.left,rect.width * .1,rect.width * .83),
      y:clamp(event.clientY - rect.top,rect.height * .12,rect.height * .9)};
  }

  function begin(event) {
    if (disabled || !event.isPrimary || event.button !== 0) return;
    const rect = surface.current.getBoundingClientRect();
    gesture.current = {id:event.pointerId,rect,x:event.clientX,y:event.clientY,slot:restSlot.current,active:false};
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function move(event) {
    const drag = gesture.current;
    if (drag?.id !== event.pointerId) return;
    if (!drag.active && Math.hypot(event.clientX - drag.x,event.clientY - drag.y) < 5) return;
    drag.active = true;
    const point = pointerPoint(event,drag.rect);
    drag.point = point;
    const slot = closestGroove(drag.rect,point,offers.length);
    if (drag.slot !== slot || surface.current.dataset.dragging !== 'true') setPreview(slot);
    drag.slot = slot;
    surface.current.dataset.dragging = 'true';
    if (!scheduled.current) scheduled.current = requestAnimationFrame(() => {
      scheduled.current = 0;
      if (gesture.current?.point) paintNeedle(surface.current,drag.rect,gesture.current.point);
    });
  }

  function end(event,cancelled = false) {
    const drag = gesture.current;
    if (drag?.id !== event.pointerId) return;
    gesture.current = null;
    surface.current.dataset.dragging = 'false';
    cancelAnimationFrame(scheduled.current);
    scheduled.current = 0;
    if (!cancelled && !disabled) {
      const slot = drag.active ? closestGroove(drag.rect,pointerPoint(event,drag.rect),offers.length) : Math.min(restSlot.current,offers.length-1);
      if (offers[slot]) {choose(slot);return;}
    }
    paintNeedle(surface.current,drag.rect,groovePoint(drag.rect,restSlot.current));
    setPreview(null);
  }

  const previews = offers.map((offer,i) => <span className={styles.preview} key={offer.album.id}
    data-active={preview === i}><CoverImage src={offer.album.imagen || offer.album.image_url} sizes="200px" alt=""/></span>);

  return <section className={styles.board} aria-label="Prensa tu vinilo">
    {primary && <div className={styles.selection} data-current-genre={primary.id}>
      <OrbitRecord genre={primary.id} size={26}/>
      <h2>{primary.name}{secondary ? ' × ' + secondary.name : ''}</h2>
      <span>{primary.count + (secondary?.count || 0)} {primary.count + (secondary?.count || 0) === 1 ? 'release' : 'releases'}</span>
      <button type="button" onClick={onClear} aria-label="Quitar filtro de género" title="Quitar filtro de género"><UiIcon name="close" size={17}/></button>
    </div>}
    <div className={styles.machine} data-busy={busy} data-complete={complete}>
      <span aria-hidden="true" className={styles.bevel}/>
      <div className={styles.stage} ref={surface}>
        <div className={styles.platter}>
          <PressedDisc grooves={grooves} entering={!!arrival}/>
          <div className={styles.previews} aria-hidden="true">{previews}</div>
          <button className={styles.surfaceButton} type="button" aria-label="Descubrir un release" disabled={disabled}
            onClick={event => {
              const rect = surface.current.getBoundingClientRect();
              choose(event.detail ? closestGroove(rect,pointerPoint(event,rect),offers.length) : Math.min(restSlot.current,offers.length-1));
            }}/>
        </div>
        <span className={styles.pivot} aria-hidden="true"/><span className={styles.arm} aria-hidden="true"/>
        <button className={styles.needle} type="button" disabled={disabled} aria-label="Mover aguja"
          onPointerDown={begin} onPointerMove={move} onPointerUp={event => end(event)}
          onPointerCancel={event => end(event,true)} onLostPointerCapture={event => end(event,true)}
          onClick={event => {if (event.detail === 0) choose(Math.min(restSlot.current,offers.length - 1));}}>
          <span aria-hidden="true"/>
        </button>
        {arrival && <div key={arrival.id} className={styles.imprint} aria-hidden="true" style={{'--ink':arrival.genre.color}}>
          <OrbitRecord genre={arrival.genre.id} size={88}/>
          <i/><i/><i/><i/><i/><i/>
        </div>}
        <span className={styles.meter} aria-hidden="true"><i/><i/><i/><i/><i/></span>
      </div>
      <div className={styles.controls}>
        <button className={styles.control} type="button" aria-label="Cambiar portadas" title="Cambiar portadas"
          disabled={disabled || candidates.length <= 1} onClick={() => {setOffset(value => value+1);setPreview(null);}}>
          <UiIcon name="shuffle" size={21} tone="inherit"/>
        </button>
        <div className={styles.slots} role="group" aria-label="Surcos del vinilo" data-pressed-count={grooves.length}>
          {RADII.map((_,i) => <button key={i} type="button" disabled={disabled || !offers[i]} className={styles.slot}
            aria-label={`Explorar surco ${i + 1}`} data-filled={Boolean(grooves[i])} data-next={i===grooves.length}
            style={{'--ink':grooves[i]?.genre.color}} title={grooves[i]?.genre.name || `Surco ${i + 1}`}
            onClick={() => choose(i)} onFocus={() => setPreview(offers[i] ? i : null)} onBlur={() => setPreview(null)}>
            {grooves[i] ? <OrbitRecord genre={grooves[i].genre.id} size={29}/> : <UiIcon name="vinyl" size={21} tone="inherit"/>}
          </button>)}
        </div>
        <button className={styles.control} type="button" aria-label="Compartir edición" title="Compartir edición"
          disabled={!complete} onClick={onShare}><UiIcon name="share" size={20} tone="inherit"/></button>
      </div>
      <span className="sr-only" role="status">{grooves.length} de {PRESS_GROOVES} surcos prensados</span>
    </div>
  </section>;
}
