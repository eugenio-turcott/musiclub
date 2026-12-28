import artwork from './artworkPalette.cjs';
import {ANALYSIS_SIZE, PAPER, coverOutline, fullCoverFrame} from './coverDrawing.mjs';
import {distinctDrawingColors, extractDrawingPalette} from './coverDrawingPalette.mjs';
import {createCoverZones, traceZoneLoops} from './coverZones.mjs';
import {thinNeuralContours} from './pintudiscoEdges.mjs';

function canvas(width, height = width) {
  const element = document.createElement('canvas');
  element.width = width;
  element.height = height;
  return element;
}

function paperPixels(source, frame) {
  const sample = canvas(ANALYSIS_SIZE);
  const ctx = sample.getContext('2d', {willReadFrequently: true});
  ctx.drawImage(source, frame.x, frame.y, frame.width, frame.height, 0, 0, sample.width, sample.height);
  const {data} = ctx.getImageData(0, 0, sample.width, sample.height);
  let ink = 0;
  for (let a = 3; a < data.length; a += 4) ink += data[a];
  ctx.globalCompositeOperation = 'destination-over';
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, sample.width, sample.height);
  return {pixels: ctx.getImageData(0, 0, sample.width, sample.height), ink:data, coverage: ink / (sample.width * sample.height * 255)};
}

export const readDrawing = paperPixels;

function coverSample(image, aspect, resolution) {
  const factor = resolution / Math.max(aspect.width, aspect.height);
  const element = canvas(Math.max(1, Math.round(aspect.width * factor)), Math.max(1, Math.round(aspect.height * factor)));
  const ctx = element.getContext('2d', {willReadFrequently: true});
  ctx.fillStyle = PAPER;
  ctx.imageSmoothingQuality = 'high';
  ctx.fillRect(0, 0, element.width, element.height);
  ctx.drawImage(image, 0, 0, element.width, element.height);
  return ctx.getImageData(0, 0, element.width, element.height);
}

function inkContours(ctx, sample, bounds, {strength, fragments, color, stroke}) {
  const edges = coverOutline(sample, {percentile: strength, fragment: fragments});
  strokeContours(ctx, edges, sample.width, sample.height, bounds, color, stroke);
}

function strokeContours(ctx, edges, width, height, bounds, color, stroke) {
  const scaleX = bounds.width / width;
  const scaleY = bounds.height / height;
  ctx.strokeStyle = color;
  ctx.lineWidth = stroke;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const p = y * width + x;
      if (!edges[p]) continue;
      const centerX = (x + 0.5) * scaleX;
      const centerY = (y + 0.5) * scaleY;
      for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [-1, 1]]) {
        if (!edges[p + dy * width + dx]) continue;
        if (dx && dy && (edges[p + dx] || edges[p + width])) continue;
        ctx.moveTo(centerX, centerY);
        ctx.lineTo(centerX + dx * scaleX, centerY + dy * scaleY);
      }
    }
  }
  ctx.stroke();
}

export function projectCoverZones(regions, frame) {
  const stride = regions.width * 2 + 1;
  const x = point => (point % stride) / (2 * regions.width) * frame.width;
  const y = point => Math.floor(point / stride) / (2 * regions.height) * frame.height;
  const loops = traceZoneLoops(regions);
  const paths = loops.map(zone => {
    const path = new Path2D();
    for (const loop of zone) {
      path.moveTo(x(loop[0]), y(loop[0]));
      for (let i = 1; i < loop.length - 1; i++) path.lineTo(x(loop[i]), y(loop[i]));
      path.closePath();
    }
    return path;
  });
  const seams = new Path2D();
  const {borders} = regions;
  for (let i = 0; i < borders.length; i += 4) {
    if (!borders[i + 3]) continue;
    seams.moveTo(x(borders[i]), y(borders[i]));
    seams.lineTo(x(borders[i + 1]), y(borders[i + 1]));
  }
  return {paths, seams};
}

export function paintCoverGuide(frame, seams) {
  const guide = canvas(frame.width, frame.height);
  const ctx = guide.getContext('2d');
  ctx.strokeStyle = '#302441d1';
  ctx.lineWidth = Math.max(1.5, Math.max(frame.width, frame.height) * 0.003);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke(seams);
  return guide;
}

export function renderCoverGuide(image, frame, resolution = 256) {
  const regions = createCoverZones(coverSample(image, frame, resolution));
  return paintCoverGuide(frame, projectCoverZones(regions, frame).seams);
}

