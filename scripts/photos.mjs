#!/usr/bin/env node
/**
 * OLIK photo pipeline.
 *
 *   npm run photos            process new/changed originals, rebuild the library
 *   npm run photos -- --prune also delete web images whose original was removed
 *   npm run photos -- --check only rebuild the library from existing web images
 *
 * Input:  photos/<series>/<image>.(jpg|jpeg|png|webp|tif|tiff|avif|heic)
 *         photos/<series>/series.json   (created automatically if missing)
 * Output: public/photos/<series>/<image>.jpg   web masters, EXIF/GPS stripped, sRGB
 *         src/content/library.json             generated library used by the site
 *
 * Originals stay on your machine (they are git-ignored). The web masters and
 * library.json are committed, so Vercel never needs the originals.
 */
import { readdir, readFile, writeFile, mkdir, stat, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE_DIR = path.resolve(ROOT, process.env.PHOTOS_SOURCE ?? "photos");
const OUTPUT_DIR = path.join(ROOT, "public", "photos");
const LIBRARY_FILE = path.join(ROOT, "src", "content", "library.json");

const MAX_EDGE = 3200;
const JPEG_QUALITY = 86;
const INPUT_EXT = new Set([".jpg", ".jpeg", ".png", ".webp", ".tif", ".tiff", ".avif", ".heic", ".heif"]);

const args = new Set(process.argv.slice(2));
const PRUNE = args.has("--prune");
const CHECK_ONLY = args.has("--check");

const slugify = (value) =>
  value
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const titleCase = (slug) =>
  slug
    .split("-")
    .filter(Boolean)
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ");

const naturalSort = (a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });

const isDir = async (p) => existsSync(p) && (await stat(p)).isDirectory();

async function listDirs(dir) {
  if (!(await isDir(dir))) return [];
  const entries = await readdir(dir, { withFileTypes: true });
  return entries
    .filter((e) => e.isDirectory() && !e.name.startsWith(".") && !e.name.startsWith("_"))
    .map((e) => e.name)
    .sort(naturalSort);
}

async function listImages(dir, extensions) {
  if (!(await isDir(dir))) return [];
  const entries = await readdir(dir, { withFileTypes: true });
  return entries
    .filter((e) => e.isFile() && extensions.has(path.extname(e.name).toLowerCase()) && !e.name.startsWith("."))
    .map((e) => e.name)
    .sort(naturalSort);
}

async function readJson(file, fallback) {
  if (!existsSync(file)) return fallback;
  try {
    return JSON.parse(await readFile(file, "utf8"));
  } catch (error) {
    throw new Error(`Could not parse ${path.relative(ROOT, file)}: ${error.message}`);
  }
}

const SERIES_TEMPLATE = (slug) => ({
  title: titleCase(slug),
  category: "",
  year: "",
  location: "",
  summary: "",
  cover: "",
  order: 100,
  project: true,
  published: true,
  sequence: [],
  photos: {},
});

const log = {
  info: (msg) => console.log(`  ${msg}`),
  warn: (msg) => console.log(`  ! ${msg}`),
  head: (msg) => console.log(`\n${msg}`),
};

async function processOriginals() {
  const seriesDirs = await listDirs(SOURCE_DIR);
  let processed = 0;
  let skipped = 0;
  let failed = 0;

  for (const dirName of seriesDirs) {
    const slug = slugify(dirName);
    if (!slug) continue;
    const srcDir = path.join(SOURCE_DIR, dirName);
    const outDir = path.join(OUTPUT_DIR, slug);
    const originals = await listImages(srcDir, INPUT_EXT);
    const configFile = path.join(srcDir, "series.json");

    if (!existsSync(configFile) && originals.length) {
      await writeFile(configFile, JSON.stringify(SERIES_TEMPLATE(slug), null, 2) + "\n");
      log.info(`created ${path.relative(ROOT, configFile)} (fill in title and category)`);
    }

    await mkdir(outDir, { recursive: true });
    const expected = new Set();

    for (const file of originals) {
      const base = slugify(path.parse(file).name);
      const outName = `${base}.jpg`;
      expected.add(outName);
      const input = path.join(srcDir, file);
      const output = path.join(outDir, outName);

      if (existsSync(output)) {
        const [a, b] = await Promise.all([stat(input), stat(output)]);
        if (b.mtimeMs >= a.mtimeMs) {
          skipped++;
          continue;
        }
      }

      try {
        await sharp(input, { failOn: "none" })
          .rotate() // apply EXIF orientation before metadata is stripped
          .resize({ width: MAX_EDGE, height: MAX_EDGE, fit: "inside", withoutEnlargement: true })
          .toColourspace("srgb")
          .withIccProfile("srgb")
          .jpeg({ quality: JPEG_QUALITY, mozjpeg: true, chromaSubsampling: "4:4:4", progressive: true })
          .toFile(output);
        processed++;
        log.info(`${slug}/${outName}`);
      } catch (error) {
        failed++;
        log.warn(`failed ${path.relative(ROOT, input)}: ${error.message}`);
      }
    }

    if (PRUNE) {
      for (const existing of await listImages(outDir, new Set([".jpg"]))) {
        if (!expected.has(existing)) {
          await rm(path.join(outDir, existing));
          log.info(`pruned ${slug}/${existing}`);
        }
      }
    }
  }

  return { processed, skipped, failed };
}

