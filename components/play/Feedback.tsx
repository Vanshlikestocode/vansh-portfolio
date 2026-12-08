"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

let ctx: AudioContext | null = null;

/** One soft, short note, made on the spot so there is nothing to download. */
function blip() {
  ctx ??= new AudioContext();
  if (ctx.state === "suspended") void ctx.resume();
  const t = ctx.currentTime;
  const tone = ctx.createOscillator();
  const amp = ctx.createGain();
  tone.frequency.value = 659.26;
  amp.gain.setValueAtTime(0, t);
  amp.gain.linearRampToValueAtTime(0.035, t + 0.01);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
  tone.connect(amp).connect(ctx.destination);
  tone.start(t);
  tone.stop(t + 0.16);
}

const buzzes = { tap: 10, tick: 4, win: [15, 50, 15, 50, 40], miss: 45, burst: [8, 25, 8, 25, 8] };

/** iPhones have no vibration API, but a native switch clicks when it flips. */
let iosSwitch: HTMLLabelElement | null = null;
function buzz(pattern: number | number[]) {
  if (!window.matchMedia("(pointer: coarse)").matches) return;
  if ("vibrate" in navigator) {
    navigator.vibrate(pattern);
    return;
  }
  if (!iosSwitch) {
    iosSwitch = document.createElement("label");
    iosSwitch.ariaHidden = "true";
    iosSwitch.style.display = "none";
    const box = document.createElement("input");
    box.type = "checkbox";
    box.setAttribute("switch", "");
    iosSwitch.append(box);
    document.head.append(iosSwitch);
  }
  iosSwitch.click();
}

let lastTick = 0;
// Browsers only allow sound and touch after the visitor has done something.
const asleep = () => navigator.userActivation && !navigator.userActivation.hasBeenActive;
function feel(kind: keyof typeof buzzes) {
  if (kind === "tick") {
    if (performance.now() - lastTick < 45) return;
    lastTick = performance.now();
  }
  if (!asleep()) buzz(buzzes[kind]);
}

/** A soft note when a project opens, and a buzz for buttons on phones. */
export function Feedback() {
  const pathname = usePathname();
  const first = useRef(true);

  useEffect(() => {
    if (first.current) first.current = false;
    else if (pathname.startsWith("/work/") && !asleep()) blip();
  }, [pathname]);

  useEffect(() => {
    const ac = new AbortController();
    document.addEventListener("click", (e) => {
      if (!e.isTrusted) return;
      const el = (e.target as Element).closest<HTMLElement>("a,button,summary");
      // Right and wrong answers have a buzz of their own.
      if (el && !("quiet" in el.dataset)) feel("tap");
    }, { signal: ac.signal });
    document.addEventListener("input", (e) => {
      if ((e.target as HTMLInputElement).type === "range") feel("tick");
    }, { signal: ac.signal });
    window.addEventListener("feel", (e) => feel((e as CustomEvent<keyof typeof buzzes>).detail), { signal: ac.signal });
    return () => ac.abort();
  }, []);

  return null;
}
