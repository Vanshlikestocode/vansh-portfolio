// node lib/doodle.test.mjs: the JavaScript model has to give the same answers as the one that was trained.
import assert from "node:assert";
import { readFileSync } from "node:fs";
import { makeModel } from "./doodle.ts";

const check = JSON.parse(readFileSync(new URL("./doodle.check.json", import.meta.url)));
const buf = readFileSync(new URL("../public/doodle.bin", import.meta.url));
const think = makeModel(new Int8Array(buf.buffer, buf.byteOffset, buf.length));
const t = performance.now();
check.x.forEach((x, i) => {
  const { probs } = think(Float32Array.from(x, (v) => v / 255));
  probs.forEach((p, k) => assert(Math.abs(p - check.p[i][k]) < 1e-3, `drawing ${i}, answer ${k}: ${p} vs ${check.p[i][k]}`));
});
console.log(`${check.x.length} drawings match, ${((performance.now() - t) / check.x.length).toFixed(1)} ms each`);
