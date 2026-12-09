import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { wordmarkGeometry } from "@/components/brand/Wordmark";
import { site } from "@/content/site";
import type { Photo } from "@/lib/library";

export const OG_SIZE = { width: 1200, height: 630 };

/** Branded link preview: the photograph full-bleed, the wordmark and a single line of type. */
export async function renderOgImage({ photo, title }: { photo?: Photo; title?: string }) {
  const root = process.cwd();
  const [sans, serif] = await Promise.all([
    readFile(path.join(root, "src/assets/og/InterTight-Medium.woff")),
    readFile(path.join(root, "src/assets/og/InstrumentSerif-Italic.woff")),
  ]);

  let background: string | undefined;
  if (photo) {
    try {
      const sharp = (await import("sharp")).default;
      const file = await sharp(path.join(root, "public", photo.src.slice(site.basePath.length)))
        .resize(OG_SIZE.width, OG_SIZE.height, { fit: "cover", position: "attention" })
        .jpeg({ quality: 82 })
        .toBuffer();
      background = `data:image/jpeg;base64,${file.toString("base64")}`;
    } catch {
      background = undefined;
    }
  }

  const g = wordmarkGeometry(7);
  const markWidth = 520;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          backgroundColor: "#0a0a09",
          color: "#edebe6",
          fontFamily: "Inter Tight",
        }}
      >
        {background && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={background}
            alt=""
            width={OG_SIZE.width}
            height={OG_SIZE.height}
            style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", objectFit: "cover" }}
          />
        )}
        <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", backgroundColor: "rgba(10,10,9,0.38)", display: "flex" }} />
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            padding: 56,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 18, letterSpacing: 3, textTransform: "uppercase" }}>
            <span>Photography</span>
            <span>@{site.instagram.handle}</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
            {title && (
              <div style={{ fontFamily: "Instrument Serif", fontStyle: "italic", fontSize: 64, lineHeight: 1 }}>{title}</div>
            )}
            <svg
              width={markWidth}
              height={(markWidth * 103) / g.width}
              viewBox={`0 -1.5 ${g.width} 103`}
              fill="#edebe6"
              fillRule="evenodd"
            >
              <path d={g.o} />
              <path d={g.l} />
              <path d={g.i} />
              <path d={g.k} />
              <path d={g.chevron} />
            </svg>
            <div style={{ fontSize: 20, letterSpacing: 3, textTransform: "uppercase", opacity: 0.8 }}>
              {site.photographer}
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "Inter Tight", data: sans, weight: 500, style: "normal" },
        { name: "Instrument Serif", data: serif, weight: 400, style: "italic" },
      ],
    },
  );
}
