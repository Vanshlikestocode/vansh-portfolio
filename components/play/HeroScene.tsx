"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Doodle } from "@/data/doodles";
import { heroScene, sceneProps } from "@/data/scenes";
import { feel } from "@/lib/feel";

type Point = [number, number];

/** Draws the strokes the way Quick, Draw! does: 28 pixels square, scaled to fit, in the middle. */
function shrink(strokes: Point[][], g: CanvasRenderingContext2D) {
  const xs = strokes.flat().map((p) => p[0]);
  const ys = strokes.flat().map((p) => p[1]);
  const [x, y] = [Math.min(...xs), Math.min(...ys)];
  const [w, h] = [Math.max(...xs) - x, Math.max(...ys) - y];
  const k = (255 / Math.max(w, h, 1)) * (28 / 304);
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = "#000";
  g.fillRect(0, 0, 28, 28);
  g.setTransform(k, 0, 0, k, 14 - (x + w / 2) * k, 14 - (y + h / 2) * k);
  g.strokeStyle = "#fff";
  g.lineCap = g.lineJoin = "round";
  g.lineWidth = 1.47 / k;
  for (const s of strokes) {
    g.beginPath();
    s.forEach((p) => g.lineTo(...p));
    if (s.length === 1) g.lineTo(s[0][0] + 0.01, s[0][1]);
    g.stroke();
  }
  const px = g.getImageData(0, 0, 28, 28).data;
  return Float32Array.from({ length: 784 }, (_, i) => px[i * 4] / 255);
}

/** Points along a doodle's paths, in a 100 by 100 box. */
function trace(d: string): Point[] {
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", d);
  const n = Math.max(2, Math.round(path.getTotalLength() / 3));
  return Array.from({ length: n + 1 }, (_, i) => {
    const p = path.getPointAtLength((path.getTotalLength() * i) / n);
    return [p.x, p.y];
  });
}
/** Each pen-down stretch on its own, so the pen lifts between them. */
const pieces = (d: Doodle) => d.strokes.flatMap((s) => s.match(/M[^M]+/g)!).map(trace);

interface Pad {
  draw: (k: number) => void;
  clear: () => void;
}

