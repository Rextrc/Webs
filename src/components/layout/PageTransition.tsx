"use client";

import { motion } from "framer-motion";
import { usePrefersReducedMotion as useReducedMotion } from "@/lib/use-media";
import type { ReactNode } from "react";
import { EASE_OUT_EXPO } from "@/lib/motion";

/** Entrance for every route. The curtain in TransitionProvider covers the swap. */
export function PageTransition({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduced ? { duration: 0 } : { duration: 1.1, ease: EASE_OUT_EXPO, delay: 0.15 }}
    >
      {children}
    </motion.div>
  );
}
