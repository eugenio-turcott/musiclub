import {visualChannels} from './coverDrawing.mjs';

function transitionCount(ring) {
  return ring.reduce((sum, value, index) => sum + (!value && ring[(index + 1) % 8] ? 1 : 0), 0);
}

// Thin the continuous network output while preserving connected branches.
export function thinNeuralContours({edges, width, height}, source) {
  const [luma, blue, red] = visualChannels(source);
  const confidence = new Float32Array(edges.length);
  const hist = new Uint32Array(100);
  for (let y = 2; y < height - 2; y++) {
    for (let x = 2; x < width - 2; x++) {
      const p = y * width + x;
      let contrast = 0;
      for (const step of [1, width, width + 1, width - 1]) {
        const a = p - step * 2;
        const b = p + step * 2;
        contrast = Math.max(contrast, Math.hypot(luma[a] - luma[b], (blue[a] - blue[b]) * .75, (red[a] - red[b]) * .75));
      }
      // Neural confidence alone can produce patterns in nearly uniform dark areas.
      confidence[p] = edges[p] * Math.min(1, contrast / 24);
    }
  }
  for (const value of confidence) hist[Math.min(99, Math.floor(Math.max(0, value) * 100))]++;
  let remaining = confidence.length * .90;
  const cutoff = Math.max(.25, (hist.findIndex(n => (remaining -= n) <= 0) + .5) / 100);
  const mask = Uint8Array.from(confidence, value => Number(value >= cutoff));
  for (let cycle = 0; cycle < 12; cycle++) {
    let changed = false;
    for (let pass = 0; pass < 2; pass++) {
      const remove = [];
      for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
          const p = y * width + x;
          if (!mask[p]) continue;
          const ring = [mask[p-width],mask[p-width+1],mask[p+1],mask[p+width+1],
            mask[p+width],mask[p+width-1],mask[p-1],mask[p-width-1]];
          const [north,,east,,south,,west] = ring;
          const degree = ring.reduce((sum, value) => sum + value, 0);
          if (degree < 2 || degree > 6 || transitionCount(ring) !== 1) continue;
          if (pass ? (north && east && west) || (north && south && west)
            : (north && east && south) || (east && south && west)) continue;
          remove.push(p);
        }
      }
      for (const p of remove) mask[p] = 0;
      changed ||= remove.length > 0;
    }
    if (!changed) break;
  }
  return mask;
}
