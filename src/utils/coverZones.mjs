import {measureCoverOutline} from './coverDrawing.mjs';
import {MASK_SETTINGS} from './pintadiscoParameters.mjs';

const luminance = new Float32Array(256);
for (let value = 0; value < 256; value++) {
  const srgb = value / 255;
  luminance[value] = srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
}

function coverColors({data, width, height}) {
  const colors = new Float32Array(width * height * 3);
  for (let i = 0; i < width * height; i++) {
    const input = i * 4;
    const r = luminance[data[input]];
    const g = luminance[data[input + 1]];
    const b = luminance[data[input + 2]];
    const l = Math.cbrt(0.41222147 * r + 0.53633254 * g + 0.05144599 * b);
    const m = Math.cbrt(0.21190350 * r + 0.68069955 * g + 0.10739696 * b);
    const s = Math.cbrt(0.08830246 * r + 0.28171884 * g + 0.62997870 * b);
    colors[i * 3] = (0.21045426 * l + 0.79361779 * m - 0.00407205 * s) * 100;
    colors[i * 3 + 1] = (1.97799850 * l - 2.42859221 * m + 0.45059371 * s) * 125;
    colors[i * 3 + 2] = (0.02590404 * l + 0.78277177 * m - 0.80867577 * s) * 125;
  }
  return colors;
}

function smoothColors(input, width, height) {
  const output = new Float32Array(input.length);
  // Weight nearby colors, preserving a silhouette where adjacent tones differ.
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const p = (y * width + x) * 3;
      let l = 0;
      let a = 0;
      let b = 0;
      let total = 0;
      for (let dy = Math.max(0, y - 2); dy <= Math.min(height - 1, y + 2); dy++) {
        for (let dx = Math.max(0, x - 2); dx <= Math.min(width - 1, x + 2); dx++) {
          const q = (dy * width + dx) * 3;
          const difference = (input[q] - input[p]) ** 2 + (input[q + 1] - input[p + 1]) ** 2 + (input[q + 2] - input[p + 2]) ** 2;
          const weight = 1 / (1 + .19 * ((dx - x) ** 2 + (dy - y) ** 2) + difference / 250);
          l += input[q] * weight;
          a += input[q + 1] * weight;
          b += input[q + 2] * weight;
          total += weight;
        }
      }
      output[p] = l / total;
      output[p + 1] = a / total;
      output[p + 2] = b / total;
    }
  }
  return output;
}

function gridEdges(colors, original, width, height, contour, settings) {
  const edges = [];
  const histogram = new Uint32Array(128);
  let contrasted = 0;
  const append = (a, b) => {
    const i = a * 3;
    const j = b * 3;
    const raw = Math.hypot(original[i] - original[j], original[i + 1] - original[j + 1], original[i + 2] - original[j + 2]);
    const smooth = Math.hypot(colors[i] - colors[j], colors[i + 1] - colors[j + 1], colors[i + 2] - colors[j + 2]);
    const contrast = raw * settings.rawWeight + smooth * (1 - settings.rawWeight);
    const protectedSeam = Boolean(contour[a] || contour[b]) && raw >= 2.6 && raw >= smooth * .85;
    const weight = contrast * (protectedSeam ? settings.edgeBoost : 1);
    if (contrast >= .5) {
      histogram[Math.min(histogram.length - 1, Math.floor(contrast * 4))]++;
      contrasted++;
    }
    edges.push({a, b, weight, protectedSeam});
  };
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const p = y * width + x;
      if (x + 1 < width) append(p, p + 1);
      if (y + 1 < height) append(p, p + width);
    }
  }
  let remaining = contrasted * settings.seamPercentile;
  const reference = histogram.findIndex(value => (remaining -= value) <= 0) / 4;
  const seamLimit = Math.max(settings.minimumSeam, Math.min(settings.maximumSeam, reference * settings.seamGain + settings.seamOffset));
  return {edges:edges.sort((a, b) => a.weight - b.weight), seamLimit};
}

