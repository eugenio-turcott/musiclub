export const BOARD_SIZE = 896;
export const ANALYSIS_SIZE = 64;
export const PAPER = '#fffdf7';

export function fullCoverFrame(width, height) {
  const scale = BOARD_SIZE / Math.max(width, height);
  return {x: 0, y: 0, width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale))};
}

export function fitCover(width, height, side) {
  const scale = (side - 2 * Math.round(side * 0.06)) / Math.max(width, height);
  const w = Math.max(1, Math.round(width * scale));
  const h = Math.max(1, Math.round(height * scale));
  return {x: Math.floor((side - w) / 2), y: Math.floor((side - h) / 2), width: w, height: h};
}

export function blurCoverChannel(source, width, height) {
  const horizontal = new Float32Array(source.length);
  const result = new Float32Array(source.length);
  const weights = [1, 4, 6, 4, 1];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let total = 0;
      for (let k = -2; k <= 2; k++) {
        total += weights[k + 2] * source[y * width + Math.max(0, Math.min(width - 1, x + k))];
      }
      horizontal[y * width + x] = total / 16;
    }
  }
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let total = 0;
      for (let k = -2; k <= 2; k++) {
        total += weights[k + 2] * horizontal[Math.max(0, Math.min(height - 1, y + k)) * width + x];
      }
      result[y * width + x] = total / 16;
    }
  }
  return result;
}

export function visualChannels({data, width, height}) {
  const channels = Array.from({length: 3}, () => new Float32Array(width * height));
  for (let i = 0; i < width * height; i++) {
    const [r, g, b] = [data[i * 4], data[i * 4 + 1], data[i * 4 + 2]];
    channels[0][i] = 0.299 * r + 0.587 * g + 0.114 * b;
    channels[1][i] = (b - channels[0][i]) / 1.772;
    channels[2][i] = (r - channels[0][i]) / 1.402;
  }
  return channels;
}

export function measureCoverOutline(image, {percentile = 0.77, minimum = 24, fragment = 4, weakRatio = .45} = {}) {
  const {width, height} = image;
  const size = width * height;
  const channels = visualChannels(image).map(channel => blurCoverChannel(channel, width, height));
  const strengths = new Float32Array(size);
  const directions = new Int8Array(size);
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const p = y * width + x;
      for (const channel of channels) {
        const gx = channel[p - width + 1] + 2 * channel[p + 1] + channel[p + width + 1]
          - channel[p - width - 1] - 2 * channel[p - 1] - channel[p + width - 1];
        const gy = channel[p + width - 1] + 2 * channel[p + width] + channel[p + width + 1]
          - channel[p - width - 1] - 2 * channel[p - width] - channel[p - width + 1];
        const strength = Math.hypot(gx, gy);
        if (strength <= strengths[p]) continue;
        strengths[p] = strength;
        directions[p] = (Math.round(Math.atan2(gy, gx) / (Math.PI / 4)) + 4) % 4;
      }
    }
  }

  const peaks = new Float32Array(size);
  const histogram = new Uint32Array(1024);
  const steps = [1, width + 1, width, width - 1];
  let peakCount = 0;
  for (let p = width + 1; p < size - width - 1; p++) {
    const step = steps[directions[p]];
    const value = strengths[p];
    if (value < 12 || value < strengths[p - step] || value <= strengths[p + step]) continue;
    peaks[p] = value;
    histogram[Math.min(histogram.length - 1, Math.floor(value))]++;
    peakCount++;
  }
  // Use a percentile of local maxima so smooth covers still retain usable contours.
  let remaining = peakCount * percentile;
  const threshold = Math.max(minimum, histogram.findIndex(value => (remaining -= value) <= 0));
  const edges = new Uint8Array(size);
  const visited = new Uint8Array(size);
  const component = new Int32Array(size);
  for (let p = 0; p < size; p++) {
    if (visited[p] || peaks[p] < threshold) continue;
    let tail = 1;
    component[0] = p;
    visited[p] = 1;
    for (let i = 0; i < tail; i++) {
      const here = component[i];
      for (const delta of [-width - 1, -width, -width + 1, -1, 1, width - 1, width, width + 1]) {
        const next = here + delta;
        if (visited[next] || Math.abs(next % width - here % width) > 1 || !(peaks[next] >= threshold * weakRatio)) continue;
        visited[next] = 1;
        component[tail++] = next;
      }
    }
    if (tail >= fragment) for (let i = 0; i < tail; i++) edges[component[i]] = 1;
  }
  return {edges, threshold};
}

export const coverOutline = (image, options) => measureCoverOutline(image, options).edges;
