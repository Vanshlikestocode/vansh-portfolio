"use client";

import { useEffect, useRef } from "react";
import type { Scene } from "@/data/scenes";
import type * as Shapes from "./shapes";

const VERT = `#version 300 es
in vec4 a; in vec4 b; in float s;
uniform float T, time, aspect, scale, size, burst, shadow, force;
uniform vec2 off, ptr, hit, rot;
out float vz; out float vw; out float vf;
void main(){
  float k = smoothstep(s*.4, s*.4+.6, T);
  vec3 p = mix(a.xyz, b.xyz, k);
  float m = sin(k*3.14159);
  p += m*.5*vec3(sin(s*91.), cos(s*57.), sin(s*133.));
  p += .006*vec3(sin(time*1.3+s*40.), cos(time*1.1+s*70.), 0.);
  vec3 ws = vec3(a.w, b.w, 0.);
  vec2 run = fract(vec2(a.w, b.w) - time*.07);
  vec2 sp = mix(step(.5, ws.xy), smoothstep(.93, .99, run) + smoothstep(.43,.49,run)*step(run,vec2(.5)), step(1.5, ws.xy));
  vw = mix(sp.x, sp.y, k);
  vf = mix(step(a.w,-.5), step(b.w,-.5), k);
  float cy=cos(rot.x), sy=sin(rot.x), cx=cos(rot.y), sx=sin(rot.y);
  p.xz = mat2(cy,-sy,sy,cy)*p.xz;
  p.yz = mat2(cx,sx,-sx,cx)*p.yz;
  p *= scale;
  float per = 3.6/(3.6-p.z);
  vec2 q = p.xy*per + off;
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

/**
 * The bead canvas, fixed behind the page. Sections marked `data-scene` line up
 * with `scenes`; scrolling from one to the next re-forms the beads. Opaque
 * sections simply cover it.
 */
export function Beads({ scenes }: { scenes: Scene[] }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    let stop = () => {};
    let dead = false;
    // Geometry loads after first paint; the text is readable without it.
    import("./shapes").then((shapes) => {
      if (dead) return;
      const end = start(canvas, scenes, shapes);
      if (end) stop = end;
      else document.documentElement.dataset.nogl = "";
    });
    return () => {
      dead = true;
      stop();
    };
  }, [scenes]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 h-[100lvh] w-full"
    />
  );
}

function start(canvas: HTMLCanvasElement, scenes: Scene[], shapes: typeof Shapes) {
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
    ["T", "time", "aspect", "scale", "size", "burst", "shadow", "force", "off", "ptr", "hit", "rot", "field", "bead", "spark"].map((k) => [k, u(k)]),
  );

  const N = window.innerWidth < 768 ? 5500 : 10000;
  const vbo = (d: Float32Array) => {
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW);
    return buf;
  };
  const bufs = new Map<string, WebGLBuffer | null>();
  for (const s of scenes) if (!bufs.has(s.shape)) bufs.set(s.shape, vbo(shapes.makeShape(s.shape, N)));
  const seeds = vbo(Float32Array.from({ length: N }, (_, i) => (i * 0.61803) % 1));
  const bind = (name: string, buf: WebGLBuffer | null, size: number) => {
    const loc = gl.getAttribLocation(prog, name);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
  };
  bind("s", seeds, 1);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

  const sections = [...document.querySelectorAll<HTMLElement>("[data-scene]")];
  const colours = scenes.map((s) => ({ field: rgb(s.field), bead: rgb(s.bead), spark: rgb(s.spark) }));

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
  window.addEventListener("pointermove", (e) => { target = toScene(e); if (ptr[0] > 8) ptr = target; wake(); }, on);
  document.documentElement.addEventListener("pointerleave", () => { target = ptr = [9, 9]; }, on);
  window.addEventListener("pointerup", (e) => { if (e.pointerType !== "mouse") target = ptr = [9, 9]; }, on);
  window.addEventListener("pointercancel", () => { target = ptr = [9, 9]; }, on);
  window.addEventListener("click", (e) => {
    if (still.matches) return;
    const el = e.target as Element;
    if (el.closest("a")) return;
    const five = el.closest("[data-five]");
    if (!five && !el.closest("[data-scene]")) return;
    hit = five ? centre() : toScene(e as PointerEvent);
    hitAt = performance.now();
    wake();
  }, on);

  const wide = () => W >= 1024;
  const centre = (): [number, number] => (wide() ? [(W / H) * 0.49, -0.06] : [0, 1 - (band()[0] + band()[1]) / H]);
  /** On phones, the pixels between the menu and the text. */
  const band = () => [70, Math.max(window.innerHeight - 440, 235)];

  let shown = -1;
  let raf = 0;
  let last = 0;
  let rx = 0, ry = 0;

  /** Continuous scene index, or null when opaque sections cover the canvas. */
  const position = () => {
    const vh = window.innerHeight;
    let pos = 0;
    let visible = false;
    sections.forEach((el, i) => {
      const r = el.getBoundingClientRect();
      if (r.top < vh && r.bottom > 0) visible = true;
      if (i) {
        const t = Math.min(1, Math.max(0, (0.95 - r.top / vh) / 0.85));
        if (t > 0) pos = i - 1 + t;
      }
    });
    return visible ? pos : null;
  };

  const draw = (now: number) => {
    raf = 0;
    const dt = Math.min(50, now - last || 16);
    last = now;
    const pos = position();
    if (pos === null || document.hidden) return;
    const quiet = still.matches;
    if (shown < 0 || quiet || Math.abs(pos - shown) > 1.5) shown = quiet ? Math.round(pos) : pos;
    else shown = mix(shown, pos, 1 - Math.exp(-dt / 110));
    const i = Math.min(scenes.length - 1, Math.floor(shown));
    const j = Math.min(scenes.length - 1, i + 1);
    const t = shown - i;
    const ease = 1 - Math.exp(-dt / 90);
    if (target[0] < 8) ptr = [mix(ptr[0], target[0], ease), mix(ptr[1], target[1], ease)];
    const active = target[0] < 8 && !quiet;
    rx = mix(rx, active ? ptr[0] * 0.14 : 0, ease);
    ry = mix(ry, active ? -ptr[1] * 0.12 : 0, ease);

    const spin = (s: Scene) => {
      const [yaw, pitch, scale] = shapes.pose[s.shape];
      return [yaw + (s.shape === "globe" && !quiet ? now * 0.00012 : 0), pitch, scale];
    };
    const p = mix3(spin(scenes[i]), spin(scenes[j]), t * t * (3 - 2 * t));
    const c = centre();
    const fit = wide() ? Math.min(1, (W / H) * 0.6) : Math.min((W / H) * 0.92, ((band()[1] - band()[0]) / H) * 1.08);
    // Colours swap quickly: the halfway mix of two fields is mud.
    const c01 = Math.min(1, Math.max(0, (t - 0.38) / 0.24));
    const tint = c01 * c01 * (3 - 2 * c01);
    const field = mix3(colours[i].field, colours[j].field, tint);
    const x = (now - hitAt) / 170;

    gl.clearColor(field[0], field[1], field[2], 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    bind("a", bufs.get(scenes[i].shape)!, 4);
    bind("b", bufs.get(scenes[j].shape)!, 4);
    gl.uniform1f(U.T, t);
    gl.uniform1f(U.time, quiet ? 0 : (now / 1000) % 1000);
    gl.uniform1f(U.aspect, W / H);
    gl.uniform1f(U.scale, p[2] * fit);
    gl.uniform1f(U.size, 0.034 * Math.sqrt(10000 / N) * p[2] * fit * (H / 2) * dpr);
    gl.uniform1f(U.burst, x < 14 ? 1.3 * x * Math.exp(1 - x) : 0);
    gl.uniform1f(U.force, quiet ? 0 : 1);
    gl.uniform2f(U.off, c[0], c[1]);
    gl.uniform2f(U.ptr, ptr[0], ptr[1]);
    gl.uniform2f(U.hit, hit[0], hit[1]);
    gl.uniform2f(U.rot, p[0] + rx, p[1] + ry);
    gl.uniform3fv(U.field, field);
    gl.uniform3fv(U.bead, mix3(colours[i].bead, colours[j].bead, tint));
    gl.uniform3fv(U.spark, mix3(colours[i].spark, colours[j].spark, tint));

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
  const wake = () => {
    if (!raf) raf = requestAnimationFrame(draw);
  };

  window.addEventListener("resize", resize, on);
  window.addEventListener("scroll", wake, on);
  document.addEventListener("visibilitychange", wake, on);
  still.addEventListener("change", wake, on);
  canvas.addEventListener("webglcontextlost", () => { document.documentElement.dataset.nogl = ""; }, on);
  resize();

  return () => {
    ac.abort();
    cancelAnimationFrame(raf);
    for (const b of [...bufs.values(), seeds]) gl.deleteBuffer(b);
    gl.deleteProgram(prog);
  };
}
