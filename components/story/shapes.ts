import data from "@/data/shapes.json";
import { seeded } from "@/lib/utils";
import { sculpt, sculptures } from "./sculptures";

/*
 * Each shape is N beads of [x, y, z, w] inside roughly a unit sphere.
 * w: -1 = faint, 0 = bead colour, 1 = spark colour, 2..3 = position on a loop the cars run round,
 * 4..5 = lit once the scene's level passes (w-4)*100, 6+ = aurora curtain (height = w-6).
 */
type V3 = [number, number, number];
type Put = (x: number, y: number, z: number, w?: number) => void;

const TAU = Math.PI * 2;

function build(n: number, fn: (i: number, put: Put, rnd: () => number) => void) {
  const out = new Float32Array(n * 4);
  const rnd = seeded(7);
  for (let i = 0; i < n; i++) fn(i, (x, y, z, w = 0) => out.set([x, y, z, w], i * 4), rnd);
  return out;
}

interface Finger {
  base: V3;
  /** Segment lengths, knuckle to tip. */
  len: number[];
  splay: number;
  /** Forward bend added at each joint, in radians. */
  curl: number[];
  r: number;
}

function joints(f: Finger): V3[] {
  const pts: V3[] = [f.base];
  let bend = 0;
  f.len.forEach((l, i) => {
    bend += f.curl[i];
    const [x, y, z] = pts[i];
    const up = Math.cos(bend) * l;
    pts.push([x + Math.sin(f.splay) * up, y + Math.cos(f.splay) * up, z + Math.sin(bend) * l]);
  });
  return pts;
}

/** Same sampling in every pose, so one hand bends into another bead by bead. `up` is index to little finger. */
function hand(n: number, up: boolean[], thumb: boolean) {
  const straight = [0.06, 0.06, 0.06];
  const fist = [1.5, 1.5, 0.9];
  const open = up.every(Boolean);
  const v = up[1] && !up[2];
  const splay = open ? [-0.2, -0.04, 0.11, 0.28] : v ? [-0.24, 0.17, 0.05, 0.08] : [-0.14, 0, 0.1, 0.16];
  const base: V3[] = [[-0.3, 0.06, 0], [-0.1, 0.12, 0], [0.11, 0.1, 0], [0.3, 0.02, 0]];
  const len = [[0.36, 0.24, 0.17], [0.4, 0.27, 0.18], [0.36, 0.25, 0.17], [0.27, 0.18, 0.14]];
  const r = [0.105, 0.11, 0.104, 0.09];
  const fingers: Finger[] = base.map((b, k) => ({ base: b, len: len[k], splay: splay[k], curl: up[k] ? straight : fist, r: r[k] }));
  fingers.push(
    thumb
      ? { base: [-0.3, -0.5, 0.04], len: [0.3, 0.24, 0.18], splay: -0.85, curl: [0.25, 0, 0], r: 0.115 }
      : { base: [-0.32, -0.5, 0.06], len: [0.3, 0.26, 0.2], splay: 0.75, curl: [0.75, -0.35, -0.4], r: 0.115 },
  );
  const chains = fingers.map(joints);
  return build(n, (i, put, rnd) => {
    const pick = i / n;
    const a = rnd() * TAU;
    const t = rnd();
    if (pick < 0.12) return put(Math.cos(a) * 0.26, -0.78 - t * 0.42, Math.sin(a) * 0.15);
    if (pick < 0.42) {
      // Palm: a soft cushion, sampled evenly across its front and back.
      const x = Math.sign(Math.cos(a)) * rnd();
      const y = t * 2 - 1;
      const bulge = Math.sqrt(Math.max(0, (1 - x ** 6) * (1 - y ** 6)));
      const taper = 0.83 + 0.17 * y;
      return put(x * 0.41 * taper, -0.36 + y * 0.5, Math.sign(Math.sin(a)) * (0.03 + 0.13 * bulge));
    }
    const fi = Math.min(4, Math.floor(((pick - 0.42) / 0.58) * 5));
    const { len, r } = fingers[fi];
    const chain = chains[fi];
    const total = len[0] + len[1] + len[2];
    let d = t * (total + r);
    let cap = 0;
    if (d > total) {
      cap = (d - total) / r;
      d = total - 1e-4;
    }
    let s = 0;
    while (s < 2 && d > len[s]) d -= len[s++];
    const u = d / len[s];
    const A = chain[s];
    const B = chain[s + 1];
    const dir = [0, 1, 2].map((k) => (B[k] - A[k]) / len[s]) as V3;
    // Frame across the finger: e1 is sideways, e2 = dir x e1.
    const h = Math.hypot(dir[1], dir[2]) || 1;
    const e1: V3 = [h, (-dir[0] * dir[1]) / h, (-dir[0] * dir[2]) / h];
    const e2: V3 = [
      dir[1] * e1[2] - dir[2] * e1[1],
      dir[2] * e1[0] - dir[0] * e1[2],
      dir[0] * e1[1] - dir[1] * e1[0],
    ];
    const rr = r * (1 - 0.16 * t) * Math.sqrt(1 - cap * cap);
    const p = [0, 1, 2].map(
      (k) => A[k] + (B[k] - A[k]) * u + dir[k] * cap * r * 0.84 + (e1[k] * Math.cos(a) + e2[k] * Math.sin(a)) * rr,
    );
    put(p[0], p[1], p[2]);
  });
}

