"use client";

import Link from "next/link";
import { useState } from "react";
import type { Project } from "@/data/projects";
import { sceneProps, type LeadScene as Lead } from "@/data/scenes";
import { toys, type ToyState } from "./toys";

/** A lead project's scene: its text, plus a toy that drives the beads. */
export function LeadScene({ scene, project }: { scene: Lead; project: Project }) {
  const toy = toys[scene.slug];
  const [state, set] = useState<ToyState>(toy.start);
  return (
    <section {...sceneProps({ ...scene, shape: state.shape })} data-level={state.level} data-cars={state.cars} className="scene">
      <div className="scene-text">
        <h2 className="display text-[clamp(2.6rem,5.6vw,5.6rem)]">{project.name}</h2>
        <p className="mt-3 max-w-[38ch] text-lg leading-snug sm:text-xl">{scene.line}</p>
        <toy.Controls state={state} set={set} />
        <p className="mt-5 max-w-[52ch] leading-snug">
          <strong>{scene.figure}</strong> {scene.figureLabel}. {scene.miss}
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href={`/work/${project.slug}`} className="btn btn-solid">Step inside</Link>
          <a href={project.links.demo} className="btn btn-line" target="_blank" rel="noopener noreferrer">Open the app</a>
        </div>
      </div>
    </section>
  );
}
