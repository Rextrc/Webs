"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { usePrefersReducedMotion as useReducedMotion } from "@/lib/use-media";
import { getImageProps } from "next/image";
import { useRef } from "react";
import { wordmarkGeometry } from "@/components/brand/Wordmark";
import { EmptyPlate } from "@/components/media/Photo";
import { useSiteTransition } from "@/components/providers/TransitionProvider";
import { site } from "@/content/site";
import type { Photo } from "@/lib/library";
import { EASE_OUT_EXPO } from "@/lib/motion";

type HeroProps = {
  photo?: Photo;
  mobilePhoto?: Photo;
  caption?: string;
};

export function Hero({ photo, mobilePhoto, caption }: HeroProps) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { introDone } = useSiteTransition();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const imageScale = useTransform(scrollYProgress, [0, 1], [1, 1.08]);
  const wordY = useTransform(scrollYProgress, [0, 1], ["0%", "-35%"]);
  const shade = useTransform(scrollYProgress, [0, 1], [0.18, 0.6]);

  const g = wordmarkGeometry(6.5);
  const letters = [g.o, g.l, g.i, `${g.k} ${g.chevron}`];
  const play = introDone;

  let picture = null;
  if (photo) {
    const desktop = getImageProps({
      src: photo.src,
      width: photo.width,
      height: photo.height,
      alt: photo.alt,
      sizes: "100vw",
      quality: 90,
    }).props;
    const mobileSource = mobilePhoto ?? photo;
    const mobile = getImageProps({
      src: mobileSource.src,
      width: mobileSource.width,
      height: mobileSource.height,
      alt: photo.alt,
      sizes: "100vw",
      quality: 75,
    }).props;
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
          style={{
            backgroundImage: `url(${photo.blurDataURL})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
      </picture>
    );
  }

  return (
    <section
      ref={ref}
      aria-label="Introduction"
      className="relative h-[100svh] min-h-[34rem] w-full overflow-hidden bg-ink text-paper"
    >
      <motion.div
        className="absolute inset-0 will-change-transform"
        style={reduced ? undefined : { y: imageY, scale: imageScale }}
      >
        <motion.div
          className="absolute inset-0"
          initial={{ scale: 1.14, opacity: 0 }}
          animate={play ? { scale: 1, opacity: 1 } : undefined}
          transition={{ duration: reduced ? 0 : 2.4, ease: EASE_OUT_EXPO }}
          style={{ backgroundColor: photo?.color }}
        >
          {picture ?? <EmptyPlate label="Hero: landscape, 3000 px or larger" className="pt-[calc(var(--nav-h)+1rem)] sm:pt-[calc(var(--nav-h)+1rem)]" />}
        </motion.div>
      </motion.div>

      <motion.div aria-hidden className="absolute inset-0 bg-ink" style={{ opacity: reduced ? 0.25 : shade }} />

      <div className="relative z-10 flex h-full flex-col justify-end px-gutter pb-[calc(var(--gutter)*0.9)]">
        <div className="mb-6 flex items-end justify-between gap-6 sm:mb-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={play ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: reduced ? 0 : 1.2, ease: EASE_OUT_EXPO, delay: 0.9 }}
            className="max-w-[18rem] space-y-2"
          >
            <p className="eyebrow">Photography</p>
            <p className="text-[0.9375rem] leading-snug text-paper/80">by {site.photographer}</p>
          </motion.div>

          {caption && (
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={play ? { opacity: 1, y: 0 } : undefined}
              transition={{ duration: reduced ? 0 : 1.2, ease: EASE_OUT_EXPO, delay: 1 }}
              className="eyebrow hidden text-paper/70 sm:block"
            >
              {caption}
            </motion.p>
          )}

          <motion.div
            initial={{ opacity: 0 }}
            animate={play ? { opacity: 1 } : undefined}
            transition={{ duration: reduced ? 0 : 1.2, delay: 1.2 }}
            className="flex flex-col items-center gap-3"
          >
            <span className="eyebrow [writing-mode:vertical-rl]">Scroll</span>
            <span className="scroll-cue relative block h-14 w-px overflow-hidden bg-paper/25 text-paper" aria-hidden />
          </motion.div>
        </div>

        <motion.h1
          className="w-full"
          style={reduced ? undefined : { y: wordY }}
          aria-label={`${site.brand}, photography by ${site.photographer}`}
        >
          <svg
            viewBox={`0 -1.5 ${g.width} 103`}
            className="block h-auto w-full overflow-visible"
            fill="currentColor"
            fillRule="evenodd"
            aria-hidden
          >
            <defs>
              <clipPath id="hero-clip">
                <rect x="-6" y="-2" width={g.width + 12} height="104" />
              </clipPath>
            </defs>
            <g clipPath="url(#hero-clip)">
              {letters.map((d, i) => (
                <motion.path
                  key={i}
                  d={d}
                  initial={{ y: 112 }}
                  animate={play ? { y: 0 } : undefined}
                  transition={{ duration: reduced ? 0 : 1.5, ease: EASE_OUT_EXPO, delay: reduced ? 0 : 0.25 + i * 0.08 }}
                />
              ))}
            </g>
          </svg>
        </motion.h1>
      </div>
    </section>
  );
}
