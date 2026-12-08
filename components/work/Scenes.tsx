"use client";

import { useEffect, useRef, useState } from "react";
import { toys, type ToyState } from "@/components/play/toys";
import type { Spot } from "@/data/play";
import type { ArchNode } from "@/data/projects";
import { feel } from "@/lib/feel";
import { sceneProps, type Scene } from "@/data/scenes";

const burst = () => window.dispatchEvent(new Event("beads:burst"));

/** How it works: beads on a string, lit one step at a time. Plays by itself until touched. */
export function PipelineScene({ nodes, colours }: { nodes: ArchNode[]; colours: Omit<Scene, "shape"> }) {
  const [step, setStep] = useState(0);
  const [auto, setAuto] = useState(true);
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!auto || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => {
      if (ref.current && "in" in ref.current.dataset && !document.hidden) setStep((s) => (s + 1) % nodes.length);
    }, 1900);
    return () => window.clearInterval(t);
  }, [auto, nodes.length]);

  return (
    <section ref={ref} {...sceneProps({ ...colours, shape: `chain:${nodes.length}` })} data-level={((step + 1) / nodes.length) * 100} className="scene">
      <div className="scene-text">
        <h2 className="display text-[clamp(2.2rem,4.6vw,4.6rem)]">How it works</h2>
        <ol className="mt-5 max-w-lg">
          {nodes.map((n, i) => (
            <li key={n.label}>
              <button type="button" className="step" aria-current={i === step ? "step" : undefined} onClick={() => { setStep(i); setAuto(false); }}>
                <span className="text-xl font-bold sm:text-2xl">{n.label}</span>
                <span className="step-detail"><span>{n.detail.replaceAll(" · ", ", ")}</span></span>
              </button>
            </li>
          ))}
        </ol>
        {auto && <button type="button" className="chip mt-4 self-start motion-reduce:hidden" onClick={() => setAuto(false)}>Pause</button>}
      </div>
    </section>
  );
}

