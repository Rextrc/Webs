/**
 * OLIK site content.
 *
 * Photographs are referenced by id: "<series-folder>/<file-name-without-extension>",
 * for example "night-drive/dsc-0142". Run `npm run photos` and look in
 * src/content/library.json for every available id.
 *
 * Anything left empty falls back to a sensible automatic choice, so the site
 * always renders. Fill these in to take full control of the curation.
 */

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "/pics";
const ORIGIN = (
  process.env.NEXT_PUBLIC_SITE_ORIGIN ??
  (process.env.RAILWAY_PUBLIC_DOMAIN
    ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}`
    : process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : process.env.NODE_ENV === "production"
        ? "https://olik.app"
        : "http://localhost:3000")
).replace(/\/$/, "");

/** Absolute URL for a site path, basePath included. */
export const abs = (path = "/") => `${ORIGIN}${BASE_PATH}${path === "/" ? "" : path}`;

export const site = {
  brand: "OLIK",
  photographer: "Oliver Klein",
  /** Used for <title>, search results and link previews. */
  description: "OLIK is the photographic practice of Oliver Klein. Selected work, projects and commissions.",
  instagram: {
    handle: "olik.visuals",
    url: "https://www.instagram.com/olik.visuals/",
  },
  /** Optional public email shown on the contact page. Leave empty to hide it. */
  email: "",
  /**
   * The site is served under a sub-path of the domain, https://olik.app/pics.
   * Set NEXT_PUBLIC_BASE_PATH="" to serve from the root instead.
   * NEXT_PUBLIC_SITE_ORIGIN is the bare domain, e.g. https://olik.app.
   */
  basePath: BASE_PATH,
  origin: ORIGIN,
  url: `${ORIGIN}${BASE_PATH}`,
  locale: "en",
} as const;

export const homepage = {
  /** Full-screen opening photograph. Landscape works best. Empty: first landscape photograph. */
  hero: "992-gt3-rs-wing-out/01",
  /** Optional portrait crop of the hero for phones. Empty: uses `hero`. */
  heroMobile: "",
  /** Selected work grid, in order. 6 to 9 photographs read best. Empty: one cover per series. */
  selectedWork: ["992-gt3-rs-wing-out/01","mclaren-miami/01","carrera-rs-vintage-porsche/01","corvette-z06/01","bmw-g80-m3-competition/01","992-gt3-rs/01","mclaren-570s/01","amg-c63-s-super-bowl-week/01","audi-rs-5/01"],
  /** Series slugs shown as featured projects. Empty: the first four projects. */
  featuredProjects: ["992-gt3-rs-wing-out","mclaren-miami","carrera-rs-vintage-porsche","corvette-z06","bmw-g80-m3-competition"],
  /** Photograph beside the introduction. Portrait works best. Empty: first portrait frame. */
  introPhoto: "992-gt3-rs/01",
  /** Draft copy. Rewrite in your own voice. */
  intro: {
    lead: "Car photography in Miami by Oliver Klein.",
    body: "Rolling shots, static portraits and meets, shot on Sony Alpha.",
  },
};

export const about = {
  headline: "Oliver Klein",
  /** Draft copy. Rewrite in your own voice; nothing here should be invented. */
  intro: [
    "Oliver Klein is a car photographer based in Miami, working under the name OLIK.",
    "Most of the work is rolling and static shoots with owners, plus car meets, shot on Sony Alpha.",
    "Open to commissions and collaborations.",
  ],
  /** Optional portrait of you. Empty: no portrait is shown. */
  portrait: "",
  /** Three photographs shown on the about page. Empty: chosen automatically. */
  photos: [] as string[],
};

export const inquiry = {
  /**
   * Options for "Type of shoot". Photo categories in your library are added
   * automatically in front of these.
   */
  shootTypes: ["Car shoot", "Rolling shots", "Event or meet", "Brand / Commercial", "Something else"],
  budgets: ["Under USD 500", "USD 500 to 1,500", "USD 1,500 to 5,000", "USD 5,000 and above", "Not sure yet"],
};
