import type React from "react";
import type { Project } from "./projects";

export interface Scene {
  /** A shape name from components/story/shapes.ts. */
  shape: string;
  field: string;
  bead: string;
  spark: string;
}

/** Colours per scene: text on `field` is always aubergine (4.5:1 or better). */
export const heroScene: Scene = { shape: "hand", field: "#ffb81c", bead: "#d6145f", spark: "#2b0a30" };
export const endScene: Scene = heroScene;

export interface LeadScene extends Scene {
  slug: string;
  line: string;
  figure: string;
  figureLabel: string;
  miss: string;
}

/** The lead projects. Every figure and miss is taken from data/projects.ts. */
export const leadScenes: LeadScene[] = [
  {
    slug: "sign-it-back",
    shape: "vsign",
    field: "#ff9dbb",
    bead: "#7a1fa2",
    spark: "#2b0a30",
    line: "Practise Indian Sign Language with your webcam and see which part of the sign to fix.",
    figure: "262",
    figureLabel: "words to practise, all on your own device",
    miss: "On recording sessions it has never seen, its first guess is right 47% of the time.",
  },
  {
    slug: "coverproof",
    shape: "letter",
    field: "#8fe0bd",
    bead: "#0a5a48",
    spark: "#f0283c",
    line: "Writes appeals for denied Medicare claims and strikes out any sentence it can't back up.",
    figure: "1,195",
    figureLabel: "Medicare policies it searches and cites",
    miss: "Its top ten results hold a relevant policy 72% of the time.",
  },
  {
    slug: "stintcast",
    shape: "circuit",
    field: "#ff7657",
    bead: "#3a0d3f",
    spark: "#fff3b0",
    line: "Plays out the rest of a Formula 1 race thousands of times to show who can still win.",
    figure: "30%",
    figureLabel: "lower error on the winner at half distance, over 83 races",
    miss: "Abu Dhabi 2026: Verstappen won as its fourth pick, at 11%.",
  },
  {
    slug: "aurora-odds",
    shape: "globe",
    field: "#b9a8ff",
    bead: "#2e1a7a",
    spark: "#6bffb0",
    line: "Your odds of seeing the northern lights tonight, hour by hour, from live solar wind.",
    figure: "104,262",
    figureLabel: "past hours re-forecast to test it",
    miss: "Four to seven hours ahead, it loses on real sightings.",
  },
  {
    slug: "tracewise",
    shape: "sessions",
    field: "#d8e64c",
    bead: "#3a0d3f",
    spark: "#e0115f",
    line: "Finds the failures in server logs that never print an error.",
    figure: "91%",
    figureLabel: "of its alerts are real, over 230,025 unseen sessions",
    miss: "At that threshold it still misses about one failure in four.",
  },
];

const shapes: Record<string, string> = {
  whosasking: "hook",
  precedent: "gavel",
  "flyway-risk": "bird",
  figuretwin: "twins",
  shelfread: "books",
  heatprint: "house",
  proofspoon: "jar",
  hazardclock: "clock",
  demandfit: "lightning",
  carbonslip: "ship",
  tallyfete: "bunting",
  queueless: "burger",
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
const beads = ["#3a0d3f", "#7a123f", "#0a4a4a", "#2e1a7a"];

/** Every project has its own sculpture and colours. */
export function projectScene(p: Project): Scene {
  const lead = leadScenes.find((s) => s.slug === p.slug);
  if (lead) return lead;
  const order = Object.keys(shapes).indexOf(p.slug);
  return { shape: shapes[p.slug] ?? "hand", field: p.accent, bead: beads[(order + beads.length) % beads.length], spark: "#fff6fa" };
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
