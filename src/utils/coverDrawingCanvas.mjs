import artwork from './artworkPalette.cjs';
import {ANALYSIS_SIZE, PAPER, fullCoverFrame} from './coverDrawing.mjs';
import {distinctDrawingColors, extractDrawingPalette} from './coverDrawingPalette.mjs';
import {createCoverZones, traceZoneLoops} from './coverZones.mjs';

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

function projectCoverZones(regions, frame) {
  const stride = regions.width * 2 + 1;
  const x = point => (point % stride) / (2 * regions.width) * frame.width;
  const y = point => Math.floor(point / stride) / (2 * regions.height) * frame.height;
  const loops = traceZoneLoops(regions);
  return loops.map(zone => {
    const path = new Path2D();
    for (const loop of zone) {
      path.moveTo(x(loop[0]), y(loop[0]));
      for (let i = 1; i < loop.length - 1; i++) path.lineTo(x(loop[i]), y(loop[i]));
      path.closePath();
    }
    return path;
  });
}

export const COVER_GUIDE_OPACITY = 0.68;

export function monochromeGuide({data, width, height}) {
  const luma = new Float32Array(width * height);
  const shades = new Uint8ClampedArray(data.length);
  for (let i = 0; i < luma.length; i++) {
    const offset = i * 4;
    const gray = (.2126 * data[offset] + .7152 * data[offset + 1] + .0722 * data[offset + 2]) / 255;
    luma[i] = 1 - (1 - gray) * data[offset + 3] / 255;
  }
  for (let y = 0; y < height; y++) {
    const above = Math.max(0, y - 1) * width;
    const below = Math.min(height - 1, y + 1) * width;
    for (let x = 0; x < width; x++) {
      const index = y * width + x;
      const gray = luma[index];
      const nearby = (luma[above + x] + luma[below + x] +
        luma[index - Number(x > 0)] + luma[index + Number(x < width - 1)]) / 4;
      // Lift shadows so pigment reads over them, while retaining fine local contrast.
      const contrast = gray + .48 * (gray - nearby) * gray * (1 - gray);
      shades[index * 4 + 3] = 229 * (1 - contrast ** .74);
    }
  }
  return shades;
}

export function renderCoverGuide(image, frame) {
  const guide = canvas(frame.width, frame.height);
  const ctx = guide.getContext('2d', {willReadFrequently:true});
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, 0, 0, frame.width, frame.height);
  const original = ctx.getImageData(0, 0, frame.width, frame.height);
  const shades = new ImageData(monochromeGuide(original), frame.width, frame.height);
  ctx.putImageData(shades, 0, 0);
  return guide;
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
  progress(96, 'Preparando la guía en blanco y negro');
  return {...base, monoGuide:renderCoverGuide(reference, frame), regions, paths:projectCoverZones(regions, frame)};
}
