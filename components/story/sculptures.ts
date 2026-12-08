import { seeded } from "@/lib/utils";

/*
 * One bead sculpture per project, put together from a few sampled solids.
 * A part is [share of the beads, point sampler, spark?].
 */
type P = [number, number, number];
type Rnd = () => number;
type Part = [number, (rnd: Rnd) => P, boolean?];

const TAU = Math.PI * 2;
const spin = ([x, y, z]: P, a: number): P => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), z];
const move = ([x, y, z]: P, [a, b, c]: P): P => [x + a, y + b, z + c];

/** Box surface; `rot` turns it about z. */
const box = (c: P, h: P, rot = 0) => (rnd: Rnd): P => {
  const areas = [h[1] * h[2], h[0] * h[2], h[0] * h[1]];
  let f = rnd() * (areas[0] + areas[1] + areas[2]);
  const face = f < areas[0] ? 0 : (f -= areas[0]) < areas[1] ? 1 : 2;
  const p: P = [0, 1, 2].map((k) => (k === face ? (rnd() < 0.5 ? -1 : 1) : rnd() * 2 - 1) * h[k]) as P;
  return move(spin(p, rot), c);
};
/** Ellipsoid; `from` keeps only the part above that height (-1..1). */
const ball = (c: P, r: P | number, from = -1) => (rnd: Rnd): P => {
  const R = typeof r === "number" ? [r, r, r] : r;
  const y = from + rnd() * (1 - from);
  const a = rnd() * TAU;
  const s = Math.sqrt(1 - y * y);
  return [c[0] + Math.cos(a) * s * R[0], c[1] + y * R[1], c[2] + Math.sin(a) * s * R[2]];
};
/** Cylinder standing on y, radius r at the bottom and r2 at the top. */
const cyl = (c: P, r: number, h: number, rot = 0, r2 = r) => (rnd: Rnd): P => {
  const a = rnd() * TAU;
  const cap = rnd() < 0.3;
  const t = cap ? Math.round(rnd()) : rnd();
  const R = (r + (r2 - r) * t) * (cap ? Math.sqrt(rnd()) : 1);
  return move(spin([Math.cos(a) * R, (t * 2 - 1) * h, Math.sin(a) * R], rot), c);
};
/** Ring facing the viewer, tipped by `tip` about x. */
const ring = (c: P, R: number, r: number, tip = 0, arc = TAU) => (rnd: Rnd): P => {
  const a = rnd() * arc;
  const b = rnd() * TAU;
  const d = R + Math.cos(b) * r;
  const y = Math.sin(a) * d;
  const z = Math.sin(b) * r;
  return [c[0] + Math.cos(a) * d, c[1] + y * Math.cos(tip) - z * Math.sin(tip), c[2] + y * Math.sin(tip) + z * Math.cos(tip)];
};
const tube = (pts: P[], r: number) => {
  const len = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1], p[2] - pts[i][2]));
  const total = len.reduce((a, b) => a + b, 0);
  return (rnd: Rnd): P => {
    let d = rnd() * total;
    let i = 0;
    while (i < len.length - 1 && d > len[i]) d -= len[i++];
    const t = d / len[i];
    return move([0, 1, 2].map((k) => pts[i][k] + (pts[i + 1][k] - pts[i][k]) * t) as P, ball([0, 0, 0], r)(rnd));
  };
};
/** Flat outline cut out of a slab of thickness 2*d. */
const slab = (pts: [number, number][], d: number, z = 0) => {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const inside = (x: number, y: number) =>
    pts.reduce((c, [ax, ay], i) => {
      const [bx, by] = pts[(i + 1) % pts.length];
      return ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax ? !c : c;
    }, false);
  return (rnd: Rnd): P => {
    if (rnd() < 0.25) {
      const i = Math.floor(rnd() * pts.length);
      const [ax, ay] = pts[i];
      const [bx, by] = pts[(i + 1) % pts.length];
      const t = rnd();
      return [ax + (bx - ax) * t, ay + (by - ay) * t, z + (rnd() * 2 - 1) * d];
    }
    for (let k = 0; k < 60; k++) {
      const x = x0 + rnd() * (x1 - x0);
      const y = y0 + rnd() * (y1 - y0);
      if (inside(x, y)) return [x, y, z + (rnd() < 0.5 ? -d : d)];
    }
    return [pts[0][0], pts[0][1], z];
  };
};
const arc = (n: number, f: (t: number) => P): P[] => Array.from({ length: n + 1 }, (_, i) => f(i / n));

