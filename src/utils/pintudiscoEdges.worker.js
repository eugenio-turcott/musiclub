import * as ort from 'onnxruntime-web/wasm';

ort.env.wasm.numThreads = 1;
ort.env.wasm.wasmPaths = new URL('/pintudisco-runtime/', self.location.origin).href;
let session;

self.onmessage = async ({data:{data,width,height}}) => {
  try {
    session ||= ort.InferenceSession.create('/pintudisco-model/teed.onnx', {executionProviders:['wasm']});
    const model = await session;
    const size = width * height;
    const bgr = new Float32Array(size * 3);
    for (let p = 0; p < size; p++) {
      bgr[p] = data[p * 4 + 2] - 104.007;
      bgr[size + p] = data[p * 4 + 1] - 116.669;
      bgr[2 * size + p] = data[p * 4] - 122.679;
    }
    const output = await model.run({image:new ort.Tensor('float32', bgr, [1,3,height,width])});
    const edges = Float32Array.from(output.edges.data);
    output.edges.dispose();
    self.postMessage({edges,width,height}, [edges.buffer]);
  } catch {
    self.postMessage({error:true});
  }
};
