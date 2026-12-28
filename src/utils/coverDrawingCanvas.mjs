import artwork from './artworkPalette.cjs';
import {ANALYSIS_SIZE, BOARD_SIZE, PAPER, coverOutline, fitCover} from './coverDrawing.mjs';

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
  return {pixels: ctx.getImageData(0, 0, sample.width, sample.height), coverage: ink / (sample.width * sample.height * 255)};
}

export const readDrawing = paperPixels;

function colorRegions({data, width, height}, palette) {
  const colors = palette.map(color => [1, 3, 5].map(start => Number.parseInt(color.slice(start, start + 2), 16)));
  const labels = new Uint8Array(width * height);
  for (let i = 0; i < labels.length; i++) {
    let best = Infinity;
    colors.forEach(([r, g, b], index) => {
      const distance = (r - data[i * 4]) ** 2 * 0.3 + (g - data[i * 4 + 1]) ** 2 * 0.55 + (b - data[i * 4 + 2]) ** 2 * 0.15;
      if (distance >= best) return;
      best = distance;
      labels[i] = index;
    });
  }
  return {labels, width, height};
}

export function prepareCover(image, colors, trace) {
  const frame = fitCover(image.naturalWidth, image.naturalHeight, BOARD_SIZE);
  const reference = canvas(BOARD_SIZE);
  reference.getContext('2d').drawImage(image, frame.x, frame.y, frame.width, frame.height);
  const original = paperPixels(reference, frame).pixels;
  const palette = [...new Set(colors.length ? colors : artwork.paletteFromPixels(original.data, original))];
  for (const neutral of ['#141220', '#fffdf7']) if (!palette.includes(neutral)) palette.push(neutral);
  if (!trace) return {frame, palette, original};

  const factor = 224 / Math.max(frame.width, frame.height);
  const lineArt = canvas(Math.max(1, Math.round(frame.width * factor)), Math.max(1, Math.round(frame.height * factor)));
  const lineContext = lineArt.getContext('2d', {willReadFrequently: true});
  lineContext.fillStyle = PAPER;
  lineContext.fillRect(0, 0, lineArt.width, lineArt.height);
  lineContext.drawImage(image, 0, 0, lineArt.width, lineArt.height);
  const imageData = lineContext.getImageData(0, 0, lineArt.width, lineArt.height);
  const edgePixels = coverOutline(imageData);
  const ink = lineContext.createImageData(lineArt.width, lineArt.height);
  edgePixels.forEach((edge, i) => {
    if (edge) ink.data.set([48, 36, 55, 148], i * 4);
  });
  lineContext.putImageData(ink, 0, 0);
  const zones = canvas(Math.max(1, Math.round(frame.width * factor / 2)), Math.max(1, Math.round(frame.height * factor / 2)));
  const zoneContext = zones.getContext('2d', {willReadFrequently: true});
  zoneContext.fillStyle = PAPER;
  zoneContext.fillRect(0, 0, zones.width, zones.height);
  zoneContext.drawImage(image, 0, 0, zones.width, zones.height);
  const regions = colorRegions(zoneContext.getImageData(0, 0, zones.width, zones.height), palette);
  return {frame, palette, original, lineArt, regions};
}
