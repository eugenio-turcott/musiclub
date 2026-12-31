'use client';

import Image from 'next/image';
import {memo, useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
import {COVER_GUIDE_OPACITY, createPaintMeter, readDrawing, renderHybridGuide} from '../utils/coverDrawingCanvas.mjs';
import {drawingColorChannels, sampleDrawingColor} from '../utils/coverDrawingPalette.mjs';
import {connectedDrawingArea, paintDrawingArea} from '../utils/drawingFloodFill.mjs';
import {numberedPaintPercent, paintNumberedPixels} from '../utils/numberedDrawingRaster.mjs';
import {packZones} from '../utils/pintadiscoGuides.mjs';
import {UiIcon} from './UiIcon';
import styles from './CoverDrawingGame.module.css';

const MAX_UNDO = 10;
const ZOOM_MIN = 50;
const SWATCH_BORDER = 'M20 2H30Q38 2 38 10V30Q38 38 30 38H10Q2 38 2 30V10Q2 2 10 2Z';

const NumberedGuide = memo(function NumberedGuide({frame, geometry, isolatedNumber}) {
  return <svg className={styles.numberedGuide} viewBox={`0 0 ${frame.width} ${frame.height}`}
    aria-hidden="true" data-drawing-guide="numbers">
    <path d={geometry.outline} fill="none" stroke="#392e4c" strokeWidth="1" vectorEffect="non-scaling-stroke"/>
    <g textAnchor="middle" dominantBaseline="central" fontWeight="800"
      fill="#281a38" stroke="#fffdf7" paintOrder="stroke" strokeLinejoin="round">
      {geometry.labels.map(({x,y,number,size,stroke},index) => (!isolatedNumber || number === isolatedNumber) &&
        <text key={index} x={x} y={y} fontSize={size} strokeWidth={stroke}>{number}</text>)}
    </g>
  </svg>;
});

function Tool({icon, label, ...props}) {
  return <button type="button" className={styles.iconTool} aria-label={label} title={label} {...props}>
    <UiIcon name={icon} size={20} tone="inherit"/>
  </button>;
}

export function CoverDrawingBoard({reference,release,medium,pixelMode,draft,maxZoom,requireMatchingNumber,onEdit,onProgress,onSubmit}) {
  const paint = useRef(null);
  const guide = useRef(null);
  const maskGuide = useRef(null);
  const brushCursor = useRef(null);
  const zoneHint = useRef(null);
  const measurePaint = useRef(null);
  const measureTimer = useRef(null);
  const zoneMask = useRef(null);
  const workspace = useRef(null);
  const viewport = useRef(null);
  const zoomAnchor = useRef(null);
  const stroke = useRef(null);
  const history = useRef([]);
  const zoneColors = useRef(draft?.drawing?.fills?.slice() || []);
  const pixelBuffer = useRef(null);
  const pixelsPainted = useRef(0);
  const packedLayout = useRef(draft?.drawing?.regions);
  const previewCanvas = useRef(null);
  const {frame, monoGuide, regions, paths, numberedGuide, numberedRaster}=reference;
  const numbered=Boolean(numberedGuide);
  const numberedColors = useMemo(() => numbered ? [[0,0,0,0], ...reference.palette.map(hue => [...drawingColorChannels(hue),255])] : null,
    [numbered,reference.palette]);
  const [tool, setTool] = useState(numbered?'fill':'brush');
  const [color, setColor] = useState(reference.palette[(regions?.anchors?.[0]?.number||1)-1]);
  const [sampled, setSampled] = useState([]);
  const [size, setSize] = useState(26);
  const [painted, setPainted] = useState(draft?.progress || 0);
  const [undoAvailable, setUndoAvailable] = useState(false);
  const [guideVisible, setGuideVisible] = useState(medium);
  const [hybridVisible, setHybridVisible] = useState(false);
  const [guideOpacity, setGuideOpacity] = useState(Math.round(COVER_GUIDE_OPACITY * 100));
  const [maskOpacity, setMaskOpacity] = useState(Math.round(COVER_GUIDE_OPACITY * 100));
  const [paintOpacity, setPaintOpacity] = useState(100);
  const [zoom, setZoom] = useState(100);
  const [isolatedNumber, setIsolatedNumber] = useState(0);
  const [completed, setCompleted] = useState(() => {
    const totals = {};
    zoneColors.current.forEach((color,id) => {
      if (color && regions.anchors[id - 1].number === color) totals[color] = (totals[color] || 0) + 1;
    });
    return totals;
  });
  const zoneTotals = useMemo(() => {
    const totals = [];
    if (numbered) {
      for (const {number} of regions.anchors) totals[number] = (totals[number] || 0) + 1;
    }
    return totals;
  }, [numbered, regions]);
  const showBrushCursor = ['brush','pencil','erase'].includes(tool);
  const brushSize=tool==='pencil'?4:size;
  const palette = pixelMode ? reference.palette.filter((_,index)=>zoneTotals[index+1]) :
    [...new Set([...sampled,...reference.palette])];
  const isFinished = number => zoneTotals[number] > 0 && completed[number] === zoneTotals[number];
  const chosenNumber = numbered ? reference.palette.indexOf(color)+1 : 0;
  const activeNumber = isFinished(chosenNumber)
    ? reference.palette.findIndex((_,index) => zoneTotals[index+1] && !isFinished(index+1))+1
    : chosenNumber;
  const chooseColor = hue => {
    setColor(hue);
    if (tool === 'erase-zone') setTool('fill');
    if (tool === 'erase' || tool === 'dropper') setTool('brush');
  };
  const swatch = hue => {
    const number=numbered?reference.palette.indexOf(hue)+1:null;
    const total=zoneTotals[number] || 0;
    const done=completed[number] || 0;
    const finished=isFinished(number);
    const percentage=total ? done / total * 100 : 0;
    const description=number ? `${done} de ${total} zonas correctas · ${Math.floor(percentage)}%${finished?' · Completado':''}` : undefined;
    return <button type="button" key={hue} className={styles.swatch} style={{'--swatch': hue}}
      title={number && !finished ? `${description} · Doble clic para aislar el número` : description || hue}
      aria-label={number?`Color ${number}: ${hue}`:`Color ${hue}`}
      aria-pressed={numbered ? number===activeNumber : color===hue&&tool!=='erase'}
      disabled={finished} aria-description={description} onClick={() => chooseColor(hue)}
      onDoubleClick={number && !finished ? () => showNumber(isolatedNumber === number ? 0 : number) : undefined}>
      {number && <>
        <svg className={styles.swatchProgress} viewBox="0 0 40 40" fill="none" aria-hidden="true">
          <path d={SWATCH_BORDER} stroke="#151022a8" strokeWidth="3"/>
          {percentage>0 && <path d={SWATCH_BORDER} stroke="var(--lime)" strokeWidth="2.5"
            pathLength="100" strokeDasharray={`${percentage} 100`}/>}
        </svg>
        <span>{number}</span>
        {finished && <UiIcon name="check" className={styles.swatchComplete} data-icon-ink="preserve"/>}
      </>}
    </button>;
  };

  useEffect(() => {
    if(guide.current&&monoGuide)guide.current.getContext('2d').drawImage(monoGuide,0,0,frame.width,frame.height);
  }, [frame,monoGuide]);
  useEffect(()=>{
    if(!hybridVisible||!maskGuide.current)return;
    maskGuide.current.getContext('2d').drawImage(reference.hybridImage||renderHybridGuide(reference),0,0,frame.width,frame.height);
  },[frame,hybridVisible,reference]);

  useEffect(() => () => clearTimeout(measureTimer.current), []);

  function measure(source) {
    if (numbered) return numberedPaintPercent(pixelsPainted.current, frame.width * frame.height);
    measurePaint.current ??= createPaintMeter();
    return measurePaint.current(source);
  }

  function showProgress(source) {
    const value = measure(source);
    setPainted(value);
    onProgress(value);
  }

  function updatePaintMeter() {
    if (numbered) {showProgress(paint.current); return;}
    if (measureTimer.current !== null) return;
    // Measure the ink layer at most ten times a second during long strokes.
    measureTimer.current = setTimeout(() => {
      measureTimer.current = null;
      if (!paint.current) return;
      showProgress(paint.current);
    }, 100);
  }

  useLayoutEffect(() => {
    const source = paint.current;
    const ctx = source.getContext('2d', {willReadFrequently:true});
    if (numberedRaster) {
      const image = ctx.createImageData(frame.width, frame.height);
      let area = 0;
      zoneColors.current.forEach((color,id) => {
        if (!color) return;
        const zone = numberedRaster.zones[id];
        paintNumberedPixels(image,zone,numberedColors[color]);
        area += zone.pixels;
      });
      pixelBuffer.current = image;
      pixelsPainted.current = area;
      ctx.putImageData(image,0,0);
    } else if (draft?.image) {
      ctx.clearRect(0,0,frame.width,frame.height);
      ctx.drawImage(draft.image,0,0,frame.width,frame.height);
    }
    if (draft) showProgress(source);
    // Every reference and draft is mounted with a fresh round key.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frame,numberedRaster,numberedColors,draft]);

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
    const next = Math.max(ZOOM_MIN, Math.min(maxZoom, value));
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

  function numberedZone(position) {
    const x = Math.floor(position.x);
    const y = Math.floor(position.y);
    if (x < 0 || x >= frame.width || y < 0 || y >= frame.height) return 0;
    return numberedRaster.owners[y * frame.width + x];
  }

  function updateZoneColor(ctx, id, next) {
    const number = regions.anchors[id - 1].number;
    const previous = zoneColors.current[id] || 0;
    const zone = numberedRaster.zones[id];
    const delta = Number(next === number) - Number(previous === number);
    zoneColors.current[id] = next;
    pixelsPainted.current += (Number(next > 0) - Number(previous > 0)) * zone.pixels;
    paintNumberedPixels(pixelBuffer.current,zone,numberedColors[next]);
    if (zone.pixels) ctx.putImageData(pixelBuffer.current,0,0,zone.left,zone.top,zone.right-zone.left,zone.bottom-zone.top);
    if (delta) setCompleted(counts => ({...counts, [number]: (counts[number] || 0) + delta}));
  }

  function remember(ctx, change = {pixels:ctx.getImageData(0, 0, frame.width, frame.height)}) {
    history.current.push(change);
    if (history.current.length > MAX_UNDO) history.current.shift();
    setUndoAvailable(true);
  }

  function saveDrawing(completed = false, completedRound, assessment, revisionSeconds) {
    if (!onEdit) return;
    const source = paint.current;
    return onEdit(() => {
      if (!previewCanvas.current) {
        previewCanvas.current = document.createElement('canvas');
      }
      const thumb = previewCanvas.current;
      function thumbnail(size) {
        thumb.width = thumb.height = size;
        const width = Math.min(size,size * frame.width / frame.height);
        const height = width * frame.height / frame.width;
        const ctx = thumb.getContext('2d');
        ctx.fillStyle = '#fffdf7';
        ctx.fillRect(0,0,size,size);
        ctx.drawImage(source,(size-width)/2,(size-height)/2,width,height);
        return thumb.toDataURL('image/webp',.8);
      }
      const preview = thumbnail(completed ? 360 : 144);
      if (numbered) packedLayout.current ??= packZones(regions);
      return {progress:measure(source),preview:preview.length>131072 ? thumbnail(144) : preview,
        drawing:numbered ? {palette:reference.palette,regions:packedLayout.current,
          fills:Array.from({length:regions.count+1},(_,id) => zoneColors.current[id] || 0)} : {image:source.toDataURL()}};
    },completed,completedRound,assessment,revisionSeconds);
  }

  function undo() {
    const previous = history.current.pop();
    if (previous) {
      const ctx = context();
      if (previous.zones) for (const [id,number] of previous.zones) updateZoneColor(ctx,id,number);
      else if (previous.id) updateZoneColor(ctx,previous.id,previous.number);
      else ctx.putImageData(previous.pixels,0,0);
      updatePaintMeter();
      saveDrawing();
    }
    setUndoAvailable(history.current.length > 0);
  }

  function point(event, rect) {
    return {
      x: (event.clientX - rect.left) * frame.width / rect.width,
      y: (event.clientY - rect.top) * frame.height / rect.height,
    };
  }

  function placeBrushCursor(position) {
    if (!brushCursor.current) return;
    const cursor = brushCursor.current;
    cursor.hidden = position.x < 0 || position.x >= frame.width || position.y < 0 || position.y >= frame.height;
    cursor.style.left = `${position.x / frame.width * 100}%`;
    cursor.style.top = `${position.y / frame.height * 100}%`;
  }

  function hideCursor() {
    if (brushCursor.current) brushCursor.current.hidden = true;
    if (zoneHint.current) zoneHint.current.hidden = true;
  }

  function showNumber(number) {
    hideCursor();
    setIsolatedNumber(number);
  }

  function pickColor(x, y) {
    const cover = reference.reference;
    const pixel = cover.getContext('2d').getImageData(Math.floor(x * cover.width), Math.floor(y * cover.height), 1, 1);
    if (!pixel.data[3]) return;
    const hue = sampleDrawingColor(pixel, 0, 0);
    setSampled(values => [hue, ...values.filter(value => value !== hue)].slice(0, 20));
    chooseColor(hue);
  }

  function pickFromReference(event) {
    if (!event.detail) {pickColor(.5, .5); return;}
    const rect = event.currentTarget.getBoundingClientRect();
    const scale = Math.min(rect.width / frame.width, rect.height / frame.height);
    const width = frame.width * scale;
    const height = frame.height * scale;
    const x = (event.clientX - rect.left - (rect.width - width) / 2) / width;
    const y = (event.clientY - rect.top - (rect.height - height) / 2) / height;
    if (x >= 0 && x < 1 && y >= 0 && y < 1) pickColor(x, y);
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

  function coverZone(ctx, position) {
    const {width, height} = regions;
    const x = Math.floor(position.x / frame.width * width);
    const y = Math.floor(position.y / frame.height * height);
    const inside = path => ctx.isPointInPath(path, position.x, position.y, 'evenodd');
    const id = regions.labels[y * width + x];
    return paths[id] && inside(paths[id]) ? id : paths.findIndex((path,index) => index > 0 && inside(path));
  }

  function fill(ctx,position,gesture) {
    if(numbered){
      const id=numberedZone(position);
      const previous=zoneColors.current[id] || 0;
      const number=gesture ? gesture.number : tool==='erase-zone' ? 0 : activeNumber;
      if(id<=0 || number===previous || ((gesture?.tool ?? tool)==='fill' && !number))return;
      if(number && requireMatchingNumber && regions.anchors[id-1].number!==number)return;
      if (gesture) gesture.zones.set(id,previous);
      else remember(ctx,{id,number:previous});
      updateZoneColor(ctx,id,number);
      if (!gesture) saveDrawing();
      return;
    }
    const x = Math.floor(position.x);
    const y = Math.floor(position.y);
    const previous = ctx.getImageData(0, 0, frame.width, frame.height);
    const rgb = drawingColorChannels(color);
    const seed = (y * frame.width + x) * 4;
    if (previous.data[seed + 3] === 255 && rgb.every((channel, index) => channel === previous.data[seed + index])) return;
    let area = connectedDrawingArea(previous, x, y);
    let mask;
    if (area.empty && area.touchesEdge) {
      const zone = paths[coverZone(ctx, position)];
      if (zone) {
        if (area.pixels.length === frame.width * frame.height) {
          remember(ctx, {pixels:previous});
          ctx.fillStyle = color;
          ctx.fill(zone, 'evenodd');
          saveDrawing();
          return;
        }
        if (!zoneMask.current) {
          const layer = document.createElement('canvas');
          layer.width = frame.width;
          layer.height = frame.height;
          zoneMask.current = layer.getContext('2d', {willReadFrequently:true});
        }
        const stencil = zoneMask.current;
        stencil.clearRect(0, 0, frame.width, frame.height);
        stencil.fill(zone, 'evenodd');
        mask = stencil.getImageData(0, 0, frame.width, frame.height).data;
        const withinZone = connectedDrawingArea(previous, x, y, mask);
        if (withinZone.pixels.length) area = withinZone;
        else mask = null;
      }
    }
    if (!area.pixels.length) return;
    const result = new ImageData(new Uint8ClampedArray(previous.data), frame.width, frame.height);
    paintDrawingArea(result, area, rgb, mask);
    remember(ctx, {pixels:previous});
    ctx.putImageData(result, 0, 0);
    saveDrawing();
  }

  function start(event) {
    if (stroke.current || event.button !== 0) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const position = point(event, rect);
    if (position.x < frame.x || position.x >= frame.x + frame.width ||
        position.y < frame.y || position.y >= frame.y + frame.height) return;
    if (tool === 'dropper') {pickColor(position.x / frame.width, position.y / frame.height); return;}
    const ctx = context();
    if (tool === 'fill' || tool === 'erase-zone') {
      if (pixelMode) {
        event.currentTarget.setPointerCapture(event.pointerId);
        stroke.current={pointer:event.pointerId,last:position,tool,number:tool==='erase-zone'?0:activeNumber,zones:new Map()};
      }
      fill(ctx,position,stroke.current);
      updatePaintMeter();
      return;
    }
    remember(ctx);
    event.currentTarget.setPointerCapture(event.pointerId);
    stroke.current = {pointer: event.pointerId, last: position, tool, color, size:brushSize};
    mark(ctx, position, position, stroke.current);
    updatePaintMeter();
  }

  function move(event) {
    const current = stroke.current;
    if (!brushCursor.current && !zoneHint.current && current?.pointer !== event.pointerId) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const position = point(event, rect);
    placeBrushCursor(position);
    if (zoneHint.current) {
      const label = numberedGuide.labels[numberedZone(position) - 1];
      const hint = zoneHint.current;
      hint.hidden = !label || (isolatedNumber !== 0 && label.number !== isolatedNumber)
        || label.size * rect.width / frame.width >= 14;
      if (!hint.hidden) {
        const view = viewport.current.getBoundingClientRect();
        hint.textContent = label.number;
        hint.style.left = `${position.x / frame.width * 100}%`;
        hint.style.top = `${position.y / frame.height * 100}%`;
        hint.dataset.left = event.clientX + 36 > view.right;
        hint.dataset.up = event.clientY + 36 > view.bottom;
      }
    }
    if (!current || current.pointer !== event.pointerId) return;
    const ctx = context();
    const samples = event.nativeEvent.getCoalescedEvents?.() || [];
    for (const sample of samples.length ? samples : [event]) {
      const position = point(sample, rect);
      if (current.zones) {
        const {x,y}=current.last,dx=position.x-x,dy=position.y-y;
        const cell=Math.min(frame.width/regions.width,frame.height/regions.height);
        const steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)/(cell/2)));
        for (let step=1;step<=steps;step++) {
          fill(ctx,{x:x+dx*step/steps,y:y+dy*step/steps},current);
        }
      } else mark(ctx,current.last,position,current);
      current.last = position;
    }
    updatePaintMeter();
  }

  function finish(event) {
    if (stroke.current?.pointer !== event.pointerId) return;
    const {zones}=stroke.current;
    stroke.current = null;
    if (zones) {
      if (!zones.size) return;
      remember(context(),{zones});
    }
    saveDrawing();
  }

  function submit() {
    const source = paint.current;
    onSubmit({
      snapshot: () => ({...readDrawing(source, frame), image: source.toDataURL()}),
      complete: (roundId,assessment,revisionSeconds) => saveDrawing(true,roundId,assessment,revisionSeconds),
    });
  }

  return <div ref={workspace} className={styles.workspace}
    onKeyDown={event => {if (isolatedNumber && event.key === 'Escape') showNumber(0);}}
    style={{'--art-aspect': frame.width / frame.height, '--art-width': `${frame.width}px`}}>
    <figure className={styles.sideReference}>
      <button type="button" className={styles.referenceSampler} aria-label="Tomar color de la portada"
        disabled={tool !== 'dropper'} onClick={pickFromReference}>
        <Image src={release.cover} alt={`Portada de referencia de ${release.title}`} width={frame.width} height={frame.height} unoptimized/>
      </button>
      <figcaption>{tool === 'dropper' ? 'Elige un color de la portada' : 'Portada de referencia'}</figcaption>
    </figure>
    <div className={styles.boardPanel}>
      <div ref={viewport} className={styles.boardViewport} role="region" aria-label="Área del lienzo" tabIndex={0} onScroll={hideCursor}>
        <div className={`${styles.paper} ${styles.canvasPaper}`} data-tool={tool} style={{'--zoom': zoom / 100}}>
          {monoGuide && <canvas ref={guide} className={styles.guideLayer} width={frame.width} height={frame.height} aria-hidden="true" data-drawing-guide="gray"
            hidden={!guideVisible} style={{opacity:guideOpacity / 100}}/>}
          {medium && <canvas ref={maskGuide} className={styles.guideLayer} width={frame.width} height={frame.height} aria-hidden="true" data-drawing-guide="ink"
            hidden={!hybridVisible} style={{opacity:maskOpacity / 100}}/>}
          <canvas ref={paint} className={styles.paintLayer} width={frame.width} height={frame.height} role="img" aria-label="Lienzo para dibujar"
            style={{opacity:paintOpacity / 100}}
            onPointerEnter={move} onPointerLeave={hideCursor} onPointerDown={start}
            onPointerMove={move} onPointerUp={event => {move(event); finish(event);}}
            onPointerCancel={event => {finish(event); hideCursor();}} onLostPointerCapture={finish}/>
          {numbered&&<NumberedGuide frame={frame} geometry={numberedGuide} isolatedNumber={isolatedNumber}/>}
          {numbered&&zoom>=200&&<span ref={zoneHint} className={styles.zoneHint} aria-hidden="true" hidden/>}
          {showBrushCursor && <span ref={brushCursor} className={styles.brushCursor} aria-hidden="true" hidden
            style={{width:`${brushSize / frame.width * 100}%`}}/>}
        </div>
      </div>
      <div className={styles.zoomControls} role="group" aria-label="Zoom del lienzo">
        <Tool icon="minus" label="Alejar" disabled={zoom <= ZOOM_MIN} onClick={() => changeZoom(zoom - 25)}/>
        <button type="button" aria-label={`Zoom ${zoom}%. Restablecer a 100%`} title="Restablecer zoom"
          className={styles.zoomValue} onClick={() => changeZoom(100)}>{zoom}%</button>
        <Tool icon="plus" label="Acercar" disabled={zoom >= maxZoom} onClick={() => changeZoom(zoom + 25)}/>
      </div>
    </div>
    <aside className={styles.drawingSidebar} aria-label="Panel de dibujo">
      <div className={`${styles.tools} ${styles.drawingTools}`}>
      <fieldset className={styles.palette}>
        <legend>{numbered?'Colores numerados':'Colores de la portada'}</legend>
        {palette.slice(0, 12).map(swatch)}
        {palette.length > 12 && <div className={styles.paletteMore}>
          <div className={styles.paletteMoreLabel}>Más colores <span>{palette.length - 12}</span></div>
          <div className={styles.paletteExtra}>{palette.slice(12).map(swatch)}</div>
        </div>}
      </fieldset>
      {isolatedNumber > 0 && <button type="button" className={styles.numberFilter} onClick={() => showNumber(0)}>
        <span>Mostrando {isolatedNumber}</span><strong>Ver todos</strong>
      </button>}
      <div className={styles.toolRow} role="group" aria-label="Herramientas de dibujo">
        {medium&&<Tool icon="pencil" label="Lápiz de grosor fijo" aria-pressed={tool === 'pencil'} onClick={() => setTool('pencil')}/>}
        {!numbered&&<Tool icon="brush" label="Pincel" aria-pressed={tool === 'brush'} onClick={() => setTool('brush')}/>}
        {(medium||numbered)&&<Tool icon="paintBucket" label="Rellenar" aria-pressed={tool === 'fill'} onClick={() => setTool('fill')}/>}
        {numbered&&<Tool icon="eraser" label="Borrar zona" aria-pressed={tool === 'erase-zone'} onClick={() => setTool('erase-zone')}/>}
        {medium&&<Tool icon="eyedropper" label="Gotero" aria-pressed={tool === 'dropper'} onClick={() => setTool('dropper')}/>}
        {!numbered&&<Tool icon="eraser" label="Borrar" aria-pressed={tool === 'erase'} onClick={() => setTool('erase')}/>}
        <Tool icon="undo" label="Deshacer" disabled={!undoAvailable} onClick={undo}/>
      </div>
      {!numbered&&<div className={styles.adjustments}>
        <label title="Grosor del pincel"><UiIcon name="sliders" size={19} tone="inherit"/>
          <input aria-label="Grosor del pincel" type="range" min="3" max="112" value={size} disabled={!['brush','erase'].includes(tool)}
          onChange={event => setSize(Number(event.target.value))}/></label>
      </div>}
      <label className={styles.layerSlider}>
        <span><UiIcon name="brush" size={16} tone="inherit"/> Opacidad del dibujo <b aria-hidden="true">{paintOpacity}%</b></span>
        <input aria-label="Opacidad del dibujo" aria-valuetext={`${paintOpacity}%`} type="range"
          min="0" max="100" value={paintOpacity} onChange={event => setPaintOpacity(Number(event.target.value))}/>
      </label>
      {monoGuide && <div className={styles.guideActions} role="group" aria-label="Guías de calcado">
        <div className={styles.guideChoice}>
          <span>Guías de calcado</span>
          <button type="button" aria-pressed={guideVisible} onClick={() => setGuideVisible(value => !value)}>
            <UiIcon name="image" size={16}/> Blanco y negro
          </button>
          {medium&&<button type="button" aria-pressed={hybridVisible} onClick={() => setHybridVisible(value => !value)}>
            <UiIcon name="layers" size={16}/> Máscaras guiadas + zonas + tinta
          </button>}
        </div>
        <label className={styles.layerSlider}>
          <span>Intensidad de blanco y negro <b aria-hidden="true">{guideOpacity}%</b></span>
          <input aria-label="Intensidad de blanco y negro" aria-valuetext={`${guideOpacity}%`} type="range"
            min="0" max="100" value={guideOpacity} disabled={!guideVisible}
            onChange={event => setGuideOpacity(Number(event.target.value))}/>
        </label>
        {medium&&<label className={styles.layerSlider}>
          <span>Intensidad de máscaras y tinta <b aria-hidden="true">{maskOpacity}%</b></span>
          <input aria-label="Intensidad de máscaras y tinta" aria-valuetext={`${maskOpacity}%`} type="range"
            min="0" max="100" value={maskOpacity} disabled={!hybridVisible} onChange={event=>setMaskOpacity(Number(event.target.value))}/>
        </label>}
      </div>}
      </div>
      <button type="button" className={styles.primary} disabled={!painted} onClick={submit}>Calificar mi portada</button>
    </aside>
  </div>;
}
