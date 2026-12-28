'use client';

import Image from 'next/image';
import {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {readDrawing, renderCoverDetails, renderNeuralContours} from '../utils/coverDrawingCanvas.mjs';
import {sampleDrawingColor} from '../utils/coverDrawingPalette.mjs';
import {UiIcon} from './UiIcon';
import styles from './CoverDrawingGame.module.css';

const MAX_UNDO = 10;
const ZOOM_MIN = 50;
const ZOOM_MAX = 300;

function Tool({icon, label, ...props}) {
  return <button type="button" className={styles.iconTool} aria-label={label} title={label} {...props}>
    <UiIcon name={icon} size={20} tone="inherit"/>
  </button>;
}

export function CoverDrawingBoard({reference, release, easy, pickedColors, onSubmit}) {
  const paint = useRef(null);
  const guide = useRef(null);
  const workspace = useRef(null);
  const viewport = useRef(null);
  const zoomAnchor = useRef(null);
  const detailGuide = useRef(null);
  const neuralRequest = useRef(null);
  const stroke = useRef(null);
  const history = useRef([]);
  const [tool, setTool] = useState('brush');
  const [color, setColor] = useState(pickedColors[0] || reference.palette[0]);
  const [sampled, setSampled] = useState(pickedColors);
  const [size, setSize] = useState(26);
  const [steps, setSteps] = useState(0);
  const [undoAvailable, setUndoAvailable] = useState(false);
  const [guideVisible, setGuideVisible] = useState(easy);
  const [detailsVisible, setDetailsVisible] = useState(false);
  const [neuralVisible, setNeuralVisible] = useState(false);
  const [neuralGuide, setNeuralGuide] = useState(null);
  const [neuralStatus, setNeuralStatus] = useState('');
  const [zoom, setZoom] = useState(100);
  const {frame, lineArt, regions, paths} = reference;
  const palette = [...new Set([...sampled, ...reference.palette])];
  const chooseColor = hue => {
    setColor(hue);
    if (tool === 'erase' || tool === 'dropper') setTool('brush');
  };
  const swatch = hue => <button type="button" key={hue} className={styles.swatch} style={{'--swatch': hue}}
    title={hue} aria-label={`Color ${hue}`} aria-pressed={color === hue && tool !== 'erase'}
    onClick={() => chooseColor(hue)}/>;

  useEffect(() => {
    if (!lineArt || !guide.current) return;
    const context = guide.current.getContext('2d');
    context.clearRect(0, 0, frame.width, frame.height);
    context.drawImage(lineArt, 0, 0);
    if (detailsVisible) {
      detailGuide.current ||= renderCoverDetails(reference);
      context.drawImage(detailGuide.current, 0, 0);
    }
    if (neuralVisible && neuralGuide) context.drawImage(neuralGuide, 0, 0);
  }, [detailsVisible, frame, lineArt, neuralGuide, neuralVisible, reference]);

  useEffect(() => () => neuralRequest.current?.abort(), []);

  async function toggleNeural() {
    if (neuralVisible) {setNeuralVisible(false); return;}
    if (neuralGuide) {setNeuralVisible(true); return;}
    if (neuralRequest.current) return;
    const controller = new AbortController();
    neuralRequest.current = controller;
    setNeuralStatus('Preparando contornos con IA…');
    try {
      const layer = await renderNeuralContours(reference, AbortSignal.any([controller.signal, AbortSignal.timeout(24000)]));
      if (controller.signal.aborted) return;
      setNeuralGuide(layer);
      setNeuralVisible(true);
      setNeuralStatus('');
    } catch {
      if (!controller.signal.aborted) setNeuralStatus('Contornos con IA no disponibles. Puedes volver a intentarlo.');
    } finally {
      if (neuralRequest.current === controller) neuralRequest.current = null;
    }
  }

  useLayoutEffect(() => {
    const anchor = zoomAnchor.current;
    if (!anchor) return;
    const view = viewport.current;
    const old = view.getBoundingClientRect();
    const board = paint.current.getBoundingClientRect();
    view.scrollLeft += board.left + anchor.x * board.width - (old.left + view.clientWidth / 2);
    view.scrollTop += board.top + anchor.y * board.height - (old.top + view.clientHeight / 2);
    zoomAnchor.current = null;
  }, [zoom]);

  useLayoutEffect(() => {
    const element = workspace.current;
    const header = element.closest('main')?.querySelector('header');
    function fitWorkspace() {
      const top = element.getBoundingClientRect().top + window.scrollY;
      const height = Math.max(255, Math.round(window.innerHeight - top - 12));
      element.style.setProperty('--workspace-height', `${height}px`);
    }
    const observer = new ResizeObserver(fitWorkspace);
    if (header) observer.observe(header);
    window.addEventListener('resize', fitWorkspace);
    fitWorkspace();
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', fitWorkspace);
    };
  }, []);

  function changeZoom(value) {
    const next = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, value));
    if (next === zoom) return;
    const view = viewport.current;
    const rect = view.getBoundingClientRect();
    const board = paint.current.getBoundingClientRect();
    zoomAnchor.current = {
      x: (rect.left + view.clientWidth / 2 - board.left) / board.width,
      y: (rect.top + view.clientHeight / 2 - board.top) / board.height,
    };
    setZoom(next);
  }

  function context() {
    return paint.current.getContext('2d', {willReadFrequently: true});
  }

  function remember(ctx) {
    history.current.push(ctx.getImageData(0, 0, frame.width, frame.height));
    if (history.current.length > MAX_UNDO) history.current.shift();
    setSteps(previous => previous + 1);
    setUndoAvailable(true);
  }

  function undo() {
    const previous = history.current.pop();
    if (previous) {
      context().putImageData(previous, 0, 0);
      setSteps(count => count - 1);
    }
    setUndoAvailable(history.current.length > 0);
  }

  function point(event, rect) {
    return {
      x: (event.clientX - rect.left) * frame.width / rect.width,
      y: (event.clientY - rect.top) * frame.height / rect.height,
    };
  }

  function mark(ctx, from, to, current) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(frame.x, frame.y, frame.width, frame.height);
    ctx.clip();
    ctx.globalCompositeOperation = current.tool === 'erase' ? 'destination-out' : 'source-over';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = current.color;
    ctx.fillStyle = current.color;
    ctx.lineWidth = current.size;
    ctx.beginPath();
    if (from.x === to.x && from.y === to.y) {
      ctx.arc(to.x, to.y, current.size / 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  function fill(ctx, position) {
    const {width, height} = regions;
    const x = Math.floor(position.x / frame.width * width);
    const y = Math.floor(position.y / frame.height * height);
    const inside = path => ctx.isPointInPath(path, position.x, position.y, 'evenodd');
    const candidate = paths[regions.labels[y * width + x]];
    const zone = inside(candidate) ? candidate : paths.find(inside);
    if (!zone) return;
    remember(ctx);
    ctx.fillStyle = color;
    ctx.fill(zone, 'evenodd');
  }

  function start(event) {
    if (stroke.current || event.button !== 0) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const position = point(event, rect);
    if (position.x < frame.x || position.x >= frame.x + frame.width ||
        position.y < frame.y || position.y >= frame.y + frame.height) return;
    if (tool === 'dropper') {
      const hue = sampleDrawingColor(reference.sample, (position.x - frame.x) / frame.width, (position.y - frame.y) / frame.height);
      setSampled(values => [hue, ...values.filter(value => value !== hue)].slice(0, 20));
      chooseColor(hue);
      return;
    }
    const ctx = context();
    if (tool === 'fill') {fill(ctx, position); return;}
    remember(ctx);
    event.currentTarget.setPointerCapture(event.pointerId);
    stroke.current = {pointer: event.pointerId, last: position, tool, color, size};
    mark(ctx, position, position, stroke.current);
  }

  function move(event) {
    const current = stroke.current;
    if (!current || current.pointer !== event.pointerId) return;
    const ctx = context();
    const rect = event.currentTarget.getBoundingClientRect();
    const samples = event.nativeEvent.getCoalescedEvents?.() || [];
    for (const sample of samples.length ? samples : [event]) {
      const position = point(sample, rect);
      mark(ctx, current.last, position, current);
      current.last = position;
    }
  }

  function finish(event) {
    if (stroke.current?.pointer === event.pointerId) stroke.current = null;
  }

  function submit() {
    const snapshot = readDrawing(paint.current, frame);
    onSubmit({...snapshot, image: paint.current.toDataURL()});
  }

  return <div ref={workspace} className={styles.workspace}
    style={{'--art-aspect': frame.width / frame.height, '--art-width': `${frame.width}px`}}>
    <div className={styles.boardPanel}>
      <div ref={viewport} className={styles.boardViewport} role="region" aria-label="Área del lienzo" tabIndex={0}>
        <div className={`${styles.paper} ${styles.canvasPaper}`} data-tool={tool} style={{'--zoom': zoom / 100}}>
          <canvas ref={paint} width={frame.width} height={frame.height} role="img" aria-label="Lienzo para dibujar"
            onPointerDown={start} onPointerMove={move} onPointerUp={event => {move(event); finish(event);}}
            onPointerCancel={finish} onLostPointerCapture={finish}/>
          {easy && <canvas ref={guide} width={frame.width} height={frame.height} aria-hidden="true" hidden={!guideVisible}/>}
        </div>
      </div>
      <div className={styles.zoomControls} role="group" aria-label="Zoom del lienzo">
        <Tool icon="minus" label="Alejar" disabled={zoom <= ZOOM_MIN} onClick={() => changeZoom(zoom - 25)}/>
        <button type="button" aria-label={`Zoom ${zoom}%. Restablecer a 100%`} title="Restablecer zoom"
          className={styles.zoomValue} onClick={() => changeZoom(100)}>{zoom}%</button>
        <Tool icon="plus" label="Acercar" disabled={zoom >= ZOOM_MAX} onClick={() => changeZoom(zoom + 25)}/>
      </div>
    </div>
    <aside className={styles.drawingSidebar} aria-label="Panel de dibujo">
      {easy && <figure className={styles.sideReference}>
        <Image src={release.cover} alt={`Portada de referencia de ${release.title}`} width={frame.width} height={frame.height} unoptimized/>
      </figure>}
      <div className={`${styles.tools} ${styles.drawingTools}`}>
      <fieldset className={styles.palette}>
        <legend>Colores de la portada</legend>
        {palette.slice(0, 12).map(swatch)}
        {palette.length > 12 && <details className={styles.paletteMore}>
          <summary>Más colores <span>{palette.length - 12}</span></summary>
          <div className={styles.paletteOverflow}>{palette.slice(12).map(swatch)}</div>
        </details>}
      </fieldset>
      <div className={styles.toolRow} role="group" aria-label="Herramientas de dibujo">
        <Tool icon="brush" label="Pincel" aria-pressed={tool === 'brush'} onClick={() => setTool('brush')}/>
        {easy && <Tool icon="paintBucket" label="Rellenar" aria-pressed={tool === 'fill'} onClick={() => setTool('fill')}/>}
        {easy && <Tool icon="eyedropper" label="Gotero" aria-pressed={tool === 'dropper'} onClick={() => setTool('dropper')}/>}
        <Tool icon="eraser" label="Borrar" aria-pressed={tool === 'erase'} onClick={() => setTool('erase')}/>
        <Tool icon="undo" label="Deshacer" disabled={!undoAvailable} onClick={undo}/>
      </div>
      <div className={styles.adjustments}>
        <label title="Grosor del pincel"><UiIcon name="sliders" size={19} tone="inherit"/>
          <input aria-label="Grosor del pincel" type="range" min="3" max="112" value={size} disabled={tool === 'fill' || tool === 'dropper'}
          onChange={event => setSize(Number(event.target.value))}/></label>
        {easy && <div className={styles.guideActions} role="group" aria-label="Capas del calco">
          <Tool icon="eye" label={guideVisible ? 'Ocultar calco' : 'Ver calco'} aria-pressed={guideVisible}
            onClick={() => setGuideVisible(value => !value)}/>
          <Tool icon="layers" label={detailsVisible ? 'Ocultar detalles finos' : 'Mostrar detalles finos'}
            aria-pressed={detailsVisible} disabled={!guideVisible} onClick={() => setDetailsVisible(value => !value)}/>
          <Tool icon="sparkles" label={neuralVisible ? 'Ocultar contornos con IA' : 'Mostrar contornos con IA'}
            aria-pressed={neuralVisible} disabled={!guideVisible || neuralStatus.startsWith('Preparando')} onClick={toggleNeural}/>
        </div>}
      </div>
      {neuralStatus && <small role="status" className={styles.neuralStatus}>{neuralStatus}</small>}
      </div>
      <button type="button" className={styles.primary} disabled={!steps} onClick={submit}>Calificar mi portada</button>
    </aside>
  </div>;
}
