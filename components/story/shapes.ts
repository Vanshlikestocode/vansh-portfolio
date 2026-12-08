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

/** The name, each line stretched to the full width. */
function drawName(stacked: boolean) {
  const [lines, tall] = stacked ? [["VANSH", "DAVE"], 0.4] : [["VANSH DAVE"], 0.22];
  const W = 1200;
  const H = Math.round(W * tall);
  const gap = Math.round(H * 0.14);
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = lines.length * (H + gap) - gap;
  const g = canvas.getContext("2d", { willReadFrequently: true })!;
  lines.forEach((line, i) => {
    g.letterSpacing = "18px";
    g.font = `800 400px ${getComputedStyle(document.body).fontFamily}`;
    g.fontStretch = "normal";
    const m = g.measureText(line);
    const wide = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
    const high = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
    g.setTransform(W / wide, 0, 0, H / high, 0, i * (H + gap));
    g.fillText(line, m.actualBoundingBoxLeft, m.actualBoundingBoxAscent);
  });
  return { W, H: canvas.height, px: g.getImageData(0, 0, W, canvas.height).data };
}

/** Distance of every cell from the nearest one with the wrong value, along one line (Felzenszwalb and Huttenlocher). */
function edt(f: Float32Array, n: number, out: Float32Array, at: number, step: number) {
  const v = new Int32Array(n), z = new Float32Array(n + 1);
  let k = 0;
  z[0] = -1e20;
  z[1] = 1e20;
  for (let q = 1; q < n; q++) {
    let s;
    do {
      s = (f[q] + q * q - f[v[k]] - v[k] * v[k]) / (2 * (q - v[k]));
    } while (s <= z[k] && --k >= 0);
    v[++k] = q;
    z[k] = s;
    z[k + 1] = 1e20;
  }
  k = 0;
  for (let q = 0; q < n; q++) {
    while (z[k + 1] < q) k++;
    out[at + q * step] = (q - v[k]) ** 2 + f[v[k]];
  }
}

/** How far each pixel is inside the letters of the name (negative outside), for the chrome. */
export function nameField(stacked: boolean) {
  const { W, H, px } = drawName(stacked);
  const pad = 60;
  const w = W + pad * 2, h = H + pad * 2;
  const dist = (inside: boolean) => {
    const d = new Float32Array(w * h).fill(inside ? 0 : 1e9);
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) if (px[(y * W + x) * 4 + 3] > 127) d[(y + pad) * w + x + pad] = inside ? 1e9 : 0;
    const line = new Float32Array(Math.max(w, h));
    for (let x = 0; x < w; x++) {
      for (let y = 0; y < h; y++) line[y] = d[y * w + x];
      edt(line, h, d, x, w);
    }
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) line[x] = d[y * w + x];
      edt(line, w, d, y * w, 1);
    }
    return d.map(Math.sqrt);
  };
  const a = dist(true), b = dist(false);
  // Blurred, so the corners soften and the slanted edges lose their pixel steps.
  const blur = (data: Float32Array, r: number) => {
  for (let pass = 0; pass < 3; pass++)
    for (const [step, len] of [[1, w], [w, h]]) {
      const out = new Float32Array(w * h);
      for (let line = 0; line < (w * h) / len; line++) {
        const start = step === 1 ? line * w : line;
        const get = (i: number) => data[start + Math.min(len - 1, Math.max(0, i)) * step];
        let sum = 0;
        for (let i = -r; i <= r; i++) sum += get(i);
        for (let i = 0; i < len; i++) {
          out[start + i * step] = sum / (2 * r + 1);
          sum += get(i + r + 1) - get(i - r);
        }
      }
      data = out;
    }
    return data;
  };
  // Red is the outline. Green is the surface: a skin held at the outline and blown up, worked out at half size.
  const edge = blur(a.map((v, i) => v - b[i]), stacked ? 6 : 4).map((v) => v + 2);
  const hw = w >> 1, hh = h >> 1;
  const skin = new Float32Array(hw * hh);
  for (let pass = 0; pass < 140; pass++)
    for (let y = 1; y < hh - 1; y++)
      for (let x = 1; x < hw - 1; x++) {
        const i = y * hw + x;
        const e = Math.min(1, edge[y * 2 * w + x * 2] / 3 + 0.5);
        if (e > 0) skin[i] += e * 1.85 * ((skin[i - 1] + skin[i + 1] + skin[i - hw] + skin[i + hw] + 1) / 4 - skin[i]);
      }
  const face = blur(edge.map((_, i) => 8 * (skin[Math.min(hh - 1, Math.floor(i / w) >> 1) * hw + ((i % w) >> 1)] ?? 0)), 4);
  const data = new Float32Array(w * h * 2);
  for (let i = 0; i < w * h; i++) {
    data[i * 2] = edge[i];
    data[i * 2 + 1] = face[i];
  }
  return { w, h, W, H, data };
}

function letters(n: number, stacked: boolean) {
  const { W, H, px } = drawName(stacked);
  const ink = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && px[(Math.round(y) * W + Math.round(x)) * 4 + 3] > 128;
  const rnd = seeded(11);

  // The front is a honeycomb, as tight as two thirds of the beads allow.
  const comb = (d: number) => {
    const pts: number[][] = [];
    for (let row = 0, y = 0; y < H; y += d * 0.866, row++)
      for (let x = (row % 2) * d * 0.5; x < W; x += d) if (ink(x, y)) pts.push([x, y]);
    return pts;
  };
  let lo = 1.5, hi = 30;
  for (let k = 0; k < 14; k++) {
    const mid = (lo + hi) / 2;
    if (comb(mid).length > n * 0.66) lo = mid;
    else hi = mid;
  }
  const front = comb(hi);
  const rim: number[][] = [];
  for (let y = 0; y < H; y += 2)
    for (let x = 0; x < W; x += 2) if (ink(x, y) && !(ink(x - 3, y) && ink(x + 3, y) && ink(x, y - 3) && ink(x, y + 3))) rim.push([x, y]);

  const depth = 26;
  const pts = Array.from({ length: n }, (_, i) => {
    if (i < front.length) return [...front[i], depth];
    return [...rim[Math.floor(rnd() * rim.length)], depth * (1 - 2 * rnd())];
  });
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [pts[i], pts[j]] = [pts[j], pts[i]];
  }
  const out = new Float32Array(n * 4);
  pts.forEach(([x, y, z], i) => out.set([(x / W) * 2 - 1, (H / 2 - y) / (W / 2), z / (W / 2), 0], i * 4));
  return out;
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
    case "name":
      return letters(n, x === 2);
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
  name: [0, 0, 1],
  books: [-0.15, 0.1, 0.72],
  bars: [-0.35, 0.18, 0.64],
  window: [-0.4, 0.15, 0.64],
};
export const poseOf = (name: string) => poses[name.split(":")[0]] ?? [-0.45, 0.22, 0.74];
