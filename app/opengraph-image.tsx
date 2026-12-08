import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Vansh Dave, AI engineer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const jpg = await readFile(join(process.cwd(), "public/work/beads", "home.jpg"));
  const beads = `data:image/jpeg;base64,${jpg.toString("base64")}`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: 28, padding: 72, background: "#0a0612", color: "#f7f2ff" }}>
        <img alt="" src={beads} width={1008} height={630} style={{ position: "absolute", right: -130, top: 0 }} />
        <div style={{ position: "absolute", top: 0, left: 0, width: 1200, height: 630, display: "flex", background: "linear-gradient(90deg, #0a0612 28%, rgba(10,6,18,0) 68%)" }} />
        <div style={{ display: "flex", fontSize: 72, maxWidth: 720, fontWeight: 800, letterSpacing: -4, lineHeight: 1 }}>I build apps for everything from canteen queues to Formula 1.</div>
        <div style={{ display: "flex", fontSize: 34, maxWidth: 620 }}>Vansh Dave, AI student in Mumbai</div>
      </div>
    ),
    size,
  );
}