const spiral = (x: number, turn: number) =>
  tube(arc(40, (t) => [x + Math.cos(t * 12 + turn) * t * 0.36, Math.sin(t * 12 + turn) * t * 0.36, 0.12]), 0.035);
/** A small bird seen from above, banked by `rot`. */
const flyer = (x: number, y: number, size: number, rot: number): Part[] => {
  const put = (f: (r: Rnd) => P) => (r: Rnd): P => {
    const [a, b, c] = spin(f(r), rot);
    return [x + a * size, y + b * size, c * size];
  };
  const wing = (s: number) => slab([[0.1 * s, 0.35], [0.7 * s, 0.6], [1.3 * s, 0.05], [0.75 * s, 0.2], [0.1 * s, -0.25]], 0.06);
  return [
    [size * 3, put(ball([0, 0, 0], [0.17, 0.62, 0.17]))],
    [size, put(ball([0, 0.66, 0.05], 0.15))],
    [size * 2.4, put(wing(1))],
    [size * 2.4, put(wing(-1))],
    [size, put(slab([[0, -0.4], [0.28, -0.9], [0, -0.78], [-0.28, -0.9]], 0.05)), true],
  ];
};
const person = (x: number, z: number, spark = false): Part[] => [
  [1, ball([x, 0.2, z], 0.15), spark],
  [2, ball([x, -0.4, z], [0.22, 0.42, 0.18], -0.5), spark],
];

