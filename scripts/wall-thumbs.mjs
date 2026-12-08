// Small pictures for the project wall. Run after adding a project: node scripts/wall-thumbs.mjs
import { mkdirSync, readdirSync } from "node:fs";
import sharp from "sharp";

mkdirSync("public/wall", { recursive: true });
// Screenshots come second, so they replace the bead picture of the same project.
for (const dir of ["public/work/beads", "public/work"])
  for (const file of readdirSync(dir))
    if (/\.(jpg|png)$/.test(file))
      await sharp(`${dir}/${file}`).resize(800, 444, { position: "left top" }).webp({ quality: 78 }).toFile(`public/wall/${file.replace(/\.\w+$/, ".webp")}`);
