// Area sampling keeps small artwork features useful at the evaluation resolution.
export function coverPixels({data, width, height}, side = 64) {
  const pixels = new Uint8ClampedArray(side * side * 4);
  for (let y = 0; y < side; y++) {
    const top = y * height / side;
    const bottom = (y + 1) * height / side;
    for (let x = 0; x < side; x++) {
      const left = x * width / side;
      const right = (x + 1) * width / side;
      let r = 0, g = 0, b = 0;
      for (let sy = Math.floor(top); sy < Math.ceil(bottom) && sy < height; sy++) {
        const vertical = Math.min(sy + 1, bottom) - Math.max(sy, top);
        for (let sx = Math.floor(left); sx < Math.ceil(right) && sx < width; sx++) {
          const weight = vertical * (Math.min(sx + 1, right) - Math.max(sx, left));
          const input = (sy * width + sx) * 4;
          const opacity = data[input + 3] / 255;
          r += weight * (data[input] * opacity + 255 * (1 - opacity));
          g += weight * (data[input + 1] * opacity + 253 * (1 - opacity));
          b += weight * (data[input + 2] * opacity + 247 * (1 - opacity));
        }
      }
      const area = (bottom - top) * (right - left);
      const output = (y * side + x) * 4;
      pixels[output] = r / area;
      pixels[output + 1] = g / area;
      pixels[output + 2] = b / area;
      pixels[output + 3] = 255;
    }
  }
  return {data: pixels, width: side, height: side};
}

export function drawingOnPaper(ink, side = 64) {
  if (ink.length !== side * side * 4) throw new Error('Dimensiones del dibujo incorrectas.');
  const pixels = new Uint8ClampedArray(ink.length);
  let coverage = 0;
  for (let p = 0; p < ink.length; p += 4) {
    const alpha = ink[p + 3] / 255;
    coverage += alpha;
    pixels[p] = ink[p] * alpha + 255 * (1 - alpha);
    pixels[p + 1] = ink[p + 1] * alpha + 253 * (1 - alpha);
    pixels[p + 2] = ink[p + 2] * alpha + 247 * (1 - alpha);
    pixels[p + 3] = 255;
  }
  return {pixels: {data:pixels, width:side, height:side}, coverage:coverage / (side * side)};
}
