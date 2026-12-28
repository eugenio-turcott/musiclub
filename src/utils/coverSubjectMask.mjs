// Classify ink artwork separately, then protect coherent foreground on photos.
export function coverSubjectMask(colors, width, height) {
  const area = width * height;
  let pale = 0, dark = 0, neutral = 0;
  for (let p = 0; p < area; p++) {
    const [l, a, b] = colors.subarray(p * 3, p * 3 + 3);
    pale += Number(l > 84);
    dark += Number(l < 54);
    neutral += Number(Math.hypot(a,b) < 9);
  }
  const graphic = pale / area > .32 && dark / area > .018 && (pale + dark) / area > .78 && neutral / area > .83;
  if (graphic) {
    const ink = Uint8Array.from({length:area}, (_, p) => Number(colors[p * 3] < 65));
    return {graphic, mask:pruneSpecks(ink,width,Math.max(4,area*.00016))};
  }

  // Estimate several background colors from well-separated patches on the frame.
  const border = [];
  const at = (u,v) => Math.round(v*(height-1))*width + Math.round(u*(width-1));
  for (const t of [.08,.29,.5,.71,.92]) {
    const points = [at(t,.025),at(.025,t),at(.975,t)];
    if (t <= .29 || t >= .92) points.push(at(t,.975));
    for (const p of points) {
      const value = colors.subarray(p*3,p*3+3);
      if (!border.some(q => Math.hypot(value[0]-q[0],value[1]-q[1],value[2]-q[2]) < 13)) border.push(value);
    }
  }
  const distance = new Float32Array(area);
  const hist = new Uint32Array(160);
  for (let p = 0; p < area; p++) {
    const x = p % width, y = Math.floor(p / width);
    const a = p * 3;
    let best = Infinity;
    for (const q of border) {
      best = Math.min(best, (colors[a]-q[0])**2 + (colors[a+1]-q[1])**2 + (colors[a+2]-q[2])**2);
    }
    const frameProximity = Math.min(x / width, (width-1-x) / width, y / height, (height-1-y) / height);
    distance[p] = Math.sqrt(best) * (.68 + Math.min(.32,frameProximity * 1.65));
    hist[Math.min(hist.length-1, Math.floor(distance[p]))]++;
  }
  const percentile = fraction => {
    let left = area * fraction;
    return hist.findIndex(count => (left -= count) <= 0);
  };
  const core = Math.max(24, percentile(.82));
  const fringe = Math.max(12, Math.min(core * .68, percentile(.70)));
  const mask = new Uint8Array(area);
  const queue = new Uint32Array(area);
  const visited = new Uint8Array(area);
  for (let seed = 0; seed < area; seed++) {
    if (visited[seed] || distance[seed] < core) continue;
    let head = 0, tail = 1;
    queue[0] = seed;
    visited[seed] = 1;
    while (head < tail) {
      const p = queue[head++];
      for (const q of neighbors(p, width, area)) {
        if (visited[q] || distance[q] < fringe) continue;
        visited[q] = 1;
        queue[tail++] = q;
      }
    }
    if (tail >= area * .003 && tail < area * .68) {
      for (let i = 0; i < tail; i++) mask[queue[i]] = 1;
    }
  }
  return {graphic,mask:pruneSpecks(mask,width,Math.max(5,area*.00024))};
}
function neighbors(p, width, area) {
  const x = p % width;
  return [x ? p-1 : -1, x+1<width ? p+1 : -1, p-width, p+width]
    .filter(q => q >= 0 && q < area);
}

function pruneSpecks(mask, width, smallest) {
  const result = mask.slice();
  const seen = new Uint8Array(mask.length);
  const queue = new Uint32Array(mask.length);
  for (let seed = 0; seed < mask.length; seed++) {
    if (seen[seed]) continue;
    let head = 0, tail = 1;
    seen[seed] = 1;
    queue[0] = seed;
    while (head < tail) {
      for (const q of neighbors(queue[head++], width, mask.length)) {
        if (seen[q] || mask[q] !== mask[seed]) continue;
        seen[q] = 1;
        queue[tail++] = q;
      }
    }
    if (tail >= smallest) continue;
    for (let i = 0; i < tail; i++) result[queue[i]] = 1 - mask[seed];
  }
  return result;
}
