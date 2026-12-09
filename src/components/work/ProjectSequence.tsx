"use client";

import { useState } from "react";
import { Lightbox, type LightboxItem } from "@/components/media/Lightbox";
import { Photo } from "@/components/media/Photo";
import { Parallax } from "@/components/motion/Parallax";

type Block =
  | { kind: "wide"; items: [number]; align: "full" | "left" | "right" }
  | { kind: "pair"; items: [number, number] }
  | { kind: "single"; items: [number]; align: "left" | "right" | "center" };

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Turn a sequence into an editorial spread, using each frame's orientation:
 * landscapes run wide, portraits pair up or sit offset, rhythm alternates.
 */
function compose(items: LightboxItem[]): Block[] {
  const blocks: Block[] = [];
  let i = 0;
  let turn = 0;
  const landscape = (p: LightboxItem) => p.width / p.height > 1.15;
  while (i < items.length) {
    const current = items[i];
    const next = items[i + 1];
    if (landscape(current)) {
      const aligns = ["full", "left", "right"] as const;
      blocks.push({ kind: "wide", items: [i], align: aligns[turn % 3] });
      i += 1;
    } else if (next && !landscape(next)) {
      blocks.push({ kind: "pair", items: [i, i + 1] });
      i += 2;
    } else {
      const aligns = ["right", "left", "center"] as const;
      blocks.push({ kind: "single", items: [i], align: aligns[turn % 3] });
      i += 1;
    }
    turn++;
  }
  return blocks;
}

export function ProjectSequence({ items }: { items: LightboxItem[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const blocks = compose(items);

  const frame = (index: number, sizes: string, strength = 0) => {
    const item = items[index];
    const photo = (
      <button
        type="button"
        className="block w-full cursor-zoom-in"
        onClick={() => setOpen(index)}
        aria-label={`View ${item.alt}`}
      >
        <Photo photo={item} hover sizes={sizes} />
      </button>
    );
    return (
      <figure>
        {strength ? <Parallax strength={strength}>{photo}</Parallax> : photo}
        <figcaption className="mt-3 flex justify-between gap-4">
          <span className="eyebrow text-stone">{pad(index + 1)}</span>
          {item.caption && <span className="eyebrow truncate text-stone">{item.caption}</span>}
        </figcaption>
      </figure>
    );
  };

  return (
    <section aria-label="Photographs" className="space-y-20 px-gutter sm:space-y-32 md:space-y-[10vw]">
      {blocks.map((block, b) => {
        if (block.kind === "wide") {
          const col =
            block.align === "full"
              ? "col-span-12"
              : block.align === "left"
                ? "col-span-12 md:col-span-10"
                : "col-span-12 md:col-span-9 md:col-start-4";
          return (
            <div key={b} className="grid grid-cols-12 gap-x-4">
              <div className={col}>{frame(block.items[0], "(min-width: 768px) 85vw, 100vw")}</div>
            </div>
          );
        }
        if (block.kind === "pair") {
          return (
            <div key={b} className="grid grid-cols-12 items-start gap-x-4 gap-y-16 sm:gap-x-6">
              <div className="col-span-12 sm:col-span-6 md:col-span-5 md:col-start-2">
                {frame(block.items[0], "(min-width: 640px) 45vw, 100vw", 3)}
              </div>
              <div className="col-span-10 col-start-3 sm:col-span-6 sm:mt-[16vw] md:col-span-4 md:col-start-8">
                {frame(block.items[1], "(min-width: 640px) 40vw, 85vw", 8)}
              </div>
            </div>
          );
        }
        const col =
          block.align === "right"
            ? "col-span-10 col-start-3 md:col-span-5 md:col-start-7"
            : block.align === "left"
              ? "col-span-10 md:col-span-5 md:col-start-2"
              : "col-span-12 sm:col-span-8 sm:col-start-3 md:col-span-6 md:col-start-4";
        return (
          <div key={b} className="grid grid-cols-12 gap-x-4">
            <div className={col}>{frame(block.items[0], "(min-width: 768px) 45vw, 85vw", 5)}</div>
          </div>
        );
      })}
      <Lightbox items={items} index={open} onClose={() => setOpen(null)} onChange={setOpen} />
    </section>
  );
}
