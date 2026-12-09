import type { Metadata } from "next";
import { abs } from "@/content/site";
import { PageHeader } from "@/components/PageHeader";
import { Photo } from "@/components/media/Photo";
import { FadeUp } from "@/components/motion/Reveal";
import { Link } from "@/components/providers/TransitionProvider";
import { Gallery } from "@/components/work/Gallery";
import { allPhotos, allSeries, categories, getCover, projects, withContext } from "@/lib/library";

export const metadata: Metadata = {
  title: "Work",
  description: "The OLIK archive: photographs and series by Oliver Klein.",
  alternates: { canonical: abs("/work") },
};

const pad = (n: number) => String(n).padStart(2, "0");

export default function WorkPage() {
  const items = allPhotos.map(withContext);

  return (
    <>
      <PageHeader
        eyebrow="Archive"
        title={["Work", { text: ".", className: "serif-accent text-stone" }]}
        aside={
          <p className="max-w-xs text-[0.9375rem] leading-relaxed text-stone">
            {items.length
              ? `${pad(items.length)} photographs across ${pad(allSeries.length)} series.`
              : "The archive opens once the first photographs are imported."}
          </p>
        }
      />

      <section aria-label="Photographs" className="px-gutter pb-32">
        {items.length ? (
          <Gallery items={items} categories={categories} />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-8">
            {[4 / 5, 3 / 2, 2 / 3, 3 / 2, 4 / 5, 1].map((r, i) => (
              <Photo key={i} sizes="33vw" slotRatio={r} slotLabel={`Plate ${pad(i + 1)}`} />
            ))}
          </div>
        )}
      </section>

      {projects.length > 0 && (
        <section aria-labelledby="series" className="border-t border-line px-gutter pb-16 pt-24 sm:pt-32">
          <div className="mb-14 flex items-end justify-between">
            <h2 id="series" className="display text-[clamp(2rem,4vw,3rem)]">
              Series
            </h2>
            <span className="eyebrow text-stone">{pad(projects.length)}</span>
          </div>
          <ul className="grid grid-cols-1 gap-x-6 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((series, i) => (
              <li key={series.slug}>
                <FadeUp delay={(i % 3) * 0.08}>
                  <Link href={`/work/${series.slug}`} className="group block">
                    <div className="aspect-[4/5] overflow-hidden">
                      <Photo photo={getCover(series)} mode="cover" hover sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" />
                    </div>
                    <div className="mt-4 flex items-baseline justify-between gap-4 border-t border-line pt-3">
                      <span className="text-[1.25rem] tracking-[-0.02em]">{series.title}</span>
                      <span className="eyebrow shrink-0 text-stone">
                        {[series.category, series.year].filter(Boolean).join(" · ")}
                      </span>
                    </div>
                  </Link>
                </FadeUp>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