export const sculptures: Record<string, Part[]> = {
  hook: [
    [3, tube([[0.3, 0.75, 0], ...arc(24, (t): P => [-0.12 + Math.cos(-t * 3.5) * 0.42, -0.45 + Math.sin(-t * 3.5) * 0.42, 0])], 0.075)],
    [1, tube([[-0.52, -0.3, 0], [-0.3, -0.38, 0]], 0.06)],
    [1, ring([0.3, 0.9, 0], 0.13, 0.05)],
    [1, tube([[0.3, 1.02, 0], [0.45, 1.6, 0]], 0.02)],
    [3, box([-0.12, -0.5, 0.05], [0.34, 0.22, 0.03], 0.25), true],
  ],
  gavel: [
    [4, cyl([0.1, 0.42, 0], 0.3, 0.46, 0.9)],
    [1.2, cyl([-0.28, 0.72, 0], 0.34, 0.06, 0.9), true],
    [1.2, cyl([0.48, 0.12, 0], 0.34, 0.06, 0.9), true],
    [2, tube([[0.0, 0.3, 0], [-0.75, -0.65, 0]], 0.08)],
    [3, cyl([0.45, -0.75, 0], 0.5, 0.1)],
  ],
  bird: [
    [3, ball([0, 0, 0], [0.2, 0.62, 0.2])],
    [1, ball([0, 0.66, 0.05], 0.16)],
    [0.5, cyl([0, 0.87, 0.05], 0.06, 0.1, 0, 0.005), true],
    [3, slab([[0.1, 0.35], [0.7, 0.6], [1.3, 0.15], [0.75, 0.2], [0.1, -0.2]], 0.04)],
    [3, slab([[-0.1, 0.35], [-0.7, 0.6], [-1.3, 0.15], [-0.75, 0.2], [-0.1, -0.2]], 0.04)],
    [1, slab([[0, -0.4], [0.3, -0.95], [0, -0.82], [-0.3, -0.95]], 0.03), true],
  ],
  flock: [[0.4, 0.4, 0.6], [-0.48, 0.52, 0.44], [0.5, -0.5, 0.44], [-1.15, 0.45, 0.34], [0.4, -1.15, 0.34]].flatMap(([x, y, k]) => flyer(x, y, k, -0.6)),
  virus: [
    [6, ball([0, 0, 0], 0.7)],
    ...Array.from({ length: 34 }, (_, i): Part[] => {
      const y = 1 - (2 * (i + 0.5)) / 34;
      const s = Math.sqrt(1 - y * y);
      const a = i * 2.39996;
      const d: P = [Math.cos(a) * s, y, Math.sin(a) * s];
      const out = (k: number) => d.map((v) => v * k) as P;
      return [[0.12, tube([out(0.7), out(0.95)], 0.03)], [0.16, ball(out(1), 0.085), true]];
    }).flat(),
  ],
  // The mainland US, roughly, with the places it may reach next.
  usa: [
    [7, slab([[-1.27, 0.72], [-1.2, 0.5], [-1.3, 0.1], [-1.22, -0.2], [-1.02, -0.4], [-0.85, -0.4], [-0.6, -0.5], [-0.45, -0.42], [-0.28, -0.62], [-0.05, -0.85], [0, -0.6], [0.2, -0.48], [0.45, -0.52], [0.7, -0.44], [0.88, -0.86], [0.98, -0.75], [0.86, -0.36], [1.02, -0.1], [1.02, 0.15], [1.2, 0.36], [1.34, 0.62], [1.24, 0.76], [1.08, 0.5], [0.85, 0.38], [0.66, 0.24], [0.52, 0.55], [0.3, 0.6], [0.1, 0.74]], 0.07)],
    ...[[-1.02, -0.08, 0.17], [-1.1, 0.5, 0.14], [0.05, 0.4, 0.15], [0.2, 0.1, 0.1], [0.82, 0.05, 0.1], [-0.6, 0.25, 0.08]].map(([x, y, r]): Part => [r * 7, ball([x, y, 0.1], r), true]),
  ],
  twins: [
    [4, box([-0.55, 0.2, 0], [0.46, 0.46, 0.07])],
    [4, box([0.55, -0.2, 0], [0.46, 0.46, 0.07])],
    [2, spiral(-0.55, 0), true],
    [2, spiral(0.55, 2.2), true],
  ].map(([w, f, s], i) => [w, (r: Rnd) => move((f as (r: Rnd) => P)(r), i === 2 ? [0, 0.2, 0] : i === 3 ? [0, -0.2, 0] : [0, 0, 0]), s] as Part),
  books: [
    ...[0.62, 0.8, 0.7, 0.85, 0.6, 0.75].map((h, i): Part => [2, box([-1 + i * 0.27, -0.75 + h, 0], [0.1, h, 0.2])]),
    [2.2, box([0.78, 0, 0.05], [0.1, 0.76, 0.2], 0.32), true],
    [2, box([0, -0.83, 0], [1.2, 0.05, 0.25])],
  ],
  house: [
    [5, box([0, -0.4, 0], [0.62, 0.45, 0.5])],
    [4, (r) => { const p = slab([[-0.8, 0.05], [0, 0.72], [0.8, 0.05]], 0.55)(r); return r() < 0.5 ? p : [p[0], 0.72 - Math.abs(p[0]) * 0.84, (r() * 2 - 1) * 0.55]; }],
    [1, box([0.42, 0.65, 0], [0.1, 0.24, 0.1])],
    ...[0, 1, 2].map((k): Part => [0.8, tube(arc(16, (t) => [0.2 + k * 0.2 + Math.sin(t * 8) * 0.06, 0.95 + t * 0.5, 0]), 0.03), true]),
    [0.8, box([0, -0.5, 0.52], [0.14, 0.3, 0.03]), true],
  ],
  jar: [
    [6, cyl([0, -0.25, 0], 0.55, 0.6)],
    [1, cyl([0, 0.44, 0], 0.46, 0.08)],
    [2, cyl([0, 0.64, 0], 0.5, 0.14), true],
    [1.4, (r) => { const a = 0.9 + r() * 1.35; return [Math.cos(a) * 0.58, -0.25 + (r() - 0.5) * 0.6, Math.sin(a) * 0.58]; }, true],
  ],
  clock: [
    [5, ring([0, 0, 0], 0.9, 0.12)],
    ...Array.from({ length: 12 }, (_, i): Part => [0.25, ball([Math.sin((i / 12) * TAU) * 0.68, Math.cos((i / 12) * TAU) * 0.68, 0], 0.055)]),
    [1.2, tube([[0, 0, 0.05], [0, 0.55, 0.05]], 0.06), true],
    [1, tube([[0, 0, 0.1], [0.36, -0.2, 0.1]], 0.07), true],
    [0.5, ball([0, 0, 0.08], 0.11)],
    [0.7, ball([-0.62, 0.95, 0], 0.22)],
    [0.7, ball([0.62, 0.95, 0], 0.22)],
  ],
  lightning: [
    [5, slab([[0.15, 1.1], [-0.6, -0.1], [-0.05, -0.1], [-0.25, -1.1], [0.6, 0.25], [0.05, 0.25], [0.4, 1.1]], 0.13), true],
    [3, ring([0, 0, 0], 1.05, 0.07, 0.35)],
  ],
  ship: [
    [5, (r) => { const p = slab([[-1.1, -0.25], [1.2, -0.25], [0.9, -0.75], [-0.9, -0.75]], 0.36)(r); return p; }],
    ...[-0.5, -0.1, 0.3].flatMap((x, i): Part[] => [[1.2, box([x, -0.06, 0], [0.18, 0.17, 0.3])], [1.2, box([x, 0.3, 0], [0.18, 0.17, 0.3]), i === 1]]),
    [1.6, box([0.8, 0.15, 0], [0.16, 0.4, 0.28])],
    ...[0, 1].map((k): Part => [1, ball([0.85 - k * 0.3, 0.85 + k * 0.2, 0], 0.14 + k * 0.07), true]),
  ],
  bunting: [
    [1, tube(arc(20, (t) => [-1.25 + t * 2.5, 0.75 - Math.sin(t * Math.PI) * 0.4, 0]), 0.03)],
    ...Array.from({ length: 5 }, (_, i): Part => {
      const t = (i + 0.5) / 5;
      const x = -1.25 + t * 2.5;
      const y = 0.75 - Math.sin(t * Math.PI) * 0.4;
      return [2, slab([[x - 0.22, y], [x + 0.22, y], [x, y - 0.62]], 0.03, 0.05), i % 2 === 1];
    }),
    [1, tube(arc(20, (t) => [-1.25 + t * 2.5, -0.15 - Math.sin(t * Math.PI) * 0.25, -0.3]), 0.02)],
    ...Array.from({ length: 4 }, (_, i): Part => [1, slab([[-0.95 + i * 0.6, -0.32], [-0.6 + i * 0.6, -0.32], [-0.78 + i * 0.6, -0.8]], 0.03, -0.3), i % 2 === 0]),
  ],
  burger: [
    [5, ball([0, 0.12, 0], [0.88, 0.68, 0.88], 0)],
    [2.5, ring([0, 0.06, 0], 0.82, 0.1, Math.PI / 2), true],
    [3, cyl([0, -0.14, 0], 0.84, 0.12)],
    [1.2, (r) => { const a = r() * TAU; return [Math.cos(a) * 0.92, -0.3 + Math.sin(a * 9) * 0.06, Math.sin(a) * 0.92]; }, true],
    [3, cyl([0, -0.5, 0], 0.8, 0.16, 0, 0.88)],
  ],
  shield: [
    [6, slab([[0, 1.05], [0.8, 0.75], [0.78, 0.05], [0.5, -0.6], [0, -1.05], [-0.5, -0.6], [-0.78, 0.05], [-0.8, 0.75]], 0.13)],
    [2, tube([[-0.36, 0.05, 0.22], [-0.08, -0.28, 0.22], [0.42, 0.42, 0.22]], 0.085), true],
  ],
  pulse: [
    [4, ring([-0.1, 0.15, 0], 0.72, 0.09)],
    [2, tube([[0.42, -0.4, 0], [0.95, -0.95, 0]], 0.12)],
    [2.4, tube([[-0.95, 0.1, 0.1], [-0.45, 0.1, 0.1], [-0.3, 0.35, 0.1], [-0.12, -0.35, 0.1], [0.06, 0.75, 0.1], [0.22, 0.0, 0.1], [0.35, 0.1, 0.1], [0.75, 0.1, 0.1]], 0.05), true],
  ],
  orbit: [
    [4, ball([0, 0, 0], 0.48)],
    [1.6, ring([0, 0, 0], 0.85, 0.03, 1.25)],
    [1.8, ring([0, 0, 0], 1.1, 0.03, 1.05)],
    [0.9, ball([0.85, 0, 0], 0.15), true],
    [0.9, ball([-0.78, 0.39, 0.67], 0.13), true],
    [0.6, ball([0.4, -0.5, -0.86], 0.11), true],
  ],
  mic: [
    [4, ball([0, 0.45, 0], [0.36, 0.55, 0.36])],
    [1, ring([0, 0.4, 0], 0.37, 0.05, Math.PI / 2), true],
    [1.6, tube(arc(20, (t) => [Math.cos(Math.PI + t * Math.PI) * 0.56, 0.3 + Math.sin(Math.PI + t * Math.PI) * 0.56, 0]), 0.055)],
    [1, tube([[0, -0.26, 0], [0, -0.8, 0]], 0.06)],
    [1.4, cyl([0, -0.86, 0], 0.42, 0.06)],
    ...[0.85, 1.1].flatMap((R): Part[] => [[0.6, ring([0, 0.45, 0], R, 0.03, 0, 0.7), true], [0.6, (r) => { const p = ring([0, 0, 0], R, 0.03, 0, 0.7)(r); return [-p[0], p[1] + 0.45, p[2]]; }, true]]),
  ],
  candles: [0.1, -0.25, 0.05, 0.3, 0.1, 0.5].flatMap((y, i): Part[] => {
    const x = -1 + i * 0.4;
    const h = [0.3, 0.22, 0.35, 0.28, 0.2, 0.42][i];
    const down = i === 1 || i === 4;
    return [[2, box([x, y - 0.1, 0], [0.13, h, 0.13]), down], [0.5, tube([[x, y - 0.1 - h - 0.2, 0], [x, y - 0.1 + h + 0.22, 0]], 0.025), down]];
  }),
  bubble: [
    [6, ball([0, 0.2, 0], [1, 0.72, 0.4])],
    [1.2, slab([[-0.55, -0.3], [-0.1, -0.42], [-0.7, -0.95]], 0.12)],
    [1, box([0, 0.4, 0.42], [0.08, 0.26, 0.05]), true],
    [0.5, ball([0, -0.05, 0.44], 0.1), true],
  ],
  resume: [
    [3, box([0, 0, 0], [0.75, 1.02, 0.05])],
    [1, ball([-0.35, 0.6, 0.12], 0.2), true],
    ...[0.68, 0.52].map((y): Part => [0.5, box([0.25, y, 0.1], [0.3, 0.035, 0.03]), true]),
    ...[0.15, -0.05, -0.25, -0.45, -0.65].map((y, i): Part => [0.7, box([-0.05 - (i % 2) * 0.1, y, 0.1], [0.5 - (i % 2) * 0.1, 0.035, 0.03]), true]),
  ],
  people: [...person(-0.95, 0), ...person(-0.5, -0.2), ...person(-0.05, 0), ...person(0.35, -0.25), ...person(1.1, 0.35, true)],
  cap: [
    [5, (r) => { const p = box([0, 0, 0], [0.8, 0.8, 0.05], Math.PI / 4)(r); return [p[0], 0.25 + p[2], p[1] * 0.75]; }],
    [3, cyl([0, -0.12, 0], 0.5, 0.28)],
    [0.5, ball([0, 0.32, 0], 0.08), true],
    [0.8, tube([[0, 0.32, 0], [0.75, 0.3, 0.3], [0.8, -0.35, 0.32]], 0.03), true],
    [0.6, cyl([0.8, -0.5, 0.32], 0.1, 0.16), true],
  ],
  bars: [0.3, 0.5, 0.42, 0.7, 0.95].map((h, i): Part => [1 + h * 2, box([-0.9 + i * 0.45, -0.85 + h, 0], [0.16, h, 0.16]), i === 4]),
  climb: [
    [2, tube([[-1.15, 0.95, 0], [-1.15, -0.9, 0], [1.2, -0.9, 0]], 0.05)],
    [4, tube([[-1, -0.6, 0], [-0.55, -0.1, 0], [-0.25, -0.35, 0], [0.15, 0.2, 0], [0.4, 0, 0], [0.85, 0.65, 0]], 0.085), true],
    [1.6, slab([[1.1, 1.02], [1.06, 0.45], [0.62, 0.78]], 0.1), true],
    ...[[-0.55, -0.5], [-0.05, -0.55], [0.4, -0.45], [0.85, -0.15]].map(([x, top]): Part => [1.3, box([x, (top - 0.85) / 2, 0], [0.13, (top + 0.85) / 2, 0.13])]),
  ],
  wheel: [
    [3, ring([0, 0, 0], 0.85, 0.06)],
    ...Array.from({ length: 8 }, (_, i): Part => [1, ball([Math.sin((i / 8) * TAU) * 0.85, Math.cos((i / 8) * TAU) * 0.85, 0], 0.19), i === 1]),
    [3, box([0, 0, 0], [0.3, 0.4, 0.05])],
    ...[0.18, 0, -0.18].map((y): Part => [0.4, box([0, y, 0.09], [0.19, 0.03, 0.02]), true]),
  ],
  window: [
    [3, box([0, 0, 0], [1.1, 0.75, 0.06])],
    [1, box([0, 0.62, 0.08], [1.1, 0.12, 0.05]), true],
    [1, ball([0, -0.1, 0.25], 0.32), true],
  ],
};

export function sculpt(parts: Part[], n: number) {
  const out = new Float32Array(n * 4);
  const rnd = seeded(11);
  const total = parts.reduce((a, p) => a + p[0], 0);
  const ends = parts.map((_, i) => parts.slice(0, i + 1).reduce((a, p) => a + p[0], 0) / total);
  for (let i = 0; i < n; i++) {
    const k = Math.min(parts.length - 1, ends.findIndex((e) => i / n < e));
    const [, f, spark] = parts[k];
    out.set([...f(rnd), spark ? 1 : 0], i * 4);
  }
  return out;
}