export function renderCoverDetails({frame, reference, seams}) {
  const details = canvas(frame.width, frame.height);
  const ctx = details.getContext('2d');
  inkContours(ctx, coverSample(reference, frame, 320), details,
    {strength: .84, fragments: 14, color: '#71637e8f', stroke: Math.max(frame.width, frame.height) / 650});
  eraseSeams(ctx, seams, frame);
  return details;
}

function eraseSeams(ctx, seams, frame) {
  ctx.globalCompositeOperation = 'destination-out';
  ctx.lineWidth = Math.max(frame.width, frame.height) / 128;
  ctx.strokeStyle = '#000';
  ctx.stroke(seams);
}

export async function renderNeuralContours({frame, reference, seams}, signal) {
  signal.throwIfAborted();
  const scale = 192 / Math.max(frame.width, frame.height);
  const width = Math.max(8, Math.round(frame.width * scale / 8) * 8);
  const height = Math.max(8, Math.round(frame.height * scale / 8) * 8);
  const sample = canvas(width,height);
  const context = sample.getContext('2d', {willReadFrequently:true});
  context.fillStyle = PAPER;
  context.fillRect(0,0,width,height);
  context.drawImage(reference,0,0,width,height);
  const image = context.getImageData(0,0,width,height);
  const worker = new Worker(new URL('./pintudiscoEdges.worker.js', import.meta.url), {type:'module'});
  let abort;
  try {
    const confidence = await new Promise((resolve,reject) => {
      abort = () => reject(signal.reason);
      signal.addEventListener('abort', abort, {once:true});
      worker.onmessage = ({data}) => data.error ? reject(new Error('Detector visual no disponible')) : resolve(data);
      worker.onerror = reject;
      worker.postMessage({data:image.data,width,height});
    });
    const layer = canvas(frame.width,frame.height);
    const ctx = layer.getContext('2d');
    strokeContours(ctx, thinNeuralContours(confidence, image), width, height, layer, '#685987bf', Math.max(frame.width,frame.height) / 490);
    eraseSeams(ctx, seams, frame);
    return layer;
  } finally {
    signal.removeEventListener('abort', abort);
    worker.terminate();
  }
}

async function prepareZones(sample, signal, progress, detail) {
  let worker;
  try {
    worker = new Worker(new URL('./coverZones.worker.js', import.meta.url), {type: 'module'});
    return await new Promise((resolve, reject) => {
      const abort = () => reject(signal.reason);
      signal.addEventListener('abort', abort, {once: true});
      worker.onmessage = ({data}) => {
        if (data.zones || data.error) signal.removeEventListener('abort', abort);
        if (data.zones) resolve(data.zones);
        else if (data.error) reject(new Error('No se pudo preparar el mapa de zonas.'));
        else progress(data.progress);
      };
      worker.onerror = error => {signal.removeEventListener('abort', abort); reject(error);};
      worker.postMessage({data:sample.data, width:sample.width, height:sample.height, detail});
    });
  } catch {
    signal.throwIfAborted();
    return createCoverZones(sample, progress, detail);
  } finally {
    worker?.terminate();
  }
}

export async function prepareCover(image, colors, trace, {signal, progress, level = 1}) {
  signal.throwIfAborted();
  const frame = fullCoverFrame(image.naturalWidth, image.naturalHeight);
  const reference = canvas(frame.width, frame.height);
  reference.getContext('2d').drawImage(image, 0, 0, frame.width, frame.height);
  const original = paperPixels(reference, frame).pixels;
  const sample = coverSample(image, frame, 288);
  const dominant = colors.length ? colors : artwork.paletteFromPixels(sample.data, sample);
  const extracted = extractDrawingPalette(sample, dominant);
  const broad = distinctDrawingColors(extracted, 12, 37);
  const palette = [...new Set([...broad, '#141220', PAPER, ...extracted])];
  progress(72, 'Paleta lista');
  const base = {frame, palette, original, reference, sample};
  if (!trace) return base;
  const detail = level - 1;
  const regions = await prepareZones(coverSample(image, frame, 256 + 32 * detail), signal,
    fraction => progress(76 + Math.round(19 * fraction), 'Definiendo las zonas'), detail);
  signal.throwIfAborted();
  progress(96, 'Trazando los contornos');
  const {paths, seams} = projectCoverZones(regions, frame);
  const lineArt = paintCoverGuide(frame, seams);
  return {...base, lineArt, regions, paths, seams};
}
