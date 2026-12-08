"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { feel } from "@/lib/feel";
import type * as Shapes from "./shapes";

const VERT = `#version 300 es
in vec4 a; in vec4 b; in float s;
uniform float T, time, aspect, scale, size, burst, shadow, force;
uniform vec2 off, ptr, hit, rot, level;
uniform float cars[6], chaos, wave;
out float vz; out float vw; out float vf; out float vs; out float vy;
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
  // A ripple runs along the name.
  p.z += wave*.07*sin(p.x*5.-time*1.6); p.y += wave*.012*sin(p.x*4.-time*1.2);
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
  if(shadow>.5){ float g=(1.-r)*(1.-r); o = vec4(mix(bead*.3,spark,w), g*mix(.014,.011,w)*(1.-vf)*(1.-dim)); return; }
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

/** The room: deep colour, slow silk of light behind the sculpture, and grain so it never bands. */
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
  col += (fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.018;
  o = vec4(col,1.);
}`;

/** The name in liquid chrome, blown up from how far each pixel is inside a letter. `k` is how much of it has formed. */
const NAME_FRAG = `#version 300 es
precision highp float;
uniform highp sampler2D tex; uniform vec4 box; uniform vec2 res, texel, ptr; uniform vec3 field; uniform float time, k;
out vec4 o;
float D(vec2 u){ return texture(tex,u).r; }
float tall(vec2 u){ return sqrt(texture(tex,u).g+6.); }
float hash(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y); }
void main(){
  vec2 p = (gl_FragCoord.xy*2.-res)/res.y, q = p, d = p-ptr;
  float l = length(d)+1e-4;
  q += d/l*sin(l*15.-time*5.)*exp(-l*4.5)*.014;
  q += .006*vec2(sin(p.y*4.+time*.9), sin(p.x*3.2+time*1.2));
  vec2 u = (q-box.xy)/box.zw*.5+.5; u.y = 1.-u.y;
  if(u.x<0.||u.y<0.||u.x>1.||u.y>1.) discard;
  float s = D(u), w = fwidth(s);
  float a = smoothstep(-w*.7,w*.7,s);
  float n = noise(p*9.)*.7+noise(p*31.)*.3;
  float form = smoothstep(n-.12,n+.12,k*1.24-.12);
  vec2 e = texel*3.;
  vec2 g = vec2(tall(u+vec2(e.x,0.))-tall(u-vec2(e.x,0.)), tall(u+vec2(0.,e.y))-tall(u-vec2(0.,e.y)))/6.;
  vec3 N = normalize(vec3(-g.x, g.y, .9));
  vec3 r = reflect(vec3(0.,0.,-1.), N);
  // A studio: dark floor, bright ceiling, two softboxes, all slowly drifting.
  float y = r.y + .18*sin(r.x*2.4+time*.35) + .22*sin(p.x*1.3-time*.25) + .1*l*step(l,2.);
  float x = r.x + .3*sin(time*.2+p.y*2.);
  vec3 film = .5+.5*cos(6.2832*(y*.55+x*.3+p.x*.22-time*.04+vec3(0.,.33,.67)));
  vec3 col = mix(field*.4+vec3(.06,.03,.14), vec3(.9,.87,1.), smoothstep(-.75,.6,y));
  col = mix(col, col*.5+film*.7, .34);
  col *= 1.-.55*smoothstep(.2,0.,abs(y+.28));
  col += vec3(1.)*smoothstep(.16,.02,abs(y-.52))*.75 + vec3(1.,.9,1.)*smoothstep(.2,0.,abs(x-.7))*.25;
  col += (field+.25)*pow(1.-N.z,3.)*.6;
  float halo = exp(min(s,0.)*.055)*(1.-a)*.4;
  o = vec4((col*a + field*halo)*form, a*form);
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
    // The name is drawn in the site's font, so that has to arrive first.
    Promise.all([import("./shapes"), document.fonts.ready]).then(([shapes]) => {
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
  const chrome = build(BG_VERT, NAME_FRAG);
  if (!prog || !room || !chrome) return null;
  const at = (p: WebGLProgram, names: string[]) => Object.fromEntries(names.map((k) => [k, gl.getUniformLocation(p, k)]));
  const U = at(prog, ["T", "time", "aspect", "scale", "size", "burst", "shadow", "force", "off", "ptr", "hit", "rot", "field", "bead", "spark", "level", "chaos", "wave", "dim"]);
  const R = at(room, ["field", "res", "off", "ptr", "time", "dim", "wide"]);
  const C = at(chrome, ["tex", "box", "res", "texel", "ptr", "field", "time", "k"]);
  const names: Record<string, { tex: WebGLTexture; w: number; h: number; W: number; H: number }> = {};
  const nameTex = (stacked: boolean) => (names[String(stacked)] ??= (() => {
    const { data, ...size } = shapes.nameField(stacked);
    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, size.w, size.h, 0, gl.RG, gl.FLOAT, data);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return { tex, ...size };
  })());
  const empty = gl.createVertexArray();
  const CARS = gl.getUniformLocation(prog, "cars");
  const N = window.innerWidth < 768 ? 10000 : 24000;
  const vbo = (d: Float32Array) => {
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW);
    return buf;
  };
  const bufs = new Map<string, WebGLBuffer | null>();
  const bufOf = (look: string) => {
    // The name is one line on wide screens and two on phones.
    const shape = look === "name" && !wide() ? "name:2" : look;
    if (!bufs.has(shape)) bufs.set(shape, vbo(shapes.makeShape(shape, N)));
    return bufs.get(shape)!;
  };
  const seeds = vbo(Float32Array.from({ length: N }, (_, i) => (i * 0.61803) % 1));
  const bind = (name: string, buf: WebGLBuffer | null, size: number, every = 1) => {
    const loc = gl.getAttribLocation(prog, name);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, every * size * 4, 0);
  };
  bind("s", seeds, 1);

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
      // Build the later shapes one at a time, so the page never stalls.
      const todo = scenes.slice(1).map((s) => s.look.shape);
      const next = () => {
        const shape = todo.shift();
        if (!shape || ac.signal.aborted) return;
        bufOf(shape);
        window.setTimeout(next, 60);
      };
      window.setTimeout(next, 400);
    }
    shown = -1;
    spinX = spinY = velX = velY = 0;
    wake();
  };

  let dim = 0;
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
    return !!el.closest?.("[data-scene]:not([data-dim])") && !el.closest("a,button,input,select,label,textarea,[data-nodrag]");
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

  const isName = (l: Look) => Number(l.shape === "name");
  /** Where a look sits: [x, y, scale, bead size]. The name spans a wide screen; everything else sits to the right. */
  const place = (l: Look) => {
    if (isName(l)) return wide() ? [0, 0.2, (W / H) * 0.91, 0.42] : [0, centre()[1], (W / H) * 0.88, 0.6];
    return [...centre(), wide() ? Math.min(1, (W / H) * 0.6) : Math.min((W / H) * 0.92, ((band()[1] - band()[0]) / H) * 0.98), 1];
  };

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
    const words = near.el.querySelector<HTMLElement>(".scene-text > :not(.name)");
    if (words) textTop = mix(textTop, Math.max(235, words.offsetTop), quiet ? 1 : 1 - Math.exp(-dt / 220));
    const [cx, cy, fit, bead] = mix3(place(A), place(B), t * t * (3 - 2 * t));
    const c = [cx, cy];
    // Colours swap quickly: the halfway mix of two fields is mud.
    const c01 = Math.min(1, Math.max(0, (t - 0.38) / 0.24));
    const tint = c01 * c01 * (3 - 2 * c01);
    const field = mix3(A.field, B.field, tint);
    const x = (now - hitAt) / 170;
    driveCars(near.el.dataset.cars, now, quiet ? 0 : dt);

    dim = mix(dim, Number(near.el.dataset.dim ?? 0), quiet ? 1 : 1 - Math.exp(-dt / 200));
    const time = quiet ? 0 : (now / 1000) % 1000;

    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.useProgram(room);
    gl.bindVertexArray(empty);
    gl.uniform3fv(R.field, field);
    gl.uniform2f(R.res, canvas.width, canvas.height);
    gl.uniform2f(R.off, c[0], c[1]);
    gl.uniform2f(R.ptr, ptr[0], ptr[1]);
    gl.uniform1f(R.time, time);
    gl.uniform1f(R.dim, dim);
    gl.uniform1f(R.wide, wide() ? 1 : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    // The name is chrome while it rests and beads while it moves.
    const step = (a: number, b: number, v: number) => { const q = Math.min(1, Math.max(0, (v - a) / (b - a))); return q * q * (3 - 2 * q); };
    const solid = isName(A) && isName(B) ? 1 : isName(A) ? 1 - step(0.02, 0.22, t) : isName(B) ? step(0.8, 1, t) : 0;
    if (solid > 0) {
      const name = nameTex(!wide());
      const [nx, ny, half] = place(near.look.shape === "name" ? near.look : isName(A) ? A : B);
      gl.useProgram(chrome);
      gl.bindVertexArray(empty);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.bindTexture(gl.TEXTURE_2D, name.tex);
      gl.uniform1i(C.tex, 0);
      gl.uniform4f(C.box, nx, ny, (half * name.w) / name.W, (half * name.h) / name.W);
      gl.uniform2f(C.res, canvas.width, canvas.height);
      gl.uniform2f(C.texel, 1 / name.w, 1 / name.h);
      gl.uniform2f(C.ptr, ptr[0], ptr[1]);
      gl.uniform3fv(C.field, field);
      gl.uniform1f(C.time, time);
      gl.uniform1f(C.k, solid);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    gl.bindVertexArray(null);
    if (solid > 0.999) {
      if (!quiet) wake();
      return;
    }
    gl.useProgram(prog);
    gl.uniform1f(U.dim, dim);
    bind("a", bufOf(A.shape), 4);
    bind("b", bufOf(B.shape), 4);
    gl.uniform1f(U.T, t);
    gl.uniform1f(U.time, time);
    gl.uniform1f(U.aspect, W / H);
    gl.uniform1f(U.scale, p[2] * fit);
    gl.uniform1f(U.size, 0.034 * bead * (1 - solid * 0.9) * Math.sqrt(11500 / N) * p[2] * fit * (H / 2) * dpr);
    gl.uniform1f(U.burst, x < 14 ? 1.3 * x * Math.exp(1 - x) : 0);
    gl.uniform1f(U.force, quiet ? 0 : 1);
    gl.uniform1f(U.chaos, chaos);
    gl.uniform1f(U.wave, quiet ? 0 : mix(isName(A), isName(B), t));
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
      // Every eighth bead glows, which is enough and keeps it quick.
      const parts = [["a", bufOf(A.shape), 4], ["b", bufOf(B.shape), 4], ["s", seeds, 1]] as const;
      for (const [name, buf, size] of parts) bind(name, buf, size, 8);
      gl.uniform1f(U.shadow, 1);
      gl.drawArrays(gl.POINTS, 0, N / 8);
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
    watch.disconnect();
    cancelAnimationFrame(raf);
    for (const b of [...bufs.values(), seeds]) gl.deleteBuffer(b);
    gl.deleteProgram(prog);
    gl.deleteProgram(room);
    gl.deleteProgram(chrome);
    for (const n of Object.values(names)) gl.deleteTexture(n.tex);
  };
  return { rescan, stop };
}
