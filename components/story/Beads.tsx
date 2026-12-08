"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { feel } from "@/lib/feel";
import type * as Shapes from "./shapes";

const VERT = `#version 300 es
in vec4 a; in vec4 b; in float s;
uniform float T, time, aspect, scale, size, burst, shadow, force;
uniform vec2 off, ptr, hit, rot, level;
uniform float cars[6], chaos;
uniform highp sampler2D lights;
out float vz; out float vw; out float vf; out float vs; out float vy;
// Beads of the net carry the number of their neuron, whose light is in a small texture.
float own(float w){
  if(w>-9.) return w;
  int n=int(-w-9.5); float v=texelFetch(lights, ivec2(n%128,n/128), 0).r;
  return v==0. ? -1. : v;
}
float spk(float w, float lv){
  if(w>5.5) return 1.;
  if(w>3.5) return step((w-4.)*100.+.01, lv);
  if(w>1.5){ float m=0.; for(int i=0;i<6;i++){ float d=abs(fract(w-2.-cars[i]+.5)-.5); m=max(m, 1.-smoothstep(.009,.013,d)); } return m; }
  return clamp(w,0.,1.);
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
  float aw=own(a.w), bw=own(b.w);
  vw = mix(spk(aw,level.x), spk(bw,level.y), k);
  vf = mix(step(aw,-.5), step(bw,-.5), k);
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
  vs = s; vy = p.y;
  gl_Position = vec4(q.x/aspect, q.y, clamp(-p.z*.4,-.98,.98), 1.);
  gl_PointSize = size*per*(.8+.45*fract(s*17.))*(1.+vw*.2)*(1.-vf*.45)*(shadow>.5?16.:1.);
}`;

const FRAG = `#version 300 es
precision highp float;
in float vz; in float vw; in float vf; in float vs; in float vy;
uniform vec3 field, bead, spark; uniform float shadow, time, dim;
out vec4 o;
void main(){
  vec2 c = gl_PointCoord*2.-1.; float r = dot(c,c);
  if(r>1.) discard;
  float w = clamp(vw,0.,1.);
  vec3 deep = field*field*.09 + vec3(.022,.014,.04);
  // First pass: the light thrown off by each bead.
  if(shadow>.5){ float g=(1.-r)*(1.-r); o = vec4(mix(bead*.3,spark,w), g*mix(.042,.033,w)*(1.-vf)*(1.-dim)); return; }
  vec3 n = vec3(c.x,-c.y,sqrt(1.-r));
  vec3 base = mix(bead, spark, w);
  float key = max(dot(n, normalize(vec3(-.5,.75,.55))),0.);
  float fres = pow(1.-n.z, 2.2);
  // Thin-film colour, like the skin of a soap bubble.
  vec3 film = .5+.5*cos(6.2832*(fres*.7 + vz*.55 + vy*.45 + n.y*.18 - time*.06 + vec3(0.,.33,.67)));
  // Two studio softboxes mirrored in the bead.
  vec3 rf = reflect(vec3(0.,0.,-1.), n);
  float box = smoothstep(.55,.8,rf.y)*smoothstep(.75,.35,abs(rf.x+.2)) + .5*smoothstep(.7,.9,-rf.x)*smoothstep(.5,.1,abs(rf.y));
  vec3 col = base*base*(.12+1.05*key) + film*(.34+1.2*fres)*mix(base,vec3(1.),.25) + box*.38 + field*fres*.9;
  col = mix(col, spark*(.35+.75*key), w*.45);
  col *= .92+.16*fract(vs*31.);
  col = mix(col, deep, clamp(-vz*.75+.02,0.,.8));
  col = mix(col, deep*1.6+field*.08, vf*.7);
  col = mix(col, deep+field*.05, dim);
  o = vec4(col, 1.-smoothstep(.72,1.,r));
}`;

const BG_VERT = `#version 300 es
void main(){ vec2 p = vec2(gl_VertexID==1?3.:-1., gl_VertexID==2?3.:-1.); gl_Position = vec4(p,0.,1.); }`;

