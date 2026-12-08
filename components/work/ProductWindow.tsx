"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Clip } from "@/components/play/Clip";

/** The product itself: a recording that leans towards the pointer and, where the site allows it, the real thing. */
export function ProductWindow({ slug, name, image, demo, clip, embed }: { slug: string; name: string; image: string; demo?: string; clip: boolean; embed: boolean }) {
  const [live, setLive] = useState(false);
  const [phone, setPhone] = useState(false);
  const tilt = useRef<HTMLDivElement>(null);

  return (
    <div>
      <div
        className="[perspective:1600px]"
        onPointerMove={(e) => {
          if (live || e.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
          const r = e.currentTarget.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width - 0.5;
          const y = (e.clientY - r.top) / r.height - 0.5;
          tilt.current!.style.transform = `rotateY(${x * 9}deg) rotateX(${-y * 7}deg)`;
        }}
        onPointerLeave={() => { tilt.current!.style.transform = ""; }}
      >
        <div
          ref={tilt}
          className={`relative mx-auto overflow-hidden rounded-2xl bg-night shadow-[0_0_0_1px_rgb(255_255_255/0.18),0_2rem_7rem_rgb(0_0_0/0.6)] transition-transform duration-300 ease-out ${live ? (phone ? "h-[min(780px,85svh)] w-full max-w-[390px]" : "h-[min(860px,85svh)]") : "aspect-[960/532] max-w-6xl"}`}
        >
          {live ? (
            <iframe src={demo} title={`${name}, live`} className="size-full bg-white" sandbox="allow-scripts allow-same-origin allow-forms allow-popups" />
          ) : (
            <>
              <Image src={image} alt={`${name} on screen`} width={1440} height={900} priority sizes="(min-width:1200px) 1150px, 100vw" className="absolute inset-0 size-full object-cover object-left-top" />
              {clip && <Clip slug={slug} poster={image} className="absolute inset-0 size-full object-cover object-left-top" />}
            </>
          )}
        </div>
      </div>
      {demo && (
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {embed && <button type="button" className="btn btn-solid" onClick={() => { setLive(!live); tilt.current!.style.transform = ""; }}>{live ? "Back to the video" : `Use ${name} right here`}</button>}
          {live && <button type="button" className="btn btn-line hidden sm:inline-flex" onClick={() => setPhone(!phone)}>{phone ? "Desktop size" : "Phone size"}</button>}
          <a href={demo} className={`btn ${embed ? "btn-line" : "btn-solid"}`} target="_blank" rel="noopener noreferrer">{embed ? "Open in a new tab" : `Open ${name}`}</a>
        </div>
      )}
    </div>
  );
}
