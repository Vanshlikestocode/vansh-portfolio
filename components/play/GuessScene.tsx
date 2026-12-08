"use client";

import Link from "next/link";
import { useState } from "react";
import type { Guess } from "@/data/play";
import { feel } from "@/lib/feel";
import { sceneProps, type Scene } from "@/data/scenes";

/** Guess the score on a hundred beads, then see the real one. */
export function GuessScene({ rounds, title, colours }: { rounds: Guess[]; title: string; colours: Omit<Scene, "shape"> }) {
  const [round, setRound] = useState(0);
  const [value, setValue] = useState(50);
  const [open, setOpen] = useState(false);
  const g = rounds[round];
  const off = Math.abs(value - g.answer);
  const more = round < rounds.length - 1;

  return (
    <section {...sceneProps({ ...colours, shape: "grid" })} data-level={open ? g.answer : value} className="scene">
      <div className="scene-text">
        <h2 className="display text-[clamp(2.2rem,4.6vw,4.6rem)]">{title}</h2>
        <p className="mt-4 max-w-[38ch] text-lg leading-snug sm:text-xl">{g.ask}</p>
        <div className="mt-5 max-w-md">
          <label className="block">
            <span className="font-bold">Your guess: {value}%</span>
            <input type="range" min={0} max={100} value={value} disabled={open} className="slider mt-2" onChange={(e) => setValue(Number(e.target.value))} />
          </label>
          <div className="mt-3 min-h-[4.6rem]" aria-live="polite">
            {open && (
              <p className="leading-snug">
                <strong className="display mr-2 text-4xl">{g.answer}%</strong>
                {off === 0 ? "Spot on. " : off <= 5 ? "So close. " : `You were ${off} out. `}
                {g.after}
              </p>
            )}
          </div>
        </div>
        <div className="mt-2 flex flex-wrap gap-3">
          {!open ? (
            <button
              type="button"
              className="btn btn-solid"
              data-quiet=""
              onClick={() => {
                setOpen(true);
                feel(off <= 5 ? "win" : "miss");
                if (off <= 5) window.dispatchEvent(new Event("beads:burst"));
              }}
            >
              Show the real score
            </button>
          ) : more ? (
            <button type="button" className="btn btn-solid" onClick={() => { setRound(round + 1); setOpen(false); setValue(50); }}>
              Next one
            </button>
          ) : (
            <button type="button" className="btn btn-line" onClick={() => { setRound(0); setOpen(false); setValue(50); }}>
              {rounds.length > 1 ? "Start over" : "Guess again"}
            </button>
          )}
          {open && rounds.length > 1 && <Link href={`/work/${g.slug}`} className="btn btn-line">See the project</Link>}
        </div>
      </div>
    </section>
  );
}
