"use client";

import { useState } from "react";
import { Lightbox, type LightboxItem } from "@/components/media/Lightbox";
import { Photo } from "@/components/media/Photo";
import { FadeUp, SplitReveal } from "@/components/motion/Reveal";
import { Parallax } from "@/components/motion/Parallax";
import { Link } from "@/components/providers/TransitionProvider";

/**
 * Asymmetric editorial placements, cycled. Each entry is one row on a 12 column grid.
 * Spans and offsets are deliberately uneven; the aspect ratio of each photograph is kept.
 */
const ROWS: { col: string; offset?: string; strength: number }[][] = [
  [
    { col: "md:col-span-7 md:col-start-1", strength: 4 },
    { col: "md:col-span-4 md:col-start-9", offset: "md:mt-[22vw]", strength: 10 },
  ],
  [{ col: "md:col-span-5 md:col-start-4", strength: 6 }],
  [
    { col: "md:col-span-4 md:col-start-1", offset: "md:mt-[14vw]", strength: 9 },
    { col: "md:col-span-6 md:col-start-7", strength: 3 },
  ],
  [{ col: "md:col-span-10 md:col-start-2", strength: 2 }],
  [
    { col: "md:col-span-5 md:col-start-2", strength: 5 },
    { col: "md:col-span-4 md:col-start-8", offset: "md:mt-[30vw]", strength: 12 },
  ],
];

const SLOT_COUNT = 6;
const pad = (n: number) => String(n).padStart(2, "0");

export function SelectedWork({ items }: { items: LightboxItem[] }) {
  const [open, setOpen] = useState<number | null>(null);

  // Lay photographs (or empty plates) into the row pattern.
  const cells: (LightboxItem | undefined)[] = items.length ? items : Array.from({ length: SLOT_COUNT });
  const rows: { item?: LightboxItem; index: number; spec: (typeof ROWS)[number][number] }[][] = [];
  let cursor = 0;
  let r = 0;
  while (cursor < cells.length) {
    const pattern = ROWS[r % ROWS.length];
    rows.push(
      pattern
        .slice(0, cells.length - cursor)
        .map((spec, i) => ({ item: cells[cursor + i], index: cursor + i, spec })),
    );
    cursor += pattern.length;
    r++;
  }

  return (
    <section aria-labelledby="selected-work" className="relative bg-ink px-gutter pb-32 pt-28 sm:pb-48 sm:pt-40">
      <header className="mb-20 grid grid-cols-12 items-end gap-x-4 sm:mb-32">
        <div className="col-span-12 md:col-span-8">
          <p className="eyebrow mb-6 text-stone">( {pad(items.length || SLOT_COUNT)} ) Plates</p>
          <SplitReveal
            as="h2"
            text={["Selected ", { text: "work", className: "serif-accent" }]}
            className="display text-[clamp(3.5rem,11vw,11rem)]"
          />
        </div>
        <FadeUp className="col-span-12 mt-8 md:col-span-3 md:col-start-10 md:mt-0" delay={0.2}>
          <Link href="/work" className="eyebrow link-line">
            View the full archive →
          </Link>
        </FadeUp>
      </header>

      <div className="space-y-20 sm:space-y-28 md:space-y-[12vw]">
        {rows.map((row, ri) => (
          <div key={ri} className="grid grid-cols-12 items-start gap-x-4 gap-y-20 sm:gap-x-6">
            {row.map(({ item, index, spec }) => (
              <figure
                key={item?.id ?? `slot-${index}`}
                className={`${index % 2 ? "col-span-9 col-start-4 sm:col-span-7 sm:col-start-6" : "col-span-12 sm:col-span-10"} ${spec.col} ${spec.offset ?? ""}`}
              >
                <Parallax strength={spec.strength}>
                  {item ? (
                    <button
                      type="button"
                      className="block w-full cursor-zoom-in text-left"
                      onClick={() => setOpen(index)}
                      aria-label={`View ${item.alt}`}
                    >
                      <Photo
                        photo={item}
                        hover
                        sizes="(min-width: 768px) 60vw, 100vw"
                      />
                    </button>
                  ) : (
                    <Photo sizes="50vw" slotRatio={index % 3 === 1 ? 4 / 5 : 3 / 2} slotLabel={`Plate ${pad(index + 1)}`} />
                  )}
                </Parallax>
                <figcaption className="mt-4 flex items-baseline justify-between gap-4 border-t border-line pt-3">
                  <span className="eyebrow text-stone">{pad(index + 1)}</span>
                  {item?.title ? (
                    item.href ? (
                      <Link href={item.href} className="eyebrow link-line truncate">
                        {item.title}
                      </Link>
                    ) : (
                      <span className="eyebrow truncate">{item.title}</span>
                    )
                  ) : (
                    <span className="eyebrow text-stone-2">Untitled</span>
                  )}
                  <span className="eyebrow hidden text-stone sm:inline">{item?.category || ""}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        ))}
      </div>

      <Lightbox items={items} index={open} onClose={() => setOpen(null)} onChange={setOpen} />
    </section>
  );
}
