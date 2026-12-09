# OLIK

Portfolio site for OLIK, the photographic practice of Oliver Klein. Instagram: [@olik.visuals](https://www.instagram.com/olik.visuals/).

Next.js 16 (App Router), TypeScript, Tailwind CSS 4, Framer Motion, Lenis, `next/image`.

## Quick start

```bash
npm install
npm run photos      # import photographs from ./photos (see photos/README.md)
npm run dev         # http://localhost:3000
```

Other scripts: `npm run build`, `npm run start`, `npm run lint`, `npm run typecheck`.

## Adding photographs

1. Put originals in `photos/<series-name>/` (one folder per series or project).
2. Run `npm run photos`. Fill in the generated `photos/<series-name>/series.json` (title, category, year...).
3. Run `npm run photos` again to pick up the metadata.
4. Optional: choose the hero, selected work, featured projects and about photos in `src/content/site.ts`.
   Anything left empty is chosen automatically.
5. Commit `public/photos/`, `src/content/library.json` and `photos/**/series.json`, then push.

Full reference: [`photos/README.md`](photos/README.md).

Until photographs are imported, every image slot renders as a labelled empty plate. No stock or generated imagery is used anywhere.

## Where things live

| Path | Purpose |
| --- | --- |
| `src/content/site.ts` | Brand, copy, curation (hero, selected work, featured projects, about), inquiry options. |
| `src/content/library.json` | Generated photo library. Do not edit by hand; run `npm run photos`. |
| `scripts/photos.mjs` | Import pipeline (resize, sRGB, metadata and GPS stripping, blur placeholders). |
| `src/lib/library.ts` | Typed access to the library, categories, automatic curation fallbacks. |
| `src/components/brand/Wordmark.tsx` | The OLIK wordmark, drawn as geometry. |
| `src/app/` | Routes: `/`, `/work`, `/work/[slug]`, `/about`, `/contact`, `/api/inquiry`, metadata files. |

## Contact form

`POST /api/inquiry` validates input, filters bots (honeypot and timing), then delivers through one of:

- **Resend**: set `RESEND_API_KEY`, `INQUIRY_TO_EMAIL`, `INQUIRY_FROM_EMAIL` (a sender on a domain verified in Resend).
- **Webhook**: set `INQUIRY_WEBHOOK_URL` (Formspree, Make, Zapier or your own endpoint; receives JSON).

With neither configured the API returns 503 and the form tells the visitor nothing was sent and points them to Instagram. A success message only appears after the provider accepts the message.

## Deploying to Railway

`railway.json` sets the build (`npm run build`) and start (`npm run start`, which listens on Railway's `$PORT`).

```bash
npm i -g @railway/cli
railway login
railway init            # create a project (first time only)
railway up              # upload and deploy this folder
railway domain          # generate a public *.up.railway.app domain
```

Set variables with `railway variables --set KEY=value` or in the dashboard: `NEXT_PUBLIC_SITE_URL` once you attach a custom domain (until then `RAILWAY_PUBLIC_DOMAIN` is used automatically), plus the contact form variables. Redeploy after changing them, since URLs are baked in at build time.

## Deploying to Vercel

1. Import the repository in Vercel. Framework preset: Next.js. No build settings to change.
2. Environment variables: `NEXT_PUBLIC_SITE_URL` (your domain, e.g. `https://example.com`) plus the contact form variables above. See `.env.example`.
3. Deploy. Sitemap, robots.txt, Open Graph images, favicon and the web manifest are generated at build time.

## Accessibility and motion

- All motion respects `prefers-reduced-motion`: Lenis is disabled, the loader and page curtain are skipped, reveals and parallax become instant.
- Keyboard: skip link, visible focus, lightbox with arrow keys, Escape and a focus trap, menu closes on Escape.
- Every photograph has alt text. Set your own in `series.json`; otherwise a description is generated from the series.
