'use client';

import {useEffect, useRef, useState} from 'react';
import {BOARD_SIZE, fillRegion} from '../utils/coverDrawing.mjs';
import {readDrawing} from '../utils/coverDrawingCanvas.mjs';
import styles from './CoverDrawingGame.module.css';

const MAX_UNDO = 10;

export function CoverDrawingBoard({reference, easy, onSubmit}) {
  const paint = useRef(null);
  const guide = useRef(null);
  const stroke = useRef(null);
  const history = useRef([]);
  const [tool, setTool] = useState('brush');
  const [color, setColor] = useState(reference.palette[0]);
  const [size, setSize] = useState(26);
  const [steps, setSteps] = useState(0);
  const [undoAvailable, setUndoAvailable] = useState(false);
  const [guideVisible, setGuideVisible] = useState(easy);
  const {frame, palette, lineArt, regions} = reference;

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
    ctx.fillStyle = color;
    for (let row = 0; row < height; row++) {
      let col = 0;
      while (col < width) {
        if (!selected[row * width + col]) {col++; continue;}
        const start = col++;
        while (col < width && selected[row * width + col]) col++;
        const left = Math.round(frame.x + start * frame.width / width);
        const right = Math.round(frame.x + col * frame.width / width);
        const top = Math.round(frame.y + row * frame.height / height);
        const bottom = Math.round(frame.y + (row + 1) * frame.height / height);
        ctx.fillRect(left, top, right - left, bottom - top);
      }
    }
  }

  function start(event) {
    if (stroke.current || event.button !== 0) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const position = point(event, rect);
    if (position.x < frame.x || position.x >= frame.x + frame.width ||
        position.y < frame.y || position.y >= frame.y + frame.height) return;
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
    <div className={styles.paper}>
      <canvas ref={paint} width={BOARD_SIZE} height={BOARD_SIZE} role="img" aria-label="Lienzo para dibujar"
        onPointerDown={start} onPointerMove={move} onPointerUp={event => {move(event); finish(event);}}
        onPointerCancel={finish} onLostPointerCapture={finish}/>
      {easy && <canvas ref={guide} width={BOARD_SIZE} height={BOARD_SIZE} aria-hidden="true" hidden={!guideVisible}/>}
    </div>
    <div className={styles.tools}>
      <fieldset className={styles.palette}>
        <legend>Colores de la portada</legend>
        {palette.map(hue => <button type="button" key={hue} className={styles.swatch} style={{'--swatch': hue}}
          aria-label={`Color ${hue}`} aria-pressed={color === hue && tool !== 'erase'}
          onClick={() => {setColor(hue); if (tool === 'erase') setTool('brush');}}/>)}
      </fieldset>
      <div className={styles.toolRow} role="group" aria-label="Herramientas de dibujo">
        <button type="button" aria-pressed={tool === 'brush'} onClick={() => setTool('brush')}>Pincel</button>
        {easy && <button type="button" aria-pressed={tool === 'fill'} onClick={() => setTool('fill')}>Rellenar</button>}
        <button type="button" aria-pressed={tool === 'erase'} onClick={() => setTool('erase')}>Borrar</button>
        <button type="button" disabled={!undoAvailable} onClick={undo}>Deshacer</button>
      </div>
      <div className={styles.adjustments}>
        <label>Grosor <input type="range" min="3" max="112" value={size} disabled={tool === 'fill'}
          onChange={event => setSize(Number(event.target.value))}/></label>
        {easy && <button type="button" aria-pressed={guideVisible} onClick={() => setGuideVisible(value => !value)}>
          {guideVisible ? 'Ocultar calco' : 'Ver calco'}
        </button>}
      </div>
      <button type="button" className={styles.primary} disabled={!steps} onClick={submit}>Calificar mi portada</button>
    </div>
  </div>;
}
