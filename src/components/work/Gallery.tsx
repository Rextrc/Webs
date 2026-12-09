"use client";

import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { usePrefersReducedMotion as useReducedMotion } from "@/lib/use-media";
import { useMemo, useState } from "react";
import { Lightbox, type LightboxItem } from "@/components/media/Lightbox";
import { Photo } from "@/components/media/Photo";
import { slugify } from "@/lib/library";
import { EASE_OUT_EXPO } from "@/lib/motion";
import { useMediaQuery, useSearchParam } from "@/lib/use-media";

type Category = { name: string; slug: string; count: number };

const pad = (n: number) => String(n).padStart(2, "0");

function useColumnCount() {
  const sm = useMediaQuery("(min-width: 640px)", true);
  const lg = useMediaQuery("(min-width: 1024px)", true);
  const xxl = useMediaQuery("(min-width: 1800px)", false);
  return xxl ? 4 : lg ? 3 : sm ? 2 : 1;
}

/** Distribute into the currently shortest column. Keeps reading order close to left-to-right. */
function toColumns<T extends { width: number; height: number }>(items: T[], count: number) {
  const columns: { item: T; index: number }[][] = Array.from({ length: count }, () => []);
  const heights = new Array(count).fill(0);
  items.forEach((item, index) => {
    const target = heights.indexOf(Math.min(...heights));
    columns[target].push({ item, index });
    heights[target] += item.height / item.width + 0.12; // + gap and caption, in width units
  });
  return columns;
}

export function Gallery({ items, categories }: { items: LightboxItem[]; categories: Category[] }) {
  const reduced = useReducedMotion();
  const requested = useSearchParam("category");
  const [chosen, setChosen] = useState<string | null>(null);
  const filter = chosen ?? (requested && categories.some((c) => c.slug === requested) ? requested : "all");
  const [open, setOpen] = useState<number | null>(null);
  const columnCount = useColumnCount();

  const select = (slug: string) => {
    setChosen(slug);
    const url = new URL(window.location.href);
    if (slug === "all") url.searchParams.delete("category");
    else url.searchParams.set("category", slug);
    window.history.replaceState(window.history.state, "", url);
  };

  const visible = useMemo(
    () => (filter === "all" ? items : items.filter((p) => slugify(p.category) === filter)),
    [filter, items],
  );
  const columns = useMemo(() => toColumns(visible, columnCount), [visible, columnCount]);

  return (
    <div>
      {categories.length > 1 && (
        <div
          role="group"
          aria-label="Filter by category"
          className="sticky top-0 z-20 -mx-[var(--gutter)] mb-12 flex gap-7 overflow-x-auto bg-ink/90 px-gutter pb-4 pt-[calc(var(--nav-h)+0.25rem)] backdrop-blur-sm no-scrollbar sm:mb-16 sm:gap-10"
        >
          <LayoutGroup id="filters">
            {/* Deep links work too: /work?category=<slug> */}
            {[{ name: "All", slug: "all", count: items.length }, ...categories].map((c) => {
              const active = filter === c.slug;
              return (
                <button
                  key={c.slug}
                  type="button"
                  onClick={() => select(c.slug)}
                  aria-pressed={active}
                  className={`relative shrink-0 pb-2 text-[0.9375rem] tracking-[-0.01em] transition-colors duration-500 ${
                    active ? "text-paper" : "text-stone hover:text-paper"
                  }`}
                >
                  {c.name}
                  <sup className="ml-1 text-[0.625rem] tabular-nums text-stone">{pad(c.count)}</sup>
                  {active && (
                    <motion.span
                      layoutId="filter-underline"
                      className="absolute inset-x-0 bottom-0 h-px bg-paper"
                      transition={{ duration: reduced ? 0 : 0.7, ease: EASE_OUT_EXPO }}
                    />
                  )}
                </button>
              );
            })}
          </LayoutGroup>
        </div>
      )}

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={`${filter}-${columnCount}`}
          className="flex items-start gap-4 sm:gap-6 lg:gap-8"
          initial={{ opacity: 0, y: reduced ? 0 : 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: reduced ? 0 : -12 }}
          transition={{ duration: reduced ? 0 : 0.6, ease: EASE_OUT_EXPO }}
        >
          {columns.map((column, ci) => (
            <div key={ci} className={`flex min-w-0 flex-1 flex-col gap-10 sm:gap-14 ${ci % 2 === 1 ? "lg:pt-[8vw]" : ""}`}>
              {column.map(({ item, index }) => (
                <figure key={item.id}>
                  <button
                    type="button"
                    className="group block w-full cursor-zoom-in text-left"
                    onClick={() => setOpen(index)}
                    aria-label={`View ${item.alt}`}
                  >
                    <Photo
                      photo={item}
                      hover
                      sizes={`(min-width: 1800px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw`}
                    />
                  </button>
                  <figcaption className="mt-3 flex items-baseline justify-between gap-4">
                    <span className="eyebrow truncate text-stone">{item.title}</span>
                    <span className="eyebrow shrink-0 text-stone-2">{pad(index + 1)}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          ))}
        </motion.div>
      </AnimatePresence>

      <Lightbox items={visible} index={open} onClose={() => setOpen(null)} onChange={setOpen} />
    </div>
  );
}
