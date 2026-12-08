"use client";

import { MotionConfig } from "motion/react";
import { Preview } from "@/components/previews/Preview";
import type { PreviewKind } from "@/data/projects";

export function ProjectPreview({ kind }: { kind: PreviewKind }) {
  return (
    <MotionConfig reducedMotion="user">
      <Preview kind={kind} active />
    </MotionConfig>
  );
}
