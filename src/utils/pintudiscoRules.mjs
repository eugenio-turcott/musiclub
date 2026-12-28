import {coverOutline, visualChannels} from './coverDrawing.mjs';

export const PINTUDISCO_LEVEL_XP = Object.freeze({1: 500, 2: 100, 3: 2000});
export const PINTUDISCO_MODE_XP = Object.freeze({easy: 1000, hard: 5000});

export function paintingXP(level, mode, grade) {
  if (!Object.hasOwn(PINTUDISCO_LEVEL_XP, level) || !Object.hasOwn(PINTUDISCO_MODE_XP, mode) ||
    !Number.isFinite(grade) || grade < 0 || grade > 100) return 0;
  return Math.round((PINTUDISCO_LEVEL_XP[level] + PINTUDISCO_MODE_XP[mode]) * grade / 100);
}

export function paintComplexity(image) {
  const {width, height} = image;
  const edges = coverOutline(image, {percentile: .68, minimum: 22, fragment: 4});
  const bins = new Uint16Array(16);
  const [luma, blue, red] = visualChannels(image);
  let edgeCount = 0;
  let texture = 0;
  const area = width * height;
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const p = y * width + x;
      if (edges[p]) {
        edgeCount++;
        bins[Math.floor(4 * y / height) * 4 + Math.floor(4 * x / width)]++;
      }
      const l = luma[p] - (luma[p - 1] + luma[p + 1] + luma[p - width] + luma[p + width]) / 4;
      const b = blue[p] - blue[p - 1];
      const r = red[p] - red[p - width];
      texture += Math.min(32, Math.hypot(l, b * .7, r * .7));
    }
  }
  const spread = bins.filter(value => value >= area * .0015).length / bins.length;
  const difficulty = edgeCount / area * 5.1 + spread * .35 + texture / area * .031;
  return difficulty < .82 ? 1 : difficulty < 1.24 ? 2 : 3;
}

export function sampleDrawingField(pool, limit = 18, random = Math.random) {
  const byFormat = new Map();
  for (const release of pool) {
    const key = release.format;
    if (!byFormat.has(key)) byFormat.set(key, []);
    byFormat.get(key).push(release);
  }
  const result = [];
  const choose = options => options.splice(Math.floor(random() * options.length), 1)[0];
  const formats = [...byFormat.values()];
  while (result.length < limit && formats.length) {
    const queue = formats.slice();
    while (queue.length && result.length < limit) {
      const group = choose(queue);
      result.push(choose(group));
      if (!group.length) formats.splice(formats.indexOf(group), 1);
    }
  }
  return result;
}
