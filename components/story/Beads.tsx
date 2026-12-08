"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import type * as Shapes from "./shapes";

const VERT = `#version 300 es
in vec4 a; in vec4 b; in float s;
uniform float T, time, aspect, scale, size, burst, shadow, force;
uniform vec2 off, ptr, hit, rot, level;
uniform float cars[6], chaos, bob;
out float vz; out float vw; out float vf;
float spk(float w, float lv){
  if(w>5.5) return 1.;
  if(w>3.5) return step((w-4.)*100.+.01, lv);
  if(w>1.5){ float m=0.; for(int i=0;i<6;i++){ float d=abs(fract(w-2.-cars[i]+.5)-.5); m=max(m, 1.-smoothstep(.009,.013,d)); } return m; }
  return step(.5,w);
}
vec3 place(vec4 v, float lv){
  if(v.w<5.5) return v.xyz;
  float lon=atan(v.x,v.z), lat=radians(66.5-2.*lv+2.5*sin(lon*9.+time*.5)+4.*cos(lon+1.2)), r=1.03+(v.w-6.)*(1.+lv*.09);
  return r*vec3(cos(lat)*sin(lon), sin(lat), cos(lat)*cos(lon));
}
void main(){
  float k = smoothstep(s*.4, s*.4+.6, T);
  vec3 p = mix(place(a,level.x), place(b,level.y), k);
  float m = sin(k*3.14159);
  p += m*chaos*vec3(sin(s*91.), cos(s*57.), sin(s*133.));
  p += .006*vec3(sin(time*1.3+s*40.), cos(time*1.1+s*70.), 0.);
  vw = mix(spk(a.w,level.x), spk(b.w,level.y), k);
  vf = mix(step(a.w,-.5), step(b.w,-.5), k);
  float cy=cos(rot.x), sy=sin(rot.x), cx=cos(rot.y), sx=sin(rot.y);
  p.xz = mat2(cy,-sy,sy,cy)*p.xz;
  p.yz = mat2(cx,sx,-sx,cx)*p.yz;
  p *= scale;
  float per = 3.6/(3.6-p.z);
  vec2 q = p.xy*per + off; q.y += bob;
  vec2 d = q-ptr; float l = length(d)+1e-4;
  q += d/l*smoothstep(.36,0.,l)*.2*force;
  d = q-hit; l = length(d)+1e-4;
  q += d/l*burst*(.25+s)*exp(-l*1.1);
  vz = p.z;
  if(shadow>.5) q += vec2(.07,-.11)*scale*(1.6-p.z*.4);
  gl_Position = vec4(q.x/aspect, q.y, clamp(-p.z*.4,-.98,.98), 1.);
  gl_PointSize = size*per*(.8+.45*fract(s*17.))*(1.+vw*.2)*(1.-vf*.45)*(shadow>.5?3.4:1.);
}`;

const FRAG = `#version 300 es
precision highp float;
in float vz; in float vw; in float vf;
uniform vec3 field, bead, spark; uniform float shadow;
out vec4 o;
void main(){
  vec2 c = gl_PointCoord*2.-1.; float r = dot(c,c);
  if(r>1.) discard;
  if(shadow>.5){ o = vec4(field*.45, .05*(1.-r)); return; }
  vec3 n = vec3(c.x,-c.y,sqrt(1.-r));
  float d = dot(n, normalize(vec3(-.45,.7,.6)));
  vec3 base = mix(bead, spark, clamp(vw,0.,1.));
  vec3 col = base*(.62+.5*d) + pow(max(d,0.),22.)*.5;
  col = mix(col, field, clamp(-vz*.8+.02,0.,.72));
  col = mix(col, field, vf*.6);
  o = vec4(col, 1.-smoothstep(.75,1.,r));
}`;

const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mix3 = (a: number[], b: number[], t: number) => a.map((v, i) => mix(v, b[i], t));

type Engine = { rescan: () => void; stop: () => void };

/**
 * The bead canvas. It lives in the root layout, so the same beads carry over
 * from page to page. Each `data-scene` section says what to draw through its
 * data attributes (shape, field, bead, spark, level, cars, bob); changing one
 * re-forms the beads. Opaque sections simply cover the canvas.
 */
export function Beads() {
  const ref = useRef<HTMLCanvasElement>(null);
  const engine = useRef<Engine | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    let dead = false;
    // Geometry loads after first paint; the text is readable without it.
    import("./shapes").then((shapes) => {
      if (dead || !ref.current) return;
      engine.current = start(ref.current, shapes);
      document.documentElement.dataset[engine.current ? "beads" : "nogl"] = "";
    });
    return () => {
      dead = true;
      engine.current?.stop();
    };
  }, []);

  useEffect(() => engine.current?.rescan(), [pathname]);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 h-[100lvh] w-full" />;
}

