"use client";

import { useEffect, useRef, useState } from "react";
import { feel } from "@/lib/feel";
import { heroScene, sceneProps } from "@/data/scenes";

const moves = ["Rock", "Paper", "Scissors"] as const;
const roll = () => Math.floor(Math.random() * 3);
const shapes = ["fist", "hand", "vsign"];

/** The opening: the hand plays rock, paper, scissors with whoever turns up. */
export function HeroScene() {
  const [hand, setHand] = useState({ shape: "hand", bob: false });
  const [say, setSay] = useState("Play me at rock, paper, scissors");
  const [score, setScore] = useState([0, 0]);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const play = (you: number) => {
    if (hand.bob) return;
    const me = roll();
    setHand({ shape: "fist", bob: true });
    setSay("Rock, paper, scissors…");
    timer.current = window.setTimeout(() => {
      setHand({ shape: shapes[me], bob: false });
      const r = (you - me + 3) % 3;
      setSay(r === 0 ? `${moves[me]} too. Again?` : r === 1 ? `I played ${moves[me].toLowerCase()}. You win.` : `I played ${moves[me].toLowerCase()}. I win.`);
      if (r) feel(r === 1 ? "win" : "miss");
      setScore(([a, b]) => [a + (r === 1 ? 1 : 0), b + (r === 2 ? 1 : 0)]);
    }, 1150);
  };

  return (
    <section {...sceneProps({ ...heroScene, shape: hand.shape })} data-bob={hand.bob ? "1" : undefined} className="scene">
      <div className="scene-text">
        <h1 className="display text-[clamp(2.5rem,5.5vw,6rem)]">Hi, I&apos;m Vansh.<br />I build AI apps.</h1>
        <p className="mt-4 max-w-[38ch] text-balance text-lg leading-snug sm:text-xl">
          I&apos;m a third-year AI student in Mumbai, and I&apos;m looking for an internship. Here&apos;s what I&apos;ve made so far.
        </p>
        <div className="mt-6" role="group" aria-label="Rock, paper, scissors">
          <p className="font-bold" aria-live="polite">
            {say}
            {score[0] + score[1] > 0 && ` You ${score[0]}, me ${score[1]}.`}
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {moves.map((m, i) => (
              <button key={m} type="button" className="chip" onClick={() => play(i)}>{m}</button>
            ))}
          </div>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href="#work" className="btn btn-solid">See my projects</a>
        </div>
      </div>
    </section>
  );
}
