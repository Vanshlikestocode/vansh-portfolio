import { makeModel, type Thought } from "./doodle";

/** Neurons from 0 to 1 against the strongest in their layer, as many as the net sculpture has beads for. */
function neurons({ layers, pushes, probs }: Thought) {
  const level = (x: ArrayLike<number>) => {
    const top = Math.max(1e-6, ...Array.from(x));
    return Array.from(x, (v) => Math.max(0, v / top) ** 0.8);
  };
  const [a, b, c, d] = layers;
  // It ends in 12 answers: the 12 buttons, each giving way to whatever is likeliest of every 12th answer after it.
  const ends = Array.from({ length: 12 }, (_, k) => {
    let best = k;
    for (let i = k + 12; i < probs.length; i += 12) if (probs[i] > probs[best]) best = i;
    return best;
  });
  const wires = ends.flatMap((e) => Array.from(pushes.subarray(e * d.length, e * d.length + 32)));
  return Float32Array.from([
    ...[a.subarray(0, 8 * 196), b.subarray(0, 24 * 49), c.subarray(0, 32 * 49), d.subarray(0, 32)].flatMap(level),
    ...level(wires).map((v) => v ** 2),
    ...ends.map((e) => probs[e] ** 0.6),
  ]);
}

/* The doodle model thinks in here, so the beads and the pen never wait for it. */
let think: ReturnType<typeof makeModel> | null = null;
self.addEventListener("message", (e: MessageEvent<{ id: number; drawing: Float32Array }>) => {
  if (!think) return;
  const thought = think(e.data.drawing);
  self.postMessage({ id: e.data.id, probs: thought.probs, beads: neurons(thought) });
});
fetch("/doodle.bin")
  .then((r) => r.arrayBuffer())
  .then((b) => {
    think = makeModel(new Int8Array(b));
    self.postMessage("ready");
  })
  .catch(() => {});
