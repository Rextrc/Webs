"use client";

import { getImageProps } from "next/image";
import { EmptyPlate } from "@/components/media/Photo";
import { FadeUp } from "@/components/motion/Reveal";
import { Link } from "@/components/providers/TransitionProvider";
import type { Photo } from "@/lib/library";

type HeroProps = {
  photo?: Photo;
  mobilePhoto?: Photo;
  caption?: string;
  position?: string;
};

export function Hero({ photo, mobilePhoto, caption, position = "50% 50%" }: HeroProps) {
  let picture = null;
  if (photo) {
    const desktop = getImageProps({ src: photo.src, width: photo.width, height: photo.height, alt: photo.alt, sizes: "100vw", quality: 90 }).props;
    const m = mobilePhoto ?? photo;
    const mobile = getImageProps({ src: m.src, width: m.width, height: m.height, alt: photo.alt, sizes: "100vw", quality: 75 }).props;
    picture = (
      <picture>
        <source media="(min-width: 768px)" srcSet={desktop.srcSet} sizes="100vw" />
        <source srcSet={mobile.srcSet} sizes="100vw" />
        <img
          src={desktop.src}
          alt={photo.alt}
          width={photo.width}
          height={photo.height}
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
          style={{ backgroundImage: `url(${photo.blurDataURL})`, backgroundSize: "cover", backgroundPosition: "center", objectPosition: position }}
        />
      </picture>
    );
  }

  return (
    <section aria-label="Introduction" className="relative h-[88svh] min-h-[30rem] w-full overflow-hidden bg-ink text-paper">
      <div className="absolute inset-0" style={{ backgroundColor: photo?.color }}>
        {picture ?? <EmptyPlate label="Hero: landscape, 3000 px or larger" className="pt-[calc(var(--nav-h)+1rem)]" />}
      </div>
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/55 to-transparent" />
      <div className="relative z-10 flex h-full flex-col justify-end px-gutter pb-12 sm:pb-16">
        <FadeUp immediate delay={0.1}>
          <h1 className="display text-[clamp(2.25rem,5.5vw,4.5rem)]">
            I shoot cars<span className="serif-accent">.</span>
          </h1>
        </FadeUp>
        <FadeUp immediate delay={0.25} className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-3 text-[1.125rem]">
          <a href="#cars" className="inline-flex min-h-14 items-center rounded-full bg-white px-8 text-[1.125rem] font-semibold text-black hover:bg-white/90">See all cars</a>
          <Link href="/contact" className="inline-flex min-h-14 items-center rounded-full border border-white/40 px-8 text-[1.125rem] font-medium hover:bg-white/10">Contact</Link>
          {caption && <span className="text-paper/70 sm:ml-auto">{caption}</span>}
        </FadeUp>
      </div>
    </section>
  );
}
