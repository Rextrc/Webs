/**
 * Serves pre-sized static files (made by scripts/variants.mjs) instead of
 * resizing images on the server. Picks the smallest size that is wide enough.
 */
const WIDTHS = [480, 828, 1280, 1920];

export default function imageLoader({ src, width }: { src: string; width: number }) {
  const match = src.match(/^(.*)\/photos\/(.+\.jpg)$/);
  if (!match) return src;
  const size = WIDTHS.find((w) => w >= width) ?? WIDTHS[WIDTHS.length - 1];
  return `${match[1]}/img/${size}/${match[2]}`;
}