function labelZones(colors, width, height, progress, detail, edges, seamLimit, settings) {
  const area = width * height;
  const parent = Int32Array.from({length: area}, (_, i) => i);
  const size = new Uint32Array(area).fill(1);
  const internal = new Float32Array(area);
  const totals = colors.slice();
  function root(id) {
    while (id !== parent[id]) {
      parent[id] = parent[parent[id]];
      id = parent[id];
    }
    return id;
  }
  function join(a, b, weight) {
    if (size[a] < size[b]) [a, b] = [b, a];
    parent[b] = a;
    size[a] += size[b];
    internal[a] = Math.max(weight, internal[a], internal[b]);
    for (let c = 0; c < 3; c++) totals[a * 3 + c] += totals[b * 3 + c];
  }

  // Start at the weakest boundaries. Keep strong contrasts as region borders.
  const scale = Math.max(16, Math.sqrt(area) * (settings.zoneScale - settings.zoneScaleStep * detail));
  for (const {a, b, weight} of edges) {
    if (weight > seamLimit) break;
    const left = root(a);
    const right = root(b);
    if (left !== right && weight <= Math.min(internal[left] + scale / size[left], internal[right] + scale / size[right])) {
      join(left, right, weight);
    }
  }
  progress(.57);

  // Pixel fragments below the drawing scale still appear as fine ink. Merging
  // them here avoids turning texture and compression into tiny fill targets.
  const speckFloor = Math.max(4, Math.round(area * settings.speckShare));
  for (const {a, b, weight} of edges) {
    const left = root(a);
    const right = root(b);
    if (left !== right && Math.min(size[left], size[right]) < speckFloor) join(left, right, weight);
  }

  const smallest = Math.max(speckFloor, Math.round(area * (settings.tinyShare - settings.tinyShareStep * detail)));
  for (const {a, b, weight, protectedSeam} of edges) {
    if (weight > seamLimit) break;
    if (protectedSeam && weight > seamLimit * settings.smallJoinRatio) continue;
    const left = root(a);
    const right = root(b);
    if (left !== right && Math.min(size[left], size[right]) < smallest) join(left, right, weight);
  }

  // Merge neighboring shades when both the seam and the average colors agree.
  const meanLimit = settings.meanColorLimit - settings.meanColorStep * detail;
  for (let pass = 0; pass < 2; pass++) {
    for (const {a, b, weight, protectedSeam} of edges) {
      if (weight > seamLimit * settings.meanJoinRatio) break;
      if (protectedSeam) continue;
      const left = root(a);
      const right = root(b);
      if (left === right) continue;
      const dl = totals[left * 3] / size[left] - totals[right * 3] / size[right];
      const da = totals[left * 3 + 1] / size[left] - totals[right * 3 + 1] / size[right];
      const db = totals[left * 3 + 2] / size[left] - totals[right * 3 + 2] / size[right];
      if (dl ** 2 + da ** 2 + db ** 2 < meanLimit ** 2) join(left, right, weight);
    }
  }
  const ids = new Map();
  const labels = new Uint32Array(area);
  for (let p = 0; p < area; p++) {
    const id = root(p);
    if (!ids.has(id)) ids.set(id, ids.size + 1);
    labels[p] = ids.get(id);
  }
  return {labels, count: ids.size, width, height, parameters:{seamLimit,meanLimit,minimumZonePixels:smallest,speckFloor,regionScale:scale}};
}

// One geometric border is shared by both of its neighbors. Outer edges close
// zones against the artwork frame without adding an inset or an extra stroke.
export function coverZoneBoundaries({labels, width, height}) {
  const stride = 2 * width + 1;
  const id = (x, y) => y * stride + x;
  const label = (x, y) => labels[y * width + x];
  const output = [];
  const add = (start, end, right, left) => {
    if (right !== left) output.push(start, end, right, left);
  };
  for (let y = 1; y < height; y++) {
    for (let x = 1; x < width; x++) {
      const center = id(2 * x, 2 * y);
      const at = [center - stride, center + 1, center + stride, center - 1];
      const around = [label(x - 1, y - 1), label(x, y - 1), label(x, y), label(x - 1, y)];
      const crossings = [];
      for (let side = 0; side < 4; side++) {
        if (around[side] !== around[(side + 1) % 4]) crossings.push(side);
      }
      if (!crossings.length) continue;
      if (crossings.length === 2) {
        const [first, last] = crossings;
        add(at[first], at[last], around[first], around[(first + 1) % 4]);
      } else {
        for (const side of crossings) add(at[side], center, around[side], around[(side + 1) % 4]);
      }
    }
  }
  for (let x = 0; x < width; x++) {
    add(id(2 * x, 0), id(2 * x + 2, 0), label(x, 0), 0);
    add(id(2 * x + 2, 2 * height), id(2 * x, 2 * height), label(x, height - 1), 0);
    if (x === 0) continue;
    add(id(2 * x, 0), id(2 * x, 1), label(x - 1, 0), label(x, 0));
    add(id(2 * x, 2 * height - 1), id(2 * x, 2 * height), label(x - 1, height - 1), label(x, height - 1));
  }
  for (let y = 0; y < height; y++) {
    add(id(2 * width, 2 * y), id(2 * width, 2 * y + 2), label(width - 1, y), 0);
    add(id(0, 2 * y + 2), id(0, 2 * y), label(0, y), 0);
    if (y === 0) continue;
    add(id(0, 2 * y), id(1, 2 * y), label(0, y), label(0, y - 1));
    add(id(2 * width - 1, 2 * y), id(2 * width, 2 * y), label(width - 1, y), label(width - 1, y - 1));
  }
  return Uint32Array.from(output);
}

export function createCoverZones(image, progress = () => {}, detail = 0, settings = MASK_SETTINGS) {
  const {width, height} = image;
  const original = coverColors(image);
  const colors = smoothColors(original, width, height);
  const contour = measureCoverOutline(image, {percentile:settings.contourPercentile, minimum:settings.minimumContrast,
    weakRatio:settings.weakRatio, fragment:settings.fragment});
  const {edges,seamLimit} = gridEdges(colors, original, width, height, contour.edges, settings);
  progress(.25);
  const zones = labelZones(original, width, height, progress, detail, edges, seamLimit, settings);
  progress(.79);
  zones.parameters.contourThreshold = contour.threshold;
  return {...zones, borders: coverZoneBoundaries(zones)};
}

export function traceZoneLoops({borders, count}) {
  const adjacency = Array.from({length: count + 1}, () => new Map());
  function push(zone, from, to) {
    if (!zone) return;
    const graph = adjacency[zone];
    if (!graph.has(from)) graph.set(from, []);
    graph.get(from).push(to);
  }
  for (let i = 0; i < borders.length; i += 4) {
    const [a, b, right, left] = borders.subarray(i, i + 4);
    push(right, a, b);
    push(left, b, a);
  }
  return adjacency.map(graph => {
    const loops = [];
    for (const start of graph.keys()) {
      while (graph.get(start)?.length) {
        const loop = [start];
        let current = start;
        do {
          current = graph.get(current)?.pop();
          loop.push(current);
        } while (current !== undefined && current !== start);
        if (current === start) loops.push(loop);
      }
    }
    return loops;
  });
}
