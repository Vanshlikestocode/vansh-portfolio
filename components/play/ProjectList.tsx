"use client";

import Link from "next/link";
import { useState } from "react";
import type { Project } from "@/data/projects";

// Outlives a visit to a project page, so Back returns to the same spot.
let left = false;

export function ProjectList({ items }: { items: Pick<Project, "slug" | "name" | "subtitle" | "accent">[] }) {
  const [open, setOpen] = useState(() => left);
  return (
    <details open={open} onToggle={(e) => setOpen((left = e.currentTarget.open))} className="mt-14 px-5 sm:px-10 lg:px-16">
      <summary className="inline-flex min-h-11 cursor-pointer items-center text-lg font-bold underline underline-offset-4">See them as a list</summary>
      <ul className="mt-4 border-t-2 border-light/60">
        {items.map((p) => (
          <li key={p.slug} className="border-b border-light/20">
            <Link href={`/work/${p.slug}`} className="row" style={{ "--c": p.accent } as React.CSSProperties}>
              <span className="text-2xl font-bold">{p.name}</span>
              <span>{p.subtitle}</span>
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
}
