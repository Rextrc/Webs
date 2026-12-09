"use client";

import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import Image from "next/image";
import { useState, type PointerEvent } from "react";
import { Photo } from "@/components/media/Photo";
import { FadeUp, SplitReveal } from "@/components/motion/Reveal";
import { Link } from "@/components/providers/TransitionProvider";
import type { Photo as PhotoData } from "@/lib/library";
import { EASE_OUT_EXPO } from "@/lib/motion";
import { useFinePointer } from "@/lib/use-media";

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
  const fine = useFinePointer();
  const [active, setActive] = useState<number | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 180, damping: 24, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 180, damping: 24, mass: 0.6 });

  const onMove = (e: PointerEvent<HTMLElement>) => {
    x.set(e.clientX);
    y.set(e.clientY);
  };

  return (
    <section aria-labelledby="projects" className="relative bg-ink px-gutter py-28 sm:py-40">
      <header className="mb-14 grid grid-cols-12 items-end gap-x-4 sm:mb-20">
        <div className="col-span-12 md:col-span-8">
          <p className="eyebrow mb-6 text-stone">Series and projects</p>
          <SplitReveal
            as="h2"
            text={["Featured ", { text: "projects", className: "serif-accent" }]}
            className="display text-[clamp(3.5rem,11vw,11rem)]"
          />
        </div>
      </header>

      {projects.length === 0 ? (
        <ul className="border-t border-line">
          {[1, 2, 3].map((n) => (
            <li key={n} className="flex items-baseline gap-6 border-b border-line py-8 text-stone-2">
              <span className="eyebrow">{pad(n)}</span>
              <span className="display text-[clamp(2rem,6vw,5.5rem)]">Awaiting series</span>
            </li>
          ))}
        </ul>
      ) : (
        <ul
          className="border-t border-line"
          onPointerMove={onMove}
          onPointerLeave={() => setActive(null)}
        >
          {projects.map((project, i) => (
            <li key={project.slug} className="border-b border-line">
              <Link
                href={`/work/${project.slug}`}
                className={`group grid grid-cols-12 items-baseline gap-x-4 py-7 transition-opacity duration-700 sm:py-9 ${
                  active !== null && active !== i ? "md:opacity-30" : "opacity-100"
                }`}
                onPointerEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
              >
                <span className="eyebrow col-span-2 text-stone md:col-span-1">{pad(i + 1)}</span>
                <span className="col-span-10 md:col-span-7">
                  <span className="display block text-[clamp(2.25rem,6.4vw,6.5rem)] transition-transform duration-700 ease-[var(--ease-out-expo)] md:group-hover:translate-x-4">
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
                <span className="col-span-10 col-start-3 mt-6 block [@media(hover:hover)_and_(pointer:fine)]:hidden md:col-span-5 md:col-start-2">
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

      {/* Cursor-following preview, desktop only. */}
      {fine && projects.length > 0 && (
        <motion.div
          aria-hidden
          className="pointer-events-none fixed left-0 top-0 z-30 hidden md:block"
          style={{ x: sx, y: sy }}
        >
          <AnimatePresence>
            {active !== null && (
              <motion.div
                key={projects[active].slug}
                className="absolute w-[22vw] max-w-[24rem] -translate-x-1/2 -translate-y-1/2 overflow-hidden"
                style={{ aspectRatio: `${projects[active].cover.width} / ${projects[active].cover.height}` }}
                initial={{ opacity: 0, scale: 0.9, clipPath: "inset(20% 20% 20% 20%)" }}
                animate={{ opacity: 1, scale: 1, clipPath: "inset(0% 0% 0% 0%)" }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
              >
                <Image
                  src={projects[active].cover.src}
                  alt=""
                  fill
                  sizes="24rem"
                  placeholder="blur"
                  blurDataURL={projects[active].cover.blurDataURL}
                  className="object-cover"
                />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </section>
  );
}
