import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Photo } from "@/components/media/Photo";
import { Link } from "@/components/providers/TransitionProvider";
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
    `${series.title}, photographed by ${site.photographer}.`;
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

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const series = getSeries(slug);
  if (!series || !series.project) notFound();

  const index = projects.findIndex((p) => p.slug === slug);
  const next = projects.length > 1 ? projects[(index + 1) % projects.length] : undefined;
  const photos = series.photos.map(withContext);

  return (
    <article className="px-gutter pb-20 pt-[calc(var(--nav-h)+1.5rem)]">
      <Link href="/work" className="inline-flex min-h-12 items-center text-[1.125rem] text-paper/80 hover:text-paper">
        ← All cars
      </Link>
      <h1 className="display mb-10 mt-4 text-[clamp(2.25rem,6vw,4.5rem)]">{series.title}</h1>

      <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        {photos.map((photo, i) => (
          <li key={photo.id}>
            <Photo photo={photo} sizes="(min-width: 640px) 50vw, 100vw" reveal={false} preload={i === 0} quality={90} />
          </li>
        ))}
      </ul>

      <nav aria-label="More cars" className="mt-16 flex flex-wrap gap-4">
        <Link
          href="/work"
          className="inline-flex min-h-14 items-center rounded-full border border-white/30 px-8 text-[1.125rem] font-medium hover:bg-white/10"
        >
          All cars
        </Link>
        {next && (
          <Link
            href={`/work/${next.slug}`}
            className="inline-flex min-h-14 items-center rounded-full bg-white px-8 text-[1.125rem] font-semibold text-black hover:bg-white/90"
          >
            Next: {next.title} →
          </Link>
        )}
      </nav>
    </article>
  );
}