interface Look {
  shape: string;
  field: number[];
  bead: number[];
  spark: number[];
}
interface SceneState {
  el: HTMLElement;
  look: Look;
  /** Turned from its usual pose by this much (data-yaw). */
  yaw: number;
  /** Shape being left behind after a data-shape change, and when that began. */
  prev: string;
  since: number;
  level: number;
}

function start(canvas: HTMLCanvasElement, shapes: typeof Shapes): Engine | null {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: false });
  if (!gl) return null;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  const ac = new AbortController();
  const on = { signal: ac.signal, passive: true } as const;

  const prog = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    gl.attachShader(prog, sh);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.error("beads", gl.getProgramInfoLog(prog), ...(gl.getAttachedShaders(prog) ?? []).map((s) => gl.getShaderInfoLog(s)));
    return null;
  }
  gl.useProgram(prog);
  const u = (name: string) => gl.getUniformLocation(prog, name);
  const U = Object.fromEntries(
    ["T", "time", "aspect", "scale", "size", "burst", "shadow", "force", "off", "ptr", "hit", "rot", "field", "bead", "spark", "level", "chaos", "bob"].map((k) => [k, u(k)]),
  );

  const CARS = gl.getUniformLocation(prog, "cars");
  const N = window.innerWidth < 768 ? 5500 : 10000;
  const vbo = (d: Float32Array) => {
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW);
    return buf;
  };
  const bufs = new Map<string, WebGLBuffer | null>();
  const bufOf = (shape: string) => {
    if (!bufs.has(shape)) bufs.set(shape, vbo(shapes.makeShape(shape, N)));
    return bufs.get(shape)!;
  };
  const seeds = vbo(Float32Array.from({ length: N }, (_, i) => (i * 0.61803) % 1));
  const bind = (name: string, buf: WebGLBuffer | null, size: number) => {
    const loc = gl.getAttribLocation(prog, name);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
  };
  bind("s", seeds, 1);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

  const lookOf = (el: HTMLElement): Look => ({
    shape: el.dataset.shape!,
    field: rgb(el.dataset.field!),
    bead: rgb(el.dataset.bead!),
    spark: rgb(el.dataset.spark!),
  });
  let scenes: SceneState[] = [];
  /** What the beads were before this page: they fly from there into the new scene. */
  let carry: { look: Look; at: number } | null = null;
  let seen: Look | null = null;
  const rescan = () => {
    scenes = [...document.querySelectorAll<HTMLElement>("[data-scene]")].map((el) => {
      const look = lookOf(el);
      return { el, look, prev: look.shape, since: -1e9, level: 0, yaw: Number(el.dataset.yaw ?? 0) };
    });
    if (scenes.length) {
      carry = { look: seen ?? { ...scenes[0].look, shape: "dust" }, at: performance.now() };
      for (const s of scenes) bufOf(s.look.shape);
    }
    shown = -1;
    spinX = spinY = velX = velY = 0;
    wake();
  };

  let W = 1, H = 1, dpr = 1;
  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    wake();
  };

  const toScene = (e: PointerEvent): [number, number] => [(e.clientX / H) * 2 - W / H, 1 - (e.clientY / H) * 2];
  let target: [number, number] = [9, 9];
  let ptr: [number, number] = [9, 9];
  let hit: [number, number] = [0, 0];
  let hitAt = -1e9;
  let drag: { x: number; y: number; far: number } | null = null;
  let spinX = 0, spinY = 0, velX = 0, velY = 0;
  const free = (t: EventTarget | null) => {
    const el = t as Element;
    return !!el.closest?.("[data-scene]") && !el.closest("a,button,input,select,label,textarea,[data-nodrag]");
  };
  window.addEventListener("pointerdown", (e) => {
    if (!free(e.target) || still.matches || e.button) return;
    drag = { x: e.clientX, y: e.clientY, far: 0 };
    velX = velY = 0;
    if (e.pointerType === "mouse" && wide()) document.documentElement.dataset.dragging = "";
  }, on);
  window.addEventListener("pointermove", (e) => {
    target = toScene(e);
    if (ptr[0] > 8) ptr = target;
    if (drag) {
      velX = (e.clientX - drag.x) * 0.006;
      velY = e.pointerType === "mouse" ? (e.clientY - drag.y) * 0.004 : 0;
      spinX += velX;
      spinY = Math.max(-0.9, Math.min(0.9, spinY + velY));
      drag = { x: e.clientX, y: e.clientY, far: drag.far + Math.abs(velX) + Math.abs(velY) };
    }
    wake();
  }, on);
  let dragged = false;
  const release = (e: PointerEvent) => {
    dragged = !!drag && drag.far > 0.06;
    drag = null;
    delete document.documentElement.dataset.dragging;
    if (e.pointerType !== "mouse") target = ptr = [9, 9];
  };
  window.addEventListener("pointerup", release, on);
  window.addEventListener("pointercancel", release, on);
  document.documentElement.addEventListener("pointerleave", () => { target = ptr = [9, 9]; }, on);
  const burst = (at: [number, number]) => {
    if (still.matches) return;
    hit = at;
    hitAt = performance.now();
    wake();
  };
  window.addEventListener("beads:burst", () => burst(centre()), on);
  window.addEventListener("click", (e) => {
    if (!dragged && free(e.target)) burst(toScene(e as PointerEvent));
  }, on);

  const wide = () => W >= 1024;
  // html[data-portrait] centres the beads, for taking stills of them.
  const centre = (): [number, number] => "portrait" in document.documentElement.dataset ? [0, 0] : (wide() ? [(W / H) * 0.49, -0.06] : [0, 1 - (band()[0] + band()[1]) / H]);
  /** On phones, the pixels between the menu and the text. */
  const band = () => [70, Math.max(window.innerHeight - 475, 235)];

  let shown = -1;
  let raf = 0;
  let last = 0;
  let rx = 0, ry = 0;

  /** Continuous scene index, or null when opaque sections cover the canvas. */
  const position = () => {
    const vh = window.innerHeight;
    let pos = 0;
    let visible = false;
    scenes.forEach(({ el }, i) => {
      const r = el.getBoundingClientRect();
      if (r.top < vh && r.bottom > 0) visible = true;
      if (i) {
        const t = Math.min(1, Math.max(0, (0.95 - r.top / vh) / 0.85));
        if (t > 0) pos = i - 1 + t;
      }
      // Text animates in once its scene has arrived.
      const there = r.top < vh * 0.62;
      if (there !== "in" in el.dataset) {
        if (there) el.dataset.in = "";
        else delete el.dataset.in;
      }
    });
    return visible ? pos : null;
  };

  const carPos = new Float32Array(6);
  let lead = 0;
  let gaps = [0, 1, 2, 3, 4, 5].map((i) => i * 0.075);
  const driveCars = (mode: string | undefined, now: number, dt: number) => {
    lead += dt * 0.00007 * (mode === "safety" ? 0.35 : mode === "rain" ? 0.65 : 1);
    gaps = gaps.map((g, i) => {
      const wobble = Math.sin(now * 0.0007 + i * 2.1) * (mode === "rain" ? 0.05 : 0.018);
      return mix(g, i * (mode === "safety" ? 0.03 : mode === "rain" ? 0.11 : 0.075) + (mode === "safety" ? 0 : wobble), 1 - Math.exp(-dt / 900));
    });
    gaps.forEach((g, i) => { carPos[i] = (((lead - g) % 1) + 1) % 1; });
  };

  const draw = (now: number) => {
    raf = 0;
    const dt = Math.min(50, now - last || 16);
    last = now;
    if (!scenes.length || document.hidden) return;
    const pos = position();
    if (pos === null) return;
    const quiet = still.matches;
    if (shown < 0 || quiet || Math.abs(pos - shown) > 1.5) shown = quiet ? Math.round(pos) : pos;
    else shown = mix(shown, pos, 1 - Math.exp(-dt / 110));
    const at = Math.min(scenes.length - 1, Math.floor(shown));
    const i = scenes[at];
    const j = scenes[Math.min(scenes.length - 1, at + 1)];
    const near = scenes[Math.min(scenes.length - 1, Math.round(shown))];

    // Pick up whatever the page changed.
    for (const s of [i, j]) {
      const look = lookOf(s.el);
      if (look.shape !== s.look.shape) {
        s.prev = s.look.shape;
        s.since = now;
      }
      s.look = look;
      const lv = Number(s.el.dataset.level ?? 0);
      s.level = quiet ? lv : mix(s.level, lv, 1 - Math.exp(-dt / 160));
    }

    const ease = 1 - Math.exp(-dt / 90);
    if (target[0] < 8) ptr = [mix(ptr[0], target[0], ease), mix(ptr[1], target[1], ease)];
    const active = target[0] < 8 && !quiet;
    rx = mix(rx, active ? ptr[0] * 0.14 : 0, ease);
    ry = mix(ry, active ? -ptr[1] * 0.12 : 0, ease);
    if (!drag) {
      spinX += velX;
      velX *= Math.exp(-dt / 400);
      spinY *= Math.exp(-dt / 700);
      velY = 0;
      // Drift back to the pose the scene was composed for.
      const home = Math.round(spinX / (Math.PI * 2)) * Math.PI * 2;
      if (Math.abs(velX) < 0.004) spinX = mix(spinX, home, 1 - Math.exp(-dt / 1800));
    }

    let A = i.look, B = j.look, t = shown - at, lvA = i.level, lvB = j.level, chaos = 0.5;
    const age = (now - near.since) / 750;
    const swap = carry ? (now - carry.at) / 1300 : 1;
    if (carry && swap < 1 && !quiet) {
      A = carry.look;
      B = near.look;
      lvA = lvB = near.level;
      t = swap * swap * (3 - 2 * swap);
    } else if (age < 1 && !quiet) {
      A = { ...near.look, shape: near.prev };
      B = near.look;
      lvA = lvB = near.level;
      t = age * age * (3 - 2 * age);
      chaos = 0.12;
    }
    seen = t > 0.5 ? B : A;

    const spin = (l: Look, extra: number) => {
      const [yaw, pitch, scale] = shapes.poseOf(l.shape);
      return [yaw + extra + (l.shape === "globe" && !quiet ? now * 0.00012 : 0), pitch, scale];
    };
    const p = mix3(spin(A, A === i.look ? i.yaw : near.yaw), spin(B, B === j.look ? j.yaw : near.yaw), t * t * (3 - 2 * t));
    const c = centre();
    const fit = wide() ? Math.min(1, (W / H) * 0.6) : Math.min((W / H) * 0.92, ((band()[1] - band()[0]) / H) * 1.08);
    // Colours swap quickly: the halfway mix of two fields is mud.
    const c01 = Math.min(1, Math.max(0, (t - 0.38) / 0.24));
    const tint = c01 * c01 * (3 - 2 * c01);
    const field = mix3(A.field, B.field, tint);
    const x = (now - hitAt) / 170;
    driveCars(near.el.dataset.cars, now, quiet ? 0 : dt);

    gl.clearColor(field[0], field[1], field[2], 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    bind("a", bufOf(A.shape), 4);
    bind("b", bufOf(B.shape), 4);
    gl.uniform1f(U.T, t);
    gl.uniform1f(U.time, quiet ? 0 : (now / 1000) % 1000);
    gl.uniform1f(U.aspect, W / H);
    gl.uniform1f(U.scale, p[2] * fit);
    gl.uniform1f(U.size, 0.034 * Math.sqrt(10000 / N) * p[2] * fit * (H / 2) * dpr);
    gl.uniform1f(U.burst, x < 14 ? 1.3 * x * Math.exp(1 - x) : 0);
    gl.uniform1f(U.force, quiet ? 0 : 1);
    gl.uniform1f(U.chaos, chaos);
    gl.uniform1f(U.bob, near.el.dataset.bob && !quiet ? Math.abs(Math.sin(now * 0.011)) * 0.16 * fit : 0);
    gl.uniform1fv(CARS, carPos);
    gl.uniform2f(U.level, lvA, lvB);
    gl.uniform2f(U.off, c[0], c[1]);
    gl.uniform2f(U.ptr, drag ? 9 : ptr[0], ptr[1]);
    gl.uniform2f(U.hit, hit[0], hit[1]);
    gl.uniform2f(U.rot, p[0] + rx + spinX, p[1] + ry + spinY);
    gl.uniform3fv(U.field, field);
    gl.uniform3fv(U.bead, mix3(A.bead, B.bead, tint));
    gl.uniform3fv(U.spark, mix3(A.spark, B.spark, tint));

    gl.uniform1f(U.shadow, 1);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    gl.enable(gl.BLEND);
    gl.drawArrays(gl.POINTS, 0, N / 2);
    gl.uniform1f(U.shadow, 0);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    gl.disable(gl.BLEND);
    gl.drawArrays(gl.POINTS, 0, N);

    if (!quiet) wake();
  };
  // Reduced motion draws on demand, so watch for scenes changing under it.
  const watch = new MutationObserver(() => wake());
  watch.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["data-shape", "data-level"] });
  const wake = () => {
    if (!raf) raf = requestAnimationFrame(draw);
  };

  window.addEventListener("resize", resize, on);
  window.addEventListener("scroll", wake, on);
  document.addEventListener("visibilitychange", wake, on);
  still.addEventListener("change", wake, on);
  canvas.addEventListener("webglcontextlost", () => { document.documentElement.dataset.nogl = ""; }, on);
  resize();
  rescan();

  const stop = () => {
    ac.abort();
    watch.disconnect();
    cancelAnimationFrame(raf);
    for (const b of [...bufs.values(), seeds]) gl.deleteBuffer(b);
    gl.deleteProgram(prog);
  };
  return { rescan, stop };
}
