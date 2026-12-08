"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Clip } from "./Clip";

export interface ReelItem {
  slug: string;
  name: string;
  subtitle: string;
  accent: string;
  image: string;
  clip: boolean;
  filters: string[];
}

const filters = [
  ["all", "Everything"],
  ["ai-ml", "AI and machine learning"],
  ["data", "Data"],
  ["full-stack", "Full stack"],
  ["mobile", "Mobile"],
];

/** A curved wall of projects: drag, swipe, scroll sideways or use the buttons. The one in the middle plays. */
export function Reel({ items }: { items: ReelItem[] }) {
  const list = useRef<HTMLUListElement>(null);
  const [filter, setFilter] = useState("all");
  const [mid, setMid] = useState(0);
  const shown = items.filter((i) => filter === "all" || i.filters.includes(filter));

  const bend = useCallback(() => {
    const ul = list.current;
    if (!ul) return;
    const c = ul.scrollLeft + ul.clientWidth / 2;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let best = 0;
    let gap = Infinity;
    [...ul.children].forEach((node, i) => {
      const li = node as HTMLElement;
      const d = (li.offsetLeft + li.offsetWidth / 2 - c) / li.offsetWidth;
      if (Math.abs(d) < gap) [gap, best] = [Math.abs(d), i];
      const k = Math.max(-2, Math.min(2, d));
      (li.firstElementChild as HTMLElement).style.transform = still ? "" : `perspective(1400px) rotateY(${-k * 24}deg) translateZ(${-Math.abs(k) * 110}px)`;
    });
    setMid(best);
  }, []);

  useEffect(() => {
    const ul = list.current!;
    // Open on the second one, so there is something on both sides.
    const first = ul.children[Math.min(1, ul.children.length - 1)] as HTMLElement;
    ul.scrollTo({ left: first.offsetLeft + first.offsetWidth / 2 - ul.clientWidth / 2, behavior: "instant" });
    bend();
    ul.addEventListener("scroll", bend, { passive: true });
    window.addEventListener("resize", bend);
    return () => {
      ul.removeEventListener("scroll", bend);
      window.removeEventListener("resize", bend);
    };
  }, [bend, filter]);

  const go = (i: number) => {
    const ul = list.current!;
    const li = ul.children[Math.max(0, Math.min(shown.length - 1, i))] as HTMLElement;
    ul.scrollTo({ left: li.offsetLeft + li.offsetWidth / 2 - ul.clientWidth / 2, behavior: "smooth" });
  };

  // Mouse drag; touch and trackpads scroll natively.
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const item = shown[Math.min(mid, shown.length - 1)];

  return (
    <div>
      <div className="flex flex-wrap gap-2 px-5 sm:px-10 lg:px-16" role="group" aria-label="Filter projects">
        {filters.map(([k, name]) => (
          <button key={k} type="button" className="chip" aria-pressed={filter === k} onClick={() => { setFilter(k); setMid(0); }}>{name}</button>
        ))}
      </div>
      <ul
        ref={list}
        className="reel"
        onPointerDown={(e) => {
          if (e.pointerType === "mouse" && !e.button) drag.current = { x: e.clientX, left: e.currentTarget.scrollLeft, moved: false };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          if (Math.abs(e.clientX - d.x) > 5) {
            d.moved = true;
            e.currentTarget.dataset.dragging = "";
          }
          if (d.moved) e.currentTarget.scrollLeft = d.left - (e.clientX - d.x) * 1.4;
        }}
        onPointerUp={(e) => {
          delete e.currentTarget.dataset.dragging;
          if (drag.current?.moved) go(mid);
        }}
        onPointerLeave={(e) => {
          delete e.currentTarget.dataset.dragging;
          drag.current = null;
        }}
        onClickCapture={(e) => {
          if (drag.current?.moved) e.preventDefault();
          drag.current = null;
        }}
        onDragStart={(e) => e.preventDefault()}
      >
        {shown.map((p, i) => (
          <li key={p.slug}>
            <Link href={`/work/${p.slug}`} className="reel-tile" style={{ backgroundColor: p.accent }} draggable={false}>
              <Image src={p.image} alt={p.name} width={960} height={600} sizes="(min-width:800px) 720px, 80vw" draggable={false} />
              {p.clip && Math.abs(i - mid) < 1 && <Clip slug={p.slug} poster={p.image} />}
            </Link>
          </li>
        ))}
      </ul>
      <div className="flex items-end justify-between gap-6 px-5 sm:px-10 lg:px-16">
        <div aria-live="polite">
          <p className="display text-[clamp(1.8rem,3.6vw,3.4rem)]">{item.name}</p>
          <p className="mt-1 min-h-[3em] max-w-[44ch] sm:min-h-0">{item.subtitle}</p>
        </div>
        <div className="hidden shrink-0 gap-2 sm:flex">
          <button type="button" className="btn btn-line" disabled={mid === 0} onClick={() => go(mid - 1)}>Back</button>
          <button type="button" className="btn btn-solid" disabled={mid >= shown.length - 1} onClick={() => go(mid + 1)}>Next</button>
        </div>
      </div>
    </div>
  );
}
