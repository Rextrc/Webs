# Photos

Drop your original photographs here, one folder per series. Then run:

```bash
npm run photos
```

That command:

1. Applies EXIF orientation, converts to sRGB, resizes to a 3200 px long edge web master.
2. Strips all metadata, including GPS location, camera serials and capture times.
3. Writes the web masters to `public/photos/<series>/` and rebuilds `src/content/library.json`.
4. Creates a `series.json` for any new folder so you can fill in its details.

Unchanged files are skipped, so it is safe to run as often as you like.
Originals in this folder are git-ignored (only `series.json` and this README are committed).
The processed web masters in `public/photos/` and `library.json` are committed, so Vercel
never needs your originals.

## Folder layout

```
photos/
  night-drive/              -> becomes /work/night-drive
    series.json
    DSC_0142.jpg
    DSC_0151.jpg
  portraits-2025/
    series.json
    ...
```

Folder names become URLs: lowercase, hyphens, no spaces. Folders starting with `_` or `.` are ignored.
Accepted formats: JPG, PNG, WebP, TIFF, AVIF (HEIC only if your sharp build supports it).

## series.json

```json
{
  "title": "Night Drive",
  "category": "Automotive",
  "year": "2025",
  "location": "",
  "summary": "One or two sentences about the series. Leave empty to hide.",
  "cover": "DSC_0151.jpg",
  "order": 1,
  "project": true,
  "published": true,
  "sequence": ["DSC_0151.jpg", "DSC_0142.jpg"],
  "photos": {
    "DSC_0142.jpg": {
      "alt": "Black coupe under a sodium street light, rain on the bonnet",
      "caption": "",
      "category": "",
      "hidden": false
    }
  }
}
```

| Field | Meaning |
| --- | --- |
| `title` | Shown on project pages, captions and the lightbox. |
| `category` | Drives the filters on /work. Filters are built only from categories you actually use. |
| `year`, `location`, `summary` | Optional. Empty values are hidden, never invented. |
| `cover` | Cover frame for the project. Default: first photo. |
| `order` | Lower comes first, across the site. |
| `project` | `false` keeps the photos in the archive but gives the series no project page. Useful for a folder of singles. |
| `published` | `false` hides the whole series. |
| `sequence` | Explicit order of frames. Anything not listed follows in filename order. |
| `photos.<file>` | Per-photo alt text (recommended for accessibility and SEO), caption, category override, or `hidden`. |

## Choosing what goes where

Curation lives in `src/content/site.ts` (hero, selected work, featured projects, about photos).
Photos are referenced by id: `<series-folder>/<file-name-without-extension>`, lowercased and
hyphenated as the pipeline writes them, e.g. `night-drive/dsc-0142`. Every id is listed in
`src/content/library.json`.

## Other commands

```bash
npm run photos -- --prune   # also delete web masters whose original was removed
npm run photos -- --check   # rebuild library.json from public/photos without originals
```
