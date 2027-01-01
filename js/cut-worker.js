// Runs the cut-out model away from the game, so the fish keep swimming smoothly meanwhile.
import * as ort from '../cut/ort.wasm.min.mjs';
const base = new URL('../cut/', import.meta.url).href;
ort.env.wasm.numThreads = 1; ort.env.wasm.wasmPaths = base; ort.env.logLevel = 'error';
let model;
onmessage = async ({ data: { id, x } }) => {
  try {
    const s = await (model ||= ort.InferenceSession.create(base + 'u2netp.onnx', { executionProviders: ['wasm'] }).catch(e => { model = null; throw e; }));
    const r = await s.run({ [s.inputNames[0]]: new ort.Tensor('float32', x, [1, 3, 320, 320]) }, [s.outputNames[0]]), y = Float32Array.from(r[s.outputNames[0]].data);
    let a = Infinity, b = -Infinity; for (const v of y) { if (v < a) a = v; if (v > b) b = v; } for (let i = 0; i < y.length; i++) y[i] = (y[i] - a) / (b - a + 1e-6);
    postMessage({ id, y }, [y.buffer]);
  } catch (e) { postMessage({ id, err: String(e) }); }
};
