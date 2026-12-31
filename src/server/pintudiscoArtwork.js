import 'server-only';
import {unstable_cache} from 'next/cache';
import fs from 'node:fs/promises';
import jpeg from 'jpeg-js';
import {decode as decodePng} from 'fast-png';
import {publicAssetBytes} from '../services/publicAssetBytes';
import {drawingArtwork} from '../utils/coverDrawingSources.mjs';
import {paintComplexity} from '../utils/pintudiscoRules.mjs';
import {coverPixels} from '../utils/pintudiscoRaster.mjs';
import {extractCoverPalette,GUIDE_SAMPLE,paletteLevel} from '../utils/pintadiscoGuides.mjs';

const limit = 2 * 1024 * 1024;
const formats = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);
const codecRunners = new Map();

function rasterFormat(bytes) {
  const ascii = (from, to) => String.fromCharCode(...bytes.subarray(from, to));
  if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return 'image/jpeg';
  if (bytes[0] === 137 && ascii(1, 4) === 'PNG') return 'image/png';
  if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return 'image/webp';
  if (ascii(4, 8) === 'ftyp' && ['avif', 'avis'].includes(ascii(8, 12))) return 'image/avif';
  return null;
}

export async function readDrawingArtwork(album, stop = AbortSignal.timeout(6500)) {
  let url = album?.artworkUrl;
  if (url?.startsWith('/')) {
    const bytes = new Uint8Array(await publicAssetBytes(url));
    const mime = rasterFormat(bytes);
    return mime && bytes.length <= limit ? {bytes, mime} : null;
  }
  for (let hop = 0; url?.startsWith('https:') && hop < 4; hop++) {
    const response = await fetch(url, {redirect:'manual', signal:stop, headers:{Accept:'image/webp,image/avif,image/jpeg,image/png'}});
    if (response.status >= 300 && response.status < 400) {
      await response.body?.cancel();
      const location = response.headers.get('location');
      url = location ? drawingArtwork(new URL(location, url).href) : null;
      continue;
    }
    const mime = response.headers.get('content-type')?.split(';')[0];
    if (!response.ok || !formats.has(mime) || Number(response.headers.get('content-length')) > limit || !response.body) {
      await response.body?.cancel();
      return null;
    }
    const reader = response.body.getReader(), chunks = [];
    let size = 0;
    try {
      for (;;) {
        const {value, done} = await reader.read();
        if (done) break;
        size += value.length;
        if (size > limit) return null;
        chunks.push(value);
      }
    } finally {
      await reader.cancel().catch(() => {});
    }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) {bytes.set(chunk, offset); offset += chunk.length;}
    return rasterFormat(bytes) === mime ? {bytes, mime} : null;
  }
  return null;
}

async function compressedDecoder(mime) {
  const platform = globalThis[Symbol.for('musiclub.pintudisco.codecs')];
  if (platform) return bytes => platform(mime, bytes);
  if (process.env.CLOUDFLARE_DEPLOYMENT === '1') throw new Error('Cover codecs unavailable');
  if (!codecRunners.has(mime)) codecRunners.set(mime, (async () => {
    const webp = mime === 'image/webp';
    const codec = webp ? await import('@jsquash/webp/decode.js') : await import('@jsquash/avif/decode.js');
    const wasm = webp
      ? await fs.readFile('node_modules/@jsquash/webp/codec/dec/webp_dec.wasm')
      : await fs.readFile('node_modules/@jsquash/avif/codec/dec/avif_dec.wasm');
    await codec.init(await WebAssembly.compile(wasm));
    return codec.default;
  })());
  return codecRunners.get(mime);
}

function pngRgba(bytes) {
  const info = decodePng(bytes);
  if (info.channels === 4 && info.depth === 8) return info;
  const data = new Uint8ClampedArray(info.width * info.height * 4);
  const scale = 255 / (2 ** info.depth - 1);
  for (let source = 0, target = 0; target < data.length; source += info.channels, target += 4) {
    const gray = info.channels <= 2;
    data[target] = info.data[source] * scale;
    data[target + 1] = info.data[source + (gray ? 0 : 1)] * scale;
    data[target + 2] = info.data[source + (gray ? 0 : 2)] * scale;
    data[target + 3] = info.channels % 2 === 0 ? info.data[source + info.channels - 1] * scale : 255;
  }
  return {...info, data};
}

async function decodeArtwork({bytes, mime}) {
  if (mime === 'image/jpeg') return jpeg.decode(bytes, {useTArray:true, maxResolutionInMP:12, maxMemoryUsageInMB:80});
  if (mime === 'image/png') {
    const header = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    if (header.getUint32(16) * header.getUint32(20) > 12_000_000) throw new Error('Cover too large');
    return pngRgba(bytes);
  }
  const decode = await compressedDecoder(mime);
  return decode(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
}

export function readDrawingAnalysis(album, artwork, ruleset = 2) {
  return unstable_cache(async () => {
    const bytes = artwork || await readDrawingArtwork(album);
    if (!bytes) throw new Error('Cover unavailable');
    const raster = await decodeArtwork(bytes);
    const sample = coverPixels(raster);
    if(ruleset===1)return {level:paintComplexity(sample),pixels:Array.from(sample.data)};
    const palette=extractCoverPalette(coverPixels(raster,GUIDE_SAMPLE));
    return {level:paletteLevel(palette.length),palette,pixels:Array.from(sample.data)};
  }, ['pintadisco-analysis-v3', ruleset===1?'1':'2', album.id, album.artworkUrl], {revalidate:86400, tags:['catalog']})();
}
