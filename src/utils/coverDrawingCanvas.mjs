import artwork from './artworkPalette.cjs';
import {ANALYSIS_SIZE, BOARD_SIZE, PAPER, coverOutline, fitCover} from './coverDrawing.mjs';
import {distinctDrawingColors, extractDrawingPalette} from './coverDrawingPalette.mjs';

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
  const smoothed = labels.slice();
  const counts = new Uint8Array(colors.length);
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      counts.fill(0);
      const p = y * width + x;
      let winner = labels[p];
      for (let row = -1; row <= 1; row++) {
        for (let col = -1; col <= 1; col++) counts[labels[p + row * width + col]]++;
      }
      counts.forEach((count, index) => {if (count > counts[winner]) winner = index;});
      smoothed[p] = winner;
    }
  }
  return {labels:smoothed, width, height};
}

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
  const {width, height} = sample;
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

export function renderCoverGuide(image, frame, maxContours = 320) {
  const guide = canvas(frame.width, frame.height);
  const ctx = guide.getContext('2d');
  const scale = Math.max(frame.width, frame.height) / 800;
  inkContours(ctx, coverSample(image, frame, Math.round(maxContours * .54)), guide,
    {strength: .83, fragments: 7, color: '#392b4f9c', stroke: 1.9 * scale});
  inkContours(ctx, coverSample(image, frame, maxContours), guide,
    {strength: .73, fragments: 10, color: '#4e3b625a', stroke: 1.1 * scale});
  return guide;
}

export function prepareCover(image, colors, trace) {
  const frame = fitCover(image.naturalWidth, image.naturalHeight, BOARD_SIZE);
  const reference = canvas(BOARD_SIZE);
  reference.getContext('2d').drawImage(image, frame.x, frame.y, frame.width, frame.height);
  const original = paperPixels(reference, frame).pixels;
  const sample = coverSample(image, frame, 288);
  const dominant = colors.length ? colors : artwork.paletteFromPixels(sample.data, sample);
  const extracted = extractDrawingPalette(sample, dominant);
  const broad = distinctDrawingColors(extracted, 12, 37);
  const palette = [...new Set([...broad, '#141220', PAPER, ...extracted])];
  const base = {frame, palette, original, reference, sample};
  if (!trace) return base;
  const lineArt = renderCoverGuide(image, frame);
  const regions = colorRegions(coverSample(image, frame, 232), distinctDrawingColors(extracted, 12, 47));
  return {...base, lineArt, regions};
}
