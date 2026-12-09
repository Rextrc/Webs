"use client";

import { motion, type Variants } from "framer-motion";
import { usePrefersReducedMotion as useReducedMotion } from "@/lib/use-media";
import { Fragment, type ReactNode } from "react";
import { EASE_OUT_EXPO } from "@/lib/motion";

type RevealTag = "p" | "h1" | "h2" | "h3" | "div" | "span" | "li";

/** Motion's own element components, typed as a div for the shared props. */
const MOTION = {
  p: motion.p,
  h1: motion.h1,
  h2: motion.h2,
  h3: motion.h3,
  div: motion.div,
  span: motion.span,
  li: motion.li,
} as unknown as Record<RevealTag, typeof motion.div>;

type Segment = string | { text: string; className?: string };

type SplitRevealProps = {
  /** Plain text, or segments so part of a line can be styled (e.g. a serif accent). */
  text: string | Segment[];
  as?: RevealTag;
  className?: string;
  delay?: number;
  stagger?: number;
  /** Animate on mount instead of when scrolled into view. */
  immediate?: boolean;
  /** Gate the animation, e.g. until the intro loader has finished. */
  play?: boolean;
};

const word: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: ({ delay, reduced }: { delay: number; reduced: boolean }) => ({
    opacity: 1,
    y: 0,
    transition: reduced ? { duration: 0 } : { duration: 0.7, ease: EASE_OUT_EXPO, delay },
  }),
};

/** Staggered, masked word-by-word reveal. Screen readers get the plain sentence. */
export function SplitReveal({
  text,
  as: Tag = "p",
  className = "",
  delay = 0,
  stagger = 0.012,
  immediate = false,
  play = true,
}: SplitRevealProps) {
  const reduced = useReducedMotion();
  const segments: { text: string; className?: string }[] = (typeof text === "string" ? [text] : text).map(
    (s) => (typeof s === "string" ? { text: s } : s),
  );
  const label = segments.map((s) => s.text).join("");
  const MotionTag = MOTION[Tag];

  let index = 0;
  const trigger = immediate
    ? { animate: play ? "visible" : "hidden" }
    : { whileInView: play ? "visible" : undefined, viewport: { once: true, margin: "0px 0px -10% 0px" } };


  return (
    <MotionTag className={className} aria-label={label} initial="hidden" {...trigger}>
      {segments.map((segment, si) => {
        const words = segment.text.split(/(\s+)/);
        return (
          <Fragment key={si}>
            {words.map((w, wi) => {
              if (/^\s+$/.test(w)) return <Fragment key={wi}> </Fragment>;
              if (!w) return null;
              const i = index++;
              return (
                <span
                  key={wi}
                  aria-hidden
                  className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-bottom"
                >
                  <motion.span
                    className={`inline-block will-change-transform ${segment.className ?? ""}`}
                    variants={word}
                    custom={{ delay: delay + i * stagger, reduced }}
                  >
                    {w}
                  </motion.span>
                </span>
              );
            })}
          </Fragment>
        );
      })}
    </MotionTag>
  );
}

type FadeProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  as?: RevealTag;
  play?: boolean;
  immediate?: boolean;
};

export function FadeUp({ children, className, delay = 0, y = 12, as: Tag = "div", play = true, immediate = false }: FadeProps) {
  const reduced = useReducedMotion();
  const MotionTag = MOTION[Tag];
  const target = { opacity: 1, y: 0 };
  return (
    <MotionTag
      className={className}
      initial={{ opacity: 0, y }}
      {...(immediate
        ? { animate: play ? target : undefined }
        : { whileInView: play ? target : undefined, viewport: { once: true, margin: "0px 0px -10% 0px" } })}
      transition={reduced ? { duration: 0 } : { duration: 0.8, ease: EASE_OUT_EXPO, delay }}
    >
      {children}
    </MotionTag>
  );
}
