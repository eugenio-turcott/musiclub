export function createNumberedRaster(regions, {width, height}) {
  const rows = Array.from({length: height}, () => []);
  const stride = regions.width * 2 + 1;
  const scaleX = width / (2 * regions.width);
  const scaleY = height / (2 * regions.height);
  const {borders} = regions;

  for (let index = 0; index < borders.length; index += 4) {
    const [from, to, right, left] = borders.subarray(index, index + 4);
    const fromY = Math.floor(from / stride) * scaleY;
    const toY = Math.floor(to / stride) * scaleY;
    if (fromY === toY) continue;
    const fromX = from % stride * scaleX;
    const slope = (to % stride * scaleX - fromX) / (toY - fromY);
    const first = Math.ceil(Math.min(fromY, toY) - .5);
    const end = Math.ceil(Math.max(fromY, toY) - .5);
    for (let y = first; y < end; y++) {
      rows[y].push({x: fromX + (y + .5 - fromY) * slope, slope, id: fromY < toY ? left : right});
    }
  }

  const owners = new Uint16Array(width * height);
  const zones = Array.from({length: regions.count + 1}, () => ({runs: [], pixels: 0, left: width, top: height, right: 0, bottom: 0}));
  for (let y = 0; y < height; y++) {
    const crossings = rows[y].sort((a, b) => a.x - b.x || a.slope - b.slope);
    let next = 0;
    let id = 0;
    let runId = 0;
    let start = 0;

    for (let x = 0; x <= width; x++) {
      while (next < crossings.length && crossings[next].x <= x + .5) id = crossings[next++].id;
      // Break ties at shared vertices with the corresponding cell in the original map.
      const owner = x < width ? id || regions.labels[
        Math.floor((y + .5) * regions.height / height) * regions.width + Math.floor((x + .5) * regions.width / width)
      ] : 0;
      if (owner === runId) continue;
      if (runId) {
        const zone = zones[runId];
        owners.fill(runId, y * width + start, y * width + x);
        zone.runs.push(y, start, x);
        zone.pixels += x - start;
        zone.left = Math.min(zone.left, start);
        zone.right = Math.max(zone.right, x);
        zone.top = Math.min(zone.top, y);
        zone.bottom = y + 1;
      }
      start = x;
      runId = owner;
    }
  }
  return {owners, zones};
}

export function paintNumberedPixels(image, zone, color) {
  const [red, green, blue, alpha] = color;
  const {data, width} = image;
  for (let index = 0; index < zone.runs.length; index += 3) {
    const [y, start, end] = zone.runs.slice(index, index + 3);
    const last = (y * width + end) * 4;
    for (let offset = (y * width + start) * 4; offset < last; offset += 4) {
      data[offset] = red;
      data[offset + 1] = green;
      data[offset + 2] = blue;
      data[offset + 3] = alpha;
    }
  }
}

export function numberedPaintPercent(painted, total) {
  if (painted === 0 || painted === total) return painted / total * 100;
  return Math.max(.1, Math.min(99.9, Math.round(painted / total * 1000) / 10));
}
