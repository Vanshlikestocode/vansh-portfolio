import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(150deg, #3a1a86, #0a0612)",
          color: "#e6dcff",
          fontSize: 120,
          fontWeight: 700,
          letterSpacing: -8,
        }}
      >
        V
      </div>
    ),
    size,
  );
}