/** The room: deep colour, slow silk of light behind the sculpture, drawn small. */
const BG_FRAG = `#version 300 es
precision highp float;
uniform vec3 field; uniform vec2 res, off, ptr; uniform float time, dim, wide;
out vec4 o;
float silk(vec2 q){
  q *= 1.15;
  for(float i=1.;i<5.;i++) q += .55/i*sin(q.yx*i*1.55 + time*.11*i + vec2(0.,1.7*i));
  return .5+.5*sin(q.x*1.6+q.y*1.9);
}
void main(){
  vec2 p = (gl_FragCoord.xy*2.-res)/res.y;
  vec3 deep = field*field*.09 + vec3(.022,.014,.04);
  vec3 turn = mix(field, field.brg, .45);
  vec2 d = p-off;
  float glow = exp(-dot(d,d)*.75);
  float k = silk(p);
  vec3 col = deep + field*glow*.5 + turn*pow(k,5.)*(.05+.42*glow) + field.gbr*pow(1.-k,9.)*.16*glow;
  col += field*.10*exp(-7.*dot(p-ptr,p-ptr));
  // Keep the side the words are on quiet.
  float a = res.x/res.y;
  col *= wide>.5 ? mix(.62,1.,smoothstep(-a*.55,a*.18,p.x)) : mix(.5,1.,smoothstep(-.25,.45,p.y));
  col = mix(col, deep*1.1 + turn*pow(k,5.)*.06, dim);
  o = vec4(col,1.);
}`;

/** Puts the room on screen: it is all soft light, so it is drawn small and stretched. The grain hides the seams. */
const FILL_FRAG = `#version 300 es
precision highp float;
uniform sampler2D small; uniform vec2 res;
out vec4 o;
void main(){
  o = texture(small, gl_FragCoord.xy/res);
  o.rgb += (fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.018;
}`;

const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mix3 = (a: number[], b: number[], t: number) => a.map((v, i) => mix(v, b[i], t));

type Engine = { rescan: () => void; stop: () => void };

/**
 * The bead canvas. It lives in the root layout, so the same beads carry over
 * from page to page. Each `data-scene` section says what to draw through its
 * data attributes (shape, field, bead, spark, level, cars, wave); changing one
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
  /** Where its [data-slot] is, as [x, y, scale]; scenes without one get the usual spot. */
  slot?: number[];
}

