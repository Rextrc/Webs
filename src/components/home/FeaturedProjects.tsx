"use client";

import { Photo } from "@/components/media/Photo";
import { FadeUp, SplitReveal } from "@/components/motion/Reveal";
import { Link } from "@/components/providers/TransitionProvider";
import type { Photo as PhotoData } from "@/lib/library";

export type ProjectSummary = {
  slug: string;
  title: string;
  category: string;
  year: string;
  count: number;
  cover: PhotoData;
};

const pad = (n: number) => String(n).padStart(2, "0");

export function FeaturedProjects({ projects }: { projects: ProjectSummary[] }) {

  return (
    <section aria-labelledby="projects" className="relative bg-ink px-gutter py-28 sm:py-40">
      <header className="mb-14 grid grid-cols-12 items-end gap-x-4 sm:mb-20">
        <div className="col-span-12 md:col-span-8">
          <p className="eyebrow mb-6 text-stone">Series and projects</p>
          <SplitReveal
            as="h2"
            text={["Featured ", { text: "projects", className: "serif-accent" }]}
            className="display text-[clamp(2.5rem,6vw,4.5rem)]"
          />
        </div>
      </header>

      {projects.length === 0 ? (
        <ul className="border-t border-line">
          {[1, 2, 3].map((n) => (
            <li key={n} className="flex items-baseline gap-6 border-b border-line py-8 text-stone-2">
              <span className="eyebrow">{pad(n)}</span>
              <span className="display text-[clamp(1.5rem,4vw,3rem)]">Awaiting series</span>
            </li>
          ))}
        </ul>
      ) : (
        <ul
          className="border-t border-line"
          
        >
          {projects.map((project, i) => (
            <li key={project.slug} className="border-b border-line">
              <Link
                href={`/work/${project.slug}`}
                className={`group grid grid-cols-12 items-baseline gap-x-4 py-7 transition-opacity duration-700 sm:py-9 ${
                  "opacity-100"
                }`}
                              >
                <span className="eyebrow col-span-2 text-stone md:col-span-1">{pad(i + 1)}</span>
                <span className="col-span-10 md:col-span-7">
                  <span className="display block text-[clamp(1.5rem,3.4vw,2.75rem)] ">
                    {project.title}
                  </span>
                </span>
                <span className="eyebrow col-span-5 col-start-3 mt-4 text-stone md:col-span-2 md:col-start-9 md:mt-0">
                  {project.category}
                </span>
                <span className="eyebrow col-span-3 mt-4 text-stone md:col-span-1 md:mt-0">{project.year}</span>
                <span className="eyebrow col-span-2 mt-4 text-right text-stone md:col-span-1 md:mt-0">
                  {pad(project.count)}
                </span>
                <span className="col-span-10 col-start-3 mt-6 block md:col-span-5 md:col-start-2">
                  <Photo photo={project.cover} sizes="(min-width: 768px) 40vw, 80vw" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <FadeUp className="mt-12 flex justify-end">
        <Link href="/work" className="eyebrow link-line">
          All work →
        </Link>
      </FadeUp>

    </section>
  );
}
