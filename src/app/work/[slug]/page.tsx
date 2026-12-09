import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Photo } from "@/components/media/Photo";
import { FadeUp, SplitReveal } from "@/components/motion/Reveal";
import { Link } from "@/components/providers/TransitionProvider";
import { ProjectSequence } from "@/components/work/ProjectSequence";
import { abs, site } from "@/content/site";
import { getCover, getSeries, projects, withContext } from "@/lib/library";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const series = getSeries(slug);
  if (!series) return {};
  const cover = getCover(series);
  const description =
    series.summary ||
    `${series.title}${series.category ? `, ${series.category.toLowerCase()}` : ""} photography by ${site.photographer}.`;
  return {
    title: series.title,
    description,
    alternates: { canonical: abs(`/work/${slug}`) },
    openGraph: {
      type: "article",
      title: `${series.title}. ${site.brand}`,
      description,
      url: abs(`/work/${slug}`),
      images: [{ url: cover.src, width: cover.width, height: cover.height, alt: cover.alt }],
    },
    twitter: { card: "summary_large_image", images: [cover.src] },
  };
}

const pad = (n: number) => String(n).padStart(2, "0");

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const series = getSeries(slug);
  if (!series || !series.project) notFound();

  const cover = getCover(series);
  const index = projects.findIndex((p) => p.slug === slug);
  const next = projects.length > 1 ? projects[(index + 1) % projects.length] : undefined;
  const meta = [
    { label: "Category", value: series.category },
    { label: "Year", value: series.year },
    { label: "Location", value: series.location },
    { label: "Frames", value: pad(series.photos.length) },
  ].filter((m) => m.value);

  return (
    <article>
      <header className="relative h-[92svh] min-h-[32rem] overflow-hidden">
        <Photo photo={cover} mode="cover" preload quality={90} sizes="100vw" reveal={false} />
        <div className="absolute inset-0 bg-ink/35" aria-hidden />
        <div className="absolute inset-x-0 bottom-0 px-gutter pb-[var(--gutter)]">
          <FadeUp immediate delay={0.3}>
            <p className="eyebrow mb-6 text-paper/75">
              Project {pad(index + 1)} / {pad(projects.length)}
            </p>
          </FadeUp>
          <SplitReveal
            as="h1"
            immediate
            delay={0.35}
            text={series.title}
            className="display max-w-[14ch] text-[clamp(2.75rem,7vw,5.5rem)]"
          />
        </div>
      </header>

      <section className="grid grid-cols-12 gap-x-4 gap-y-12 px-gutter py-20 sm:py-28">
        <dl className="col-span-12 grid grid-cols-2 gap-y-8 sm:grid-cols-4 md:col-span-5">
          {meta.map((m) => (
            <FadeUp key={m.label}>
              <dt className="eyebrow mb-3 text-stone">{m.label}</dt>
              <dd className="text-[1.0625rem] tracking-[-0.01em]">{m.value}</dd>
            </FadeUp>
          ))}
        </dl>
        {series.summary && (
          <div className="col-span-12 md:col-span-6 md:col-start-7">
            <SplitReveal
              text={series.summary}
              className="text-[clamp(1.5rem,2.6vw,2.5rem)] leading-[1.12] tracking-[-0.03em]"
              stagger={0.02}
            />
          </div>
        )}
      </section>

      <ProjectSequence items={series.photos.map(withContext)} />

      {next && (
        <section aria-label="Next project" className="mt-24 border-t border-line px-gutter pt-16 sm:mt-40">
          <Link href={`/work/${next.slug}`} className="group grid grid-cols-12 items-end gap-x-4 gap-y-8">
            <div className="col-span-12 md:col-span-7">
              <p className="eyebrow mb-6 text-stone">Next project</p>
              <p className="display text-[clamp(2rem,5vw,4rem)] transition-transform duration-1000 ease-[var(--ease-out-expo)] group-hover:translate-x-3">
                {next.title}
                <span className="serif-accent text-stone"> →</span>
              </p>
            </div>
            <div className="col-span-8 col-start-5 md:col-span-4 md:col-start-9">
              <Photo photo={getCover(next)} hover sizes="(min-width: 768px) 33vw, 66vw" />
            </div>
          </Link>
        </section>
      )}
    </article>
  );
}
