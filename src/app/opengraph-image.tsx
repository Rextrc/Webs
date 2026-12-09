import { site } from "@/content/site";
import { heroPhoto } from "@/lib/library";
import { OG_SIZE, renderOgImage } from "@/lib/og";

export const alt = `${site.brand}. Car photography`;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return renderOgImage({ photo: heroPhoto });
}
