"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export interface Tool {
  name: string;
  projects: { slug: string; name: string }[];
}

const colours = ["#ffb81c", "#ff9dbb", "#8fe0bd", "#ff7657", "#b9a8ff", "#d8e64c"];

/** Every tool is a ball, sized by how many projects use it. Throw them about; pick one to see where it was used. */
export function Tools({ tools }: { tools: Tool[] }) {
  const box = useRef<HTMLDivElement>(null);
  const [pick, setPick] = useState(tools[0]);

  useEffect(() => {
    const el = box.current!;
    const nodes = [...el.children] as HTMLElement[];
    let W = 0, H = 0;
    const balls = nodes.map((n) => ({ n, r: 0, x: 0, y: 0, vx: 0, vy: 0 }));
    const size = () => {
      W = el.clientWidth;
      H = el.clientHeight;
      const k = Math.min(1, Math.sqrt((W * H) / 520000));
      for (const b of balls) {
        b.r = Math.max(32, Number(b.n.dataset.r) * k);
        b.n.style.width = b.n.style.height = `${b.r * 2}px`;
        b.n.style.fontSize = `${Math.min(20, (b.r * 2.9) / Math.max(5, b.n.innerText.length))}px`;
      }
    };
    size();
    balls.forEach((b, i) => {
      b.x = b.r + ((i * 0.618) % 1) * Math.max(1, W - 2 * b.r);
      b.y = -b.r - i * 60;
    });
    const paint = () => { for (const b of balls) b.n.style.transform = `translate(${b.x - b.r}px,${b.y - b.r}px)`; };

    let held: (typeof balls)[number] | null = null;
    let hx = 0, hy = 0;
    const step = () => {
      for (const b of balls) {
        if (b === held) {
          b.vx = (hx - b.x) * 0.35;
          b.vy = (hy - b.y) * 0.35;
        } else b.vy += 0.45;
        b.vx *= 0.992;
        b.x += b.vx;
        b.y += b.vy;
        if (b.x < b.r) { b.x = b.r; b.vx *= -0.5; }
        if (b.x > W - b.r) { b.x = W - b.r; b.vx *= -0.5; }
        if (b.y > H - b.r) { b.y = H - b.r; b.vy *= -0.4; b.vx *= 0.94; }
      }
      for (let pass = 0; pass < 4; pass++)
        for (let i = 0; i < balls.length; i++)
          for (let j = i + 1; j < balls.length; j++) {
            const a = balls[i], b = balls[j];
            const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01, over = a.r + b.r - d;
            if (over <= 0) continue;
            const nx = dx / d, ny = dy / d, ma = a.r * a.r, mb = b.r * b.r, m = ma + mb;
            a.x -= (nx * over * mb) / m; a.y -= (ny * over * mb) / m;
            b.x += (nx * over * ma) / m; b.y += (ny * over * ma) / m;
            const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
            if (v < 0) {
              const imp = (-1.35 * v) / m;
              a.vx -= imp * mb * nx; a.vy -= imp * mb * ny;
              b.vx += imp * ma * nx; b.vy += imp * ma * ny;
            }
          }
      // Keep them in after the push-apart.
      for (const b of balls) {
        b.x = Math.max(b.r, Math.min(W - b.r, b.x));
        b.y = Math.min(H - b.r, b.y);
      }
    };

    const ac = new AbortController();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      for (let i = 0; i < 700; i++) step();
      paint();
      window.addEventListener("resize", () => { size(); for (let i = 0; i < 300; i++) step(); paint(); }, { signal: ac.signal });
      return () => ac.abort();
    }
    let raf = 0, on = false, last = 0, owed = 0;
    const loop = (t: number) => {
      owed = Math.min(50, owed + t - last);
      last = t;
      for (; owed >= 16; owed -= 16) step();
      paint();
      if (on) raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      on = e.isIntersecting;
      if (on) { last = performance.now(); raf = requestAnimationFrame(loop); }
    });
    io.observe(el);
    paint();
    const at = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      hx = e.clientX - r.left;
      hy = e.clientY - r.top;
    };
    el.addEventListener("pointerdown", (e) => {
      held = balls.find((b) => b.n.contains(e.target as Node)) ?? null;
      at(e);
    }, { signal: ac.signal });
    window.addEventListener("pointermove", at, { signal: ac.signal });
    for (const k of ["pointerup", "pointercancel"] as const) window.addEventListener(k, () => { held = null; }, { signal: ac.signal });
    window.addEventListener("resize", size, { signal: ac.signal });
    return () => {
      ac.abort();
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div>
      <div ref={box} className="relative h-[420px] overflow-hidden border-b-4 border-marigold sm:h-[480px]" role="group" aria-label="Tools I use">
        {tools.map((t, i) => (
          <button
            key={t.name}
            type="button"
            data-r={34 + Math.sqrt(t.projects.length) * 16}
            aria-pressed={pick.name === t.name}
            onClick={() => setPick(t)}
            className="ball"
            style={{ "--c": colours[i % colours.length] } as React.CSSProperties}
          >
            {t.name}
          </button>
        ))}
      </div>
      <p className="mt-6 min-h-[6.5em] text-lg leading-relaxed sm:min-h-[4.5em]" aria-live="polite">
        I&apos;ve used <strong className="text-marigold">{pick.name}</strong> in {pick.projects.length} projects:{" "}
        {pick.projects.map((p, i) => (
          <span key={p.slug}>
            <Link href={`/work/${p.slug}`} className="underline decoration-1 underline-offset-4 hover:text-marigold">{p.name}</Link>
            {i < pick.projects.length - 1 ? ", " : "."}
          </span>
        ))}
      </p>
    </div>
  );
}
