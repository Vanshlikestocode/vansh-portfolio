import { makeShape } from "./shapes";

/* Sculptures are put together in here: doing it on the page would hold up a frame. */
self.addEventListener("message", (e: MessageEvent<{ shape: string; n: number }>) => {
  const beads = makeShape(e.data.shape, e.data.n);
  self.postMessage({ shape: e.data.shape, beads }, { transfer: [beads.buffer as ArrayBuffer] });
});