/** Find the odd one out: what the project does, done by hand. */
export function SpotScene({ spot, scene }: { spot: Spot; scene: Scene }) {
  const [tried, setTried] = useState<number[]>([]);
  const won = tried.includes(spot.answer);
  return (
    <section {...sceneProps(scene)} className="scene">
      <div className="scene-text">
        <h2 className="display text-[clamp(2.2rem,4.6vw,4.6rem)]">Can you spot it?</h2>
        <p className="mt-4 max-w-[38ch] text-lg leading-snug sm:text-xl">{spot.ask}</p>
        <ul className="mt-5 flex max-w-xl flex-wrap gap-2">
          {spot.items.map((item, i) => (
            <li key={item}>
              <button
                type="button"
                className="chip spot"
                data-quiet=""
                data-result={tried.includes(i) ? (i === spot.answer ? "right" : "wrong") : undefined}
                disabled={won || tried.includes(i)}
                onClick={() => {
                  setTried([...tried, i]);
                  if (i === spot.answer) burst();
                  feel(i === spot.answer ? "win" : "miss");
                }}
              >
                {item}
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-4 min-h-[4.5em] max-w-[44ch] text-lg leading-snug" aria-live="polite">
          {won ? <><strong>{tried.length === 1 ? "First try. " : "Got it. "}</strong>{spot.why}</> : tried.length > 0 ? "Not that one." : ""}
        </p>
      </div>
    </section>
  );
}

/** The same toy as on the home page, with a scene to itself. */
export function ToyScene({ slug, scene, title }: { slug: string; scene: Scene; title: string }) {
  const toy = toys[slug];
  const [state, set] = useState<ToyState>(toy.start);
  return (
    <section {...sceneProps({ ...scene, shape: state.shape })} data-level={state.level} data-cars={state.cars} className="scene">
      <div className="scene-text">
        <h2 className="display text-[clamp(2.2rem,4.6vw,4.6rem)]">{title}</h2>
        <toy.Controls state={state} set={set} />
      </div>
    </section>
  );
}

const POLICY = "Home oxygen is covered when blood oxygen saturation is 88 percent or lower at rest. It is not covered for chest pain alone. The test must be within 30 days before the order.";
const NEG = /\b(not|never|no|without|isn't|doesn't|wasn't)\b/i;
const words = (s: string): string[] => s.toLowerCase().match(/[a-z']{4,}/g) ?? [];
const nums = (s: string): string[] => s.match(/\d+(\.\d+)?/g) ?? [];

/** Three of CoverProof's rules, small enough to run here. */
export function checkSentence(sentence: string): string[] {
  const parts = POLICY.split(/(?<=\.)\s/);
  const overlap = (p: string) => words(sentence).filter((w) => words(p).includes(w)).length;
  const source = parts.reduce((a, b) => (overlap(b) > overlap(a) ? b : a));
  const faults: string[] = [];
  const badNum = nums(sentence).find((n) => !nums(source).includes(n));
  if (badNum) faults.push(`The policy doesn't say ${badNum}.`);
  if (NEG.test(sentence) !== NEG.test(source)) faults.push("It says the opposite of the policy.");
  const missing = [...new Set(words(sentence).filter((w) => !words(POLICY).includes(w)))];
  if (words(sentence).length && missing.length / words(sentence).length > 0.1) faults.push(`The policy doesn't mention ${missing.slice(0, 3).join(", ")}.`);
  return faults;
}

export function CiteScene({ scene }: { scene: Scene }) {
  const [text, setText] = useState("Home oxygen is covered when saturation is 91 percent or lower.");
  const faults = checkSentence(text);
  return (
    <section {...sceneProps({ ...scene, shape: faults.length ? "letter:7" : "letter:-1" })} className="scene">
      <div className="scene-text">
        <h2 className="display text-[clamp(2.2rem,4.6vw,4.6rem)]">Try to fool it</h2>
        <p className="mt-4 max-w-[52ch] leading-snug"><strong>Sample policy:</strong> {POLICY}</p>
        <label className="mt-4 block max-w-xl">
          <span className="font-bold">Write a sentence for the appeal</span>
          <textarea value={text} rows={2} maxLength={200} onChange={(e) => setText(e.target.value)} className="mt-2 w-full rounded-2xl border border-light/40 bg-night/60 p-3 text-lg leading-snug" />
        </label>
        <p className="mt-3 min-h-[4.5em] max-w-[48ch] text-lg leading-snug" aria-live="polite">
          <strong>{faults.length ? "Crossed out. " : "Kept. "}</strong>
          {faults.length ? faults.join(" ") : "Everything in it is in the policy."}
        </p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="chip" onClick={() => setText("Home oxygen is covered when saturation is 88 percent or lower at rest.")}>A true one</button>
          <button type="button" className="chip" onClick={() => setText("Home oxygen is covered for chest pain alone.")}>A false one</button>
        </div>
      </div>
    </section>
  );
}

const EVENTS = ["open", "write", "copy", "confirm", "close"];
/** How often each event follows another in a healthy session (an invented system). */
const NEXT: Record<string, Record<string, number>> = {
  start: { open: 0.97 },
  open: { write: 0.94 },
  write: { write: 0.3, copy: 0.65 },
  copy: { copy: 0.2, confirm: 0.76 },
  confirm: { close: 0.9, write: 0.07 },
  close: { end: 0.98 },
};

export function LogScene({ scene }: { scene: Scene }) {
  const [log, setLog] = useState(["open", "write", "copy"]);
  const path = ["start", ...log, "end"];
  const odds = path.slice(1).map((e, i) => NEXT[path[i]]?.[e] ?? 0.01);
  const worst = odds.indexOf(Math.min(...odds));
  const bad = odds[worst] < 0.05;
  return (
    <section {...sceneProps({ ...scene, shape: bad ? `sessions:${4 + (log.length % 9)},${(worst * 0.16 - 0.5).toFixed(2)}` : "sessions:-1,0" })} className="scene">
      <div className="scene-text">
        <h2 className="display text-[clamp(2.2rem,4.6vw,4.6rem)]">Break it yourself</h2>
        <p className="mt-4 max-w-[46ch] text-lg leading-snug">Pick the steps for a made-up file server. A normal session goes open, write, copy, confirm, close. Try leaving one out.</p>
        <div className="mt-4 flex max-w-xl flex-wrap gap-2" role="group" aria-label="Add an event">
          {EVENTS.map((e) => <button key={e} type="button" className="chip" disabled={log.length > 8} onClick={() => setLog([...log, e])}>+ {e}</button>)}
          <button type="button" className="chip" disabled={!log.length} onClick={() => setLog(log.slice(0, -1))}>Undo</button>
        </div>
        <ol className="mt-4 flex min-h-[3rem] max-w-xl flex-wrap items-center gap-x-3 gap-y-1 text-lg">
          {path.slice(1).map((e, i) => (
            <li key={i} className={bad && i === worst ? "rounded bg-[#c2185b] px-2 font-bold" : ""}>{e === "end" ? "(stops)" : e}</li>
          ))}
        </ol>
        <p className="mt-2 min-h-[3em] max-w-[44ch] text-lg leading-snug" aria-live="polite">
          <strong>{bad ? "Alert. " : "Looks healthy. "}</strong>
          {bad && (path[worst + 1] === "end" ? `It stopped after "${path[worst]}". That almost never happens.` : `"${path[worst + 1]}" after "${path[worst]}" almost never happens.`)}
        </p>
      </div>
    </section>
  );
}

const DRIVERS = [
  { name: "Leader", gap: 0, pace: 0 },
  { name: "Second", gap: 1, pace: 0.02 },
  { name: "Third", gap: 2.2, pace: 0.01 },
  { name: "Fourth", gap: 3, pace: 0.05 },
];

/** Plays the rest of a small invented race 3,000 times. */
function simulate(gap: number, laps: number, safety: boolean) {
  const wins = DRIVERS.map(() => 0);
  const normal = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(Math.PI * 2 * Math.random());
  for (let n = 0; n < 3000; n++) {
    const t = DRIVERS.map((d) => (safety ? d.gap * 0.4 : d.gap * gap) + d.pace * laps + normal() * 0.55 * Math.sqrt(laps) + (Math.random() < 0.0015 * laps ? 60 : 0));
    wins[t.indexOf(Math.min(...t))]++;
  }
  return wins.map((w) => w / 30);
}

export function RaceScene({ scene }: { scene: Scene }) {
  const [race, setRace] = useState({ gap: 4, laps: 20, safety: false });
  const [odds, setOdds] = useState([74, 17, 6, 3]);
  useEffect(() => {
    const t = window.setTimeout(() => setOdds(simulate(race.gap, race.laps, race.safety)), 60);
    return () => window.clearTimeout(t);
  }, [race]);
  return (
    <section {...sceneProps({ ...scene, shape: "circuit" })} data-cars={race.safety ? "safety" : "green"} className="scene">
      <div className="scene-text">
        <h2 className="display text-[clamp(2.2rem,4.6vw,4.6rem)]">Try it</h2>
        <p className="mt-3 max-w-[44ch] leading-snug">A small version of Stintcast. Change something and it runs the rest of the race 3,000 times.</p>
        <div className="mt-3 grid max-w-xl gap-x-6 sm:grid-cols-2">
          <label className="block"><span className="font-bold">Lead: {race.gap} seconds</span><input type="range" className="slider" min={0} max={12} value={race.gap} disabled={race.safety} onChange={(e) => setRace({ ...race, gap: +e.target.value })} /></label>
          <label className="block"><span className="font-bold">Laps left: {race.laps}</span><input type="range" className="slider" min={1} max={50} value={race.laps} onChange={(e) => setRace({ ...race, laps: +e.target.value })} /></label>
        </div>
        <button type="button" className="chip self-start" aria-pressed={race.safety} onClick={() => setRace({ ...race, safety: !race.safety })}>Safety car</button>
        <dl className="mt-4 max-w-xl space-y-1.5">
          {DRIVERS.map((d, i) => (
            <div key={d.name} className="grid grid-cols-[5rem_1fr_3.2rem] items-center gap-2">
              <dt>{d.name}</dt>
              <dd className="h-6 overflow-hidden rounded-full bg-light/15"><span className="block h-full origin-left bg-light transition-transform duration-500" style={{ transform: `scaleX(${odds[i] / 100})` }} /></dd>
              <dd className="text-right font-bold tabular-nums">{Math.round(odds[i])}%</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

const PEAKS = [62, 58, 71, 80, 92, 88, 70, 66, 64, 73, 69, 60];
const bill = (c: number) => PEAKS.reduce((a, p) => a + Math.max(c * 0.85, Math.min(p, c)) * 400 + Math.max(0, p - c) * 800, 0);

export function DemandScene({ scene }: { scene: Scene }) {
  const [c, setC] = useState(95);
  const best = Math.min(...Array.from({ length: 61 }, (_, i) => bill(40 + i)));
  const over = bill(c) - best;
  return (
    <section {...sceneProps(scene)} className="scene">
      <div className="scene-text">
        <h2 className="display text-[clamp(2.2rem,4.6vw,4.6rem)]">Try it</h2>
        <p className="mt-3 max-w-[46ch] leading-snug">A made-up factory&apos;s peak demand, month by month. Book too much power and you pay for what you don&apos;t use. Book too little and you pay double for the extra.</p>
        <div className="relative mt-4 flex h-40 max-w-xl items-end gap-1" aria-hidden="true">
          {PEAKS.map((p, i) => (
            <span key={i} className="relative flex-1 overflow-hidden rounded-t bg-light/80" style={{ height: `${p}%` }}>
              <span className="absolute inset-x-0 top-0 bg-[#ff3d8b] transition-[height] duration-150" style={{ height: `${Math.max(0, (p - c) / p) * 100}%` }} />
            </span>
          ))}
          <span className="absolute inset-x-0 border-t-2 border-dawn" style={{ bottom: `${c}%` }} />
        </div>
        <label className="mt-2 block max-w-xl"><span className="font-bold">Contract: {c} kVA</span><input type="range" className="slider" min={40} max={100} value={c} onChange={(e) => { const v = +e.target.value; setC(v); if (bill(v) === best) { burst(); feel("win"); } }} /></label>
        <p className="min-h-[3em] text-lg leading-snug" aria-live="polite">
          <strong>₹{bill(c).toLocaleString("en-IN")} a year.</strong> {bill(c) === best ? "That's the cheapest there is." : `₹${over.toLocaleString("en-IN")} more than it needs to be.`}
        </p>
      </div>
    </section>
  );
}

/** Words light up as they are scrolled past. */
export function LitText({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const p = ref.current!;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const spans = [...p.children] as HTMLElement[];
    const on = () => {
      const r = p.getBoundingClientRect();
      const lit = ((window.innerHeight * 0.85 - r.top) / (r.height + window.innerHeight * 0.3)) * spans.length;
      spans.forEach((s, i) => { s.style.opacity = i < lit ? "1" : "0.62"; });
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [text]);
  return (
    <p ref={ref} className="max-w-[26ch] text-[clamp(1.6rem,3.2vw,3rem)] font-semibold leading-[1.15]">
      {text.split(" ").map((w, i) => <span key={i} className="transition-opacity duration-300">{w} </span>)}
    </p>
  );
}
