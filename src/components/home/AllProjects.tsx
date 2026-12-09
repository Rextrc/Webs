import { Photo } from "@/components/media/Photo";
import { Link } from "@/components/providers/TransitionProvider";
import type { ProjectSummary } from "@/components/home/FeaturedProjects";

/** Every car, one after another: a photo and its name. Plain scrolling grid. */
export function AllProjects({ projects }: { projects: ProjectSummary[] }) {
  return (
    <section id="cars" aria-labelledby="cars-heading" className="bg-ink px-gutter py-16 sm:py-24">
      <h2 id="cars-heading" className="display mb-10 text-[clamp(2rem,5vw,3.5rem)]">
        All cars
      </h2>
      <ul className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((p) => (
          <li key={p.slug}>
            <Link href={`/work/${p.slug}`} className="group block rounded-[14px] focus-visible:outline-offset-8">
              <Photo
                photo={p.cover}
                sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
                reveal={false}
                hover
                className="[&]:rounded-[14px]"
              />
              <span className="mt-4 flex items-baseline justify-between gap-4">
                <span className="text-[1.375rem] font-semibold leading-tight sm:text-[1.5rem]">{p.title}</span>
                <span className="shrink-0 text-[1.0625rem] text-paper/70">{p.count} photos</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