/** The opening: draw something, watch the model think, and the beads turn into what it saw. */
export function HeroScene({ doodles }: { doodles: Doodle[] }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const pad = useRef<Pad>(null);
  const [probs, setProbs] = useState<number[] | null>(null);
  const [found, setFound] = useState<number | null>(null);
  /** Whether the visitor drew this, rather than the page. */
  const [mine, setMine] = useState(false);
  const [unsure, setUnsure] = useState(false);

  useEffect(() => {
    const el = canvas.current!;
    const g = el.getContext("2d")!;
    const small = document.createElement("canvas");
    small.width = small.height = 28;
    const tiny = small.getContext("2d", { willReadFrequently: true })!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ac = new AbortController();
    const on = { signal: ac.signal };
    let strokes: Point[][] = [];
    let pen: Point[] | null = null;
    const model = new Worker(new URL("../../lib/doodle.worker.ts", import.meta.url));
    let ready = false;
    let busy = false;
    let again = false;
    /** Which drawing this is, so an answer about an old one is ignored. */
    let sheet = 0;
    let last: number[] | null = null;
    let timer = 0;
    let later = 0;
    let told = 0;
    let frame = 0;
    let auto = 0;
    let handsOff = true;
    let visible = true;
    /** Once it has answered, the next stroke starts a new drawing. */
    let decided = false;

    const paint = () => {
      const d = Math.min(window.devicePixelRatio || 1, 2);
      const { clientWidth: w, clientHeight: h } = el;
      if (el.width !== Math.round(w * d) || el.height !== Math.round(h * d)) {
        el.width = Math.round(w * d);
        el.height = Math.round(h * d);
      }
      g.setTransform(d, 0, 0, d, 0, 0);
      g.clearRect(0, 0, w, h);
      g.lineCap = g.lineJoin = "round";
      const thick = Math.max(6, Math.min(w, h) * 0.026);
      const lines = new Path2D();
      for (const s of strokes) {
        lines.moveTo(...s[0]);
        s.forEach((p) => lines.lineTo(...p));
        if (s.length === 1) lines.lineTo(s[0][0] + 0.01, s[0][1]);
      }
      // A soft edge from a few see-through lines: a real blur is slow to draw while the pen moves.
      for (const [wider, ink] of [[20, "rgb(255 224 138 / 0.03)"], [16, "rgb(255 224 138 / 0.04)"], [12, "rgb(255 224 138 / 0.05)"], [8, "rgb(255 224 138 / 0.08)"], [5, "rgb(255 224 138 / 0.12)"], [0, "#fff"]] as const) {
        g.lineWidth = thick + wider;
        g.strokeStyle = ink;
        g.stroke(lines);
      }
    };
    /** Shows the odds a few times a second; the bars glide in between. */
    const tell = () => {
      clearTimeout(later);
      const wait = told + 130 - performance.now();
      if (wait > 0) {
        later = window.setTimeout(tell, wait);
        return;
      }
      told = performance.now();
      setProbs(last);
    };
    const look = () => {
      frame = 0;
      paint();
      if (!ready || !strokes.length) return;
      if (busy) {
        again = true;
        return;
      }
      busy = true;
      again = false;
      model.postMessage({ id: sheet, drawing: shrink(strokes, tiny) });
    };
    model.addEventListener("message", ({ data }: MessageEvent<"ready" | { id: number; probs: number[]; beads: Float32Array }>) => {
      if (data === "ready") {
        ready = true;
        if (strokes.length) look();
        else auto = window.setTimeout(next, 900);
        return;
      }
      busy = false;
      if (data.id === sheet) {
        last = data.probs;
        tell();
        window.dispatchEvent(new CustomEvent("beads:net", { detail: data.beads }));
      }
      if (again) look();
    }, on);
    const soon = () => {
      frame ||= requestAnimationFrame(look);
    };
    const clear = () => {
      clearTimeout(timer);
      clearTimeout(auto);
      clearTimeout(later);
      sheet++;
      strokes = [];
      pen = last = null;
      decided = false;
      paint();
      setFound(null);
      setProbs(null);
      setUnsure(false);
      window.dispatchEvent(new CustomEvent("beads:net", { detail: new Float32Array(1) }));
    };
    /** Makes up its mind once the pen has been still for a moment. */
    const decide = () => {
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (!last) return;
        const k = last.indexOf(Math.max(...last));
        // A bird that might be a duck is still an answer: both open the same project.
        const sure = last.reduce((sum, p, i) => sum + (doodles[i].project?.slug === doodles[k].project?.slug ? p : 0), 0);
        if (sure > 0.65) {
          setFound(k);
          decided = true;
          if (!handsOff) feel("win");
        } else setUnsure(true);
      }, 1000);
    };

    const spot = (e: PointerEvent): Point => {
      const r = el.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    };
    el.addEventListener("pointerdown", (e) => {
      if (e.button) return;
      if (handsOff || decided || !strokes.length) clear();
      decided = false;
      handsOff = false;
      clearTimeout(timer);
      setMine(true);
      setFound(null);
      setUnsure(false);
      el.setPointerCapture(e.pointerId);
      pen = [spot(e)];
      strokes.push(pen);
      soon();
    }, on);
    el.addEventListener("pointermove", (e) => {
      if (!pen) return;
      pen.push(...(e.getCoalescedEvents?.() ?? [e]).map(spot));
      soon();
    }, on);
    const lift = () => {
      if (!pen) return;
      pen = null;
      decide();
    };
    el.addEventListener("pointerup", lift, on);
    el.addEventListener("pointercancel", lift, on);

    /** The page draws doodle k itself. */
    const draw = (k: number, then?: () => void) => {
      clear();
      const { clientWidth: w, clientHeight: h } = el;
      const size = Math.min(w, h) * 0.7;
      const place = ([x, y]: Point): Point => [w / 2 + ((x - 50) / 100) * size, h / 2 + ((y - 50) / 100) * size];
      const lines = pieces(doodles[k]).map((s) => s.map(place));
      const total = lines.reduce((a, s) => a + s.length, 0);
      const began = performance.now();
      const step = () => {
        const upTo = still ? total : Math.min(total, Math.ceil(((performance.now() - began) / 2600) * total));
        let left = upTo;
        strokes = [];
        for (const s of lines) {
          if (left <= 0) break;
          strokes.push(s.slice(0, left));
          left -= s.length;
        }
        look();
        if (upTo < total) auto = window.setTimeout(step, 24);
        else if (then) then();
        else decide();
      };
      step();
    };
    pad.current = {
      draw: (k) => {
        handsOff = false;
        setMine(true);
        draw(k);
      },
      clear: () => {
        handsOff = false;
        clear();
      },
    };

    // Until someone picks up the pen, the page shows what it does.
    const tour = ["queueless", "stintcast", "hazardclock", "carbonslip", "coverproof"].map((s) => doodles.findIndex((d) => d.project?.slug === s));
    let turn = 0;
    const next = () => {
      if (!handsOff || ac.signal.aborted) return;
      if (!visible || document.hidden) {
        auto = window.setTimeout(next, 800);
        return;
      }
      draw(tour[turn++ % tour.length], () => {
        decide();
        if (!still) auto = window.setTimeout(next, 12000);
      });
    };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.5 });
    io.observe(el);
    const ro = new ResizeObserver(paint);
    ro.observe(el);
    return () => {
      ac.abort();
      model.terminate();
      io.disconnect();
      ro.disconnect();
      clearTimeout(timer);
      clearTimeout(auto);
      clearTimeout(later);
      cancelAnimationFrame(frame);
    };
  }, [doodles]);

  const soonShapes = [...new Set(doodles.flatMap((d) => d.project?.scene.shape ?? []))].join(" ");
  const best = probs ? probs.indexOf(Math.max(...probs)) : -1;
  const hit = found === null ? null : doodles[found];
  const pct = (p: number) => `${Math.round(p * 100)}%`;

  return (
    <section {...sceneProps(hit?.project?.scene ?? heroScene)} data-soon={soonShapes} data-found={hit?.project ? "" : undefined} className="scene hero">
      <div className="scene-text">
        <div className="hero-words">
          <h1 className="display text-[clamp(3rem,6.2vw,6.6rem)]">Vansh Dave</h1>
          <p className="mt-3 text-xl font-semibold leading-tight sm:text-2xl">AI engineer and <span className="whitespace-nowrap">full-stack</span> developer</p>
          <p className="mt-2 max-w-[34ch] text-lg leading-snug max-sm:hidden">I build AI models and the apps around them, and put them online. Based in Mumbai.</p>
          <div className="mt-6 flex flex-wrap gap-3 max-lg:hidden">
            <a href="#work" className="btn btn-solid">See my work</a>
            <a href="#contact" className="btn btn-line">Contact</a>
          </div>
        </div>

        <div className="stage" data-nodrag="">
          <p className="pad-ask">{!mine ? "Your turn. Draw something." : hit ? "Now draw something else." : "What are you drawing?"}</p>
          <div className="pad">
            <canvas ref={canvas} role="img" aria-label="Drawing pad" />
          </div>
          <div className="pad-under">
            <p aria-live={mine ? "polite" : "off"}>
              {hit ? <>That&apos;s {hit.a}.{!hit.project && " No project for that one yet."}</> : unsure ? <>Not sure yet. Keep drawing.</> : best >= 0 && probs![best] > 0.4 ? <>{doodles[best].name}? {pct(probs![best])}</> : <>A burger, a car, a clock…</>}
            </p>
            <div className="flex flex-wrap gap-2">
              {hit?.project && <Link href={`/work/${hit.project.slug}`} className="chip" data-on="">Open {hit.project.name}</Link>}
              {mine && probs && <button type="button" className="chip" onClick={() => pad.current?.clear()}>Clear</button>}
            </div>
          </div>
          <div className="slot" data-slot="" />
          <ul className="answers" aria-label="Or pick a drawing">
            {doodles.slice(0, 12).map((d, k) => (
              <li key={d.name}>
                <button type="button" style={{ "--p": probs?.[k] ?? 0 } as React.CSSProperties} data-best={k === best && (probs?.[k] ?? 0) > 0.4 ? "" : undefined} onClick={() => pad.current?.draw(k)}>
                  {d.name}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