function letter(n: number, STRUCK: number) {
  const W = 0.78;
  const H = 1.08;
  const LINES = 12;
  const wave = (x: number, y: number) => 0.1 * Math.sin(x * 2.2 + y);
  const lay = seeded(21);
  // Words per line as [start, end] along the line.
  const words = Array.from({ length: LINES }, (_, l) => {
    const end = l === LINES - 1 ? 0.5 : l === 0 ? 0.42 : 0.86 + lay() * 0.14;
    const ws: [number, number][] = [];
    for (let x = 0; x < end; ) {
      const w = Math.min(0.08 + lay() * 0.16, end - x);
      ws.push([x, x + w]);
      x += w + 0.035;
    }
    return ws;
  });
  return build(n, (i, put, rnd) => {
    const edge = i / n < 0.2;
    if (edge) {
      const side = rnd() * (W + H);
      const sg = rnd() < 0.5 ? -1 : 1;
      const x = side < W ? (side / W) * 2 * W - W : sg * W;
      const y = side < W ? sg * H : ((side - W) / H) * 2 * H - H;
      return put(x, y, wave(x, y) + (rnd() - 0.5) * 0.04);
    }
    const strike = STRUCK >= 0 && i / n > 0.965;
    const l = strike ? STRUCK : Math.floor(rnd() * LINES);
    const w = words[l][Math.floor(rnd() * words[l].length)];
    const struck = l === STRUCK;
    const u = strike ? rnd() * 1.1 - 0.05 : w[0] + rnd() * (w[1] - w[0]);
    const x = -W * 0.8 + u * W * 1.6;
    const y = H * 0.82 - l * 0.155 + (strike ? 0 : (rnd() - 0.5) * 0.062);
    // The struck sentence lifts off the page.
    put(x, struck ? y + x * 0.07 : y, wave(x, y) + (struck ? (strike ? 0.46 : 0.36) : 0), struck ? 1 : 0);
  });
}

function circuit(n: number) {
  const t = data.track;
  const m = t.length / 3 - 1;
  const at: number[] = [0];
  for (let i = 0; i < m; i++) at.push(at[i] + Math.hypot(t[i * 3 + 3] - t[i * 3], t[i * 3 + 4] - t[i * 3 + 1]));
  const total = at[m];
  return build(n, (i, put, rnd) => {
    const f = rnd();
    const d = f * total;
    let s = 0;
    while (s < m - 1 && at[s + 1] < d) s++;
    const u = (d - at[s]) / (at[s + 1] - at[s] || 1);
    const o = s * 3;
    const dx = t[o + 3] - t[o];
    const dy = t[o + 4] - t[o + 1];
    const l = Math.hypot(dx, dy) || 1;
    const off = (rnd() - 0.5) * 0.12;
    const z = t[o + 2] + (t[o + 5] - t[o + 2]) * u;
    put(t[o] + dx * u - (dy / l) * off, t[o + 1] + dy * u + (dx / l) * off, z + (rnd() - 0.5) * 0.03, 2 + f);
  });
}

function globe(n: number) {
  const land = data.land;
  const count = land.length / 2;
  const at = (lon: number, lat: number, r: number): V3 => {
    const a = (lon * Math.PI) / 180;
    const b = (lat * Math.PI) / 180;
    return [r * Math.cos(b) * Math.sin(a), r * Math.sin(b), r * Math.cos(b) * Math.cos(a)];
  };
  return build(n, (i, put, rnd) => {
    if (i / n < 0.2) {
      // The auroral oval. The shader sets its latitude from the scene's level (Kp).
      const a = rnd() * TAU;
      return put(Math.sin(a), 0, Math.cos(a), 6 + rnd() ** 2 * 0.16);
    }
    if (i / n > 0.72) return put(...at(rnd() * 360, (Math.asin(rnd() * 2 - 1) * 180) / Math.PI, 0.97), -1);
    const k = Math.floor(rnd() * count);
    put(...at(land[k * 2] + rnd() * 1.6, land[k * 2 + 1] + rnd() * 1.6, 1));
  });
}

