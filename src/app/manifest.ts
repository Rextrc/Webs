import type { MetadataRoute } from "next";
import { site } from "@/content/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${site.brand}. Photography by ${site.photographer}`,
    short_name: site.brand,
    description: site.description,
    start_url: `${site.basePath}/`,
    display: "standalone",
    background_color: "#0a0a0a",
    theme_color: "#0a0a0a",
    icons: [
      { src: `${site.basePath}/icon.svg`, type: "image/svg+xml", sizes: "any" },
      { src: `${site.basePath}/apple-icon`, type: "image/png", sizes: "180x180" },
    ],
  };
}
