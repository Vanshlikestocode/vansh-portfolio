"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useSyncExternalStore } from "react";

export interface WallItem {
  slug: string;
  name: string;
  accent: string;
  image: string;
  clip: boolean;
}

// Outlives a visit to a project page, so Back finds the wall as it was.
const left = { angle: null as number | null, scroll: 0 };

// Kept in step with the media query in globals.css.
const FLAT = "(max-width: 1023px), (pointer: coarse)";
const watchFlat = (f: () => void) => {
  const mq = window.matchMedia(FLAT);
  mq.addEventListener("change", f);
  return () => mq.removeEventListener("change", f);
};

/**
 * Every project, best first, on the inside of a slowly turning drum. Drag to spin it; hover to play one.
 * Phones and tablets get a flat strip instead, which the browser scrolls by itself.
 */
export function Wall({ items }: { items: WallItem[] }) {
  const box = useRef<HTMLDivElement>(null);
  const nudge = useRef<(by: number) => void>(null);
  const rows = 2;
  const cols = Math.ceil(items.length / rows);
  const step = 360 / cols;
  /** Column and row of tile i; the second row sits half a tile across. */
  const spot = (i: number) => ({ col: Math.floor(i / rows) + (i % rows) / 2, row: i % rows });
  const flat = useSyncExternalStore(watchFlat, () => window.matchMedia(FLAT).matches, () => false);

  useEffect(() => {
    const el = box.current!;
    const drum = el.querySelector<HTMLElement>(".drum")!;
    // Every picture is fetched before the wall comes into view, so none of them pops in.
    const early = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      drum.querySelectorAll("img").forEach((img) => { img.loading = "eager"; });
      early.disconnect();
    }, { rootMargin: "300% 0px" });
    early.observe(el);
    if (flat) {
      nudge.current = (by) => el.scrollBy({ left: Math.sign(by) * el.clientWidth * 0.8, behavior: "smooth" });
      el.scrollLeft = left.scroll;
      const keep = () => { left.scroll = el.scrollLeft; };
      el.addEventListener("scroll", keep, { passive: true });
      return () => {
        early.disconnect();
        el.removeEventListener("scroll", keep);
      };
    }

    const tiles = ([...drum.children] as HTMLElement[]).map((tile) => ({
      tile, at: Number(tile.dataset.at), shown: true,
    }));
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ac = new AbortController();
    const on = { signal: ac.signal };
    let angle = left.angle ?? step, speed = 0, way = 1, goal: number | null = null;
    let tilt = 0, aim = 0;
    let drag: { x: number; far: number } | null = null;
    let moved = false;
    let raf = 0;
    let last = 0;

    // Chrome drops the whole page to 30 frames a second while a 30 fps <video> is on show, so it is copied to a canvas.
    const screen = Object.assign(document.createElement("canvas"), { width: 640, height: 355, ariaHidden: "true" });
    const film = Object.assign(document.createElement("video"), { muted: true, loop: true, playsInline: true });
    let frame = -1;
    const play = (link: HTMLElement | null) => {
      screen.remove();
      film.pause();
      frame = -1;
      if (!link?.dataset.clip || still) return;
      film.src = `/clips/${link.dataset.clip}.mp4`;
      film.play().catch(() => {});
      screen.dataset.for = link.dataset.clip;
    };
    const roll = () => {
      if (film.paused || film.readyState < 2 || film.currentTime === frame) return;
      // It goes up with its first frame, so the picture underneath never flashes.
      if (frame < 0) drum.querySelector(`[data-clip="${screen.dataset.for}"] img`)?.after(screen);
      frame = film.currentTime;
      screen.getContext("2d", { alpha: false })!.drawImage(film, 0, 0, screen.width, screen.height);
    };
    let over: HTMLElement | null = null;
    el.addEventListener("pointerover", (e) => {
      const link = (e.target as Element).closest<HTMLElement>("[data-clip]");
      if (link !== over) play((over = link));
    }, on);
    el.addEventListener("pointerleave", () => play((over = null)), on);

    const turn = (now: number) => {
      const dt = Math.min(50, now - last || 16);
      last = now;
      if (goal !== null) {
        angle += (goal - angle) * (still ? 1 : 1 - Math.exp(-dt / 180));
        if (Math.abs(goal - angle) < 0.05) goal = null;
      } else if (!drag) {
        const cruise = still || el.contains(document.activeElement) ? 0 : 0.0032 * way;
        speed += (cruise - speed) * (1 - Math.exp(-dt / 500));
        angle += speed * dt;
      }
      tilt += (aim - tilt) * (1 - Math.exp(-dt / 160));
      // Only the drum is touched each frame: setting a CSS variable here would restyle every tile.
      drum.style.transform = `translateZ(calc(var(--r) * 0.62)) rotateX(${tilt.toFixed(3)}deg) rotateY(${angle.toFixed(3)}deg)`;
      for (const t of tiles) {
        const show = Math.abs((((angle - t.at + 180) % 360) + 360) % 360 - 180) < 75;
        if (show !== t.shown) t.tile.style.visibility = (t.shown = show) ? "" : "hidden";
      }
      roll();
      raf = requestAnimationFrame(turn);
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) raf = requestAnimationFrame(turn);
      else play((over = null));
    });
    io.observe(el);
    nudge.current = (by) => { goal = (goal ?? angle) + by; };
    el.addEventListener("pointerdown", (e) => {
      if (e.button) return;
      drag = { x: e.clientX, far: 0 };
      moved = false;
      speed = 0;
      goal = null;
    }, on);
    window.addEventListener("pointermove", (e) => {
      aim = still ? 0 : (0.5 - e.clientY / window.innerHeight) * 5;
      if (!drag) return;
      const by = (e.clientX - drag.x) * 0.07;
      drag = { x: e.clientX, far: drag.far + Math.abs(by) };
      if (drag.far > 0.5) moved = true;
      angle -= by;
      speed = -by / 16;
      if (by) way = -Math.sign(by);
    }, on);
    const release = () => { drag = null; };
    window.addEventListener("pointerup", release, on);
    window.addEventListener("pointercancel", release, on);
    el.addEventListener("dragstart", (e) => e.preventDefault(), on);
    el.addEventListener("click", (e) => { if (moved) e.preventDefault(); }, { ...on, capture: true });
    el.addEventListener("focusin", (e) => {
      const tile = (e.target as HTMLElement).closest<HTMLElement>("[data-at]");
      if (!tile || !(e.target as HTMLElement).matches(":focus-visible")) return;
      const at = Number(tile.dataset.at);
      goal = at + Math.round((angle - at) / 360) * 360;
      el.scrollLeft = el.scrollTop = 0;
    }, on);
    return () => {
      left.angle = angle;
      ac.abort();
      play(null);
      drum.style.transform = "";
      tiles.forEach((t) => { t.tile.style.visibility = ""; });
      io.disconnect();
      early.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [items, flat, step]);

  return (
    <div>
      <div ref={box} className="wall" style={{ "--n": cols } as React.CSSProperties}>
        <ul className="drum">
          {items.map((p, i) => {
            const { col, row } = spot(i);
            // Kept between -180 and 180, with the first project in the middle.
            const at = col * step > 180 ? col * step - 360 : col * step;
            return (
              <li key={p.slug} data-at={at} style={{ "--at": `${at}deg`, "--row": row } as React.CSSProperties}>
                <Link href={`/work/${p.slug}`} data-clip={p.clip ? p.slug : undefined} draggable={false} style={{ backgroundColor: p.accent }}>
                  <Image src={p.image} alt="" width={800} height={444} unoptimized draggable={false} />
                  <span>{p.name}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="mt-2 flex gap-2 px-5 sm:px-10 lg:px-16">
        <button type="button" className="btn btn-line" onClick={() => nudge.current?.(-step)}>Back</button>
        <button type="button" className="btn btn-line" onClick={() => nudge.current?.(step)}>Next</button>
      </div>
    </div>
  );
}
