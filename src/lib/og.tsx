import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/content/site";
import type { Photo } from "@/lib/library";

export const OG_SIZE = { width: 1200, height: 630 };

/** Branded link preview: the photograph full-bleed, the wordmark and a single line of type. */
export async function renderOgImage({ photo, title }: { photo?: Photo; title?: string }) {
  const root = process.cwd();
  const [sans, serif] = await Promise.all([
    readFile(path.join(root, "src/assets/og/JetBrainsMono-Regular.woff")),
    readFile(path.join(root, "src/assets/og/SpaceGrotesk-Bold.woff")),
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


  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          backgroundColor: "#0a0a0a",
          color: "#edebe6",
          fontFamily: "JetBrains Mono",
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
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 20, letterSpacing: 2 }}>
            <span>Photography</span>
            <span>@{site.instagram.handle}</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
            {title && (
              <div style={{ fontFamily: "Space Grotesk", fontWeight: 700, fontSize: 56, lineHeight: 1 }}>{title}</div>
            )}
            <div style={{ display: "flex", fontFamily: "Space Grotesk", fontWeight: 700, fontSize: 200, lineHeight: 1, letterSpacing: -8 }}>
              <span>olik</span>
              <span style={{ color: "#ff3333" }}>.</span>
            </div>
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
        { name: "JetBrains Mono", data: sans, weight: 400, style: "normal" },
        { name: "Space Grotesk", data: serif, weight: 700, style: "normal" },
      ],
    },
  );
}
