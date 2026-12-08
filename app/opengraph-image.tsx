import { ImageResponse } from "next/og";

export const alt = "Vansh Dave, AI engineer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#ffb81c", color: "#2b0a30" }}>
        <div style={{ display: "flex", fontSize: 100, fontWeight: 800, letterSpacing: -4, lineHeight: 1 }}>I build AI tools and publish what they get wrong.</div>
        <div style={{ display: "flex", fontSize: 36 }}>Vansh Dave, AI engineering student, Mumbai</div>
      </div>
    ),
    size,
  );
}
