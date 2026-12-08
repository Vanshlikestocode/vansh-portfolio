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
        <img alt="" src={beads} width={1200} height={630} style={{ position: "absolute", left: 0, top: 0 }} />
        <div style={{ display: "flex", fontSize: 44 }}>AI engineer and full-stack developer</div>
      </div>
    ),
    size,
  );
}
