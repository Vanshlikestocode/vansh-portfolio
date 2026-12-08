import type { MetadataRoute } from "next";
import { site } from "@/data/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.title,
    short_name: "Vansh Dave",
    description: site.description,
    start_url: "/",
    display: "standalone",
    background_color: "#ffb81c",
    theme_color: "#ffb81c",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
