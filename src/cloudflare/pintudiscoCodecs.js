import webp, {init as initWebp} from '@jsquash/webp/decode.js';
import avif, {init as initAvif} from '@jsquash/avif/decode.js';
import webpModule from '../../node_modules/@jsquash/webp/codec/dec/webp_dec.wasm';
import avifModule from '../../node_modules/@jsquash/avif/codec/dec/avif_dec.wasm';

let webpReady;
let avifReady;
globalThis[Symbol.for('musiclub.pintudisco.codecs')] = async (mime, bytes) => {
  if (mime === 'image/webp') {
    await (webpReady ||= initWebp(webpModule));
    return webp(bytes);
  }
  await (avifReady ||= initAvif(avifModule));
  return avif(bytes);
};
