"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { seeded } from "@/lib/utils";

/** Sky colours by the hour: top, middle, horizon. */
const sky: [hour: number, ...string[]][] = [
  [17.6, "#4a56a8", "#ff8a5c", "#ffc65c"],
  [19, "#2a1c58", "#b03a78", "#ff7a4c"],
  [20.5, "#0c0e30", "#2a1f5c", "#583478"],
  [22, "#070a20", "#131a44", "#2a2c63"],
];
const hex = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
const mix = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k);
const css = (c: number[], alpha = 1) => `rgb(${c.map(Math.round).join(" ")} / ${alpha})`;
const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** Mumbai from the sea. Scrolling takes it from sunset to night, and the lights come on. */
export function Mumbai({ children }: { children: ReactNode }) {
  const box = useRef<HTMLElement>(null);
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = box.current!;
    const canvas = ref.current!;
    const g = canvas.getContext("2d")!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ac = new AbortController();
    const on = { signal: ac.signal, passive: true } as const;
    const rnd = seeded(5);
    const towers = Array.from({ length: 70 }, (_, i) => ({
      x: i / 70 + rnd() * 0.008,
      w: 0.012 + rnd() * 0.016,
      h: 0.06 + rnd() ** 2 * 0.2 * (0.45 + 0.8 * Math.abs(Math.sin(i * 0.17))),
      /** When each window's light comes on, from 0 to 1. */
      lights: Array.from({ length: 90 }, rnd),
      crown: rnd(),
    }));
    const stars = Array.from({ length: 170 }, () => [rnd(), rnd() * 0.6, rnd()]);
    const cars = Array.from({ length: 28 }, (_, i) => ({ x: rnd(), right: i % 2 === 0, v: 0.00002 + rnd() * 0.000024 }));
    const clouds = Array.from({ length: 7 }, () => ({ x: rnd(), y: 0.24 + rnd() * 0.26, w: 0.14 + rnd() * 0.2, v: 0.000002 + rnd() * 0.000003 }));
    let W = 0, H = 0, d = 1, raf = 0, last = 0, eye = 0, look = 0;

    // The near skyline has thousands of windows, so it is only drawn again when the light changes.
    const city = document.createElement("canvas");
    const cg = city.getContext("2d")!;
    let drawn = "";

    const size = () => {
      d = Math.min(window.devicePixelRatio || 1, 1.5);
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      canvas.width = Math.round(W * d);
      canvas.height = Math.round(H * d);
      city.width = Math.round((W + 40) * d);
      city.height = canvas.height;
      drawn = "";
    };

    const draw = (now: number) => {
      const dt = Math.min(50, now - last || 16);
      last = now;
      const r = el.getBoundingClientRect();
      const p = clamp(-r.top / Math.max(1, r.height - window.innerHeight));
      const hour = 18.3 + p * 3.4;
      const T = still ? 0 : now / 1000;
      eye += (look - eye) * (1 - Math.exp(-dt / 250));
      const i = Math.max(0, sky.findLastIndex((s) => s[0] <= hour));
      const [a, b] = [sky[i], sky[Math.min(sky.length - 1, i + 1)]];
      const k = a === b ? 0 : (hour - a[0]) / (b[0] - a[0]);
      const [high, mid, low] = [1, 2, 3].map((n) => mix(hex(a[n] as string), hex(b[n] as string), k));
      const night = clamp((hour - 18.5) / 1.9);
      const sea = H * 0.78;
      g.setTransform(d, 0, 0, d, 0, 0);

      const grad = g.createLinearGradient(0, 0, 0, sea);
      grad.addColorStop(0, css(high));
      grad.addColorStop(0.6, css(mid));
      grad.addColorStop(1, css(low));
      g.fillStyle = grad;
      g.fillRect(0, 0, W, sea + 1);

      for (const [x, y, s] of stars) {
        g.fillStyle = `rgb(255 255 255 / ${night * (0.35 + 0.6 * Math.abs(Math.sin(T * s + s * 9)))})`;
        g.fillRect(x * W, y * H, 1.2 + s, 1.2 + s);
      }
      // The sun goes down behind the city.
      const sx = W * 0.72 - eye * 10;
      const sy = sea - H * (0.2 - p * 0.75);
      const glow = g.createRadialGradient(sx, sy, 0, sx, sy, H * 0.5);
      glow.addColorStop(0, "rgb(255 224 160 / 0.75)");
      glow.addColorStop(0.25, "rgb(255 170 110 / 0.28)");
      glow.addColorStop(1, "rgb(255 150 100 / 0)");
      g.globalAlpha = 1 - clamp(p * 1.6);
      g.fillStyle = glow;
      g.fillRect(0, 0, W, sea);
      g.globalAlpha = 1;
      if (sy < sea + 60) {
        g.fillStyle = "#ffe9b8";
        g.beginPath();
        g.arc(sx, sy, H * 0.06, 0, 7);
        g.fill();
      }
      for (const c of clouds) {
        if (!still) c.x = (c.x + c.v * dt) % 1.3;
        const x = (c.x - 0.15) * W - eye * 14;
        for (let n = 0; n < 4; n++) {
          g.fillStyle = css(mix(low, [255, 235, 225], 0.35 * (1 - night)), 0.16 - night * 0.08);
          g.beginPath();
          g.roundRect(x + n * 22, c.y * H + n * 9, c.w * W * (1 - n * 0.14), 10, 5);
          g.fill();
        }
      }

      const skyline = (g: CanvasRenderingContext2D, fill: string, scale: number, shift: number, lit: boolean) => {
        for (const t of towers) {
          const x = Math.round((((t.x + (lit ? 0 : 0.31)) % 1) * 1.06 - 0.03) * W + shift);
          const w = Math.max(16, t.w * W * scale);
          const h = t.h * H * scale * (W < 800 ? 0.6 : 1);
          g.fillStyle = fill;
          g.fillRect(x, sea - h, w, h + 1);
          if (t.crown > 0.75) g.fillRect(x + w / 2 - 1, sea - h - 16, 2, 16);
          if (!lit || !night) continue;
          const cols = Math.floor(w / 6);
          const floors = Math.floor(h / 9);
          for (let f = 1; f < floors; f++)
            for (let c = 1; c < cols; c++) {
              const at = t.lights[(f * 7 + c * 13) % 90];
              const bright = clamp((night * 1.3 - at) * 6) * Number(at < 0.55);
              if (!bright) continue;
              g.fillStyle = at < 0.1 ? `rgb(190 220 255 / ${bright})` : `rgb(255 ${196 + at * 80} 120 / ${bright})`;
              g.fillRect(x + c * 6 - 1, sea - h + f * 9 - 3, 2.6, 3.8);
            }
        }
      };
      // Low ground, so there is never sky between the far towers and the water.
      g.fillStyle = css(mix(low, [20, 16, 44], 0.5));
      g.fillRect(0, sea - H * 0.035, W, H * 0.036);
      skyline(g, css(mix(low, [20, 16, 44], 0.5)), 0.85, -eye * 8, false);
      const light = p.toFixed(2);
      if (drawn !== light) {
        drawn = light;
        cg.setTransform(d, 0, 0, d, 0, 0);
        cg.clearRect(0, 0, W + 40, H);
        skyline(cg, css(mix(mid, [14, 11, 32], 0.8)), 1, 20, true);
      }
      g.drawImage(city, -20 - eye * 18, 0, city.width / d, city.height / d);

      // The water mirrors what stands above it.
      const deep = H - sea;
      g.save();
      g.translate(0, sea * 2);
      g.scale(1, -1);
      g.drawImage(canvas, 0, (sea - deep) * d, canvas.width, deep * d, 0, sea - deep, W, deep);
      g.restore();
      const water = g.createLinearGradient(0, sea, 0, H);
      water.addColorStop(0, css(mix(low, [10, 14, 40], 0.5), 0.55));
      water.addColorStop(1, css(mix(high, [5, 6, 22], 0.7), 0.97));
      g.fillStyle = water;
      g.fillRect(0, sea, W, deep);
      for (let n = 0; n < 60; n++) {
        const y = sea + 3 + (n / 60) ** 1.6 * deep;
        const w = (12 + n * 2.6) * (0.5 + 0.5 * Math.sin(T * 1.1 + n * 2));
        g.fillStyle = css(mix(low, [255, 240, 220], 0.4), 0.2);
        g.fillRect(((n * 0.618) % 1) * W + Math.sin(T * 0.6 + n) * 16, y, w, 1.5);
      }

      // The Bandra-Worli Sea Link.
      const road = sea + deep * 0.28;
      const ink = css(mix(mid, [10, 8, 26], 0.88));
      const tall = W < 800 ? H * 0.27 : H * 0.44;
      const off = -eye * 34;
      g.fillStyle = g.strokeStyle = ink;
      for (let x = -60; x < W + 60; x += 64) g.fillRect(x + off, road, 6, deep * 0.22);
      g.fillRect(0, road, W, 9);
      for (const at of W < 800 ? [0.3, 0.8] : [0.56, 0.8]) {
        const x = W * at + off;
        const top = road - tall;
        const span = Math.min(W * (W < 800 ? 0.24 : 0.14), tall * 0.7);
        for (let n = 1; n <= 17; n++)
          for (const side of [-1, 1]) {
            const on2 = clamp(night * 2.2 - n / 17);
            g.lineWidth = 1 + on2 * 0.5;
            g.strokeStyle = on2 > 0.02 ? `rgb(255 ${224 - 30 * on2} 160 / ${0.35 + 0.5 * on2})` : ink;
            g.beginPath();
            g.moveTo(x, top + 8 + n * tall * 0.017);
            g.lineTo(x + side * span * (1.1 - n / 17.5), road);
            g.stroke();
          }
        g.strokeStyle = ink;
        g.lineWidth = 7;
        g.lineJoin = "round";
        g.beginPath();
        g.moveTo(x - tall * 0.085, road + deep * 0.22);
        g.lineTo(x - 4, top + tall * 0.3);
        g.lineTo(x - 4, top);
        g.lineTo(x + 4, top);
        g.lineTo(x + 4, top + tall * 0.3);
        g.lineTo(x + tall * 0.085, road + deep * 0.22);
        g.stroke();
        g.fillStyle = `rgb(255 70 70 / ${night * (0.5 + 0.5 * Math.sin(T * 3))})`;
        g.beginPath();
        g.arc(x, top - 4, 4, 0, 7);
        g.fill();
      }
      for (const c of cars) {
        if (!still) c.x = (c.x + c.v * dt * (c.right ? 1 : -1) + 1) % 1;
        g.fillStyle = c.right ? `rgb(255 90 70 / ${0.35 + 0.65 * night})` : `rgb(255 244 210 / ${0.35 + 0.65 * night})`;
        g.fillRect(c.x * W, road - (c.right ? 3 : 4), 7, 3);
      }
      raf = still ? 0 : requestAnimationFrame(draw);
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      raf = 0;
      if (e.isIntersecting) wake();
    });
    io.observe(el);
    const ro = new ResizeObserver(() => { size(); wake(); });
    ro.observe(canvas);
    window.addEventListener("pointermove", (e) => { look = still ? 0 : e.clientX / window.innerWidth - 0.5; }, on);
    if (still) window.addEventListener("scroll", () => { if (el.getBoundingClientRect().top < window.innerHeight) { raf = 0; wake(); } }, on);
    return () => {
      ac.abort();
      io.disconnect();
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section id="about" ref={box} className="mumbai">
      <div className="mumbai-view">
        <canvas ref={ref} role="img" aria-label="The Mumbai skyline and the Bandra-Worli Sea Link as night falls" />
        <div className="mumbai-words">{children}</div>
      </div>
    </section>
  );
}
