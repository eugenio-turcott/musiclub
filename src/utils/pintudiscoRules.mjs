import {coverOutline, visualChannels} from './coverDrawing.mjs';
import {NUMBERED_OPTIONS,PIXEL_MODES,PIXEL_OPTIONS,pixelModeForRuleset} from './pintadiscoParameters.mjs';
import {numberedPaintPercent} from './numberedDrawingRaster.mjs';

export const PINTUDISCO_LEVEL_XP = Object.freeze({1: 500, 2: 1000, 3: 2000});
export const PINTUDISCO_MODE_XP = Object.freeze({easy: 1000, hard: 5000});
export const PINTADISCO_MODE_XP = Object.freeze({'easy-a':250,'easy-b':500,'easy-c':1000,medium:3000,hard:6000});
export const PINTADISCO_CURRENT_RULESET = 4;
const MODE_XP = Object.freeze({...PINTADISCO_MODE_XP,'pixel-a':3000,'pixel-b':3000,'pixel-c':3000,medium:6000,hard:10000});
const CURRENT_MODE_XP = Object.freeze({...MODE_XP,...Object.fromEntries(PIXEL_OPTIONS.map(({id,xp})=>[id,xp]))});
export const paintingModeXP = ruleset => ({1:PINTUDISCO_MODE_XP,2:PINTADISCO_MODE_XP,3:MODE_XP,4:CURRENT_MODE_XP})[ruleset];
export const usesTimedPaintingRules = ruleset => ruleset===3 || ruleset===PINTADISCO_CURRENT_RULESET;
export const newPaintingRuleset = mode => PIXEL_MODES[mode] ? PINTADISCO_CURRENT_RULESET : 3;

export function paintingTarget(mode,paletteSize,ruleset=PINTADISCO_CURRENT_RULESET){
  const pixel=pixelModeForRuleset(mode,ruleset);
  if (pixel) return pixel.targetSeconds;
  const option = NUMBERED_OPTIONS.find(entry=>entry.id===mode);
  return option ? Math.max(90,Math.round(paletteSize * option.multiplier * 2.5)) : 0;
}

export function paintingElapsed(startedAt, now = Date.now()){
  return Math.min(2147483647, Math.max(1, Math.floor((now-startedAt)/1000) || 1));
}

export function timedPaintingGrade(coverage,elapsed,target){
  const completion = numberedPaintPercent(coverage,1);
  const pace = Math.min(1, target / Math.max(elapsed,1));
  const total = coverage===1 && pace===1 ? 100 : Math.min(99,Math.round(coverage * (70 + 30 * pace)));
  return {total,completion,pace:Math.round(100 * pace),
    elapsedSeconds:elapsed,targetSeconds:target};
}

export function paintingXP(level, mode, grade, ruleset = 1) {
  const modes = paintingModeXP(ruleset);
  if (!modes) return 0;
  if (!Object.hasOwn(PINTUDISCO_LEVEL_XP, level) || !Object.hasOwn(modes, mode) ||
    !Number.isFinite(grade) || grade < 0 || grade > 100) return 0;
  return Math.round((PINTUDISCO_LEVEL_XP[level] + modes[mode]) * grade / 100);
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

export function scatterDrawingField(count, aspect) {
  const ratio = Math.max(.5, Math.min(5, aspect || 1));
  const columns = Math.max(1, Math.min(count || 1, Math.ceil(Math.sqrt(count * ratio))));
  const rows = Math.max(1, Math.ceil(count / columns));
  const slots = Array.from({length:count}, (_, i) => {
    const row = Math.floor(i / columns);
    const onRow = Math.min(columns, count - row * columns);
    const variation = ((i * 73 + 19) % 101) / 100 - .5;
    const rise = ((i * 59 + 7) % 97) / 96 - .5;
    return {x:(i % columns + .5 + variation * .24) / onRow,
      y:(row + .5 + rise * .30) / rows, tilt:((i * 17 + 3) % 27) - 13};
  });
  return {columns, rows, slots};
}
