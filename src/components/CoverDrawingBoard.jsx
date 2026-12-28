'use client';

import {useEffect, useRef, useState} from 'react';
import {BOARD_SIZE, fillRegion} from '../utils/coverDrawing.mjs';
import {readDrawing} from '../utils/coverDrawingCanvas.mjs';
import {sampleDrawingColor} from '../utils/coverDrawingPalette.mjs';
import styles from './CoverDrawingGame.module.css';

const MAX_UNDO = 10;

export function CoverDrawingBoard({reference, easy, pickedColors, onSubmit}) {
  const paint = useRef(null);
  const guide = useRef(null);
  const stroke = useRef(null);
  const history = useRef([]);
  const [tool, setTool] = useState('brush');
  const [color, setColor] = useState(pickedColors[0] || reference.palette[0]);
  const [sampled, setSampled] = useState(pickedColors);
  const [size, setSize] = useState(26);
  const [steps, setSteps] = useState(0);
  const [undoAvailable, setUndoAvailable] = useState(false);
  const [guideVisible, setGuideVisible] = useState(easy);
  const {frame, lineArt, regions} = reference;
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
    context.clearRect(0, 0, BOARD_SIZE, BOARD_SIZE);
    context.drawImage(lineArt, frame.x, frame.y, frame.width, frame.height);
  }, [frame, lineArt]);

  function context() {
    return paint.current.getContext('2d', {willReadFrequently: true});
  }

  function remember(ctx) {
    history.current.push(ctx.getImageData(0, 0, BOARD_SIZE, BOARD_SIZE));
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
      x: (event.clientX - rect.left) * BOARD_SIZE / rect.width,
      y: (event.clientY - rect.top) * BOARD_SIZE / rect.height,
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
    const x = Math.floor((position.x - frame.x) / frame.width * width);
    const y = Math.floor((position.y - frame.y) / frame.height * height);
    const selected = fillRegion(regions, x, y);
    const mask = document.createElement('canvas');
    mask.width = width;
    mask.height = height;
    const maskContext = mask.getContext('2d');
    const pixels = maskContext.createImageData(width, height);
    const rgb = [1, 3, 5].map(start => Number.parseInt(color.slice(start, start + 2), 16));
    selected.forEach((inside, index) => {if (inside) pixels.data.set([...rgb, 255], index * 4);});
    maskContext.putImageData(pixels, 0, 0);
    ctx.drawImage(mask, frame.x, frame.y, frame.width, frame.height);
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
    remember(ctx);
    if (tool === 'fill') {fill(ctx, position); return;}
    event.currentTarget.setPointerCapture(event.pointerId);
    stroke.current = {pointer: event.pointerId, rect, last: position, tool, color, size};
    mark(ctx, position, position, stroke.current);
  }

  function move(event) {
    const current = stroke.current;
    if (!current || current.pointer !== event.pointerId) return;
    const ctx = context();
    const samples = event.nativeEvent.getCoalescedEvents?.() || [];
    for (const sample of samples.length ? samples : [event]) {
      const position = point(sample, current.rect);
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

  return <div className={styles.workspace}>
    <div className={styles.paper} data-tool={tool}>
      <canvas ref={paint} width={BOARD_SIZE} height={BOARD_SIZE} role="img" aria-label="Lienzo para dibujar"
        onPointerDown={start} onPointerMove={move} onPointerUp={event => {move(event); finish(event);}}
        onPointerCancel={finish} onLostPointerCapture={finish}/>
      {easy && <canvas ref={guide} width={BOARD_SIZE} height={BOARD_SIZE} aria-hidden="true" hidden={!guideVisible}/>}
    </div>
    <div className={styles.tools}>
      <fieldset className={styles.palette}>
        <legend>Colores de la portada</legend>
        {palette.slice(0, 12).map(swatch)}
        {palette.length > 12 && <details className={styles.paletteMore}>
          <summary>Más colores <span>{palette.length - 12}</span></summary>
          <div className={styles.paletteOverflow}>{palette.slice(12).map(swatch)}</div>
        </details>}
      </fieldset>
      <div className={styles.toolRow} role="group" aria-label="Herramientas de dibujo">
        <button type="button" aria-pressed={tool === 'brush'} onClick={() => setTool('brush')}>Pincel</button>
        {easy && <button type="button" aria-pressed={tool === 'fill'} onClick={() => setTool('fill')}>Rellenar</button>}
        {easy && <button type="button" title="Toma el color de la portada en el punto que elijas"
          aria-pressed={tool === 'dropper'} onClick={() => setTool('dropper')}>Gotero</button>}
        <button type="button" aria-pressed={tool === 'erase'} onClick={() => setTool('erase')}>Borrar</button>
        <button type="button" disabled={!undoAvailable} onClick={undo}>Deshacer</button>
      </div>
      <div className={styles.adjustments}>
        <label>Grosor <input type="range" min="3" max="112" value={size} disabled={tool === 'fill' || tool === 'dropper'}
          onChange={event => setSize(Number(event.target.value))}/></label>
        {easy && <button type="button" aria-pressed={guideVisible} onClick={() => setGuideVisible(value => !value)}>
          {guideVisible ? 'Ocultar calco' : 'Ver calco'}
        </button>}
      </div>
      <button type="button" className={styles.primary} disabled={!steps} onClick={submit}>Calificar mi portada</button>
    </div>
  </div>;
}
