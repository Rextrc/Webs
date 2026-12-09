"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { usePrefersReducedMotion as useReducedMotion } from "@/lib/use-media";
import { useRef, type ReactNode } from "react";

/** Moves its content against the scroll by `strength` percent of its own height. */
export function Parallax({
  children,
  strength = 8,
  className = "",
}: {
  children: ReactNode;
  strength?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [`${strength}%`, `${-strength}%`]);

  return (
    <div ref={ref} className={className}>
      <motion.div style={reduced ? undefined : { y }} className="h-full w-full will-change-transform">
        {children}
      </motion.div>
    </div>
  );
}
