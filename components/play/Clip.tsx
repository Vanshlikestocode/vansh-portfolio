"use client";

import { useEffect, useRef } from "react";

/** A silent screen recording that plays only while `on` and in view. */
export function Clip({ slug, poster, on = true, className }: { slug: string; poster: string; on?: boolean; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current!;
    if (!on || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      v.pause();
      return;
    }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => {});
      else v.pause();
    }, { threshold: 0.4 });
    io.observe(v);
    return () => io.disconnect();
  }, [on]);
  return <video ref={ref} src={`/clips/${slug}.mp4`} poster={poster} muted loop playsInline preload="none" aria-hidden="true" className={className} />;
}
