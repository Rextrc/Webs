import data from "@/content/library.json";
import { homepage, about, site } from "@/content/site";

export type Photo = {
  id: string;
  series: string;
  src: string;
  width: number;
  height: number;
  blurDataURL: string;
  color: string;
  alt: string;
  caption: string;
  category: string;
};

export type Series = {
  slug: string;
  title: string;
  category: string;
  year: string;
  location: string;
  summary: string;
  order: number;
  project: boolean;
  cover: string;
  photos: Photo[];
};

type Library = { version: number; series: Series[] };

const library = data as Library;

/** Every published series, in `order`. */
export const allSeries: Series[] = library.series.map((series) => ({
  ...series,
  photos: series.photos.map((photo) => ({
    ...photo,
    // next/image needs the basePath in front of local sources.
    src: `${site.basePath}${photo.src}`,
    alt: photo.alt || describePhoto(photo, series),
  })),
}));

function describePhoto(photo: Photo, series: Pick<Series, "title" | "category" | "location">) {
  const index = series.title ? `${series.title}` : "Photograph";
  const parts = [photo.category || series.category, series.location].filter(Boolean);
  return `${index}${parts.length ? `, ${parts.join(", ").toLowerCase()}` : ""}, photographed by Oliver Klein`;
}

/** Every photograph across the library, in series order. */
export const allPhotos: Photo[] = allSeries.flatMap((s) => s.photos);

const byId = new Map(allPhotos.map((p) => [p.id, p]));
const seriesBySlug = new Map(allSeries.map((s) => [s.slug, s]));

export const hasPhotos = allPhotos.length > 0;

export function getPhoto(id: string | null | undefined): Photo | undefined {
  if (!id) return undefined;
  return byId.get(id.replace(/\.(jpe?g|png|webp|tiff?|avif|heic)$/i, ""));
}

export function getSeries(slug: string): Series | undefined {
  return seriesBySlug.get(slug);
}

export function getCover(series: Series): Photo {
  return getPhoto(series.cover) ?? series.photos[0];
}

/** Series that get their own project page. */
export const projects: Series[] = allSeries.filter((s) => s.project);

/** Categories in use, derived from the photographs themselves, most used first. */
export const categories: { name: string; slug: string; count: number }[] = (() => {
  const counts = new Map<string, number>();
  for (const photo of allPhotos) {
    if (!photo.category) continue;
    counts.set(photo.category, (counts.get(photo.category) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name, count]) => ({ name, slug: slugify(name), count }));
})();

export function slugify(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const isLandscape = (p: Photo) => p.width / p.height >= 1.2;

function pick(ids: string[], fallback: () => Photo[], count: number): Photo[] {
  const chosen = ids.map(getPhoto).filter((p): p is Photo => Boolean(p));
  if (chosen.length) return chosen;
  return fallback().slice(0, count);
}

/** Homepage hero: the configured photograph, otherwise the first landscape frame. */
export const heroPhoto: Photo | undefined =
  getPhoto(homepage.hero) ?? allPhotos.find(isLandscape) ?? allPhotos[0];

/** Optional portrait crop for phones. Falls back to the main hero. */
export const heroPhotoMobile: Photo | undefined = getPhoto(homepage.heroMobile) ?? heroPhoto;

export const selectedWork: Photo[] = pick(
  homepage.selectedWork,
  () => {
    // One frame per series first (their covers), then fill with the rest.
    const covers = allSeries.map(getCover).filter((p) => p.id !== heroPhoto?.id);
    const rest = allPhotos.filter((p) => p.id !== heroPhoto?.id && !covers.includes(p));
    return [...covers, ...rest];
  },
  8,
);

export const featuredProjects: Series[] = (() => {
  const chosen = homepage.featuredProjects.map(getSeries).filter((s): s is Series => Boolean(s));
  return chosen.length ? chosen : projects.slice(0, 4);
})();

export const aboutPhotos: Photo[] = pick(
  about.photos,
  () => allPhotos.filter((p) => p.id !== heroPhoto?.id && !selectedWork.slice(0, 3).includes(p)),
  3,
);

export const aboutPortrait: Photo | undefined = getPhoto(about.portrait);

export const introPhoto: Photo | undefined =
  getPhoto(homepage.introPhoto) ?? allPhotos.find((p) => p.height > p.width && p.id !== heroPhoto?.id);

/** A photograph with its series title and project link, for captions and the lightbox. */
export function withContext(photo: Photo) {
  const series = getSeries(photo.series);
  return {
    ...photo,
    title: series?.title ?? "",
    href: series?.project ? `/work/${series.slug}` : undefined,
  };
}

export function summarize(series: Series) {
  return {
    slug: series.slug,
    title: series.title,
    category: series.category,
    year: series.year,
    count: series.photos.length,
    cover: getCover(series),
  };
}
