/**
 * Pre-sizes every web master into a few widths so the site serves plain static
 * files (fast, cacheable by the CDN) instead of resizing on every first view.
 *
 *   public/photos/<series>/<name>.jpg  ->  public/img/<width>/<series>/<name>.jpg
 *
 * Run automatically by `npm run photos`. Skips files that are already up to date.
 */
import { mkdir, readdir, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(ROOT, "public/photos");
const OUT = path.join(ROOT, "public/img");
export const WIDTHS = [480, 828, 1280, 1920];

let made = 0;
let kept = 0;
for (const series of await readdir(SRC, { withFileTypes: true })) {
  if (!series.isDirectory()) continue;
  for (const file of await readdir(path.join(SRC, series.name))) {
    if (!file.endsWith(".jpg")) continue;
    const input = path.join(SRC, series.name, file);
    const inTime = (await stat(input)).mtimeMs;
    for (const width of WIDTHS) {
      const dir = path.join(OUT, String(width), series.name);
      const output = path.join(dir, file);
      if (existsSync(output) && (await stat(output)).mtimeMs >= inTime) {
        kept++;
        continue;
      }
      await mkdir(dir, { recursive: true });
      await sharp(input)
        .resize({ width, withoutEnlargement: true })
        .jpeg({ quality: width <= 828 ? 74 : 80, mozjpeg: true, progressive: true })
        .toFile(output);
      made++;
    }
  }
}
console.log(`Variants: ${made} written, ${kept} up to date`);
