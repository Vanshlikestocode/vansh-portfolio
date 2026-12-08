import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Vansh Dave, AI engineer and full-stack developer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const jpg = await readFile(join(process.cwd(), "public/work/beads", "home.jpg"));
  const hero = `data:image/jpeg;base64,${jpg.toString("base64")}`;
  return new ImageResponse(
    (
      <img alt="" src={hero} width={1200} height={630} />
    ),
    size,
  );
}
