import {mkdir, copyFile} from 'node:fs/promises';

const output = new URL('../public/pintudisco-runtime/', import.meta.url);
const source = new URL('../node_modules/onnxruntime-web/dist/', import.meta.url);
await mkdir(output, {recursive:true});
await Promise.all(['ort-wasm-simd-threaded.mjs','ort-wasm-simd-threaded.wasm'].map(name =>
  copyFile(new URL(name, source), new URL(name, output))));