function sessions(n: number, ODD: number, at: number) {
  const ROWS = 17;
  return build(n, (i, put, rnd) => {
    const row = i % ROWS;
    const z = (row / (ROWS - 1)) * 2 - 1;
    const odd = row === ODD;
    // The odd session spikes, then simply stops.
    const x = odd ? -1.25 + rnd() * (at + 1.49) : (rnd() * 2 - 1) * 1.25;
    let y = 0.09 * Math.sin(x * 5 + row * 1.7) * Math.sin(x * 2.3 - row) + 0.13 * Math.exp(-(((x + 0.5) / 0.16) ** 2));
    if (odd) y += 1.05 * Math.exp(-(((x - at) / 0.1) ** 2));
    put(x, y - 0.3 + (rnd() - 0.5) * 0.035, z + (rnd() - 0.5) * 0.02, odd ? 1 : 0);
  });
}

/** A 10 by 10 grid of balls, lit one by one by the scene's level. */
function grid(n: number) {
  return build(n, (i, put, rnd) => {
    const k = i % 100;
    const a = rnd() * TAU;
    const c = rnd() * 2 - 1;
    const r = Math.sqrt(1 - c * c) * 0.088;
    put(((k % 10) - 4.5) * 0.205 + Math.cos(a) * r, (4.5 - Math.floor(k / 10)) * 0.205 + c * 0.088, Math.sin(a) * r, 4 + k / 100);
  });
}

/** k beads threaded on a string, lit in turn by the scene's level. */
function chain(n: number, k: number) {
  const R = Math.min(0.25, 0.82 / k);
  const pos = (t: number): V3 => [Math.sin(t * Math.PI * 2.2) * 0.34, 0.95 - t * 1.9, Math.cos(t * Math.PI * 2.2) * 0.25];
  return build(n, (i, put, rnd) => {
    if (i / n < 0.12) {
      const p = pos(rnd());
      const j = () => (rnd() - 0.5) * 0.03;
      return put(p[0] + j(), p[1] + j(), p[2] + j());
    }
    const m = i % k;
    const p = pos(k > 1 ? m / (k - 1) : 0.5);
    const a = rnd() * TAU;
    const c = rnd() * 2 - 1;
    const r = Math.sqrt(1 - c * c) * R;
    put(p[0] + Math.cos(a) * r, p[1] + c * R, p[2] + Math.sin(a) * r, 4 + m / k);
  });
}

function dust(n: number) {
  return build(n, (_, put, rnd) => {
    const a = rnd() * TAU;
    const r = Math.min(1.5, Math.sqrt(-Math.log(1 - rnd())) * 0.75);
    put(Math.cos(a) * r * 0.86, Math.sin(a) * r * 1.15, (rnd() - 0.5) * 1.2);
  });
}

/*
 * The doodle model as a sculpture, left to right: three sheets of feature maps, the 32 neurons of the
 * dense layer, the wires out of it, and the 12 answers. Same order as `neurons` in DrawScene.
 */
const sheets = [
  { maps: 8, size: 14, cols: 2, x: -1.5, tall: 1.8 },
  { maps: 24, size: 7, cols: 4, x: -0.72, tall: 1.4 },
  { maps: 32, size: 7, cols: 4, x: 0, tall: 1.15 },
];
export const netLayers = [...sheets.map((l) => l.maps * l.size * l.size), 32, 384, 12];
const hiddenAt = (k: number): V3 => [0.62, 0.56 - (k >> 2) * 0.16, ((k & 3) - 1.5) * 0.15];
const answerAt = (k: number): V3 => [1.45, 0.9 - k * 0.1636, 0];

/** Which neuron bead i stands for. The order is scrambled so any run of beads covers the whole net. */
export function neuronOf(i: number, n: number) {
  const k = Math.floor((((i * 0.61803398875) % 1) * n)) / n;
  const [a, b, c, hidden, wires, answers] = netLayers;
  const cells = a + b + c;
  if (k < 0.64) return Math.floor((k / 0.64) * cells);
  if (k < 0.7) return cells + Math.floor(((k - 0.64) / 0.06) * hidden);
  if (k < 0.9) return cells + hidden + Math.floor(((k - 0.7) / 0.2) * wires);
  return cells + hidden + wires + Math.min(answers - 1, Math.floor(((k - 0.9) / 0.1) * answers));
}

