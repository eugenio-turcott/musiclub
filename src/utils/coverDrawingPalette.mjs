const toHex = values => '#' + values.map(value => value.toString(16).padStart(2, '0')).join('');
export const drawingColorChannels = color => [1, 3, 5].map(start => Number.parseInt(color.slice(start, start + 2), 16));

export function distinctDrawingColors(colors, limit, distance = 25) {
  const chosen = [];
  for (const color of colors) {
    const rgb = drawingColorChannels(color);
    if (chosen.some(entry => Math.hypot(...rgb.map((value, index) => value - entry.rgb[index])) < distance)) continue;
    chosen.push({color, rgb});
    if (chosen.length === limit) break;
  }
  return chosen.map(entry => entry.color);
}

function bucketColors({data}) {
  const buckets = new Map();
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue;
    const rgb = [data[i], data[i + 1], data[i + 2]];
    const key = (rgb[0] >> 3) * 1024 + (rgb[1] >> 3) * 32 + (rgb[2] >> 3);
    const bucket = buckets.get(key) || {rgb, count: 0};
    bucket.count++;
    buckets.set(key, bucket);
  }
  return [...buckets.values()];
}

function describe(colors) {
  const min = [255, 255, 255];
  const max = [0, 0, 0];
  let count = 0;
  for (const {rgb, count: frequency} of colors) {
    count += frequency;
    rgb.forEach((value, channel) => {
      min[channel] = Math.min(min[channel], value);
      max[channel] = Math.max(max[channel], value);
    });
  }
  const ranges = max.map((value, channel) => value - min[channel]);
  const span = Math.max(...ranges);
  return {colors, count, channel: ranges.indexOf(span), priority: colors.length > 1 ? span * Math.sqrt(count) : 0};
}

function representative({colors, count}) {
  const center = [0, 0, 0];
  for (const color of colors) color.rgb.forEach((value, channel) => {center[channel] += value * color.count / count;});
  let best;
  let distance = Infinity;
  for (const color of colors) {
    const error = color.rgb.reduce((sum, value, channel) => sum + (value - center[channel]) ** 2, 0);
    if (error >= distance) continue;
    best = color.rgb;
    distance = error;
  }
  return toHex(best);
}

export function extractDrawingPalette(image, primary = [], limit = 96) {
  const colors = bucketColors(image);
  if (!colors.length) return [...new Set(primary)];
  const clusters = [describe(colors)];
  while (clusters.length < limit) {
    clusters.sort((a, b) => b.priority - a.priority);
    const next = clusters[0];
    if (!next.priority) break;
    const sorted = next.colors.slice().sort((a, b) => a.rgb[next.channel] - b.rgb[next.channel]);
    let middle = 1;
    for (let count = sorted[0].count; count < next.count / 2 && middle < sorted.length - 1; middle++) count += sorted[middle].count;
    clusters.splice(0, 1, describe(sorted.slice(0, middle)), describe(sorted.slice(middle)));
  }
  return [...new Set([...primary, ...clusters.sort((a, b) => b.count - a.count).map(representative)])];
}

export function sampleDrawingColor({data, width, height}, x, y) {
  const column = Math.max(0, Math.min(width - 1, Math.floor(x * width)));
  const row = Math.max(0, Math.min(height - 1, Math.floor(y * height)));
  const start = (row * width + column) * 4;
  return toHex(Array.from(data.slice(start, start + 3)));
}
