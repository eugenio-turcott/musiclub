import artwork from './artworkPalette.cjs';
import {ANALYSIS_SIZE, PAPER, blurCoverChannel, fullCoverFrame} from './coverDrawing.mjs';
import {distinctDrawingColors, extractDrawingPalette} from './coverDrawingPalette.mjs';
import {createCoverZones, traceZoneLoops} from './coverZones.mjs';

function canvas(width, height = width) {
  const element = document.createElement('canvas');
  element.width = width;
  element.height = height;
  return element;
}

function inkCoverage(data) {
  let alpha = 0;
  for (let i = 3; i < data.length; i += 4) alpha += data[i];
  return alpha * 4 / (data.length * 255);
}

export function paintedPercent(data) {
  const coverage = inkCoverage(data);
  if (coverage === 0 || coverage === 1) return coverage * 100;
  return Math.max(.1, Math.min(99.9, Math.round(coverage * 1000) / 10));
}

export function createPaintMeter() {
  const sample = canvas(160);
  const context = sample.getContext('2d', {willReadFrequently:true});
  context.globalCompositeOperation = 'copy';
  context.imageSmoothingQuality = 'high';
  return source => {
    context.drawImage(source, 0, 0, sample.width, sample.height);
    return paintedPercent(context.getImageData(0, 0, sample.width, sample.height).data);
  };
}

function paperPixels(source, frame) {
  const sample = canvas(ANALYSIS_SIZE);
  const ctx = sample.getContext('2d', {willReadFrequently: true});
  ctx.drawImage(source, frame.x, frame.y, frame.width, frame.height, 0, 0, sample.width, sample.height);
  const {data} = ctx.getImageData(0, 0, sample.width, sample.height);
  ctx.globalCompositeOperation = 'destination-over';
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, sample.width, sample.height);
  return {pixels: ctx.getImageData(0, 0, sample.width, sample.height), ink:data, coverage:inkCoverage(data)};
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

function projectBorderPoint({width, height}, frame) {
  const stride = width * 2 + 1;
  return point => [(point % stride) / (2 * width) * frame.width, Math.floor(point / stride) / (2 * height) * frame.height];
}

function projectCoverZones(regions, frame) {
  const point = projectBorderPoint(regions, frame);
  const loops = traceZoneLoops(regions);
  return loops.map(zone => {
    const path = new Path2D();
    for (const loop of zone) {
      path.moveTo(...point(loop[0]));
      for (let i = 1; i < loop.length - 1; i++) path.lineTo(...point(loop[i]));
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

export function renderHybridGuide({frame, reference, regions}) {
  const point = projectBorderPoint(regions, frame);
  const seams = new Path2D();
  for (let i = 0; i < regions.borders.length; i += 4) {
    if (!regions.borders[i + 3]) continue;
    seams.moveTo(...point(regions.borders[i]));
    seams.lineTo(...point(regions.borders[i + 1]));
  }

  const sample = coverSample(reference, frame, 448);
  const {width, height, data} = sample;
  const luma = Float32Array.from({length:width * height}, (_, index) => {
    const i = index * 4;
    return (.2126 * data[i] + .7152 * data[i + 1] + .0722 * data[i + 2]) / 255;
  });
  const fine = blurCoverChannel(luma, width, height);
  const broad = blurCoverChannel(blurCoverChannel(fine, width, height), width, height);
  const texture = canvas(width, height);
  const stamp = texture.getContext('2d');
  const ink = stamp.createImageData(width, height);
  // Keep the fine ink light, with stronger lines where the closed zones meet.
  for (let i = 0; i < fine.length; i++) {
    const difference = fine[i] - .982 * broad[i];
    ink.data[i * 4 + 3] = 142 * Math.max(0, -Math.tanh((difference + .0065) * 105));
  }
  stamp.putImageData(ink, 0, 0);

  const guide = canvas(frame.width, frame.height);
  const context = guide.getContext('2d');
  context.drawImage(texture, 0, 0, frame.width, frame.height);
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.globalCompositeOperation = 'destination-out';
  context.lineWidth = Math.max(frame.width, frame.height) / 155;
  context.stroke(seams);
  context.globalCompositeOperation = 'source-over';
  context.lineWidth = Math.max(1.5, Math.max(frame.width, frame.height) * .0025);
  context.strokeStyle = '#302441dc';
  context.stroke(seams);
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
  const base = {frame, palette, original, reference};
  if (!trace) return base;
  const detail = level - 1;
  const regions = await prepareZones(coverSample(image, frame, 256 + 32 * detail), signal,
    fraction => progress(76 + Math.round(19 * fraction), 'Definiendo las zonas'), detail);
  signal.throwIfAborted();
  progress(96, 'Preparando la guía en blanco y negro');
  return {...base, monoGuide:renderCoverGuide(reference, frame), regions, paths:projectCoverZones(regions, frame)};
}