async function describe(file) {
  const image = sharp(file);
  const meta = await image.metadata();
  const [blur, stats] = await Promise.all([
    sharp(file).resize(24, 24, { fit: "inside" }).webp({ quality: 50 }).toBuffer(),
    sharp(file).stats(),
  ]);
  const { r, g, b } = stats.dominant;
  const hex = `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
  return {
    width: meta.width,
    height: meta.height,
    blurDataURL: `data:image/webp;base64,${blur.toString("base64")}`,
    color: hex,
  };
}

async function buildLibrary() {
  const seriesSlugs = await listDirs(OUTPUT_DIR);
  const sourceDirs = new Map((await listDirs(SOURCE_DIR)).map((d) => [slugify(d), d]));
  const previous = await readJson(LIBRARY_FILE, { series: [] });
  const cache = new Map();
  for (const s of previous.series ?? []) for (const p of s.photos ?? []) cache.set(p.src, p);

  const series = [];
  const missingAlt = [];
  const missingCategory = [];

  for (const slug of seriesSlugs) {
    const files = await listImages(path.join(OUTPUT_DIR, slug), new Set([".jpg"]));
    if (!files.length) continue;

    const sourceDir = sourceDirs.get(slug);
    const config = {
      ...SERIES_TEMPLATE(slug),
      ...(sourceDir ? await readJson(path.join(SOURCE_DIR, sourceDir, "series.json"), {}) : {}),
    };
    if (config.published === false) continue;

    // Accept original names ("DSC_0142.JPG") or web names ("dsc-0142.jpg") in series.json.
    const toWebName = (name) => `${slugify(path.parse(name).name)}.jpg`;
    const photoMeta = Object.fromEntries(
      Object.entries(config.photos ?? {}).map(([name, value]) => [toWebName(name), value ?? {}]),
    );
    const sequence = (config.sequence ?? []).map(toWebName).filter((n) => files.includes(n));
    const ordered = [...sequence, ...files.filter((f) => !sequence.includes(f))];

    const photos = [];
    for (const file of ordered) {
      const meta = photoMeta[file] ?? {};
      if (meta.hidden) continue;
      const src = `/photos/${slug}/${file}`;
      const abs = path.join(OUTPUT_DIR, slug, file);
      const bytes = (await stat(abs)).size;
      let described = cache.get(src);
      if (!described || described.bytes !== bytes || !described.blurDataURL) {
        described = { ...(await describe(abs)), bytes };
      }
      const id = `${slug}/${path.parse(file).name}`;
      const category = meta.category || config.category || "";
      const alt = meta.alt || "";
      if (!alt) missingAlt.push(id);
      photos.push({
        id,
        series: slug,
        src,
        width: described.width,
        height: described.height,
        blurDataURL: described.blurDataURL,
        color: described.color,
        bytes,
        alt,
        caption: meta.caption || "",
        category,
      });
    }
    if (!photos.length) continue;
    if (!config.category) missingCategory.push(slug);

    const coverName = config.cover ? path.parse(toWebName(config.cover)).name : "";
    const cover = photos.find((p) => p.id === `${slug}/${coverName}`) ?? photos[0];

    series.push({
      slug,
      title: config.title || titleCase(slug),
      category: config.category || "",
      year: String(config.year ?? ""),
      location: config.location || "",
      summary: config.summary || "",
      order: Number.isFinite(config.order) ? config.order : 100,
      project: config.project !== false,
      cover: cover.id,
      photos,
    });
  }

  series.sort((a, b) => a.order - b.order || naturalSort(a.slug, b.slug));

  const library = { version: 1, series };
  await mkdir(path.dirname(LIBRARY_FILE), { recursive: true });
  await writeFile(LIBRARY_FILE, JSON.stringify(library, null, 2) + "\n");

  const total = series.reduce((n, s) => n + s.photos.length, 0);
  log.head(`Library: ${series.length} series, ${total} photographs -> ${path.relative(ROOT, LIBRARY_FILE)}`);
  if (missingCategory.length) log.warn(`no category set for: ${missingCategory.join(", ")} (edit photos/<series>/series.json)`);
  if (missingAlt.length) log.warn(`${missingAlt.length} photograph(s) have no alt text; a description is generated from the series title.`);
}

async function main() {
  console.log("OLIK photo pipeline");
  if (!CHECK_ONLY) {
    if (!(await isDir(SOURCE_DIR))) {
      log.warn(`no source folder at ${path.relative(ROOT, SOURCE_DIR)}; nothing to import`);
    } else {
      log.head("Processing originals");
      const r = await processOriginals();
      log.info(`${r.processed} processed, ${r.skipped} unchanged, ${r.failed} failed`);
      if (r.failed) process.exitCode = 1;
    }
  }
  await mkdir(OUTPUT_DIR, { recursive: true });
  await buildLibrary();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
