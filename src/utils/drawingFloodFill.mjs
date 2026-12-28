const SOLID_PIXEL = 128;

export function connectedDrawingArea({data, width, height}, x, y, mask) {
  const total = width * height;
  const pixels = new Uint32Array(total);
  const visited = new Uint8Array(total);
  const seed = y * width + x;
  const offset = seed * 4;
  const empty = data[offset + 3] < SOLID_PIXEL;
  const red = data[offset];
  const green = data[offset + 1];
  const blue = data[offset + 2];
  let count = 0;
  let touchesEdge = false;

  function add(index) {
    if (visited[index]) return;
    visited[index] = 1;
    const start = index * 4;
    if (mask && !mask[start + 3]) return;
    const solid = data[start + 3] >= SOLID_PIXEL;
    if (empty ? solid : !solid || data[start] !== red || data[start + 1] !== green || data[start + 2] !== blue) return;
    pixels[count++] = index;
  }

  add(seed);
  for (let next = 0; next < count; next++) {
    const index = pixels[next];
    const column = index % width;
    if (column > 0) add(index - 1);
    if (column < width - 1) add(index + 1);
    if (index >= width) add(index - width);
    if (index < total - width) add(index + width);
    touchesEdge ||= column === 0 || column === width - 1 || index < width || index >= total - width;
  }
  return {pixels:pixels.subarray(0, count), touchesEdge, empty};
}

export function paintDrawingArea({data}, {pixels, empty}, [red, green, blue], mask) {
  for (const index of pixels) {
    const offset = index * 4;
    const coverage = mask ? mask[offset + 3] : 255;
    if (empty && data[offset + 3]) {
      // Keep the feathered brush edge over the fill.
      const edge = data[offset + 3] / 255;
      const fill = (1 - edge) * coverage / 255;
      const alpha = edge + fill;
      data[offset] = (data[offset] * edge + red * fill) / alpha;
      data[offset + 1] = (data[offset + 1] * edge + green * fill) / alpha;
      data[offset + 2] = (data[offset + 2] * edge + blue * fill) / alpha;
      data[offset + 3] = alpha * 255;
    } else {
      data[offset] = red;
      data[offset + 1] = green;
      data[offset + 2] = blue;
      data[offset + 3] = coverage;
    }
  }
}
