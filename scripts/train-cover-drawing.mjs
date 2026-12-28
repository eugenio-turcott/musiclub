import {readdir, writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import sharp from 'sharp';
import {ANALYSIS_SIZE as side} from '../src/utils/coverDrawing.mjs';
import {coverSimilarityFeatures} from '../src/utils/coverDrawingScore.mjs';

const directory = new URL('../public/annual/2026/covers/', import.meta.url);
const names = (await readdir(directory)).filter(name => name.endsWith('.webp')).sort();
const images = await Promise.all(names.map(async name => ({
  data: await sharp(fileURLToPath(new URL(name, directory)))
    .resize(side, side, {fit: 'fill'}).flatten({background: '#fffdf7'}).ensureAlpha().raw().toBuffer(),
  width: side,
  height: side,
})));

function synthesize(image, block, levels, offset, shift = 0) {
  const data = new Uint8ClampedArray(image.data.length);
  for (let y = 0; y < side; y += block) {
    for (let x = 0; x < side; x += block) {
      const sums = [0, 0, 0];
      let count = 0;
      for (let j = y; j < Math.min(y + block, side); j++) {
        for (let i = x; i < Math.min(x + block, side); i++) {
          const p = (Math.max(0, Math.min(side - 1, j + shift)) * side + Math.min(side - 1, i + shift)) * 4;
          for (let c = 0; c < 3; c++) sums[c] += image.data[p + c];
          count++;
        }
      }
      const quantized = sums.map(v => (Math.round(v / count / 255 * levels) / levels) * 255 + offset);
      for (let j = y; j < Math.min(y + block, side); j++) {
        for (let i = x; i < Math.min(x + block, side); i++) data.set([...quantized, 255], (j * side + i) * 4);
      }
    }
  }
  return {...image, data};
}

function rearrange(image) {
  const data = new Uint8ClampedArray(image.data.length);
  const tile = side / 4;
  for (let y = 0; y < side; y++) {
    for (let x = 0; x < side; x++) {
      const sourceTile = ((Math.floor(y / tile) * 4 + Math.floor(x / tile)) * 7 + 9) % 16;
      const from = ((Math.floor(sourceTile / 4) * tile + y % tile) * side + (sourceTile % 4) * tile + x % tile) * 4;
      data.set(image.data.subarray(from, from + 4), (y * side + x) * 4);
    }
  }
  return {...image, data};
}

const training = [];
const heldOut = [];
for (let index = 0; index < images.length; index++) {
  const original = images[index];
  const isHeldOut = index % 5 === 0;
  const unrelated = images[(index + 5) % (Math.floor(images.length / 5) * 5)];
  const replicas = [original, synthesize(original, 2, 12, 0), synthesize(original, 4, 6, index % 2 ? 9 : -9, 1),
    synthesize(original, 8, 4, index % 2 ? 15 : -15, 3), rearrange(original), unrelated];
  const features = replicas.map(replica => coverSimilarityFeatures(original, replica));
  const set = isHeldOut ? heldOut : training;
  for (let i = 0; i < features.length - 2; i++) {
    for (let j = i + 1; j < features.length; j++) {
      set.push(features[i].map((value, column) => value - features[j][column]));
    }
  }
}

// Nonnegative linear ranker trained with logistic pairwise loss and L2 regularization.
const weights = new Array(training[0].length).fill(1);
const dot = (a, b) => a.reduce((sum, value, index) => sum + value * b[index], 0);
for (let epoch = 0; epoch < 700; epoch++) {
  const gradient = weights.map(value => 0.016 * value);
  for (const pair of training) {
    const error = -1 / (1 + Math.exp(dot(weights, pair)));
    pair.forEach((value, i) => {gradient[i] += error * value / training.length;});
  }
  gradient.forEach((value, i) => {weights[i] = Math.max(0.05, weights[i] - 0.45 * value);});
}

const total = weights.reduce((sum, value) => sum + value, 0);
const outcome = {
  weights: weights.map(weight => Number((weight / total).toFixed(8))),
  trainingCovers: images.length - Math.ceil(images.length / 5),
  validationCovers: Math.ceil(images.length / 5),
  validationPairs: heldOut.length,
  validationAccuracy: Number((heldOut.filter(pair => dot(weights, pair) > 0).length / heldOut.length).toFixed(4)),
};
await writeFile(new URL('../src/data/coverDrawingModel.json', import.meta.url), JSON.stringify(outcome, null, 2) + '\n');
console.log(outcome);
