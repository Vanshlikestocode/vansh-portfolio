import model from "../data/doodle.json" with { type: "json" };

/*
 * The doodle model: three convolutions and two dense layers, 62,580 numbers in all, run in plain
 * JavaScript. Trained by scripts/train-doodle.py on Google's Quick, Draw! drawings (CC BY 4.0).
 */
interface Layer {
  shape: number[];
  scale: number;
  bias: number[];
}
export interface Thought {
  /** Every neuron after each layer, flattened: 8x14x14, 24x7x7, 32x7x7, 32. */
  layers: Float32Array[];
  probs: number[];
  /** How hard each of the 32 last neurons pushes each of the 12 answers, answer by answer. */
  pushes: Float32Array;
}

const layers = model.layers as Layer[];

/** `bytes` is public/doodle.bin: the weights, one byte each. */
export function makeModel(bytes: Int8Array) {
  let at = 0;
  const weights = layers.map(({ shape, scale }) => {
    const n = shape.reduce((a, b) => a * b, 1);
    return Float32Array.from(bytes.subarray(at, (at += n)), (v) => v * scale);
  });

  const conv = (x: Float32Array, size: number, l: number) => {
    const [outs, ins, k] = layers[l].shape;
    const w = weights[l];
    const pad = k >> 1;
    const out = new Float32Array(outs * size * size);
    for (let o = 0; o < outs; o++)
      for (let y = 0; y < size; y++)
        for (let c = 0; c < size; c++) {
          let sum = layers[l].bias[o];
          for (let i = 0; i < ins; i++)
            for (let a = Math.max(0, pad - y); a < Math.min(k, size + pad - y); a++)
              for (let b = Math.max(0, pad - c); b < Math.min(k, size + pad - c); b++)
                sum += x[(i * size + y + a - pad) * size + c + b - pad] * w[((o * ins + i) * k + a) * k + b];
          out[(o * size + y) * size + c] = Math.max(0, sum);
        }
    return out;
  };
  /** Keeps the strongest of every 2 by 2. */
  const pool = (x: Float32Array, size: number) => {
    const half = size >> 1;
    const maps = x.length / (size * size);
    const out = new Float32Array(maps * half * half);
    for (let m = 0; m < maps; m++)
      for (let y = 0; y < half; y++)
        for (let c = 0; c < half; c++) {
          const p = (m * size + y * 2) * size + c * 2;
          out[(m * half + y) * half + c] = Math.max(x[p], x[p + 1], x[p + size], x[p + size + 1]);
        }
    return out;
  };
  const dense = (x: Float32Array, l: number) =>
    Float32Array.from(layers[l].bias, (b, o) => {
      let sum = b;
      for (let i = 0; i < x.length; i++) sum += x[i] * weights[l][o * x.length + i];
      return sum;
    });

  /** `drawing` is 28 by 28, 0 for paper and 1 for ink. */
  return (drawing: Float32Array): Thought => {
    const a = pool(conv(drawing, 28, 0), 28);
    const b = pool(conv(a, 14, 1), 14);
    const c = conv(b, 7, 2);
    const d = dense(c, 3).map((v) => Math.max(0, v));
    const out = dense(d, 4);
    const top = Math.max(...out);
    const exp = [...out].map((v) => Math.exp(v - top));
    const total = exp.reduce((p, q) => p + q, 0);
    return {
      layers: [a, b, c, d],
      probs: exp.map((v) => v / total),
      pushes: weights[4].map((w, k) => w * d[k % d.length]),
    };
  };
}
