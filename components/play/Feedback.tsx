"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/* The chime is made on the spot, so there is nothing to download. */
const NOTES = [440, 493.88, 554.37, 659.26, 739.99, 880, 987.77, 1108.73, 1318.51];

let ctx: AudioContext | null = null;
let out: GainNode;

function audio() {
  if (!ctx) {
    ctx = new AudioContext();
    out = ctx.createGain();
    out.gain.value = 0.5;
    // A short echo gives the bells a room to ring in.
    const echo = ctx.createDelay();
    const fade = ctx.createGain();
    echo.delayTime.value = 0.17;
    fade.gain.value = 0.28;
    out.connect(ctx.destination);
    out.connect(echo).connect(fade).connect(echo);
    fade.connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

/** A small glass bell: one sine ringing another. */
function bell(freq: number, vol: number, after = 0, ring = 0.5) {
  const c = audio();
  const t = c.currentTime + after;
  const body = c.createOscillator();
  const strike = c.createOscillator();
  const bite = c.createGain();
  const amp = c.createGain();
  body.frequency.value = freq;
  strike.frequency.value = freq * 3.5;
  bite.gain.setValueAtTime(freq * 1.2, t);
  bite.gain.exponentialRampToValueAtTime(1, t + 0.12);
  amp.gain.setValueAtTime(0, t);
  amp.gain.linearRampToValueAtTime(vol, t + 0.004);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + ring);
  strike.connect(bite).connect(body.frequency);
  body.connect(amp).connect(out);
  body.start(t);
  strike.start(t);
  body.stop(t + ring);
  strike.stop(t + ring);
}

const chime = () => [4, 6, 8].forEach((n, i) => bell(NOTES[n], 0.09, i * 0.075, 0.9));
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

/** A chime when a project opens, and a buzz for buttons on phones. */
export function Feedback() {
  const pathname = usePathname();
  const first = useRef(true);

  useEffect(() => {
    if (first.current) first.current = false;
    else if (pathname.startsWith("/work/") && !asleep()) chime();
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
