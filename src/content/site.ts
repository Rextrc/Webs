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
   * Canonical URL. Set NEXT_PUBLIC_SITE_URL once a custom domain is attached.
   * Until then the host's own public domain is used (Railway or Vercel).
   */
  url:
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.RAILWAY_PUBLIC_DOMAIN
      ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}`
      : process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
        : "http://localhost:3000"),
  locale: "en",
} as const;

export const homepage = {
  /** Full-screen opening photograph. Landscape works best. Empty: first landscape photograph. */
  hero: "",
  /** Optional portrait crop of the hero for phones. Empty: uses `hero`. */
  heroMobile: "",
  /** Selected work grid, in order. 6 to 9 photographs read best. Empty: one cover per series. */
  selectedWork: [] as string[],
  /** Series slugs shown as featured projects. Empty: the first four projects. */
  featuredProjects: [] as string[],
  /** Photograph beside the introduction. Portrait works best. Empty: first portrait frame. */
  introPhoto: "",
  /** Draft copy. Rewrite in your own voice. */
  intro: {
    lead: "OLIK is the photographic practice of Oliver Klein.",
    body: "Considered images, made slowly. Light, form and the moment before it passes.",
  },
};

export const about = {
  headline: "Oliver Klein",
  /** Draft copy. Rewrite in your own voice; nothing here should be invented. */
  intro: [
    "OLIK is the photographic practice of Oliver Klein.",
    "The work is built on restraint: careful framing, honest light and the patience to wait for the frame that matters. Every photograph is made to be looked at for longer than a scroll.",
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
  shootTypes: ["Portrait", "Editorial", "Brand / Commercial", "Event", "Something else"],
  budgets: ["Under USD 500", "USD 500 to 1,500", "USD 1,500 to 5,000", "USD 5,000 and above", "Not sure yet"],
};
