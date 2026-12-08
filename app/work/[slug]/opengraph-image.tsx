import { ImageResponse } from "next/og";
import { getProject, projects } from "@/data/projects";

export const alt = "Vansh Dave, AI engineer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export default async function ProjectOgImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProject(slug);
  const name = project?.name ?? "Project";
  const accent = project?.accent ?? "#ffb81c";

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: accent, color: "#2b0a30" }}>
        <div style={{ display: "flex", fontSize: 100, fontWeight: 800, letterSpacing: -4, lineHeight: 1 }}>{name}</div>
        <div style={{ display: "flex", fontSize: 36 }}>{project?.subtitle}</div>
      </div>
    ),
    size,
  );
}
