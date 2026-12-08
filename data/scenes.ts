import type React from "react";
import type { Project } from "./projects";

export interface Scene {
  /** A shape name from components/story/shapes.ts. */
  shape: string;
  field: string;
  bead: string;
  spark: string;
}

/** Colours per scene: `field` is the light in the room, `bead` and `spark` what it falls on. */
export const heroScene: Scene = { shape: "net", field: "#7a3cff", bead: "#4a3c86", spark: "#fff0b8" };
export const endScene: Scene = { shape: "plane", field: "#ff5f7e", bead: "#ffe3ea", spark: "#ffc27a" };

export interface LeadScene extends Scene {
  slug: string;
  line: string;
  /** How well it works, good or bad. */
  note: string;
}

/** The lead projects. Every figure is taken from data/projects.ts. */
export const leadScenes: LeadScene[] = [
  {
    slug: "coverproof",
    shape: "letter",
    field: "#00b894",
    bead: "#d8fff0",
    spark: "#ff3b5c",
    line: "When Medicare turns down a claim, this writes the appeal. Any sentence it can't back up gets crossed out.",
    note: "It searches 1,195 Medicare policies. One that applies is in its top ten results 72% of the time.",
  },
  {
    slug: "queueless",
    shape: "burger",
    field: "#ff8a00",
    bead: "#ff7a3c",
    spark: "#fff4d6",
    line: "Order food at my college canteen from class, then pick it up when it's ready.",
    note: "I built it with a classmate. It has the full menu of 284 dishes, live order tracking and screens for the kitchen and counter.",
  },
  {
    slug: "tracewise",
    shape: "sessions",
    field: "#00a8c8",
    bead: "#8fe3f2",
    spark: "#ff3d8b",
    line: "Finds problems in server logs that never show up as an error.",
    note: "When it raises an alert, it's right 91% of the time. It still misses about one failure in four.",
  },
  {
    slug: "stintcast",
    shape: "circuit",
    field: "#ff1f3d",
    bead: "#8d7f9e",
    spark: "#fff0a8",
    line: "Simulates the rest of a Formula 1 race thousands of times to work out who can still win.",
    note: "I tested it on 83 past races. It gave Verstappen an 11% chance at Abu Dhabi 2026, and Verstappen won.",
  },
  {
    slug: "sign-it-back",
    shape: "vsign",
    field: "#ff2f7d",
    bead: "#c9a0ff",
    spark: "#ffffff",
    line: "Learn Indian Sign Language with your webcam. It watches your hands and tells you what to fix.",
    note: "It knows 262 words. On recordings it hadn't seen before, it named the right sign 47% of the time.",
  },
  {
    slug: "aurora-odds",
    shape: "globe",
    field: "#2f4dff",
    bead: "#7f9bff",
    spark: "#4dffa6",
    line: "Shows your chances of seeing the northern lights tonight, hour by hour.",
    note: "I tested it on 104,262 past hours. It's good for the next hour, and poor four to seven hours out.",
  },
];

/** Comes after the guessing game, which asks about its score. */
export const flywayScene: LeadScene = {
  slug: "flyway-risk",
  shape: "virus",
  field: "#ffb020",
  bead: "#ffb347",
  spark: "#ff3b4e",
  line: "Works out where in the US bird flu is likely to turn up in the next four weeks.",
  note: "I tested it on 200 past weeks. The 5% of counties it ranked riskiest had 39% of the infected flocks.",
};

const shapes: Record<string, string> = {
  whosasking: "hook",
  precedent: "gavel",
  volselect: "climb",
  convert: "wheel",
  "flyway-risk": "bird",
  figuretwin: "twins",
  shelfread: "books",
  heatprint: "house",
  proofspoon: "jar",
  hazardclock: "clock",
  demandfit: "lightning",
  carbonslip: "ship",
  tallyfete: "bunting",
  smg: "shield",
  "ai-sre-agent": "pulse",
  orbit: "orbit",
  craft: "mic",
  "air-control": "one",
  algoguard: "candles",
  finguard: "bubble",
  "ai-resume-analyzer": "resume",
  "customer-churn-prediction": "people",
  "student-performance-analysis": "cap",
  "sales-data-dashboard": "bars",
  "portfolio-v1": "window",
};

/** Every project has its own sculpture and colours. */
export function projectScene(p: Project): Scene {
  const lead = leadScenes.find((s) => s.slug === p.slug);
  if (lead) return lead;
  return { shape: shapes[p.slug] ?? "hand", field: p.accent, bead: p.accent, spark: "#ffffff" };
}

/** Attributes the bead canvas reads from a section. */
export const sceneProps = (s: Scene) => ({
  "data-scene": "",
  "data-shape": s.shape,
  "data-field": s.field,
  "data-bead": s.bead,
  "data-spark": s.spark,
  style: { "--field": s.field } as React.CSSProperties,
});