function start(canvas: HTMLCanvasElement, shapes: typeof Shapes): Engine | null {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: false });
  if (!gl) return null;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  const ac = new AbortController();
  const on = { signal: ac.signal, passive: true } as const;

  const build = (vert: string, frag: string) => {
    const prog = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]] as const) {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      gl.attachShader(prog, sh);
    }
    gl.linkProgram(prog);
    if (gl.getProgramParameter(prog, gl.LINK_STATUS)) return prog;
    console.error("beads", gl.getProgramInfoLog(prog), ...(gl.getAttachedShaders(prog) ?? []).map((x) => gl.getShaderInfoLog(x)));
    return null;
  };
  const prog = build(VERT, FRAG);
  const room = build(BG_VERT, BG_FRAG);
  const fill = build(BG_VERT, FILL_FRAG);
  if (!prog || !room || !fill) return null;
  const at = (p: WebGLProgram, names: string[]) => Object.fromEntries(names.map((k) => [k, gl.getUniformLocation(p, k)]));
  const U = at(prog, ["T", "time", "aspect", "scale", "size", "burst", "shadow", "force", "off", "ptr", "hit", "rot", "field", "bead", "spark", "level", "chaos", "dim"]);
  const R = at(room, ["field", "res", "off", "ptr", "time", "dim", "wide"]);
  const fillRes = gl.getUniformLocation(fill, "res");
  gl.useProgram(fill);
  gl.uniform1i(gl.getUniformLocation(fill, "small"), 1);
  const small = gl.createTexture();
  const smallTo = gl.createFramebuffer();
  let sw = 1, sh = 1;
  const empty = gl.createVertexArray();
  const CARS = gl.getUniformLocation(prog, "cars");
  const N = window.innerWidth < 768 ? 8000 : 24000;
  const vbo = (d: Float32Array) => {
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW);
    return buf;
  };
  const bufs = new Map<string, WebGLBuffer | null>();
  const keep = (shape: string, beads: Float32Array) => {
    if (shape === "net") for (let i = 0; i < N; i++) beads[i * 4 + 3] = -10 - shapes.neuronOf(i, N);
    bufs.set(shape, vbo(beads));
  };
  const bufOf = (shape: string) => {
    if (!bufs.has(shape)) keep(shape, shapes.makeShape(shape, N));
    return bufs.get(shape)!;
  };
  const maker = new Worker(new URL("./shapes.worker.ts", import.meta.url));
  maker.addEventListener("message", ({ data }: MessageEvent<{ shape: string; beads: Float32Array }>) => {
    if (!ac.signal.aborted && !bufs.has(data.shape)) keep(data.shape, data.beads);
  });
  const seeds = vbo(Float32Array.from({ length: N }, (_, i) => (i * 0.61803) % 1));
  const bind = (name: string, buf: WebGLBuffer | null, size: number, every = 1) => {
    const loc = gl.getAttribLocation(prog, name);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, every * size * 4, 0);
  };
  bind("s", seeds, 1);

  // The doodle model's beads light up with its neurons, the early layers first.
  const cells = shapes.netLayers.reduce((a, b) => a + b, 0);
  const paces = [70, 110, 160, 220, 270, 320];
  const want = new Float32Array(cells);
  const lit = new Float32Array(cells);
  const lamps = new Uint8Array(128 * Math.ceil(cells / 128));
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.R8, 128, lamps.length / 128);
  const fire = (ms: number) => {
    let k = 0;
    shapes.netLayers.forEach((count, l) => {
      const ease = 1 - Math.exp(-ms / paces[l]);
      for (const end = k + count; k < end; k++) {
        lit[k] += (want[k] - lit[k]) * ease;
        // Zero means faded right back: wires with nothing going down them.
        lamps[k] = l === 4 && lit[k] < 0.12 ? 0 : 1 + Math.min(254, lit[k] * 254);
      }
    });
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 128, lamps.length / 128, gl.RED, gl.UNSIGNED_BYTE, lamps);
  };
  window.addEventListener("beads:net", (e) => {
    want.set((e as CustomEvent<Float32Array>).detail);
    wake();
  }, on);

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
      // Everything that may be needed later, so nothing has to be built in the middle of a change.
      const later = scenes.flatMap(({ el, look }) => [look.shape, ...(el.dataset.soon?.split(" ") ?? [])]);
      for (const shape of new Set(later)) if (!bufs.has(shape)) maker.postMessage({ shape, n: N });
    }
    shown = -1;
    spinX = spinY = velX = velY = 0;
    wake();
  };

  let dim = 0;
  let W = 1, H = 1, dpr = 1;
  /** How sharp to draw. Comes down until the screen keeps up. */
  let sharp = 1.5;
  let slow = 0, frames = 0;
  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, sharp);
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    const [w, h] = [Math.round(W * dpr), Math.round(H * dpr)];
    // Phones resize the window whenever the address bar moves, and setting a size wipes the canvas even if it's the same.
    if (canvas.width === w && canvas.height === h) return;
    canvas.width = w;
    canvas.height = h;
    [sw, sh] = [Math.ceil(w / 4), Math.ceil(h / 4)];
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, small);
    // Ten bits a colour: eight would show bands once stretched.
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB10_A2, sw, sh, 0, gl.RGBA, gl.UNSIGNED_INT_2_10_10_10_REV, null);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, smallTo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, small, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.activeTexture(gl.TEXTURE0);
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
    return !!el.closest?.("[data-scene]:not([data-dim])") && !el.closest("a,button,input,select,label,textarea,[data-nodrag]");
  };
  window.addEventListener("pointerdown", (e) => {
    if (!free(e.target) || still.matches || e.button) return;
    drag = { x: e.clientX, y: e.clientY, far: 0 };
    velX = velY = 0;
    if (e.pointerType === "mouse" && wide()) document.documentElement.dataset.dragging = "";
  }, on);
  window.addEventListener("pointermove", (e) => {
    // The beads leave a pen alone.
    target = (e.target as Element).closest?.("[data-nodrag]") ? [9, 9] : toScene(e);
    if (target[0] > 8) ptr = target;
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
    if (!dragged && free(e.target)) {
      burst(toScene(e as PointerEvent));
      feel("burst");
    }
  }, on);

  const wide = () => W >= 1024;
  // html[data-portrait] centres the beads, for taking stills of them.
  const centre = (): [number, number] => "portrait" in document.documentElement.dataset ? [0, 0] : (wide() ? [(W / H) * 0.49, -0.06] : [0, 1 - (band()[0] + band()[1]) / H]);
  /** On phones, the pixels between the menu and the text of the scene in view. */
  let textTop = Math.max(window.innerHeight - 475, 235);
  const band = () => [70, textTop];

  /** Where a scene's beads sit: [x, y, scale]. */
  const place = (s: SceneState) => s.slot ?? [...centre(), wide() ? Math.min(1, (W / H) * 0.6) : Math.min((W / H) * 0.92, ((band()[1] - band()[0]) / H) * 0.98)];
  const findSlot = (s: SceneState, ease: number) => {
    const el = s.el.querySelector("[data-slot]");
    if (!el) return;
    const r = el.getBoundingClientRect();
    // Measured against the text, which stays put while the scene is in view.
    const top = r.top - el.closest(".scene-text")!.getBoundingClientRect().top;
    const to = [((r.left + r.width / 2) / H) * 2 - W / H, 1 - ((top + r.height / 2) / H) * 2, (Math.min(r.width, r.height) / H) * (wide() ? 1.4 : 1.12)];
    // When its place moves, the sculpture glides over.
    s.slot = s.slot ? mix3(s.slot, to, ease) : to;
  };

  let shown = -1;
  let raf = 0;
  let last = 0;
  let rx = 0, ry = 0;

  /** Continuous scene index, or null when opaque sections cover the canvas. */
  const position = () => {
    // Not the window: that changes height with the address bar.
    const vh = H;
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
      if (r.top < vh * 0.62 && !("in" in el.dataset)) el.dataset.in = "";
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
    const gap = now - last;
    const dt = Math.min(50, gap || 16);
    last = now;
    if (gap < 150) {
      slow += gap;
      if (++frames === 45) {
        if (slow / frames > 20 && dpr > 1) {
          sharp = Math.max(1, dpr * 0.8);
          resize();
        }
        slow = frames = 0;
      }
    }
    if (!scenes.length || document.hidden) return;
    const pos = position();
    if (pos === null) return;
    const quiet = still.matches;
    if (shown < 0 || quiet || Math.abs(pos - shown) > 1.5) shown = quiet ? Math.round(pos) : pos;
    else shown = mix(shown, pos, 1 - Math.exp(-dt / 110));
    const k0 = Math.min(scenes.length - 1, Math.floor(shown));
    const i = scenes[k0];
    const j = scenes[Math.min(scenes.length - 1, k0 + 1)];
    const near = scenes[Math.min(scenes.length - 1, Math.round(shown))];

    // Pick up whatever the page changed.
    for (const s of [i, j]) {
      const look = lookOf(s.el);
      if (look.shape !== s.look.shape) {
        s.prev = s.look.shape;
        s.since = now;
      }
      s.look = look;
      findSlot(s, quiet ? 1 : 1 - Math.exp(-dt / 350));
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

    let A = i.look, B = j.look, t = shown - k0, lvA = i.level, lvB = j.level, chaos = 0.5;
    const age = (now - near.since) / 1400;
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
    const words = near.el.querySelector<HTMLElement>(".scene-text > *");
    if (words && !near.slot) textTop = mix(textTop, Math.max(235, words.offsetTop), quiet ? 1 : 1 - Math.exp(-dt / 220));
    const [cx, cy, fit] = mix3(place(A === i.look ? i : near), place(B === j.look ? j : near), t * t * (3 - 2 * t));
    const c = [cx, cy];
    // Colours swap quickly: the halfway mix of two fields is mud.
    const c01 = Math.min(1, Math.max(0, (t - 0.38) / 0.24));
    const tint = c01 * c01 * (3 - 2 * c01);
    const field = mix3(A.field, B.field, tint);
    const x = (now - hitAt) / 170;
    driveCars(near.el.dataset.cars, now, quiet ? 0 : dt);

    dim = mix(dim, Number(near.el.dataset.dim ?? 0), quiet ? 1 : 1 - Math.exp(-dt / 200));
    const time = quiet ? 0 : (now / 1000) % 1000;

    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, smallTo);
    gl.viewport(0, 0, sw, sh);
    gl.useProgram(room);
    gl.bindVertexArray(empty);
    gl.uniform3fv(R.field, field);
    gl.uniform2f(R.res, sw, sh);
    gl.uniform2f(R.off, c[0], c[1]);
    gl.uniform2f(R.ptr, ptr[0], ptr[1]);
    gl.uniform1f(R.time, time);
    gl.uniform1f(R.dim, dim);
    gl.uniform1f(R.wide, wide() ? 1 : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(fill);
    gl.uniform2f(fillRes, canvas.width, canvas.height);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindVertexArray(null);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    if (A.shape === "net" || B.shape === "net") fire(quiet ? 1e4 : dt);
    gl.useProgram(prog);
    gl.uniform1f(U.dim, dim);
    bind("a", bufOf(A.shape), 4);
    bind("b", bufOf(B.shape), 4);
    gl.uniform1f(U.T, t);
    gl.uniform1f(U.time, time);
    gl.uniform1f(U.aspect, W / H);
    gl.uniform1f(U.scale, p[2] * fit);
    gl.uniform1f(U.size, 0.034 * Math.sqrt(11500 / N) * p[2] * fit * (H / 2) * dpr);
    gl.uniform1f(U.burst, x < 14 ? 1.3 * x * Math.exp(1 - x) : 0);
    gl.uniform1f(U.force, quiet ? 0 : 1);
    gl.uniform1f(U.chaos, chaos);
    gl.uniform1fv(CARS, carPos);
    gl.uniform2f(U.level, lvA, lvB);
    gl.uniform2f(U.off, c[0], c[1]);
    gl.uniform2f(U.ptr, drag ? 9 : ptr[0], ptr[1]);
    gl.uniform2f(U.hit, hit[0], hit[1]);
    gl.uniform2f(U.rot, p[0] + rx + spinX, p[1] + ry + spinY);
    gl.uniform3fv(U.field, field);
    gl.uniform3fv(U.bead, mix3(A.bead, B.bead, tint));
    gl.uniform3fv(U.spark, mix3(A.spark, B.spark, tint));

    gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    if (dim < 0.7) {
      // One bead in 24 glows, which is enough and keeps it quick.
      const parts = [["a", bufOf(A.shape), 4], ["b", bufOf(B.shape), 4], ["s", seeds, 1]] as const;
      for (const [name, buf, size] of parts) bind(name, buf, size, 24);
      gl.uniform1f(U.shadow, 1);
      gl.drawArrays(gl.POINTS, 0, Math.floor(N / 24));
      for (const [name, buf, size] of parts) bind(name, buf, size);
    }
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
    maker.terminate();
    watch.disconnect();
    cancelAnimationFrame(raf);
    for (const b of [...bufs.values(), seeds]) gl.deleteBuffer(b);
    gl.deleteProgram(prog);
    gl.deleteProgram(room);
  };
  return { rescan, stop };
}
