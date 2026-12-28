import {coverOutline, visualChannels} from './coverDrawing.mjs';

const clamp = value => Math.max(0, Math.min(1, value));

function blockComparison(a, b, width, height, block) {
  let color = 0;
  let layout = 0;
  let count = 0;
  for (let y = 0; y < height; y += block) {
    for (let x = 0; x < width; x += block) {
      const sumA = [0, 0, 0];
      const sumB = [0, 0, 0];
      let a2 = 0;
      let b2 = 0;
      let ab = 0;
      let pixels = 0;
      for (let dy = y; dy < Math.min(y + block, height); dy++) {
        for (let dx = x; dx < Math.min(x + block, width); dx++) {
          const i = dy * width + dx;
          for (let c = 0; c < 3; c++) {
            sumA[c] += a[c][i];
            sumB[c] += b[c][i];
          }
          a2 += a[0][i] ** 2;
          b2 += b[0][i] ** 2;
          ab += a[0][i] * b[0][i];
          pixels++;
        }
      }
      const [ma, mb] = [sumA[0] / pixels, sumB[0] / pixels];
      const contrast = (2 * (ab / pixels - ma * mb) + 58.52)
        / (a2 / pixels + b2 / pixels - ma ** 2 - mb ** 2 + 58.52);
      const brightness = (2 * ma * mb + 6.5) / (ma ** 2 + mb ** 2 + 6.5);
      layout += clamp(contrast * brightness);
      const delta = Math.hypot(sumA[0] - sumB[0], 1.2 * (sumA[1] - sumB[1]), 1.2 * (sumA[2] - sumB[2])) / pixels;
      color += Math.exp(-delta / 56);
      count++;
    }
  }
  return {layout: layout / count, color: color / count};
}

function edgeHitRate(from, to, width, height) {
  let hits = 0;
  let count = 0;
  for (let p = 0; p < from.length; p++) {
    if (!from[p]) continue;
    const x = p % width;
    const y = Math.floor(p / width);
    let nearest = 0;
    for (let dy = Math.max(0, y - 2); dy <= Math.min(height - 1, y + 2); dy++) {
      for (let dx = Math.max(0, x - 2); dx <= Math.min(width - 1, x + 2); dx++) {
        if (to[dy * width + dx]) nearest = Math.max(nearest, 1 / (1 + 0.35 * Math.hypot(dx - x, dy - y)));
      }
    }
    hits += nearest;
    count++;
  }
  return count ? hits / count : to.some(Boolean) ? 0 : 1;
}

function paletteSimilarity(a, b) {
  let distance = 0;
  for (let channel = 0; channel < 3; channel++) {
    const bins = new Float32Array(16);
    const offset = channel === 0 ? 0 : 128;
    const bucket = value => Math.max(0, Math.min(15, Math.floor((value + offset) / 16)));
    for (let p = 0; p < a[0].length; p++) {
      bins[bucket(a[channel][p])]++;
      bins[bucket(b[channel][p])]--;
    }
    let cumulative = 0;
    for (const bin of bins) {
      cumulative += bin;
      distance += Math.abs(cumulative);
    }
  }
  return Math.exp(-distance / (a[0].length * 16 * 3) * 8);
}

export function coverSimilarityFeatures(original, drawing) {
  const {width, height} = original;
  const a = visualChannels(original);
  const b = visualChannels(drawing);
  const fine = blockComparison(a, b, width, height, 8);
  const coarse = blockComparison(a, b, width, height, 16);
  const edgeA = coverOutline(original);
  const edgeB = coverOutline(drawing);
  const recall = edgeHitRate(edgeA, edgeB, width, height);
  const precision = edgeHitRate(edgeB, edgeA, width, height);
  const edges = recall + precision ? (2 * recall * precision) / (recall + precision) : 0;
  return [fine.layout, coarse.layout, fine.color, coarse.color, edges, paletteSimilarity(a, b)];
}

export function coverDrawingResult(original, drawing, coverage, model) {
  const features = coverSimilarityFeatures(original, drawing);
  const [structure, layout, localColor, wideColor, edges, palette] = features;
  const completeness = Math.sqrt(clamp(coverage / 0.65));
  const points = value => Math.round(100 * clamp(value * completeness));
  return {
    total: points(features.reduce((sum, value, index) => sum + value * model.weights[index], 0)),
    shape: points((structure + edges) / 2),
    color: points((localColor + wideColor + palette) / 3),
    composition: points((layout + wideColor) / 2),
  };
}
