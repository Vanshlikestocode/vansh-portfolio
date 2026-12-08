"use client";

import type { ReactNode } from "react";

export interface ToyState {
  shape: string;
  level?: number;
  cars?: string;
  note: string;
}
interface ControlProps {
  state: ToyState;
  set: (s: ToyState) => void;
}

function Panel({ label, note, children }: { label: string; note: string; children: ReactNode }) {
  return (
    <div className="mt-5 max-w-xl" role="group" aria-label={label}>
      <p className="font-bold">{label}</p>
      <div className="mt-2 flex flex-wrap gap-2">{children}</div>
      <p className="mt-2 min-h-[1.4em] leading-snug" aria-live="polite">{note}</p>
    </div>
  );
}
const Pick = ({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) => (
  <button type="button" className="chip" aria-pressed={on} onClick={onClick}>{children}</button>
);

/** A toy that is a row of choices, each one a state of the beads. */
const choices = (label: string, options: (ToyState & { name: string })[], first: number) => ({
  start: options[first] as ToyState,
  Controls: ({ state, set }: ControlProps) => (
    <Panel label={label} note={state.note}>
      {options.map((o) => (
        <Pick key={o.name} on={o.note === state.note} onClick={() => set(o)}>{o.name}</Pick>
      ))}
    </Panel>
  ),
});

const kpNote = (kp: number) =>
  kp < 3 ? "A quiet night. The lights stay near the poles." :
  kp < 5 ? "Unsettled. Northern Scandinavia and Alaska get a show." :
  kp < 7 ? "A geomagnetic storm. Worth a drive in Scotland." :
  kp < 9 ? "A severe storm. The lights reach far south of usual." :
  "The top of the scale, like May 2024.";

export const toys: Record<string, { start: ToyState; Controls: (p: ControlProps) => ReactNode }> = {
  "sign-it-back": choices("Change the handshape", [
    { name: "1", shape: "one", note: "One finger." },
    { name: "2", shape: "vsign", note: "Two fingers." },
    { name: "3", shape: "three", note: "Three fingers." },
    { name: "4", shape: "four", note: "Four fingers." },
    { name: "5", shape: "hand", note: "An open hand." },
    { name: "Fist", shape: "fist", note: "A closed fist." },
  ], 1),
  queueless: choices("Lunch break", [
    { name: "Without it", shape: "people", note: "Everyone gets to the canteen at once and stands in line." },
    { name: "With QueueLess", shape: "burger", note: "You order from class, and the kitchen starts cooking before you get there." },
  ], 1),
  coverproof: choices("Check a sentence", [
    { name: "Wrong number", shape: "letter:4", note: "“The test found 22 events an hour.” Crossed out. The source doesn't say 22." },
    { name: "Wrong fact", shape: "letter:9", note: "“Oxygen was never needed.” Crossed out. The source says it was." },
    { name: "True", shape: "letter:-1", note: "“Covered at 15 events or more.” Kept. The source says this." },
  ], 0),
  stintcast: choices("Change the race", [
    { name: "Green flag", shape: "circuit", cars: "green", note: "Normal racing." },
    { name: "Safety car", shape: "circuit", cars: "safety", note: "Everyone slows down and bunches up, so the leader loses the gap." },
    { name: "Rain", shape: "circuit", cars: "rain", note: "Everyone slows down and the cars spread out." },
  ], 0),
  "aurora-odds": {
    start: { shape: "globe", level: 3, note: kpNote(3) },
    Controls: ({ state, set }) => (
      <Panel label={`Storm strength: Kp ${state.level}`} note={state.note}>
        <input
          type="range"
          min={0}
          max={9}
          step={1}
          value={state.level}
          aria-label="Storm strength, Kp"
          className="slider"
          onChange={(e) => set({ shape: "globe", level: Number(e.target.value), note: kpNote(Number(e.target.value)) })}
        />
      </Panel>
    ),
  },
  "flyway-risk": choices("How bird flu travels", [
    { name: "The virus", shape: "virus", note: "H5N1 is the bird flu that has been spreading through wild birds and farms." },
    { name: "The birds", shape: "flock", note: "Wild birds carry it along the routes they migrate on." },
    { name: "The map", shape: "usa", note: "Every US county gets a chance of seeing it next, with the reasons." },
  ], 0),
  tracewise: {
    start: { shape: "sessions:10,0.26", note: "The pink one stopped early without logging an error." },
    Controls: ({ state, set }) => (
      <Panel label="One of these 17 sessions failed" note={state.note}>
        <Pick
          on={false}
          onClick={() => {
            const now = Number(state.shape.split(/[:,]/)[1]);
            const row = (now + 3 + Math.floor(Math.random() * 11)) % 17;
            set({ shape: `sessions:${row},${(Math.random() * 1.2 - 0.6).toFixed(2)}`, note: `Found it: session ${row + 1}.` });
          }}
        >
          Break another one
        </Pick>
      </Panel>
    ),
  },
};