function net(n: number) {
  return build(n, (i, put, rnd) => {
    let k = neuronOf(i, n);
    const blob = ([x, y, z]: V3, r: number) => {
      const a = rnd() * TAU;
      const c = rnd() * 2 - 1;
      const s = Math.sqrt(1 - c * c) * r;
      put(x + Math.cos(a) * s, y + c * r, z + Math.sin(a) * s);
    };
    for (const l of sheets) {
      const count = l.maps * l.size * l.size;
      if (k < count) {
        const map = Math.floor(k / (l.size * l.size));
        const rows = l.maps / l.cols;
        const pitch = l.tall / (rows * (l.size + 1.6) - 1.6);
        const across = (map % l.cols) * (l.size + 1.6) + (k % l.size) - (l.cols * (l.size + 1.6) - 2.6) / 2;
        const down = Math.floor(map / l.cols) * (l.size + 1.6) + (Math.floor(k / l.size) % l.size);
        return put(l.x + (rnd() - 0.5) * 0.02, l.tall / 2 - down * pitch, -across * pitch);
      }
      k -= count;
    }
    if (k < 32) return blob(hiddenAt(k), 0.045);
    k -= 32;
    if (k < 384) {
      const a = hiddenAt(k % 32);
      const b = answerAt(Math.floor(k / 32));
      const t = rnd();
      return put(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t);
    }
    blob(answerAt(k - 384), 0.058);
  });
}

/** A folded paper plane. */
function plane(n: number) {
  const nose: V3 = [1.05, 0.5, 0.1];
  const keel: V3 = [-0.62, -0.42, 0];
  const wings: [V3, V3][] = [
    [[-0.95, 0.32, 0.78], [-0.5, 0.06, 0.12]],
    [[-0.95, 0.5, -0.62], [-0.5, 0.06, 0.02]],
    [[-0.5, 0.06, 0.1], keel],
    [[-0.5, 0.06, 0], keel],
  ];
  return build(n, (i, put, rnd) => {
    if (i / n > 0.9) {
      // The trail it leaves.
      const t = rnd();
      return put(-0.8 - t * 0.75 + (rnd() - 0.5) * 0.03, -0.35 - Math.sin(t * 5) * 0.16 + (rnd() - 0.5) * 0.03, t * 0.3, rnd() < 0.5 ? 1 : 0);
    }
    const [a, b] = wings[i % 10 < 4 ? 0 : i % 10 < 7 ? 1 : i % 10 < 9 ? 2 : 3];
    let u = rnd(), v = rnd();
    if (u + v > 1) [u, v] = [1 - u, 1 - v];
    const at = (d: number) => nose[d] + (a[d] - nose[d]) * u + (b[d] - nose[d]) * v;
    put(at(0), at(1), at(2), i % 10 >= 7 || v < 0.03 ? 1 : 0);
  });
}

/** A shape name, optionally with numbers after it: "globe", "letter:7", "chain:5". */
export function makeShape(name: string, n: number): Float32Array {
  const [kind, args = ""] = name.split(":");
  const [x, y] = args.split(",").map(Number);
  switch (kind) {
    case "fist":
      return hand(n, [false, false, false, false], false);
    case "one":
      return hand(n, [true, false, false, false], false);
    case "vsign":
      return hand(n, [true, true, false, false], false);
    case "three":
      return hand(n, [true, true, true, false], false);
    case "four":
      return hand(n, [true, true, true, true], false);
    case "letter":
      return letter(n, args ? x : 7);
    case "circuit":
      return circuit(n);
    case "globe":
      return globe(n);
    case "sessions":
      return sessions(n, args ? x : 10, args ? y : 0.26);
    case "grid":
      return grid(n);
    case "chain":
      return chain(n, x);
    case "dust":
      return dust(n);
    case "net":
      return net(n);
    case "plane":
      return plane(n);
    default:
      return sculptures[kind] ? sculpt(sculptures[kind], n) : hand(n, [true, true, true, true], true);
  }
}

/** Resting [yaw, pitch, scale] for each shape. */
const poses: Record<string, [number, number, number]> = {
  hand: [-0.35, 0.05, 0.82],
  fist: [-0.3, 0.05, 0.9],
  one: [-0.25, 0.05, 0.8],
  vsign: [-0.25, 0.05, 0.78],
  three: [-0.25, 0.05, 0.78],
  four: [-0.25, 0.05, 0.78],
  letter: [-0.5, 0.12, 0.76],
  circuit: [-0.1, -0.32, 0.6],
  globe: [0.3, 0.75, 0.68],
  sessions: [-0.42, 0.48, 0.56],
  grid: [-0.35, 0.1, 0.72],
  chain: [-0.2, 0.1, 0.72],
  dust: [0, 0, 0.8],
  net: [-0.62, 0.12, 0.5],
  plane: [-0.35, 0.12, 0.7],
  flock: [-0.2, 0.15, 0.66],
  usa: [-0.25, 0.12, 0.6],
  books: [-0.15, 0.1, 0.72],
  bars: [-0.35, 0.18, 0.64],
  window: [-0.4, 0.15, 0.64],
};
export const poseOf = (name: string) => poses[name.split(":")[0]] ?? [-0.45, 0.22, 0.74];
